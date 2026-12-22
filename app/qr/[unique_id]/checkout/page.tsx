"use client";

import React, { useEffect, useState, useMemo, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2,
  ShoppingBag,
  Bike,
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  Package,
  Download,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useDispatch, useSelector } from "react-redux";
import { placeOrder } from "@/redux/slices/place-order-slice";
import { fetchWebsiteConfig } from "@/redux/slices/all-settings-slice";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { OrderSuccessModal } from "@/components/checkout/order-success-modal";

// ─── Types ───────────────────────────────────────────────────────────────
interface QrItem {
  id: number;
  item_id: number;
  item_type: string;
  item_name: string;
  variant_id: number;
  file_manager_id: number;
  file_manager_url: string;
  quantity: number;
  price: string;
  in_price: string;
  out_price: string;
  final_price: string;
  variant: {
    id: number;
    name: string;
    additional_price: string | null;
  };
}

interface QrData {
  id: number;
  restaurant_id: number;
  client_id: number;
  name: string;
  unique_id: string;
  description: string;
  price: string;
  discount_price: string;
  status: string;
  items: QrItem[];
}

// ─── Form Schema ─────────────────────────────────────────────────────────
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
          message: "Address is required for delivery",
        });
      }
    }
  });

// ─── Checkout Page ──────────────────────────────────────────────────────
export default function QrCheckoutPage({
  params,
}: {
  params: Promise<{ unique_id: string }>;
}) {
  const { unique_id } = use(params);
  const router = useRouter();
  const dispatch = useDispatch();
  const [qrData, setQrData] = useState<QrData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { loading: orderLoading } = useSelector(
    (state: any) => state.placeOrder
  );
  const { config, restaurantSettings } = useSelector(
    (state: any) => state.allSettings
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
    setting?.pickup_service_charge_enabled
  );
  const deliveryServiceChargeEnabled = isTruthy(
    setting?.delivery_service_charge_enabled
  );
  
  const [successOrderData, setSuccessOrderData] = useState<any>(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // Clear receipt_token and online_order_id from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("receipt_token");
      localStorage.removeItem("online_order_id");
      localStorage.setItem("qr_unique_id", unique_id);
    }
  }, []);

  // Load QR data from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem(`qr_order_${unique_id}`);
    if (stored) {
      try {
        setQrData(JSON.parse(stored));
      } catch {
        router.push(`/qr/${unique_id}`);
        return;
      }
    } else {
      router.push(`/qr/${unique_id}`);
      return;
    }
    setIsLoading(false);
  }, [unique_id, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      doorNo: "",
      postcode: "",
      addr1: "",
      deliveryNote: "",
      deliveryType: "pickup",
      paymentMethod: "card",
    },
  });

  const { watch, setValue } = form;
  const deliveryType = watch("deliveryType");
  const paymentMethod = watch("paymentMethod");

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

  useEffect(() => {
    if (!canShowCard && paymentMethod === "card" && canShowCash) {
      setValue("paymentMethod", "cash");
    } else if (!canShowCash && paymentMethod === "cash" && canShowCard) {
      setValue("paymentMethod", "card");
    }
  }, [canShowCard, canShowCash, paymentMethod, setValue]);

  useEffect(() => {
    if (!setting) return;
    if (!isDeliveryAvailable && isPickupAvailable && deliveryType === "delivery") {
      setValue("deliveryType", "pickup");
    } else if (!isPickupAvailable && isDeliveryAvailable && deliveryType === "pickup") {
      setValue("deliveryType", "delivery");
    }
  }, [isDeliveryAvailable, isPickupAvailable, deliveryType, setValue, setting]);

  const effectiveServiceCharge = useMemo(() => {
    if (deliveryType === "pickup") {
      return pickupServiceChargeEnabled && pickupServiceCharge > 0
        ? pickupServiceCharge
        : 0;
    } else if (deliveryType === "delivery") {
      return deliveryServiceChargeEnabled && deliveryServiceCharge > 0
        ? deliveryServiceCharge
        : 0;
    }
    return 0;
  }, [
    deliveryType,
    pickupServiceChargeEnabled,
    pickupServiceCharge,
    deliveryServiceChargeEnabled,
    deliveryServiceCharge,
  ]);

  // Calculate prices
  const priceInfo = useMemo(() => {
    if (!qrData) return { subtotal: 0, total: 0, savings: 0, serviceCharge: 0 };
    const subtotal = parseFloat(qrData.price);
    const totalWithoutSC = parseFloat(qrData.discount_price);
    const savings = subtotal - totalWithoutSC;
    const total = totalWithoutSC + effectiveServiceCharge;
    return { subtotal, total, savings, serviceCharge: effectiveServiceCharge };
  }, [qrData, effectiveServiceCharge]);

  // Build order payload
  const onSubmit = useCallback(
    async (values: z.infer<typeof formSchema>) => {
      if (!qrData) return;

      if (typeof window !== "undefined") {
        localStorage.removeItem("receipt_token");
        localStorage.removeItem("online_order_id");
      }

      const customer: Record<string, any> = {
        full_name: values.fullName,
        number: values.phone,
      };

      if (values.email) {
        customer.email = values.email;
      }

      if (!isAnyOrderingAvailable) {
        toast.error("Online ordering is currently unavailable.");
        return;
      }

      if (values.deliveryType === "delivery" && !isDeliveryAvailable) {
        toast.error("Delivery is currently unavailable. Please choose Pickup.");
        return;
      }

      if (values.deliveryType === "pickup" && !isPickupAvailable) {
        toast.error("Pickup is currently unavailable. Please choose Delivery.");
        return;
      }

      const payload: any = {
        OrderType: values.deliveryType,
        service_charge: effectiveServiceCharge,
        source: typeof window !== "undefined" && localStorage.getItem("order_source") ? localStorage.getItem("order_source") : "smart_qr_code",
        payment_method:
          values.deliveryType === "pickup"
            ? values.paymentMethod === "card"
              ? "card"
              : "cash"
            : values.paymentMethod === "card"
              ? "card"
              : "cash_on_delivery",
        customer,
        unique_id,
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

      const res = await dispatch(
        placeOrder({
          orderData: payload,
        }) as any
      );

      if (placeOrder.fulfilled.match(res)) {
        const orderData = res.payload as any;

        const actualOrderData = orderData?.data || orderData;
        const token = actualOrderData?.online_order?.receipt_token;
        const onlineOrderId = actualOrderData?.online_order?.id;

        if (typeof window !== "undefined") {
          if (token) {
            localStorage.setItem("receipt_token", token);
          }
          if (onlineOrderId) {
            localStorage.setItem("online_order_id", onlineOrderId.toString());
          }
        }

        if (
          orderData?.payment?.payment_method === "card" &&
          orderData?.pay_link_url
        ) {
          window.open(orderData.pay_link_url, "_blank");
          toast.info("Payment gateway opened. Please complete your payment.");
          sessionStorage.removeItem(`qr_order_${unique_id}`);
          localStorage.removeItem("order_source");
          // return;
        }

        if (orderData?.status === "success") {
          toast.success("Order placed successfully!");
          sessionStorage.removeItem(`qr_order_${unique_id}`);
          localStorage.removeItem("order_source");
          setSuccessOrderData(orderData.data);
          setShowSuccessPopup(true);
        } else {
          toast.success("Order placed successfully!");
          sessionStorage.removeItem(`qr_order_${unique_id}`);
          localStorage.removeItem("order_source");
          setSuccessOrderData(orderData);
          setShowSuccessPopup(true);
        }
      } else {
        const errorMessage =
          (res.payload as string) ||
          (res.error as any)?.message ||
          "Failed to place order";
        toast.error(errorMessage);
      }
    },
    [qrData, dispatch, router, unique_id]
  );

  if (isLoading || !qrData) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <Skeleton className="h-8 w-40 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-6 md:px-8 md:py-10">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            onClick={() => router.push(`/qr/${unique_id}`)}
            className="inline-flex items-center text-sm text-cyellow hover:text-[#a6764b] transition-colors mb-6 group"
          >
            <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-0.5 transition-transform" />
            Back to Offer
          </button>
        </motion.div>

        {/* Page title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-3xl font-bold mb-8 bg-gradient-to-r from-cyellow to-[#d4a574] bg-clip-text text-transparent"
        >
          Check out
        </motion.h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Left column — Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="lg:col-span-3 space-y-6"
              >
                {setting && !isAnyOrderingAvailable && (
                  <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-lg p-5 flex items-start gap-3.5">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-base mb-1">
                        Ordering Currently Unavailable
                      </h4>
                      <p className="text-sm opacity-90">
                        We are not accepting orders right now. Please contact the restaurant staff.
                      </p>
                    </div>
                  </div>
                )}

                {/* Delivery Type Tabs */}
                {isPickupAvailable && isDeliveryAvailable && (
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      type="button"
                      variant={
                        deliveryType === "pickup" ? "default" : "secondary"
                      }
                      className={cn(
                        "w-full h-auto py-3 px-4 rounded-md font-medium flex flex-col items-center justify-center gap-1 transition-all",
                        deliveryType === "pickup"
                          ? "bg-cyellow hover:bg-[#a6764b] text-white shadow-sm ring-2 ring-cyellow/30"
                          : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                      onClick={() => setValue("deliveryType", "pickup")}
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
                            : "text-muted-foreground"
                        )}
                      >
                        {pickupServiceChargeEnabled && pickupServiceCharge > 0
                          ? `+${formatCurrency(pickupServiceCharge)} online ordering fee`
                          : "No online ordering fee"}
                      </span>
                    </Button>
                    <Button
                      type="button"
                      variant={
                        deliveryType === "delivery" ? "default" : "secondary"
                      }
                      className={cn(
                        "w-full h-auto py-3 px-4 rounded-md font-medium flex flex-col items-center justify-center gap-1 transition-all",
                        deliveryType === "delivery"
                          ? "bg-cyellow hover:bg-[#a6764b] text-white shadow-sm ring-2 ring-cyellow/30"
                          : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                      onClick={() => setValue("deliveryType", "delivery")}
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
                            : "text-muted-foreground"
                        )}
                      >
                        {deliveryServiceChargeEnabled && deliveryServiceCharge > 0
                          ? `+${formatCurrency(deliveryServiceCharge)} online ordering fee`
                          : "Direct delivery"}
                      </span>
                    </Button>
                  </div>
                )}

                {/* If only Delivery is available, hide Pickup completely */}
                {!isPickupAvailable && isDeliveryAvailable && (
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
                )}

                {/* If only Pickup is available, hide Delivery completely */}
                {isPickupAvailable && !isDeliveryAvailable && (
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
                )}

                {/* Delivery Details */}
                <Card className="border-none shadow-sm dark:bg-cblack">
                  <CardContent className="pt-6">
                    <h3 className="flex items-center gap-2 text-lg font-normal text-muted-foreground mb-6">
                      <MapPin className="w-5 h-5" />
                      {deliveryType === "delivery"
                        ? "Delivery Details"
                        : "Pickup Details"}
                    </h3>

                    <div className="space-y-5">
                      {/* Full Name */}
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-cyellow">
                              Full Name{" "}
                              <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Enter full name"
                                className="h-11 bg-background dark:bg-input/30"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Phone & Email */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-cyellow">
                                Phone number{" "}
                                <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Enter Phone Number"
                                  className="h-11 bg-background dark:bg-input/30"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-cyellow">
                                Email address
                              </FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  placeholder="Enter email"
                                  type="email"
                                  className="h-11 bg-background dark:bg-input/30"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Delivery-specific fields */}
                      {deliveryType === "delivery" && (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="postcode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-cyellow">
                                    Post code{" "}
                                    <span className="text-destructive">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      placeholder="Enter postcode"
                                      className="h-11 bg-background dark:bg-input/30"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="doorNo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-cyellow">
                                    Door No{" "}
                                    <span className="text-destructive">*</span>
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      placeholder="Enter door no"
                                      className="h-11 bg-background dark:bg-input/30"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="addr1"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-cyellow">
                                  Address{" "}
                                  <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder="Enter address"
                                    className="h-11 bg-background dark:bg-input/30"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="deliveryNote"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-cyellow">
                                  Delivery Note
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder="Any special delivery instructions..."
                                    className="h-11 bg-background dark:bg-input/30"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card className="border-none shadow-sm dark:bg-cblack">
                  <CardContent className="pt-6">
                    <h3 className="text-lg font-normal text-muted-foreground mb-6">
                      Payment Details
                    </h3>

                    <div
                      className={cn(
                        "grid gap-4",
                        canShowCard && canShowCash
                          ? "grid-cols-1 sm:grid-cols-2"
                          : "grid-cols-1"
                      )}
                    >
                      {/* Card Payment */}
                      {canShowCard && (
                        <div
                          className={cn(
                            "relative flex flex-col items-center justify-center border rounded-md py-6 px-4 cursor-pointer transition-colors",
                            paymentMethod === "card"
                              ? "border-cyellow dark:bg-input/30"
                              : "border-input dark:bg-input/30 hover:bg-accent/50"
                          )}
                          onClick={() => setValue("paymentMethod", "card")}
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
                                : "text-muted-foreground"
                            )}
                          />
                          <span
                            className={cn(
                              "text-sm font-medium",
                              paymentMethod === "card"
                                ? ""
                                : "text-muted-foreground"
                            )}
                          >
                            Card Payment
                          </span>
                        </div>
                      )}

                      {/* Cash */}
                      {canShowCash && (
                        <div
                          className={cn(
                            "relative flex flex-col items-center justify-center border rounded-md py-6 px-4 cursor-pointer transition-colors",
                            paymentMethod === "cash"
                              ? "border-cyellow dark:bg-input/30"
                              : "border-input dark:bg-input/30 hover:bg-accent/50"
                          )}
                          onClick={() => setValue("paymentMethod", "cash")}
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
                                : "text-muted-foreground"
                            )}
                          />
                          <span
                            className={cn(
                              "text-sm font-medium",
                              paymentMethod === "cash"
                                ? ""
                                : "text-muted-foreground"
                            )}
                          >
                            {deliveryType === "pickup"
                              ? "Cash"
                              : "Cash on Delivery"}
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
              </motion.div>

              {/* Right column — Order Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="lg:col-span-2"
              >
                <div className="bg-card dark:bg-cblack rounded-lg overflow-hidden shadow-sm border border-border sticky top-6">
                  {/* Summary Header */}
                  <div className="bg-[#1A2433] p-6 text-white">
                    <h2 className="text-xl font-medium">Order Summary</h2>
                    <p className="text-sm text-gray-300 mt-1">
                      {qrData.name}
                    </p>
                  </div>

                  <div className="p-6 space-y-5">
                    {/* Items */}
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {qrData.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-3 bg-secondary/50 dark:bg-input/30 rounded-lg"
                        >
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                            {item.file_manager_url ? (
                              <Image
                                src={item.file_manager_url}
                                alt={item.item_name}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-4 h-4 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-sm truncate">
                              {item.item_name}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {item.variant?.name} × {item.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    {/* Price Breakdown */}
                    <div className="space-y-3">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Original Price</span>
                        <span className="font-medium text-foreground">
                          {formatCurrency(priceInfo.subtotal)}
                        </span>
                      </div>

                      {priceInfo.savings > 0 && (
                        <div className="flex justify-between text-green-500">
                          <span>Discount</span>
                          <span className="font-medium">
                            - {formatCurrency(priceInfo.savings)}
                          </span>
                        </div>
                      )}

                      {effectiveServiceCharge > 0 && (
                        <div className="flex justify-between items-center text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <span>Service Charge</span>
                            <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                              {deliveryType === "pickup" ? "Pickup" : "Delivery"}
                            </span>
                          </div>
                          <span className="font-medium text-foreground">
                            {formatCurrency(effectiveServiceCharge)}
                          </span>
                        </div>
                      )}

                      <Separator />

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
                          {formatCurrency(priceInfo.total)}
                        </span>
                      </div>
                    </div>

                    {/* Submit button */}
                    <Button
                      type="submit"
                      disabled={orderLoading || (setting && !isAnyOrderingAvailable)}
                      className="w-full h-12 bg-cyellow hover:bg-[#a6764b] text-white text-lg font-medium rounded-md mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {orderLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </span>
                      ) : paymentMethod === "card" ? (
                        `Pay ${formatCurrency(priceInfo.total)}`
                      ) : (
                        `Place Order • ${formatCurrency(priceInfo.total)}`
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          </form>
        </Form>
      </div>
    </div>
    <OrderSuccessModal
      isOpen={showSuccessPopup}
      orderData={successOrderData}
      onClose={() => {
        setShowSuccessPopup(false);
        router.push(`/qr/${unique_id}`);
      }}
    />
  </>
);
}
