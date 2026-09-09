"use client";
import React, { useMemo, useEffect, useState, useCallback, memo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { calculateVAT } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getDiscount } from "@/lib/api/place-order";
import { getDeliveryCharge } from "@/lib/api/delivery-charge";
import { getReservationDetails } from "@/lib/api/server-api";
import {
  clearReservationDetails,
  setError,
  setLoading,
  setReservationData,
} from "@/redux/slices/reservation-details-slice";
import { Skeleton } from "@/components/ui/skeleton";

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
      .email({ message: "Invalid email address" })
      .optional()
      .or(z.literal("")),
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
    onConfirm,
    appliedVoucher = null,
    discountName = "",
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
    confirmButtonText?: string;
    onConfirm?: () => Promise<void> | (() => void);
    appliedVoucher?: string | null;
    discountName?: string;
  }) => {
    return (
      <div className="bg-card dark:bg-cblack rounded-lg overflow-hidden shadow-sm border border-border">
        {/* Header */}
        <div className="bg-card border-b border-border/50 p-6 text-foreground">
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
                    £{item?.price} × {item?.quantity} = £
                    {(item?.price * item?.quantity).toFixed(2)}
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
                  />
                  <Button
                    type="button"
                    className="h-11 px-6 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
                    onClick={onApplyDiscount}
                  >
                    Apply
                  </Button>
                </div>
              </div>

              <Separator />
            </>
          )}

          {/* Price Breakdown */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between text-muted-foreground">
              <span>Sub total</span>
              <span className="font-medium text-foreground">
                £{vatBreakdown?.subtotal.toFixed(2)}
              </span>
            </div>

            {vatData?.is_vat_enabled && (
              <div className="flex justify-between text-muted-foreground">
                <span>VAT </span>
                <span className="font-medium text-foreground">
                  £{vatBreakdown?.totalVatAmount.toFixed(2)}
                </span>
              </div>
            )}
            {showDiscount && (
              <div className="space-y-1">
                <div className="flex justify-between items-center text-muted-foreground">
                  <span>Discount</span>
                  <span className={cn(
                    "font-medium",
                    discount > 0 
                      ? "text-emerald-600 dark:text-emerald-400 font-bold" 
                      : "text-foreground"
                  )}>
                    {discount > 0 ? `- £ ${discount.toFixed(2)}` : `£ ${discount.toFixed(2)}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-end">
                    <span className="text-[10px] sm:text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-1.5 animate-pulse">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                      {appliedVoucher ? `Voucher: ${appliedVoucher}` : `${discountName || "Auto Discount"} Applied`}
                    </span>
                  </div>
                )}
              </div>
            )}
            {showDeliveryCharge && (
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Charge</span>
                <span className="font-medium text-foreground">
                  £ {Number(deliveryCharge || 0).toFixed(2)}
                </span>
              </div>
            )}
            {showAdvanceAmount && (
              <div className="flex justify-between text-muted-foreground">
                <span>Advance Amount</span>
                <span className="font-medium text-foreground">
                  - £ {Number(advanceAmount || 0).toFixed(2)}
                </span>
              </div>
            )}
            {showAdvanceAmount && (
              <div className="flex justify-between text-muted-foreground">
                <span>Total Amount</span>
                <span className="font-medium text-foreground">
                  £{" "}
                  {Number(
                    vatBreakdown?.finalTotal +
                      (showDeliveryCharge ? deliveryCharge : 0) -
                      (advanceAmount || 0),
                  ).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Pay Button */}
          {showPayButton && (
            <Button
              type={onConfirm ? "button" : "submit"}
              onClick={onConfirm ? onConfirm : undefined}
              disabled={loading}
              className="w-full h-12 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold text-lg font-medium rounded-md mt-4"
            >
              {confirmButtonText ||
                (paymentMethod === "card"
                  ? (() => {
                      const baseTotal = vatBreakdown?.finalTotal || 0;
                      const advance = showAdvanceAmount
                        ? advanceAmount || 0
                        : 0;
                      const payable = Math.max(
                        0,
                        baseTotal -
                          (discount || 0) +
                          (showDeliveryCharge ? deliveryCharge : 0) -
                          advance,
                      );
                      return `Pay £ ${payable.toFixed(2)}`;
                    })()
                  : `Place Order`)}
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
  ({ deliveryType, setValue }: { deliveryType: string; setValue: any }) => {
    const handlePickup = useCallback(
      () => setValue("deliveryType", "pickup"),
      [setValue],
    );
    const handleDelivery = useCallback(
      () => setValue("deliveryType", "delivery"),
      [setValue],
    );

    return (
      <div className="grid grid-cols-2 gap-4">
        <Button
          type="button"
          variant={deliveryType === "pickup" ? "default" : "secondary"}
          className={cn(
            "w-full h-12 rounded-sm font-medium",
            deliveryType === "pickup"
              ? "bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
              : "bg-muted text-muted-foreground hover:bg-muted/80",
          )}
          onClick={handlePickup}
        >
          Pickup
        </Button>
        <Button
          type="button"
          variant={deliveryType === "delivery" ? "default" : "secondary"}
          className={cn(
            "w-full h-12 rounded-sm font-medium",
            deliveryType === "delivery"
              ? "bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
              : "bg-muted text-muted-foreground hover:bg-muted/80",
          )}
          onClick={handleDelivery}
        >
          Delivery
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
  }: {
    form: any;
    paymentMethod: string;
    setValue: any;
    deliveryType: string;
    hasPaymentProvider?: boolean;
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card Payment - Selected */}
            {hasPaymentProvider !== false && (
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

            {/* Cash on Delivery */}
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
                    {" "}
                    Cash on{" "}
                    {deliveryType === "delivery" ? "Delivery" : "Pickup"}
                  </span>
                )}
              </span>
            </div>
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
      <div className="bg-card border-b border-border/50 p-6">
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
  const [voucherCode, setVoucherCode] = useState<string>("");
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(null);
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
  const [deliveryCharge, setDeliveryCharge] = useState<number>(0);
  const [deliveryChargeError, setDeliveryChargeError] = useState<string>("");
  const [isDeliveryChargeLoading, setIsDeliveryChargeLoading] = useState(false);
  const { items: cartItems } = useSelector((state: any) => state.cart);
  const { data: reservationData, loading: reservationLoading } = useSelector(
    (state: any) => state.reservationDetails,
  );
  const { restaurantSettings } = useSelector((state: any) => state.allSettings);
  const hasPaymentProvider = restaurantSettings?.has_payment_provider !== false;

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

    return cartItems.filter((item: any) => item?.type === "online-order");
  }, [cartItems, type]);
  const { loading } = useSelector((state: any) => state.placeOrder);

  useEffect(() => {
    if (!hasReservationParams) {
      return;
    }

    dispatch(clearReservationDetails());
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
    },
  });

  const { watch, setValue } = form;
  const deliveryType = watch("deliveryType");
  const paymentMethod = watch("paymentMethod");

  useEffect(() => {
    setCheckoutStep(1);
    if (!hasPaymentProvider && paymentMethod === "card") {
      setValue("paymentMethod", "cash");
    }
  }, [deliveryType, hasPaymentProvider, paymentMethod, setValue]);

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
    if (filteredCartItems.length === 0) {
      router.push("/menu");
      return;
    }
    fetchVatRates();
  }, [filteredCartItems.length, router, fetchVatRates]);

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

  const effectiveDiscount = appliedVoucher ? discount : autoDiscountAmount;


  console.log(filteredCartItems);

  const itemsPayload = useMemo(() => {
    return filteredCartItems?.map((item: any) => ({
      id: item?.id,
      menu_item_id: item?.menu_item_id,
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
      const customer: Record<string, any> = {
        full_name: values.fullName,
        number: values.phone,
      };

      if (values.email) {
        customer.email = values.email;
      }

      const payload: any = {
        items: itemsPayload,
        loyalty_discount_code: appliedVoucher,
        OrderType: values.deliveryType,
        source: typeof window !== "undefined" && localStorage.getItem("order_source") ? localStorage.getItem("order_source") : "website",
        stage: values.preOrder ? "pre_order" : "pending",
        customer,
        payment_method:
          values.deliveryType === "pickup"
            ? (values.paymentMethod === "card" ? "card" : "cash")
            : values.paymentMethod === "card"
              ? "card"
              : "cash_on_delivery",
      };

      if (values.deliveryType === "delivery") {
        payload.delivery = {
          door_no: values.doorNo,
          postal_code: values.postcode,
          address: values.addr1,
          address_line_1: values.addr1,
          city: "",
          state: "",
          deliveryNote: values.deliveryNote || "",
        };
      }

      if (values.preOrder) {
        payload.pre_order_date_and_time =
          values.pre_order_date_and_time || undefined;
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
          localStorage.removeItem("order_source");
          return;
        }

        toast.success("Order placed successfully!");
        removeFilteredItemsFromCart();
        setAppliedVoucher(null);
        localStorage.removeItem("order_source");
        router.push("/menu");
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
      removeFilteredItemsFromCart,
      reservationId,
      reservationKey,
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

      toast.success("Order confirmed successfully!");
      removeFilteredItemsFromCart();
      setAppliedVoucher(null);
      localStorage.removeItem("order_source");
      router.push("/menu");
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
    const payload = {
      loyalty_discount_code: voucherCode,
      order_types: deliveryType,
      sub_total: vatBreakdown?.subtotal,
    };
    try {
      const res = await getDiscount(payload);
      if (res?.status === "success") {
        toast.success("Discount applied successfully!");
        setDiscount(res?.data?.discount_amount || 0);
        setAppliedVoucher(voucherCode || null);
      } else {
        toast.error(res?.message || "Failed to apply discount");
      }
    } catch (error) {
      console.error("Error applying discount:", error);
      toast.error("An error occurred while applying the discount");
    }
  }, [deliveryType, vatBreakdown?.subtotal, voucherCode]);

  const fetchDeliveryCharge = useCallback(
    async (postcodeValue: string) => {
      const normalizedPostcode = postcodeValue
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "");
      const subtotal = Math.max(
        0,
        parseFloat((vatBreakdown?.subtotal || 0).toFixed(2)),
      );

      if (!normalizedPostcode) {
        setDeliveryCharge(0);
        return false;
      }

      setIsDeliveryChargeLoading(true);
      setDeliveryChargeError("");

      try {
        const data = await getDeliveryCharge({
          postcode: normalizedPostcode,
          order_total: subtotal.toFixed(2),
        });

        if (data?.status === "failure") {
          const message =
            data?.message ||
            data?.errors?.postcode?.[0] ||
            "Delivery is not available for this postcode";
          setDeliveryCharge(0);
          setDeliveryChargeError(message);
          return false;
        }

        const quote = Number(
          data?.data?.delivery_fee ??
            data?.data?.delivery ??
            data?.data?.delivery_charge ??
            0,
        );
        setDeliveryCharge(Number.isFinite(quote) ? quote : 0);
        return true;
      } catch (error: any) {
        const message = error?.message || "Failed to fetch delivery charge";
        setDeliveryCharge(0);
        setDeliveryChargeError(message);
        return false;
      } finally {
        setIsDeliveryChargeLoading(false);
      }
    },
    [vatBreakdown?.subtotal],
  );

  const handleContinue = useCallback(async () => {
    const fieldsToValidate = ["fullName", "phone", "email"];

    if (deliveryType === "delivery") {
      fieldsToValidate.push("postcode", "doorNo", "addr1");
    } else {
      // For pickup, only validate postcode if user has entered it
      // Don't require it by default
    }

    if (form.getValues("preOrder")) {
      fieldsToValidate.push("pre_order_date_and_time");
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
  }, [deliveryType, fetchDeliveryCharge, form]);

  const handleBackToDetails = useCallback(() => {
    setCheckoutStep(1);
  }, []);

  useEffect(() => {
    if (checkoutStep !== 2) {
      if (deliveryType === "delivery") {
        setDeliveryChargeError("");
      }
      return;
    }
    if (deliveryType !== "delivery") {
      setDeliveryCharge(0);
      setDeliveryChargeError("");
    }
  }, [checkoutStep, deliveryType]);

  const checkoutPayableAmount = useMemo(() => {
    return Math.max(
      0,
      (vatBreakdown?.finalTotal || 0) -
        effectiveDiscount +
        (deliveryType === "delivery" ? deliveryCharge : 0),
    );
  }, [deliveryCharge, deliveryType, effectiveDiscount, vatBreakdown?.finalTotal]);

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
                    <DeliveryTypeTabs
                      deliveryType={deliveryType}
                      setValue={setValue}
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
                                    <Input
                                      type="datetime-local"
                                      className="h-11"
                                      {...field}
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

                          {deliveryType === "delivery" && (
                            <>
                              <div className="space-y-2">
                                <FormField
                                  control={form.control}
                                  name="doorNo"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-muted-foreground font-normal">
                                        Door No
                                        <span className="text-red-500">*</span>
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
                                        <span className="text-red-500">*</span>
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
                            </>
                          )}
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
                        disabled={isDeliveryChargeLoading}
                        className="w-full sm:w-48 h-12 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold text-lg font-medium rounded-md"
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
                      vatBreakdown={vatBreakdown}
                      vatData={vatData}
                      paymentMethod={paymentMethod}
                      loading={loading}
                      discount={effectiveDiscount}
                      onApplyDiscount={applyDiscount}
                      voucherCode={voucherCode}
                      onVoucherChange={setVoucherCode}
                      showVoucher={true}
                      showDiscount={true}
                      showDeliveryCharge={deliveryType === "delivery"}
                      deliveryCharge={deliveryCharge}
                      showPayButton={false}
                      appliedVoucher={appliedVoucher}
                      discountName={autoDiscountOffer?.name}
                    />

                    <PaymentDetails
                      form={form}
                      paymentMethod={paymentMethod}
                      deliveryType={deliveryType}
                      setValue={setValue}
                      hasPaymentProvider={hasPaymentProvider}
                    />

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold text-lg font-medium rounded-md"
                    >
                      {paymentMethod === "card"
                        ? `Pay £ ${checkoutPayableAmount.toFixed(2)}`
                        : "Place Order"}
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
                        discount={effectiveDiscount}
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
                      />
                    </div>
                  </>
                ) : (
                  <OrderSummary
                    cartItems={filteredCartItems}
                    vatBreakdown={vatBreakdown}
                    vatData={vatData}
                    paymentMethod={paymentMethod}
                    loading={loading}
                    discount={effectiveDiscount}
                    onApplyDiscount={applyDiscount}
                    voucherCode={voucherCode}
                    onVoucherChange={setVoucherCode}
                    showVoucher={!isReservationDataReady}
                    showDiscount={!isReservationDataReady}
                    showDeliveryCharge={!isReservationDataReady}
                    showPayButton={!isReservationDataReady}
                    appliedVoucher={appliedVoucher}
                    discountName={autoDiscountOffer?.name}
                  />
                )}
              </div>
            )}
          </form>
        </Form>
      </div>
    </div>
  );
}
