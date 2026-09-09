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
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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
  const { restaurantSettings } = useSelector((state: any) => state.allSettings);
  const hasPaymentProvider = restaurantSettings?.has_payment_provider !== false;
  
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

  useEffect(() => {
    if (!hasPaymentProvider && paymentMethod === "card") {
      setValue("paymentMethod", "cash");
    }
  }, [hasPaymentProvider, paymentMethod, setValue]);

  // Calculate prices
  const priceInfo = useMemo(() => {
    if (!qrData) return { subtotal: 0, total: 0, savings: 0 };
    const subtotal = parseFloat(qrData.price);
    const total = parseFloat(qrData.discount_price);
    const savings = subtotal - total;
    return { subtotal, total, savings };
  }, [qrData]);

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

      const payload: any = {
        OrderType: values.deliveryType,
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
            className="inline-flex items-center text-sm text-cyellow hover:text-cyellow/90 transition-colors mb-6 group"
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
                {/* Delivery Type Tabs */}
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    type="button"
                    variant={
                      deliveryType === "pickup" ? "default" : "secondary"
                    }
                    className={cn(
                      "w-full h-12 rounded-sm font-medium",
                      deliveryType === "pickup"
                        ? "bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                    onClick={() => setValue("deliveryType", "pickup")}
                  >
                    Pickup
                  </Button>
                  <Button
                    type="button"
                    variant={
                      deliveryType === "delivery" ? "default" : "secondary"
                    }
                    className={cn(
                      "w-full h-12 rounded-sm font-medium",
                      deliveryType === "delivery"
                        ? "bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                    onClick={() => setValue("deliveryType", "delivery")}
                  >
                    Delivery
                  </Button>
                </div>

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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Card Payment */}
                      {hasPaymentProvider !== false && (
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
                      </div>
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
                  <div className="bg-card border-b border-border/50 p-6 text-foreground">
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
                          £{priceInfo.subtotal.toFixed(2)}
                        </span>
                      </div>

                      {priceInfo.savings > 0 && (
                        <div className="flex justify-between text-green-500">
                          <span>Discount</span>
                          <span className="font-medium">
                            - £{priceInfo.savings.toFixed(2)}
                          </span>
                        </div>
                      )}

                      <Separator />

                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span className="text-cyellow">
                          £{priceInfo.total.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Submit button */}
                    <Button
                      type="submit"
                      disabled={orderLoading}
                      className="w-full h-12 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold text-lg font-medium rounded-md mt-2"
                    >
                      {orderLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </span>
                      ) : paymentMethod === "card" ? (
                        `Pay £${priceInfo.total.toFixed(2)}`
                      ) : (
                        "Place Order"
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

      {showSuccessPopup && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="bg-card dark:bg-cblack border border-border rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header Area */}
            <div className="bg-[#1A2433] px-6 py-8 relative overflow-hidden flex-shrink-0">
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyellow rounded-full blur-3xl"></div>
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-green-500 rounded-full blur-3xl"></div>
              </div>
              
              <div className="relative z-10 flex flex-col items-center text-center">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-green-500/30"
                >
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                </motion.div>
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Order Successful!</h2>
                <p className="text-gray-300 text-sm">
                  Your order has been placed and is being processed.
                </p>
              </div>
            </div>
            
            {/* Scrollable Receipt Area */}
            <div className="overflow-y-auto p-6 flex-grow min-h-0 custom-scrollbar">
              {successOrderData && (
                <div id="receipt-content" className="space-y-6">
                  
                  {/* Order Details Grid */}
                  <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/30 dark:bg-input/20 rounded-lg border border-border/50">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Order ID</div>
                      <div className="font-semibold text-foreground">#{successOrderData.id || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Date</div>
                      <div className="font-semibold text-sm text-foreground">{new Date().toLocaleDateString()}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Type</div>
                      <div className="font-semibold capitalize text-foreground">{successOrderData.order_type || "N/A"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Payment</div>
                      <div className="font-semibold capitalize text-cyellow">{successOrderData.payment?.payment_method || "N/A"}</div>
                    </div>
                  </div>
                  
                  {/* Customer Details */}
                  <div className="p-4 bg-secondary/30 dark:bg-input/20 rounded-lg border border-border/50">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 border-b border-border/50 pb-1">Customer Info</div>
                    <div className="space-y-1 mt-2">
                      <div className="text-sm font-medium text-foreground">
                        {successOrderData.customer_full_name || successOrderData.customer?.full_name || "N/A"}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <span>{successOrderData.customer_number || successOrderData.customer?.number || "N/A"}</span>
                      </div>
                      {successOrderData.customer?.email && (
                        <div className="text-sm text-muted-foreground">{successOrderData.customer.email}</div>
                      )}
                      {(successOrderData.delivery_address || successOrderData.delivery) && successOrderData.order_type === "delivery" && (
                        <div className="text-sm text-muted-foreground mt-2 pt-2 border-t border-border/50">
                          {successOrderData.delivery?.door_no && <span>{successOrderData.delivery.door_no}, </span>}
                          {successOrderData.delivery?.address_line_1 || successOrderData.delivery_address || ""}
                          {successOrderData.delivery?.postal_code && <span><br />{successOrderData.delivery.postal_code}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Items List */}
                  <div>
                    <div className="text-sm font-semibold mb-3 border-b border-dashed border-border pb-2 text-foreground">Order Summary</div>
                    <div className="space-y-3">
                      {successOrderData.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-start text-sm">
                          <div className="flex gap-2">
                            <span>{item.name}</span>
                            {item.variant?.name && <span className="text-xs text-muted-foreground block mt-0.5">{item.variant.name}</span>}
                            <span className="font-medium text-muted-foreground">x{item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Totals */}
                  <div className="border-t border-dashed border-border pt-4 space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="text-foreground">£{parseFloat(successOrderData.subtotal || 0).toFixed(2)}</span>
                    </div>
                    {successOrderData.discount_total > 0 && (
                      <div className="flex justify-between text-sm text-green-500">
                        <span>Discount</span>
                        <span>-£{parseFloat(successOrderData.discount_total || 0).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                      <span className="text-foreground">Total</span>
                      <span className="text-cyellow">£{parseFloat(successOrderData.order_total || successOrderData.total_price || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Actions Footer */}
            <div className="p-5 bg-secondary/10 dark:bg-black/20 border-t border-border flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Button 
                variant="outline" 
                className="flex-1 w-full h-11 border-border hover:bg-secondary text-foreground"
                onClick={() => {
                  const printIframe = document.createElement('iframe');
                  printIframe.style.position = 'absolute';
                  printIframe.style.top = '-10000px';
                  document.body.appendChild(printIframe);
                  
                  const doc = printIframe.contentWindow?.document;
                  if (doc) {
                    doc.open();
                    doc.write(`
                      <html>
                        <head>
                          <title>Receipt - Order #${successOrderData?.id || ''}</title>
                          <style>
                            body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; color: #333; }
                            .receipt { max-width: 400px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 8px; }
                            .header { text-align: center; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #eee; }
                            .header h2 { margin: 0 0 5px 0; }
                            .header p { margin: 0; color: #666; font-size: 14px; }
                            .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
                            .row .label { color: #666; }
                            .section { margin-top: 20px; padding-top: 20px; border-top: 1px dashed #ccc; }
                            .section-title { font-weight: bold; margin-bottom: 10px; font-size: 14px; }
                            .item { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
                            .total-row { display: flex; justify-content: space-between; margin-top: 15px; padding-top: 15px; border-top: 1px solid #333; font-weight: bold; font-size: 16px; }
                          </style>
                        </head>
                        <body>
                          <div class="receipt">
                            <div class="header">
                              <h2>Order Receipt</h2>
                              <p>${new Date().toLocaleString()}</p>
                            </div>
                            
                            <div class="row">
                              <span class="label">Order ID:</span>
                              <span>#${successOrderData?.id || "N/A"}</span>
                            </div>
                            <div class="row">
                              <span class="label">Type:</span>
                              <span style="text-transform: capitalize;">${successOrderData?.order_type || "N/A"}</span>
                            </div>
                            <div class="row">
                              <span class="label">Payment:</span>
                              <span style="text-transform: capitalize;">${successOrderData?.payment?.payment_method || "N/A"}</span>
                            </div>
                          
                          <div class="section">
                            <div class="section-title">Customer Info</div>
                            <div class="row">
                              <span class="label">Name:</span>
                              <span>${successOrderData?.customer_full_name || successOrderData?.customer?.full_name || "N/A"}</span>
                            </div>
                            <div class="row">
                              <span class="label">Phone:</span>
                              <span>${successOrderData?.customer_number || successOrderData?.customer?.number || "N/A"}</span>
                            </div>
                            ${(successOrderData?.delivery_address || successOrderData?.delivery) && successOrderData?.order_type === "delivery" ? `
                              <div class="row" style="align-items: flex-start;">
                                <span class="label">Address:</span>
                                <span style="text-align: right; max-width: 60%;">
                                  ${successOrderData.delivery?.door_no ? `${successOrderData.delivery.door_no}, ` : ""}
                                  ${successOrderData.delivery?.address_line_1 || successOrderData.delivery_address || ""}
                                  ${successOrderData.delivery?.postal_code ? `<br>${successOrderData.delivery.postal_code}` : ""}
                                </span>
                              </div>
                            ` : ""}
                          </div>
                          
                          <div class="section">
                            <div class="section-title">Items</div>
                              ${successOrderData?.items?.map((item: any) => `
                                <div class="item">
                                  <span>${item.quantity}x ${item.name} ${item.variant?.name ? `(${item.variant.name})` : ""}</span>
                                </div>
                              `).join('')}
                            </div>
                            
                            <div class="section">
                              <div class="row">
                                <span class="label">Subtotal:</span>
                                <span>£${parseFloat(successOrderData?.subtotal || 0).toFixed(2)}</span>
                              </div>
                              ${successOrderData?.discount_total > 0 ? `
                                <div class="row" style="color: green;">
                                  <span>Discount:</span>
                                  <span>-£${parseFloat(successOrderData?.discount_total || 0).toFixed(2)}</span>
                                </div>
                              ` : ''}
                              <div class="total-row">
                                <span>Total:</span>
                                <span>£${parseFloat(successOrderData?.order_total || successOrderData?.total_price || 0).toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </body>
                      </html>
                    `);
                    doc.close();
                    
                    printIframe.contentWindow?.focus();
                    setTimeout(() => {
                      printIframe.contentWindow?.print();
                      setTimeout(() => {
                        if (document.body.contains(printIframe)) {
                          document.body.removeChild(printIframe);
                        }
                      }, 1000);
                    }, 250);
                  }
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Receipt
              </Button>
              <Button 
                className="flex-1 w-full h-11 bg-cyellow hover:bg-cyellow/90 text-cblack font-bold font-medium"
                onClick={() => {
                  setShowSuccessPopup(false);
                  router.push(`/`);
                }}
              >
                Back to Menu
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
