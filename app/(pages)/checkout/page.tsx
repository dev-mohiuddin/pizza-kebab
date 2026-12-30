"use client";
import React, { useMemo, useEffect, useState, useCallback, memo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2,
  Store,
  Bike,
  AlertCircle,
  AlertTriangle,
  Info,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useSelector, useDispatch } from "react-redux";
import { placeOrder } from "@/redux/slices/place-order-slice";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { removeItem } from "@/redux/slices/cart-slice";
import { getVatRates } from "@/lib/api/essentail-menu";
import {
  applyPickupServiceChargeVat,
  calculateVAT,
  cn,
  formatCurrency,
} from "@/lib/utils";
import { toast } from "sonner";
import {
  getDiscount,
  type DiscountCalculationQuote,
} from "@/lib/api/place-order";
import {
  getDeliveryCharge,
  type DeliveryChargeQuote,
} from "@/lib/api/delivery-charge";
import { getReservationDetails } from "@/lib/api/server-api";
import {
  setError,
  setLoading,
  setReservationData,
} from "@/redux/slices/reservation-details-slice";
import { fetchWebsiteConfig } from "@/redux/slices/all-settings-slice";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderSuccessModal } from "@/components/checkout/order-success-modal";
import PreorderDateTimePicker from "@/components/checkout/preorder-datetime-picker";
import FulfillmentTimeCard from "@/components/checkout/fulfillment-time-card";
import TipsSelector, {
  getTipsAmount,
  INITIAL_TIPS_STATE,
  type TipsState,
} from "@/components/checkout/tips-selector";
import {
  formatTimeLabel,
  getEarliestFulfillmentTime,
  isFutureCalendarDay,
  isValidSameDayFutureTime,
  parseLocalDateTime,
  readPositiveMinutes,
  resolveFulfillmentDateTime,
  toLocalDateTimeValue,
  withReadyTime,
  type FulfillmentTimeOption,
} from "@/lib/checkout-fulfillment-time";

const formSchema = z
  .object({
    fullName: z
      .string()
      .min(2, { message: "Name must be at least 2 characters" }),
    phone: z
      .string()
      .length(11, { message: "Phone number must be exactly 11 digits" })
      .regex(/^\d+$/, { message: "Phone number must contain only digits" }),
    email: z
      .string()
      .min(1, { message: "Email is required" })
      .email({ message: "Invalid email address" }),
    preOrder: z.boolean().optional(),
    pre_order_date_and_time: z
      .string()
      .optional()
      .refine((value: string | undefined) => true, {
        message:
          "Pre-order date and time are required when pre-order is selected.",
      }),
    doorNo: z.string().optional(),
    postcode: z.string().optional(),
    addr1: z.string().optional(),
    deliveryNote: z.string().optional(),
    deliveryType: z.enum(["delivery", "pickup"]),
    paymentMethod: z.enum(["card", "cash"]),
    fulfillmentOption: z.enum(["asap", "custom"]).optional(),
    fulfillmentTime: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === "delivery") {
      if (!data.doorNo?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["doorNo"],
          message: "Door No is required for delivery",
        });
      }

      if (!data.postcode?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["postcode"],
          message: "Post code is required for delivery",
        });
      }

      if (!data.addr1?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["addr1"],
          message: "Address line 1 is required for delivery",
        });
      }
    }

    if (data.deliveryType === "pickup") {
      // Postcode is not required for pickup
      // Remove any existing postcode validation
    }

    // Validate pre-order datetime: required when preOrder is true and must be in the future
    if (data.preOrder) {
      const val = data.pre_order_date_and_time;
      if (!val || !val.toString().trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pre_order_date_and_time"],
          message:
            "Pre-order date and time are required when pre-order is selected.",
        });
      } else {
        const selected = new Date(val);
        const now = new Date();
        if (isNaN(selected.getTime())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["pre_order_date_and_time"],
            message: "Invalid date/time format.",
          });
        } else if (!isFutureCalendarDay(selected, now)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["pre_order_date_and_time"],
            message: "Pre-order is available from tomorrow onwards.",
          });
        } else if (selected.getTime() <= now.getTime()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["pre_order_date_and_time"],
            message: "Pre-order date and time must be in the future.",
          });
        }
      }
    }
  });

// Memoized Order Summary Component
const OrderSummary = memo(
  ({
    cartItems,
    vatBreakdown,
    vatData,
    paymentMethod,
    loading,
    discount,
    onApplyDiscount,
    voucherCode,
    onVoucherChange,
    showVoucher = true,
    showDiscount = true,
    showDeliveryCharge = true,
    showPayButton = true,
    showAdvanceAmount = false,
    advanceAmount = 0,
    confirmButtonText,
    deliveryCharge = 0,
    serviceCharge = 0,
    showServiceCharge = false,
    deliveryType = "delivery",
    onConfirm,
    appliedVoucher = null,
    discountName = "",
    onlineDiscountAmount = 0,
    applyingDiscount = false,
    deliveryQuote = null,
    grandTotalOverride = null,
    tipsState = INITIAL_TIPS_STATE,
    onTipsChange,
  }: {
    cartItems: any[];
    vatBreakdown: any;
    vatData: any;
    paymentMethod: string;
    loading: boolean;
    discount: number;
    onApplyDiscount: () => Promise<void> | (() => void);
    voucherCode: string;
    onVoucherChange: (val: string) => void;
    showVoucher?: boolean;
    showDiscount?: boolean;
    showDeliveryCharge?: boolean;
    showPayButton?: boolean;
    showAdvanceAmount?: boolean;
    advanceAmount?: number;
    deliveryCharge?: number;
    serviceCharge?: number;
    showServiceCharge?: boolean;
    deliveryType?: string;
    confirmButtonText?: string;
    onConfirm?: () => Promise<void> | (() => void);
    appliedVoucher?: string | null;
    discountName?: string;
    onlineDiscountAmount?: number;
    applyingDiscount?: boolean;
    deliveryQuote?: DeliveryChargeQuote | null;
    grandTotalOverride?: number | null;
    tipsState?: TipsState;
    onTipsChange?: (next: TipsState) => void;
  }) => {
    const tipsAmount = onTipsChange
      ? getTipsAmount(tipsState, vatBreakdown?.subtotal)
      : 0;
    const calculatedTotalToPay = useMemo(() => {
      if (
        grandTotalOverride !== null &&
        grandTotalOverride !== undefined &&
        Number.isFinite(Number(grandTotalOverride))
      ) {
        const advance = showAdvanceAmount ? advanceAmount || 0 : 0;
        return Math.max(0, Number(grandTotalOverride) - advance) + tipsAmount;
      }
      const baseTotal = vatBreakdown?.finalTotal || 0;
      const advance = showAdvanceAmount ? advanceAmount || 0 : 0;
      return (
        Math.max(
          0,
          baseTotal -
            (discount || 0) -
            (onlineDiscountAmount || 0) +
            (showDeliveryCharge ? deliveryCharge : 0) +
            (showServiceCharge ? serviceCharge : 0) -
            advance,
        ) + tipsAmount
      );
    }, [
      tipsAmount,
      grandTotalOverride,
      vatBreakdown?.finalTotal,
      discount,
      onlineDiscountAmount,
      showDeliveryCharge,
      deliveryCharge,
      showServiceCharge,
      serviceCharge,
      showAdvanceAmount,
      advanceAmount,
    ]);

    return (
      <div className="bg-card dark:bg-cblack rounded-lg overflow-hidden shadow-sm border border-border">
        {/* Header */}
        <div className="bg-[#1A2433] p-6 text-white">
          <h2 className="text-xl font-medium">Order Summary</h2>
          <p className="text-sm text-gray-300 mt-1">
            {cartItems?.length} {cartItems?.length === 1 ? "item" : "items"} in
            cart
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Items List */}
          <div className="space-y-4 max-h-100 overflow-y-auto pr-2">
            {cartItems?.map((item: any) => (
              <div
                key={item?.uuid || item?.id}
                className="bg-secondary/50 dark:bg-input/30 p-4 rounded-md flex flex-col gap-1"
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-semibold text-sm">{item?.name}</h4>
                  <span className="font-semibold text-sm">
                    {formatCurrency(item?.price)} × {item?.quantity} ={" "}
                    {formatCurrency(item?.price * item?.quantity)}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <div className="text-xs text-muted-foreground space-y-0.5 mt-1">
                    <p>
                      Size:{" "}
                      {item?.selectedVariant
                        ? item?.main_item?.selectedVariant?.name
                        : "Regular"}
                    </p>
                    <p>Quantity: {item?.quantity}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          {/* Voucher Code */}
          {showVoucher && (
            <>
              <div className="space-y-2">
                <FormLabel className="text-sm font-normal text-muted-foreground">
                  Voucher/Promo Code
                </FormLabel>
                <div className="flex gap-3">
                  <Input
                    value={voucherCode}
                    onChange={(e) => onVoucherChange(e.target.value)}
                    placeholder="Enter voucher code"
                    className="h-11 bg-background"
                    disabled={applyingDiscount}
                  />
                  <Button
                    type="button"
                    className="h-11 px-6 bg-[#1A2433] hover:bg-[#2a384b] text-white min-w-[92px]"
                    onClick={onApplyDiscount}
                    disabled={applyingDiscount}
                  >
                    {applyingDiscount ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Apply"
                    )}
                  </Button>
                </div>
              </div>

              {onTipsChange && (
                <TipsSelector
                  subtotal={Number(vatBreakdown?.subtotal) || 0}
                  value={tipsState}
                  onChange={onTipsChange}
                />
              )}

              <Separator />
            </>
          )}

          {/* Price Breakdown */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between text-muted-foreground">
              <span>Sub total</span>
              <span className="font-medium text-foreground">
                {formatCurrency(vatBreakdown?.subtotal)}
              </span>
            </div>

            {tipsAmount > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Tips</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(tipsAmount)}
                </span>
              </div>
            )}

            {showDeliveryCharge && (
              <div className="flex justify-between items-center text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span>Delivery Fee</span>
                  {deliveryQuote && Number(deliveryQuote.distance_miles) > 0 && (
                    <span className="text-[10px] font-semibold tracking-wider px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                      {Number(deliveryQuote.distance_miles).toFixed(2)} mi
                    </span>
                  )}
                </div>
                <span className="font-medium text-foreground">
                  {formatCurrency(deliveryCharge || 0)}
                </span>
              </div>
            )}
            {showServiceCharge && serviceCharge > 0 && (
              <div className="flex justify-between items-center text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span>Online Ordering Fee</span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                    {deliveryType === "pickup" ? "Pickup" : "Delivery"}
                  </span>
                </div>
                <span className="font-medium text-foreground">
                  {formatCurrency(serviceCharge || 0)}
                </span>
              </div>
            )}
            {showAdvanceAmount && advanceAmount > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Advance Amount</span>
                <span className="font-medium text-foreground">
                  - {formatCurrency(advanceAmount || 0)}
                </span>
              </div>
            )}
            {showDiscount && (
              <div className="space-y-2">
                {appliedVoucher ? (
                  <>
                    {onlineDiscountAmount > 0 && (
                      <div className="flex justify-between items-center text-muted-foreground">
                        <span>Online Discount</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          - {formatCurrency(onlineDiscountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center gap-3">
                      <span className="text-[10px] sm:text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        {`Voucher: ${appliedVoucher}`}
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        - {formatCurrency(discount || 0)}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Discount</span>
                      <span className={cn(
                        "font-medium",
                        discount > 0
                          ? "text-emerald-600 dark:text-emerald-400 font-bold"
                          : "text-foreground"
                      )}>
                        {discount > 0
                          ? `- ${formatCurrency(discount)}`
                          : formatCurrency(discount)}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-end">
                        <span className="text-[10px] sm:text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-1.5 animate-pulse">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          {`${discountName || "Auto Discount"} Applied`}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
            {vatData?.is_vat_enabled && (
              <div className="flex justify-between items-center text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span>VAT</span>
                  {vatData?.type && (
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                      {vatData.type}
                    </span>
                  )}
                </div>
                <span className="font-medium text-foreground">
                  {formatCurrency(vatBreakdown?.totalVatAmount || 0)}
                </span>
              </div>
            )}

            <Separator className="my-3 border-border/80" />

            <div className="flex justify-between items-baseline pt-1">
              <div>
                <span className="text-base font-semibold text-foreground">
                  Total to Pay
                </span>
                <p className="text-[11px] text-muted-foreground">
                  All taxes & applicable fees included
                </p>
              </div>
              <span className="text-xl sm:text-2xl font-bold text-cyellow">
                {formatCurrency(calculatedTotalToPay)}
              </span>
            </div>
          </div>

          {/* Pay Button */}
          {showPayButton && (
            <Button
              type={onConfirm ? "button" : "submit"}
              onClick={onConfirm ? onConfirm : undefined}
              disabled={loading}
              className="w-full h-12 bg-cyellow hover:bg-[#a6764b] text-white text-lg font-medium rounded-md mt-4"
            >
              {confirmButtonText ||
                (paymentMethod === "card"
                  ? `Pay ${formatCurrency(calculatedTotalToPay)}`
                  : `Place Order • ${formatCurrency(calculatedTotalToPay)}`)}
            </Button>
          )}
        </div>
      </div>
    );
  },
);

OrderSummary.displayName = "OrderSummary";

// Memoized Delivery Type Tabs Component
const DeliveryTypeTabs = memo(
  ({
    deliveryType,
    setValue,
    isPickupAvailable = true,
    isDeliveryAvailable = true,
    pickupServiceCharge = 0,
    deliveryServiceCharge = 0,
    pickupServiceChargeEnabled = false,
    deliveryServiceChargeEnabled = false,
  }: {
    deliveryType: string;
    setValue: any;
    isPickupAvailable?: boolean;
    isDeliveryAvailable?: boolean;
    pickupServiceCharge?: number;
    deliveryServiceCharge?: number;
    pickupServiceChargeEnabled?: boolean;
    deliveryServiceChargeEnabled?: boolean;
  }) => {
    const handlePickup = useCallback(() => {
      if (isPickupAvailable) {
        setValue("deliveryType", "pickup");
      }
    }, [setValue, isPickupAvailable]);

    const handleDelivery = useCallback(() => {
      if (isDeliveryAvailable) {
        setValue("deliveryType", "delivery");
      }
    }, [setValue, isDeliveryAvailable]);

    // If both are disabled, don't render any tabs
    if (!isPickupAvailable && !isDeliveryAvailable) {
      return null;
    }

    // If only Delivery is available, hide Pickup completely
    if (!isPickupAvailable && isDeliveryAvailable) {
      return (
        <div className="w-full bg-secondary/40 dark:bg-input/30 border border-border/70 rounded-md p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyellow/10 text-cyellow rounded-md">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-base text-foreground">
                  Delivery Order
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Available
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {deliveryServiceChargeEnabled && deliveryServiceCharge > 0
                  ? `Service charge: ${formatCurrency(deliveryServiceCharge)} (Delivered to your door)`
                  : "Direct delivery to your address"}
              </p>
            </div>
          </div>
        </div>
      );
    }

    // If only Pickup is available, hide Delivery completely
    if (isPickupAvailable && !isDeliveryAvailable) {
      return (
        <div className="w-full bg-secondary/40 dark:bg-input/30 border border-border/70 rounded-md p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyellow/10 text-cyellow rounded-md">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-base text-foreground">
                  Pickup / Collection Order
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Available
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {pickupServiceChargeEnabled && pickupServiceCharge > 0
                  ? `Service charge: ${formatCurrency(pickupServiceCharge)} (Collect in person)`
                  : "Collect your order directly from the restaurant"}
              </p>
            </div>
          </div>
        </div>
      );
    }

    // Both are available - render the selectable tabs!
    return (
      <div className="grid grid-cols-2 gap-4">
        <Button
          type="button"
          variant={deliveryType === "pickup" ? "default" : "secondary"}
          className={cn(
            "w-full h-auto py-3 px-4 rounded-md font-medium flex flex-col items-center justify-center gap-1 transition-all",
            deliveryType === "pickup"
              ? "bg-cyellow hover:bg-[#a6764b] text-white shadow-sm ring-2 ring-cyellow/30"
              : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          onClick={handlePickup}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            <span className="text-base font-semibold">Pickup</span>
          </div>
          <span
            className={cn(
              "text-xs font-normal",
              deliveryType === "pickup"
                ? "text-white/90"
                : "text-muted-foreground",
            )}
          >
            {pickupServiceChargeEnabled && pickupServiceCharge > 0
              ? `+${formatCurrency(pickupServiceCharge)} online ordering fee`
              : "No online ordering fee"}
          </span>
        </Button>

        <Button
          type="button"
          variant={deliveryType === "delivery" ? "default" : "secondary"}
          className={cn(
            "w-full h-auto py-3 px-4 rounded-md font-medium flex flex-col items-center justify-center gap-1 transition-all",
            deliveryType === "delivery"
              ? "bg-cyellow hover:bg-[#a6764b] text-white shadow-sm ring-2 ring-cyellow/30"
              : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          onClick={handleDelivery}
        >
          <div className="flex items-center gap-2">
            <Bike className="w-4 h-4" />
            <span className="text-base font-semibold">Delivery</span>
          </div>
          <span
            className={cn(
              "text-xs font-normal",
              deliveryType === "delivery"
                ? "text-white/90"
                : "text-muted-foreground",
            )}
          >
            {deliveryServiceChargeEnabled && deliveryServiceCharge > 0
              ? `+${formatCurrency(deliveryServiceCharge)} online ordering fee`
              : "Direct delivery"}
          </span>
        </Button>
      </div>
    );
  },
);

DeliveryTypeTabs.displayName = "DeliveryTypeTabs";

// Memoized Payment Details Component
const PaymentDetails = memo(
  ({
    form,
    paymentMethod,
    setValue,
    deliveryType,
    hasPaymentProvider,
    showCardPayment = true,
    showCashPayment = true,
    showCashCardNote = false,
  }: {
    form: any;
    paymentMethod: string;
    setValue: any;
    deliveryType: string;
    hasPaymentProvider?: boolean;
    showCardPayment?: boolean;
    showCashPayment?: boolean;
    showCashCardNote?: boolean;
  }) => {
    const handleCardPayment = useCallback(
      () => setValue("paymentMethod", "card"),
      [setValue],
    );
    const handleCashPayment = useCallback(
      () => setValue("paymentMethod", "cash"),
      [setValue],
    );

    return (
      <Card className="border-none shadow-sm dark:bg-cblack">
        <CardContent className="">
          <h3 className="text-lg font-normal text-muted-foreground mb-6">
            Payment Details
          </h3>

          {/* Payment Methods */}
          <div
            className={cn(
              "grid gap-4",
              showCardPayment && showCashPayment
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1",
            )}
          >
            {/* Card Payment */}
            {showCardPayment && (
              <div
                className={cn(
                  "relative flex flex-col items-center justify-center border rounded-md py-6 px-4 cursor-pointer transition-colors",
                  paymentMethod === "card"
                    ? "border-cyellow dark:bg-input/30"
                    : "border-input dark:bg-input/30 hover:bg-accent/50",
                )}
                onClick={handleCardPayment}
              >
                {paymentMethod === "card" && (
                  <div className="absolute top-3 right-3 text-cyellow">
                    <CheckCircle2 className="w-5 h-5 fill-cyellow text-white" />
                  </div>
                )}
                <CreditCard
                  className={cn(
                    "w-8 h-8 mb-2",
                    paymentMethod === "card"
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    paymentMethod === "card" ? "" : "text-muted-foreground",
                  )}
                >
                  Card Payment
                </span>
              </div>
            )}

            {/* Cash on Delivery / Pickup */}
            {showCashPayment && (
              <div
                className={cn(
                  "flex flex-col items-center justify-center border rounded-md py-6 px-4 cursor-pointer transition-colors",
                  paymentMethod === "cash"
                    ? "border-cyellow dark:bg-input/30 relative"
                    : "border-input dark:bg-input/30 hover:bg-accent/50",
                )}
                onClick={handleCashPayment}
              >
                {paymentMethod === "cash" && (
                  <div className="absolute top-3 right-3 text-cyellow">
                    <CheckCircle2 className="w-5 h-5 fill-cyellow text-white" />
                  </div>
                )}
                <Banknote
                  className={cn(
                    "w-8 h-8 mb-2",
                    paymentMethod === "cash"
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    paymentMethod === "cash" ? "" : "text-muted-foreground",
                  )}
                >
                  {deliveryType === "pickup" ? (
                    "Cash"
                  ) : (
                    <span>
                      Cash on{" "}
                      {deliveryType === "delivery" ? "Delivery" : "Pickup"}
                    </span>
                  )}
                </span>
                {paymentMethod === "cash" && showCashCardNote && (
                  <span className="mt-2 inline-flex items-center justify-center gap-1 px-1 text-center text-[11px] leading-tight text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Over the phone / in-store card payment available.
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  },
);

PaymentDetails.displayName = "PaymentDetails";

// Memoized Reservation Details Skeleton Component
const ReservationDetailsSkeleton = memo(() => {
  return (
    <Card className="shadow-none flex-1 h-fit dark:bg-cblack">
      <CardContent className="p-6">
        <Skeleton className="h-7 w-2/5 mb-6" />
        <div className="space-y-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="flex justify-between items-center py-1">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

ReservationDetailsSkeleton.displayName = "ReservationDetailsSkeleton";

// Memoized Order Summary Skeleton Component
const OrderSummarySkeleton = memo(() => {
  return (
    <div className="bg-card dark:bg-cblack rounded-lg overflow-hidden shadow-sm border border-border flex-1 h-fit">
      {/* Skeleton Header */}
      <div className="bg-[#1A2433] p-6">
        <Skeleton className="h-6 w-1/2 mb-2 bg-white/20" />
        <Skeleton className="h-4 w-1/4 bg-white/20" />
      </div>

      <div className="p-6 space-y-6">
        {/* Items List Skeleton */}
        <div className="space-y-4 max-h-100 overflow-y-auto pr-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-secondary/50 dark:bg-input/30 p-4 rounded-md flex flex-col gap-2"
            >
              <div className="flex justify-between items-start">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/4" />
              </div>
              <div className="flex flex-col gap-1">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </div>

        <Separator />

        {/* Price Breakdown Skeleton */}
        <div className="space-y-3 pt-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex justify-between items-center">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/6" />
            </div>
          ))}
        </div>

        {/* Pay Button Skeleton */}
        <Skeleton className="w-full h-12 rounded-md mt-4" />
      </div>
    </div>
  );
});

OrderSummarySkeleton.displayName = "OrderSummarySkeleton";

export default function Checkout() {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  const reservationId = searchParams.get("reservation_id");
  const reservationKey = searchParams.get("key");
  const hasReservationParams = Boolean(reservationId && reservationKey);
  const [discount, setDiscount] = useState<number>(0);
  const [discountQuote, setDiscountQuote] =
    useState<DiscountCalculationQuote | null>(null);
  const [voucherCode, setVoucherCode] = useState<string>("");
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(null);
  const [tipsState, setTipsState] = useState<TipsState>(INITIAL_TIPS_STATE);
  const [applyingDiscount, setApplyingDiscount] = useState(false);
  const [autoDiscountOffer, setAutoDiscountOffer] = useState<any>(null);

  useEffect(() => {
    if (type !== "online-order") return;
    const fetchOffer = async () => {
      try {
        const res = await fetch("/api/online-discount-quote");
        const resData = await res.json();
        if (resData?.status === "success" && resData?.data?.offer) {
          setAutoDiscountOffer(resData.data.offer);
        }
      } catch (error) {
        console.error("Error fetching online discount offer:", error);
      }
    };
    fetchOffer();
  }, [type]);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1);
  const [deliveryQuote, setDeliveryQuote] = useState<DeliveryChargeQuote | null>(
    null,
  );
  const [deliveryChargeError, setDeliveryChargeError] = useState<string>("");
  const [isDeliveryChargeLoading, setIsDeliveryChargeLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [placedOrderData, setPlacedOrderData] = useState<any>(null);
  const isOrderPlacedRef = useRef(false);
  const { items: cartItems } = useSelector((state: any) => state.cart);
  const { data: reservationData, loading: reservationLoading } = useSelector(
    (state: any) => state.reservationDetails,
  );
  const { config, restaurantSettings } = useSelector(
    (state: any) => state.allSettings,
  );
  const setting = config?.setting;
  const hasPaymentProvider = restaurantSettings?.has_payment_provider !== false;

  useEffect(() => {
    dispatch(fetchWebsiteConfig() as any);
  }, [dispatch]);

  const isTruthy = (val: any) =>
    val === true || val === 1 || val === "1" || val === "true";

  const isOnlineOrderDisabled = isTruthy(setting?.temporary_disable);
  const isPickupAvailable =
    !isOnlineOrderDisabled &&
    isTruthy(setting?.pickup_enabled) &&
    !isTruthy(setting?.temporary_pickup_disable);
  const isDeliveryAvailable =
    !isOnlineOrderDisabled &&
    isTruthy(setting?.delivery_enabled) &&
    !isTruthy(setting?.temporary_delivery_disable);
  const isAnyOrderingAvailable = isPickupAvailable || isDeliveryAvailable;

  const pickupServiceCharge = Number(setting?.pickup_service_charge || 0);
  const deliveryServiceCharge = Number(setting?.delivery_service_charge || 0);
  const pickupServiceChargeEnabled = isTruthy(
    setting?.pickup_service_charge_enabled,
  );
  const deliveryServiceChargeEnabled = isTruthy(
    setting?.delivery_service_charge_enabled,
  );

  const isReservationDataReady =
    hasReservationParams &&
    reservationData &&
    String(reservationData?.id) === String(reservationId);

  const formatTimeAPPM = useCallback((timeStr: string) => {
    if (!timeStr) return "-";
    const [hours, minutes] = timeStr.split(":");
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }, []);

  const filteredCartItems = useMemo(() => {
    if (!cartItems?.length) {
      return [];
    }

    if (type === "reservation") {
      return cartItems.filter((item: any) => item?.type === "reservation");
    }

    return cartItems.filter((item: any) => item?.type !== "reservation");
  }, [cartItems, type]);
  const { loading } = useSelector((state: any) => state.placeOrder);

  useEffect(() => {
    if (!hasReservationParams) {
      return;
    }

    dispatch(setLoading(true));
    getReservationDetails(reservationId, reservationKey)
      .then((data) => {
        console.log(data, "[Checkout Page] Fetched reservation details:");
        if (data) {
          dispatch(setReservationData(data));
        } else {
          dispatch(setError("Failed to load reservation details"));
        }
      })
      .catch((error) => {
        console.error("Error fetching reservation details:", error);
        dispatch(
          setError(error?.message || "Failed to load reservation details"),
        );
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  }, [dispatch, hasReservationParams, reservationId, reservationKey]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      doorNo: "",
      postcode: "",
      addr1: "",
      preOrder: false,
      pre_order_date_and_time: "",
      deliveryNote: "",
      deliveryType: "delivery",
      paymentMethod: "card",
      fulfillmentOption: "asap",
      fulfillmentTime: "",
    },
  });

  const { watch, setValue } = form;
  const deliveryType = watch("deliveryType");
  const paymentMethod = watch("paymentMethod");
  const fulfillmentOption = (watch("fulfillmentOption") ||
    "asap") as FulfillmentTimeOption;
  const fulfillmentTime = watch("fulfillmentTime") || "";

  const paymentOption = (
    deliveryType === "delivery"
      ? setting?.delivery_payment_option
      : setting?.pickup_payment_option
  )
    ?.trim()
    .toLowerCase() || "card_cash";

  const isCardAllowedBySetting =
    paymentOption === "card_only" || paymentOption === "card_cash";
  const isCashAllowedBySetting =
    paymentOption === "cash_only" || paymentOption === "card_cash";

  const canShowCard = isCardAllowedBySetting;
  const canShowCash = isCashAllowedBySetting;
  const showCashCardNote =
    deliveryType === "pickup"
      ? isTruthy(setting?.pickup_allow_note)
      : deliveryType === "delivery"
        ? isTruthy(setting?.delivery_allow_note)
        : false;

  // Tips are only for pickup and delivery, never for reservation
  const isReservationCheckout = type === "reservation" || hasReservationParams;
  const isTipsAllowed =
    !isReservationCheckout &&
    (deliveryType === "pickup"
      ? isTruthy(setting?.pickup_allow_tips)
      : deliveryType === "delivery"
        ? isTruthy(setting?.delivery_allow_tips)
        : false);

  useEffect(() => {
    if (!canShowCard && paymentMethod === "card" && canShowCash) {
      setValue("paymentMethod", "cash");
    } else if (!canShowCash && paymentMethod === "cash" && canShowCard) {
      setValue("paymentMethod", "card");
    }
  }, [canShowCard, canShowCash, paymentMethod, setValue]);

  useEffect(() => {
    setCheckoutStep(1);
    setDiscountQuote(null);
    setDiscount(0);
    setAppliedVoucher(null);
    setTipsState(INITIAL_TIPS_STATE);
  }, [deliveryType]);

  useEffect(() => {
    if (!setting) return;
    if (!isDeliveryAvailable && isPickupAvailable && deliveryType === "delivery") {
      setValue("deliveryType", "pickup");
    } else if (!isPickupAvailable && isDeliveryAvailable && deliveryType === "pickup") {
      setValue("deliveryType", "delivery");
    }
  }, [isDeliveryAvailable, isPickupAvailable, deliveryType, setValue, setting]);

  const deliveryCharge = useMemo(() => {
    if (deliveryType !== "delivery") return 0;
    if (
      discountQuote &&
      discountQuote.delivery_fee !== undefined &&
      discountQuote.delivery_fee !== null
    ) {
      const fee = Number(discountQuote.delivery_fee);
      return Number.isFinite(fee) ? fee : 0;
    }
    if (!deliveryQuote) return 0;
    const fee = Number(deliveryQuote.delivery_fee ?? 0);
    return Number.isFinite(fee) ? fee : 0;
  }, [deliveryType, deliveryQuote, discountQuote]);

  const effectiveServiceCharge = useMemo(() => {
    if (
      discountQuote &&
      discountQuote.service_charge !== undefined &&
      discountQuote.service_charge !== null
    ) {
      const apiServiceCharge = Number(discountQuote.service_charge);
      return Number.isFinite(apiServiceCharge) && apiServiceCharge > 0
        ? apiServiceCharge
        : 0;
    }
    if (deliveryType === "pickup") {
      return pickupServiceChargeEnabled && pickupServiceCharge > 0
        ? pickupServiceCharge
        : 0;
    } else if (deliveryType === "delivery") {
      if (
        deliveryQuote &&
        deliveryQuote.service_charge !== undefined &&
        deliveryQuote.service_charge !== null
      ) {
        const apiServiceCharge = Number(deliveryQuote.service_charge);
        return Number.isFinite(apiServiceCharge) && apiServiceCharge > 0
          ? apiServiceCharge
          : 0;
      }
      return deliveryServiceChargeEnabled && deliveryServiceCharge > 0
        ? deliveryServiceCharge
        : 0;
    }
    return 0;
  }, [
    deliveryType,
    deliveryQuote,
    discountQuote,
    pickupServiceChargeEnabled,
    pickupServiceCharge,
    deliveryServiceChargeEnabled,
    deliveryServiceCharge,
  ]);

  const fulfillmentLeadMinutes = useMemo(() => {
    if (deliveryType === "pickup") {
      return readPositiveMinutes([setting?.pickup_time], 30);
    }

    return readPositiveMinutes(
      [
        setting?.delivery_time,
        setting?.delivery_cooking_time,
        setting?.cooking_time,
      ],
      45,
    );
  }, [deliveryType, setting]);

  const [vatData, setVatData] = useState<{
    is_vat_enabled: boolean;
    type: "inclusive" | "exclusive";
  }>({
    is_vat_enabled: false,
    type: "exclusive",
  });

  const fetchVatRates = useCallback(async () => {
    try {
      const res = await getVatRates();
      if (res?.status === "success") {
        setVatData({
          is_vat_enabled: res?.data?.vat_setting?.is_vat_enabled,
          type: res?.data?.vat_setting?.type as "inclusive" | "exclusive",
        });
      }
    } catch (error) {
      console.error("Failed to fetch VAT rates:", error);
    }
  }, []);

  useEffect(() => {
    if (isOrderPlacedRef.current || showSuccessModal || placedOrderData) {
      return;
    }
    if (filteredCartItems.length === 0) {
      router.push("/menu");
      return;
    }
    fetchVatRates();
  }, [
    filteredCartItems.length,
    router,
    fetchVatRates,
    showSuccessModal,
    placedOrderData,
  ]);

  const totalPrice = useMemo(() => {
    return filteredCartItems.reduce((total: number, item: any) => {
      return total + (item.price * item.quantity || 0);
    }, 0);
  }, [filteredCartItems]);

  // Calculate VAT for individual item
  const calculateItemVAT = useCallback(
    (item: any) => {
      if (!vatData.is_vat_enabled || !item?.main_item?.vat) {
        return {
          itemAmount: item?.price * item?.quantity,
          vatAmount: 0,
          totalWithVat: item?.price * item?.quantity,
        };
      }

      const itemAmount = item?.price * item?.quantity;
      const vatResult = calculateVAT(
        itemAmount,
        item?.main_item?.vat,
        vatData.type,
      );
      return {
        itemAmount: vatResult.net,
        vatAmount: vatResult.vatAmount,
        totalWithVat: vatResult.totalWithVAT,
      };
    },
    [vatData],
  );

  // Calculate total VAT for all items
  const calculateTotalVAT = useCallback(() => {
    const finalTotal = parseFloat(totalPrice.toFixed(2));

    if (!vatData.is_vat_enabled) {
      return {
        subtotal: finalTotal,
        totalVatAmount: 0,
        finalTotal: finalTotal,
      };
    }

    if (vatData.type === "inclusive") {
      let subtotalRaw = 0;

      filteredCartItems?.forEach((item: any) => {
        const itemAmount = item?.price * item?.quantity;
        const vatRate = item?.main_item?.vat || 0;

        if (vatRate > 0) {
          // Reverse calculate net from inclusive price
          const net = itemAmount / (1 + vatRate / 100);
          subtotalRaw += net;
        } else {
          // No VAT, so net = item amount
          subtotalRaw += itemAmount;
        }
      });

      const subtotal = parseFloat(subtotalRaw.toFixed(2));
      const totalVatAmount = parseFloat((finalTotal - subtotal).toFixed(2));

      return {
        subtotal,
        totalVatAmount,
        finalTotal,
      };
    }
    let subtotalRaw = 0;
    let totalVatRaw = 0;

    filteredCartItems?.forEach((item: any) => {
      const itemVat = calculateItemVAT(item);
      subtotalRaw += itemVat.itemAmount;
      totalVatRaw += itemVat.vatAmount;
    });

    const subtotal = parseFloat(subtotalRaw.toFixed(2));
    const totalVatAmount = parseFloat(totalVatRaw.toFixed(2));
    const exclusiveFinalTotal = parseFloat(
      (subtotal + totalVatAmount).toFixed(2),
    );

    return {
      subtotal,
      totalVatAmount,
      finalTotal: exclusiveFinalTotal,
    };
  }, [totalPrice, vatData, filteredCartItems]);

  const vatBreakdown = useMemo(() => {
    return calculateTotalVAT();
  }, [calculateTotalVAT]);

  const autoDiscountAmount = useMemo(() => {
    if (appliedVoucher || !autoDiscountOffer || type !== "online-order") return 0;
    const threshold = Number(autoDiscountOffer.spend_threshold || 0);
    if (totalPrice >= threshold) {
      if (autoDiscountOffer.discount_type === "percentage") {
        return totalPrice * (Number(autoDiscountOffer.discount_value || 0) / 100);
      } else {
        return Math.min(totalPrice, Number(autoDiscountOffer.discount_value || 0));
      }
    }
    return 0;
  }, [appliedVoucher, autoDiscountOffer, totalPrice, type]);

  const onlineDiscountAmount = appliedVoucher
    ? Number(discountQuote?.online_discount_amount || 0)
    : 0;
  const appliedDiscountAmount = appliedVoucher ? discount : autoDiscountAmount;
  const effectiveDiscount = appliedVoucher
    ? parseFloat(
        (Number(appliedDiscountAmount || 0) + onlineDiscountAmount).toFixed(2),
      )
    : autoDiscountAmount;

  // Use backend-calculated quote values (discountQuote > deliveryQuote > frontend fallback)
  const effectiveVatBreakdown = useMemo(() => {
    const activeQuote =
      deliveryType === "delivery"
        ? discountQuote || deliveryQuote
        : null;

    let base = vatBreakdown;
    if (activeQuote) {
      // Delivery path: keep API quote behavior unchanged
      const apiOrderTotal = Number(
        activeQuote.order_total ?? deliveryQuote?.order_total ?? totalPrice,
      );
      const safeSubtotal = Number.isFinite(apiOrderTotal)
        ? parseFloat(apiOrderTotal.toFixed(2))
        : parseFloat(totalPrice.toFixed(2));
      const apiVat = Number(
        activeQuote.total_vat ?? deliveryQuote?.total_vat ?? 0,
      );
      const safeVat = Number.isFinite(apiVat)
        ? parseFloat(apiVat.toFixed(2))
        : 0;
      const apiVatType = (
        activeQuote.vat_type ||
        deliveryQuote?.vat_type ||
        "inclusive"
      )
        .trim()
        .toLowerCase();
      const finalTotal =
        apiVatType === "exclusive"
          ? parseFloat((safeSubtotal + safeVat).toFixed(2))
          : safeSubtotal;

      base = {
        subtotal: safeSubtotal,
        totalVatAmount: safeVat,
        finalTotal,
      };
    } else if (discountQuote && deliveryType === "pickup") {
      const apiOrderTotal = Number(discountQuote.order_total ?? totalPrice);
      const safeSubtotal = Number.isFinite(apiOrderTotal)
        ? parseFloat(apiOrderTotal.toFixed(2))
        : parseFloat(totalPrice.toFixed(2));
      base = {
        subtotal: safeSubtotal,
        totalVatAmount: Number(discountQuote.total_vat ?? 0),
        finalTotal:
          String(discountQuote.vat_type || "")
            .trim()
            .toLowerCase() === "exclusive"
            ? parseFloat(
                (
                  safeSubtotal + Number(discountQuote.total_vat ?? 0)
                ).toFixed(2),
              )
            : safeSubtotal,
      };
    }

    // Pickup: VAT on (subtotal + online ordering fee - discount)
    return applyPickupServiceChargeVat(base, {
      deliveryType,
      serviceCharge: effectiveServiceCharge,
      discount: effectiveDiscount,
      isVatEnabled: vatData.is_vat_enabled,
      items: filteredCartItems,
    });
  }, [
    deliveryType,
    deliveryQuote,
    discountQuote,
    effectiveDiscount,
    effectiveServiceCharge,
    filteredCartItems,
    totalPrice,
    vatBreakdown,
    vatData.is_vat_enabled,
  ]);

  const tipsAmount = isTipsAllowed
    ? getTipsAmount(
        tipsState,
        Number(effectiveVatBreakdown?.subtotal ?? totalPrice ?? 0),
      )
    : 0;

  const effectiveVatData = useMemo(() => {
    const activeQuote = discountQuote || (deliveryType === "delivery" ? deliveryQuote : null);
    if (activeQuote) {
      const apiVat = Number(
        activeQuote.total_vat ?? deliveryQuote?.total_vat ?? 0,
      );
      return {
        is_vat_enabled:
          (Number.isFinite(apiVat) && apiVat > 0) || vatData.is_vat_enabled,
        type: (
          activeQuote.vat_type ||
          deliveryQuote?.vat_type ||
          vatData.type ||
          "inclusive"
        )
          .trim()
          .toLowerCase(),
      };
    }

    return vatData;
  }, [deliveryType, deliveryQuote, discountQuote, vatData]);


  console.log(filteredCartItems);

  const itemsPayload = useMemo(() => {
    return filteredCartItems?.map((item: any) => ({
      id: item?.id,
      menu_item_id:
        item?.main_item?.menu_item_id || item?.menu_item_id || item?.id,
      quantity: item?.quantity,
      price: item?.price,
      selectedVariant:
        item?.selectedVariant || item?.main_item?.selectedVariant?.id || null,
      ingredients: item?.ingredients || [],
      allergens: item?.allergens || [],
      extraBases: item?.extraBases?.map((base: any) => base?.id) || [],
      extraToppings:
        item?.extraToppings?.map((topping: any) => topping?.id) || [],
      extraSauces: item?.extraSauces?.map((sauce: any) => sauce?.id) || [],
      extraSalads: item?.extraSalads?.map((salad: any) => salad?.id) || [],
      extraAddon: item?.extraAddon?.map((addon: any) => addon?.id) || [],
      extraCrusts: item?.extraCrusts?.map((crust: any) => crust?.id) || [],
      modifiers:
        item?.modifiers?.map((modifier: any) => ({
          preFix: modifier?.preFix,
          id: modifier?.id,
        })) || [],
      add_ons:
        item?.add_ons?.map((addon: any) => ({
          canceled: addon?.canceled,
          id: addon?.id,
        })) || [],
      toppings:
        item?.toppings?.map((topping: any) => ({
          canceled: topping?.canceled,
          id: topping?.id,
        })) || [],
      sauces:
        item?.sauces?.map((sauce: any) => ({
          canceled: sauce?.canceled,
          id: sauce?.id,
        })) || [],
      salads:
        item?.salads?.map((salad: any) => ({
          canceled: salad?.canceled,
          id: salad?.id,
        })) || [],
      bases:
        item?.bases?.map((base: any) => ({
          canceled: base?.canceled,
          id: base?.id,
        })) || [],
      crusts:
        item?.crusts?.map((crust: any) => ({
          canceled: crust?.canceled,
          id: crust?.id,
        })) || [],
    }));
  }, [filteredCartItems]);

  const removeFilteredItemsFromCart = useCallback(() => {
    filteredCartItems?.forEach((item: any) => {
      const identifier = item?.uuid || item?.id;
      if (identifier) {
        dispatch(removeItem(identifier));
      }
    });
  }, [dispatch, filteredCartItems]);

  const onSubmit = useCallback(
    async (values: z.infer<typeof formSchema>) => {
      if (!values.preOrder) {
        const selectedTime = resolveFulfillmentDateTime(
          (values.fulfillmentOption || "asap") as FulfillmentTimeOption,
          values.fulfillmentTime,
          fulfillmentLeadMinutes,
        );
        if (!isValidSameDayFutureTime(selectedTime, fulfillmentLeadMinutes)) {
          const earliest = getEarliestFulfillmentTime(fulfillmentLeadMinutes);
          toast.error(
            (values.fulfillmentOption || "asap") === "custom"
              ? parseLocalDateTime(values.fulfillmentTime)
                ? `Please choose a time at or after ${formatTimeLabel(earliest)} today.`
                : "Please choose a time for today."
              : "Please choose an available pickup or delivery time.",
          );
          return;
        }
      }

      const customer: Record<string, any> = {
        full_name: values.fullName,
        number: values.phone,
        email: values.email,
      };

      const isDelivery = values.deliveryType === "delivery";
      const appliedDeliveryFee = isDelivery ? deliveryCharge : 0;
      const appliedDeliveryTotal = isDelivery
        ? Number(
            discountQuote?.delivery_total ??
              deliveryQuote?.delivery_total ??
              appliedDeliveryFee + effectiveServiceCharge,
          )
        : 0;
      const appliedDistanceMiles = isDelivery
        ? Number(deliveryQuote?.distance_miles ?? 0)
        : 0;
      const orderSubTotal = parseFloat(
        Number(effectiveVatBreakdown?.subtotal ?? totalPrice ?? 0).toFixed(2),
      );
      const orderTotalVat = parseFloat(
        Number(effectiveVatBreakdown?.totalVatAmount ?? 0).toFixed(2),
      );
      const orderPayableTotal =
        discountQuote?.grand_total !== undefined &&
        discountQuote?.grand_total !== null &&
        Number.isFinite(Number(discountQuote.grand_total))
          ? parseFloat(Math.max(0, Number(discountQuote.grand_total)).toFixed(2))
          : parseFloat(
              Math.max(
                0,
                (effectiveVatBreakdown?.finalTotal || 0) -
                  effectiveDiscount +
                  appliedDeliveryFee +
                  effectiveServiceCharge,
              ).toFixed(2),
            );

      const payload: any = {
        items: itemsPayload,
        loyalty_discount_code: appliedVoucher,
        OrderType: values.deliveryType,
        sub_total: orderSubTotal,
        total_vat: orderTotalVat,
        vat_type: effectiveVatData?.type || "inclusive",
        delivery_fee: appliedDeliveryFee,
        service_charge: effectiveServiceCharge,
        delivery_total: appliedDeliveryTotal,
        distance_miles: appliedDistanceMiles,
        discount_amount: parseFloat(Number(appliedDiscountAmount || 0).toFixed(2)),
        tips: tipsAmount,
        total: orderPayableTotal,
        source: typeof window !== "undefined" && localStorage.getItem("order_source") ? localStorage.getItem("order_source") : "website",
        stage: values.preOrder ? "pre_order" : "pending",
        customer,
        payment_method:
          values.deliveryType === "pickup"
            ? (values.paymentMethod === "card" ? "card" : "cash")
            : values.paymentMethod === "card"
              ? "card"
              : "cash_on_delivery",
        // Address goes for both delivery and pickup; only delivery validates it as required
        delivery: {
          door_no: values.doorNo || "",
          postal_code: values.postcode || "",
          address: values.addr1 || "",
          address_line_1: values.addr1 || "",
          city: "",
          state: "",
          deliveryNote: values.deliveryNote || "",
        },
      };

      if (values.preOrder) {
        payload.pre_order_date_and_time =
          values.pre_order_date_and_time || undefined;
      } else {
        const selectedTime = resolveFulfillmentDateTime(
          (values.fulfillmentOption || "asap") as FulfillmentTimeOption,
          values.fulfillmentTime,
          fulfillmentLeadMinutes,
        );
        payload.delivery.time_option =
          (values.fulfillmentOption || "asap") === "asap" ? "asap" : "custom";
        payload.delivery.requested_time = selectedTime
          ? toLocalDateTimeValue(selectedTime)
          : "";
      }
      console.log("Submitting Order:", payload);
      const res = await dispatch(
        placeOrder({
          orderData: payload,
          reservationId,
          reservationKey,
        }) as any,
      );

      if (placeOrder.fulfilled.match(res)) {
        const orderData = res.payload as any;

        if (
          orderData?.payment?.payment_method === "card" &&
          orderData?.pay_link_url
        ) {
          window.open(orderData.pay_link_url, "_blank");
          toast.info("Payment gateway opened. Please complete your payment.");
          removeFilteredItemsFromCart();
          setAppliedVoucher(null);
          setTipsState(INITIAL_TIPS_STATE);
          setDiscountQuote(null);
          localStorage.removeItem("order_source");
          return;
        }

        isOrderPlacedRef.current = true;
        setPlacedOrderData(
          withReadyTime(orderData, payload, fulfillmentLeadMinutes),
        );
        setShowSuccessModal(true);
        toast.success("Order placed successfully!");
        removeFilteredItemsFromCart();
        setAppliedVoucher(null);
        setTipsState(INITIAL_TIPS_STATE);
        setDiscountQuote(null);
        localStorage.removeItem("order_source");
      } else {
        const errorMessage =
          (res.payload as string) ||
          (res.error as any)?.message ||
          "Failed to place order";

        toast.error(errorMessage);
        return;
      }
    },
    [
      itemsPayload,
      dispatch,
      router,
      appliedVoucher,
      deliveryCharge,
      deliveryQuote,
      discountQuote,
      effectiveDiscount,
      effectiveServiceCharge,
      effectiveVatBreakdown,
      effectiveVatData,
      totalPrice,
      tipsAmount,
      removeFilteredItemsFromCart,
      reservationId,
      reservationKey,
      fulfillmentLeadMinutes,
    ],
  );

  const handleConfirmReservation = useCallback(async () => {
    const payload: any = {
      items: itemsPayload,
      reservation_id: reservationData?.id,
      OrderType: "table",
      source: typeof window !== "undefined" && localStorage.getItem("order_source") ? localStorage.getItem("order_source") : "website",
      stage: "pre_order",
      pre_order_date_and_time: `${reservationData?.reservation_date?.split("T")[0]}T${reservationData?.start_time}Z`,
      customer: {
        full_name: reservationData?.customer_name || "Guest",
        number: reservationData?.customer_phone || "",
        // email: "",
      },
      delivery: {
        postal_code: "",
        door_no: "",
        address_line_1: "",
        address_line_2: "",
        city: "",
        state: "",
        deliveryNote: reservationData?.note || "",
      },
      payment_method: "cash_on_delivery",
    };

    console.log("Confirming Reservation Order:", payload);
    const res = await dispatch(
      placeOrder({
        orderData: payload,
        reservationId,
        reservationKey,
      }) as any,
    );
    if (placeOrder.fulfilled.match(res)) {
      const orderData = res.payload as any;

      // Check if pay_link_url exists in response (for card payment with redirect)
      if (
        orderData?.payment?.payment_method === "card" &&
        orderData?.pay_link_url
      ) {
        // Open payment gateway in new blank tab
        window.open(orderData.pay_link_url, "_blank");
        toast.info("Payment gateway opened. Please complete your payment.");
        localStorage.removeItem("order_source");
        return;
      }

      isOrderPlacedRef.current = true;
      setPlacedOrderData(orderData);
      setShowSuccessModal(true);
      toast.success("Order confirmed successfully!");
      removeFilteredItemsFromCart();
      setAppliedVoucher(null);
      localStorage.removeItem("order_source");
    } else {
      const errorMessage =
        (res.payload as string) ||
        (res.error as any)?.message ||
        "Failed to place order";

      toast.error(errorMessage);
      return;
    }
  }, [
    itemsPayload,
    appliedVoucher,
    reservationData,
    dispatch,
    router,
    removeFilteredItemsFromCart,
    reservationId,
    reservationKey,
  ]);

  const handleGoBack = useCallback(() => router.back(), [router]);

  const applyDiscount = useCallback(async () => {
    if (applyingDiscount) return;
    const trimmedVoucherCode = voucherCode.trim();
    setApplyingDiscount(true);
    const isDelivery = deliveryType === "delivery";
    const appliedDeliveryFee = isDelivery ? deliveryCharge : 0;
    const payload = {
      loyalty_discount_code: trimmedVoucherCode,
      order_types: deliveryType,
      sub_total: parseFloat(
        Number(deliveryQuote?.order_total ?? totalPrice ?? 0).toFixed(2),
      ),
      delivery_fee: appliedDeliveryFee,
      service_charge: effectiveServiceCharge,
      total_vat: parseFloat(
        Number(deliveryQuote?.total_vat ?? effectiveVatBreakdown?.totalVatAmount ?? 0).toFixed(2),
      ),
      vat_type: deliveryQuote?.vat_type || effectiveVatData?.type || "inclusive",
      delivery_total: isDelivery
        ? Number(
            deliveryQuote?.delivery_total ??
              appliedDeliveryFee + effectiveServiceCharge,
          )
        : 0,
      distance_miles: isDelivery
        ? Number(deliveryQuote?.distance_miles ?? 0)
        : 0,
      postcode: isDelivery
        ? deliveryQuote?.postcode || form.getValues("postcode") || ""
        : "",
      items: itemsPayload,
    };
    try {
      const res = await getDiscount(payload);
      if (res?.status === "success") {
        toast.success(res?.message || "Discount applied successfully!");
        setDiscountQuote(res?.data || null);
        setDiscount(Number(res?.data?.discount_amount || 0));
        setAppliedVoucher(trimmedVoucherCode || null);
      } else {
        toast.error(res?.message || "Failed to apply discount");
      }
    } catch (error) {
      console.error("Error applying discount:", error);
      toast.error("An error occurred while applying the discount");
    } finally {
      setApplyingDiscount(false);
    }
  }, [
    applyingDiscount,
    deliveryCharge,
    deliveryQuote,
    deliveryType,
    effectiveServiceCharge,
    effectiveVatBreakdown?.totalVatAmount,
    effectiveVatData?.type,
    form,
    itemsPayload,
    totalPrice,
    voucherCode,
  ]);

  const fetchDeliveryCharge = useCallback(
    async (postcodeValue: string) => {
      const normalizedPostcode = postcodeValue
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "");
      const rawOrderTotal = Math.max(
        0,
        parseFloat((totalPrice || 0).toFixed(2)),
      );

      if (!normalizedPostcode) {
        setDeliveryQuote(null);
        return false;
      }

      setIsDeliveryChargeLoading(true);
      setDeliveryChargeError("");

      try {
        const res = await getDeliveryCharge({
          postcode: normalizedPostcode,
          order_total: rawOrderTotal.toFixed(2),
        });

        if (res?.status === "failure" || !res?.data) {
          const message =
            res?.message ||
            res?.errors?.postcode?.[0] ||
            "Delivery is not available for this postcode";
          setDeliveryQuote(null);
          setDeliveryChargeError(message);
          return false;
        }

        const quoteData = res.data;

        if (quoteData.deliverable === false) {
          const message =
            quoteData.message ||
            quoteData.reason ||
            res?.message ||
            "Delivery is not available for this postcode";
          setDeliveryQuote(null);
          setDeliveryChargeError(message);
          return false;
        }

        const minOrder = Number(quoteData.minimum_order ?? 0);
        const maxOrder = Number(quoteData.maximum_order ?? 0);
        const quoteOrderTotal = Number(quoteData.order_total ?? rawOrderTotal);

        if (Number.isFinite(minOrder) && minOrder > 0 && quoteOrderTotal < minOrder) {
          setDeliveryQuote(null);
          setDeliveryChargeError(
            `Minimum order for delivery to ${normalizedPostcode} is ${formatCurrency(minOrder)}.`,
          );
          return false;
        }

        if (Number.isFinite(maxOrder) && maxOrder > 0 && quoteOrderTotal > maxOrder) {
          setDeliveryQuote(null);
          setDeliveryChargeError(
            `Maximum order for delivery to ${normalizedPostcode} is ${formatCurrency(maxOrder)}.`,
          );
          return false;
        }

        setDeliveryQuote(quoteData);
        setDiscountQuote(null);
        setDiscount(0);
        setAppliedVoucher(null);
        return true;
      } catch (error: any) {
        const message = error?.message || "Failed to fetch delivery charge";
        setDeliveryQuote(null);
        setDeliveryChargeError(message);
        return false;
      } finally {
        setIsDeliveryChargeLoading(false);
      }
    },
    [totalPrice],
  );

  const handleContinue = useCallback(async () => {
    if (!isAnyOrderingAvailable) {
      toast.error("Online ordering is currently unavailable.");
      return;
    }

    if (deliveryType === "delivery" && !isDeliveryAvailable) {
      toast.error("Delivery is currently unavailable. Please choose Pickup.");
      return;
    }

    if (deliveryType === "pickup" && !isPickupAvailable) {
      toast.error("Pickup is currently unavailable. Please choose Delivery.");
      return;
    }

    const fieldsToValidate = ["fullName", "phone", "email"];

    if (deliveryType === "delivery") {
      fieldsToValidate.push("postcode", "doorNo", "addr1");
    } else {
      // For pickup, only validate postcode if user has entered it
      // Don't require it by default
    }

    if (form.getValues("preOrder")) {
      fieldsToValidate.push("pre_order_date_and_time");
    } else {
      const option = (form.getValues("fulfillmentOption") ||
        "asap") as FulfillmentTimeOption;
      const selectedTime = resolveFulfillmentDateTime(
        option,
        form.getValues("fulfillmentTime"),
        fulfillmentLeadMinutes,
      );
      if (!isValidSameDayFutureTime(selectedTime, fulfillmentLeadMinutes)) {
        const earliest = getEarliestFulfillmentTime(fulfillmentLeadMinutes);
        const customValue = form.getValues("fulfillmentTime");
        toast.error(
          option === "custom"
            ? parseLocalDateTime(customValue)
              ? `Please choose a time at or after ${formatTimeLabel(earliest)} today.`
              : "Please choose a time for today."
            : "Please choose an available pickup or delivery time.",
        );
        return;
      }
    }

    const isValid = await form.trigger(fieldsToValidate as any);
    if (isValid && deliveryType === "delivery") {
      const postcodeValue = form.getValues("postcode") || "";
      const chargeLoaded = await fetchDeliveryCharge(postcodeValue);
      if (!chargeLoaded) {
        return;
      }
    }

    if (isValid) {
      setCheckoutStep(2);
    }
  }, [
    deliveryType,
    fetchDeliveryCharge,
    form,
    fulfillmentLeadMinutes,
    isAnyOrderingAvailable,
    isDeliveryAvailable,
    isPickupAvailable,
  ]);

  const handleBackToDetails = useCallback(() => {
    setCheckoutStep(1);
    setDiscountQuote(null);
    setDiscount(0);
    setAppliedVoucher(null);
  }, []);

  useEffect(() => {
    if (checkoutStep !== 2) {
      if (deliveryType === "delivery") {
        setDeliveryChargeError("");
      } else {
        setDeliveryQuote(null);
      }
      return;
    }
    if (deliveryType !== "delivery") {
      setDeliveryQuote(null);
      setDeliveryChargeError("");
    }
  }, [checkoutStep, deliveryType]);

  const checkoutPayableAmount = useMemo(() => {
    if (
      discountQuote?.grand_total !== undefined &&
      discountQuote?.grand_total !== null &&
      Number.isFinite(Number(discountQuote.grand_total))
    ) {
      return Math.max(0, Number(discountQuote.grand_total)) + tipsAmount;
    }
    return (
      Math.max(
        0,
        (effectiveVatBreakdown?.finalTotal || 0) -
          effectiveDiscount +
          (deliveryType === "delivery" ? deliveryCharge : 0) +
          effectiveServiceCharge,
      ) + tipsAmount
    );
  }, [
    tipsAmount,
    deliveryCharge,
    deliveryType,
    discountQuote?.grand_total,
    effectiveDiscount,
    effectiveServiceCharge,
    effectiveVatBreakdown?.finalTotal,
  ]);

  return (
    <div className="min-h-screen mt-24 bg-background text-foreground font-sans py-8 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4">
          <div
            onClick={handleGoBack}
            className="inline-flex cursor-pointer items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Menu
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-serif text-cyellow mb-8 font-medium">
          Check out
        </h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {!isReservationDataReady && !hasReservationParams ? (
              <div className="max-w-4xl mx-auto space-y-8">
                {checkoutStep === 1 ? (
                  <>
                    {setting && !isAnyOrderingAvailable && (
                      <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-5 flex items-start gap-3.5">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-base mb-1">
                            Online Ordering Currently Unavailable
                          </h4>
                          <p className="text-sm opacity-90">
                            We are not accepting pickup or delivery orders right now. Please check back later or contact the restaurant.
                          </p>
                          {setting?.restaurant?.phone && (
                            <p className="text-sm mt-2 font-medium">
                              Call us:{" "}
                              <a
                                href={`tel:${setting.restaurant.phone}`}
                                className="underline hover:opacity-80"
                              >
                                {setting.restaurant.phone}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <DeliveryTypeTabs
                      deliveryType={deliveryType}
                      setValue={setValue}
                      isPickupAvailable={isPickupAvailable}
                      isDeliveryAvailable={isDeliveryAvailable}
                      pickupServiceCharge={pickupServiceCharge}
                      deliveryServiceCharge={deliveryServiceCharge}
                      pickupServiceChargeEnabled={pickupServiceChargeEnabled}
                      deliveryServiceChargeEnabled={deliveryServiceChargeEnabled}
                    />

                    <Card className="shadow-none">
                      <CardContent className="p-6">
                        <div className="flex gap-2 items-center">
                          <Checkbox
                            id="preOrder"
                            checked={!!form.watch("preOrder")}
                            onCheckedChange={(checked) =>
                              form.setValue("preOrder", Boolean(checked))
                            }
                          />
                          <Label
                            htmlFor="preOrder"
                            className="inline-flex items-center cursor-pointer text-sm text-muted-foreground peer-data-[state=checked]:text-foreground"
                          >
                            Pre-Order
                          </Label>
                        </div>

                        {form.watch("preOrder") && (
                          <div className="mt-4 space-y-2">
                            <FormField
                              control={form.control}
                              name="pre_order_date_and_time"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Select date & time
                                    <span className="text-red-500">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <PreorderDateTimePicker
                                      value={field.value}
                                      onChange={field.onChange}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {!form.watch("preOrder") && (
                      <FulfillmentTimeCard
                        deliveryType={deliveryType}
                        leadMinutes={fulfillmentLeadMinutes}
                        option={fulfillmentOption}
                        customTime={fulfillmentTime}
                        onOptionChange={(option) =>
                          setValue("fulfillmentOption", option)
                        }
                        onCustomTimeChange={(value) =>
                          setValue("fulfillmentTime", value)
                        }
                      />
                    )}

                    <Card className="shadow-none dark:bg-cblack">
                      <CardContent className="p-6 md:p-8">
                        <div className="flex items-center gap-2 mb-6 text-muted-foreground">
                          <MapPin className="w-5 h-5" />
                          <span className="text-lg font-normal">
                            {deliveryType === "delivery"
                              ? "Delivery Details"
                              : "Pickup Details"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="md:col-span-2 space-y-2">
                            <FormField
                              control={form.control}
                              name="fullName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Full Name
                                    <span className="text-red-500">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter full name"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <FormField
                              control={form.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Phone number
                                    <span className="text-red-500">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter Phone Number"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <FormField
                              control={form.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Email address
                                    <span className="text-red-500">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter email"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <FormField
                              control={form.control}
                              name="postcode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Post code
                                    {deliveryType === "delivery" && (
                                      <span className="text-red-500">*</span>
                                    )}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter postcode"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="space-y-2">
                            <FormField
                              control={form.control}
                              name="doorNo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Door No
                                    {deliveryType === "delivery" && (
                                      <span className="text-red-500">*</span>
                                    )}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter door no"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <FormField
                              control={form.control}
                              name="addr1"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Address
                                    {deliveryType === "delivery" && (
                                      <span className="text-red-500">*</span>
                                    )}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="Enter address"
                                      className="h-11"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <FormField
                              control={form.control}
                              name="deliveryNote"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-muted-foreground font-normal">
                                    Notes/Comments /Special Instruction
                                  </FormLabel>
                                  <FormControl>
                                    <Textarea
                                      placeholder="Enter notes, comments, or special instructions (optional)"
                                      className="min-h-24 resize-none"
                                      {...field}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {deliveryChargeError ? (
                      <p className="text-sm text-destructive">
                        {deliveryChargeError}
                      </p>
                    ) : null}

                    <div className="flex justify-end">
                      <Button
                        type="button"
                        onClick={handleContinue}
                        disabled={isDeliveryChargeLoading || (setting && !isAnyOrderingAvailable)}
                        className="w-full sm:w-48 h-12 bg-cyellow hover:bg-[#a6764b] text-white text-lg font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isDeliveryChargeLoading ? "Checking..." : "Continue"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleBackToDetails}
                      className="px-0 hover:bg-transparent text-muted-foreground hover:text-foreground"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Back
                    </Button>

                    <OrderSummary
                      cartItems={filteredCartItems}
                      vatBreakdown={effectiveVatBreakdown}
                      vatData={effectiveVatData}
                      paymentMethod={paymentMethod}
                      loading={loading}
                      discount={appliedDiscountAmount}
                      onApplyDiscount={applyDiscount}
                      voucherCode={voucherCode}
                      onVoucherChange={setVoucherCode}
                      tipsState={tipsState}
                      onTipsChange={isTipsAllowed ? setTipsState : undefined}
                      showVoucher={true}
                      showDiscount={true}
                      showDeliveryCharge={deliveryType === "delivery"}
                      deliveryCharge={deliveryCharge}
                      deliveryQuote={deliveryQuote}
                      grandTotalOverride={discountQuote?.grand_total ?? null}
                      serviceCharge={effectiveServiceCharge}
                      showServiceCharge={effectiveServiceCharge > 0}
                      deliveryType={deliveryType}
                      showPayButton={false}
                      appliedVoucher={appliedVoucher}
                      discountName={autoDiscountOffer?.name}
                      onlineDiscountAmount={onlineDiscountAmount}
                      applyingDiscount={applyingDiscount}
                    />

                    <PaymentDetails
                      form={form}
                      paymentMethod={paymentMethod}
                      deliveryType={deliveryType}
                      setValue={setValue}
                      hasPaymentProvider={hasPaymentProvider}
                      showCardPayment={canShowCard}
                      showCashPayment={canShowCash}
                      showCashCardNote={showCashCardNote}
                    />

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-cyellow hover:bg-[#a6764b] text-white text-lg font-medium rounded-md"
                    >
                      {paymentMethod === "card"
                        ? `Pay ${formatCurrency(checkoutPayableAmount)}`
                        : `Place Order • ${formatCurrency(checkoutPayableAmount)}`}
                    </Button>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-6">
                {reservationLoading ? (
                  <>
                    <ReservationDetailsSkeleton />
                    <OrderSummarySkeleton />
                  </>
                ) : isReservationDataReady ? (
                  <>
                    <Card className="shadow-none flex-1 h-fit">
                      <CardContent className="p-6">
                        <h3 className="text-lg font-medium text-foreground mb-4">
                          Reservation Details
                        </h3>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Customer Name</span>
                            <span className="text-foreground">
                              {reservationData?.customer_name || "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Customer Phone</span>
                            <span className="text-foreground">
                              {reservationData?.customer_phone || "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Reservation Date</span>
                            <span className="text-foreground">
                              {reservationData?.reservation_date
                                ? new Date(
                                    reservationData.reservation_date,
                                  ).toLocaleDateString()
                                : "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Start Time</span>
                            <span className="text-foreground">
                              {formatTimeAPPM(reservationData?.start_time)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>End Time</span>
                            <span className="text-foreground">
                              {formatTimeAPPM(reservationData?.end_time)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Guest</span>
                            <span className="text-foreground">
                              {reservationData?.guest ?? "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Note</span>
                            <span className="text-foreground text-right max-w-[60%]">
                              {reservationData?.note || "-"}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <div className="flex-1">
                      <OrderSummary
                        cartItems={filteredCartItems}
                        vatBreakdown={vatBreakdown}
                        vatData={vatData}
                        paymentMethod={paymentMethod}
                        loading={loading}
                        discount={appliedDiscountAmount}
                        onApplyDiscount={applyDiscount}
                        voucherCode={voucherCode}
                        onVoucherChange={setVoucherCode}
                        showVoucher={!isReservationDataReady}
                        showDiscount={!isReservationDataReady}
                        showDeliveryCharge={!isReservationDataReady}
                        showPayButton={true}
                        showAdvanceAmount={true}
                        advanceAmount={reservationData?.advance || 0}
                        confirmButtonText="Confirm"
                        onConfirm={handleConfirmReservation}
                        appliedVoucher={appliedVoucher}
                        discountName={autoDiscountOffer?.name}
                        onlineDiscountAmount={onlineDiscountAmount}
                        applyingDiscount={applyingDiscount}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <Card className="shadow-none flex-1 h-fit">
                      <CardContent className="p-6">
                        <h3 className="text-lg font-medium text-foreground mb-4">
                          Reservation Details
                        </h3>
                        <p className="text-sm text-destructive">
                          We could not load your reservation details. Please
                          refresh the page or open your reservation link again.
                        </p>
                      </CardContent>
                    </Card>
                    <div className="flex-1">
                      <OrderSummary
                        cartItems={filteredCartItems}
                        vatBreakdown={vatBreakdown}
                        vatData={vatData}
                        paymentMethod={paymentMethod}
                        loading={loading}
                        discount={0}
                        onApplyDiscount={applyDiscount}
                        voucherCode={voucherCode}
                        onVoucherChange={setVoucherCode}
                        showVoucher={false}
                        showDiscount={false}
                        showDeliveryCharge={false}
                        showPayButton={false}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </form>
        </Form>

        <OrderSuccessModal
          isOpen={showSuccessModal}
          orderData={placedOrderData}
          onClose={() => {
            setShowSuccessModal(false);
            setPlacedOrderData(null);
            router.push("/menu");
          }}
        />
      </div>
    </div>
  );
}
