"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Check,
  Printer,
  Clock,
  Store,
  Bike,
  Receipt,
  MapPin,
  ShoppingBag,
  Utensils,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/lib/utils";
import { getOrderReadyText } from "@/lib/checkout-fulfillment-time";
import {
  getItemCustomizations,
  getOrderSuccessSummary,
} from "@/lib/order-success";
import { printOrderReceipt } from "@/lib/print-order-receipt";
import { OrderSuccessStat } from "@/components/checkout/order-success-stat";

interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: any;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  isOpen,
  onClose,
  orderData,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !orderData) return null;

  const summary = getOrderSuccessSummary(orderData);
  const {
    orderId,
    dayOrderNumber,
    orderType,
    customerName,
    customerPhone,
    formattedAddress,
    items,
    subtotal,
    vatAmount,
    vatType,
    serviceCharge,
    deliveryCharge,
    discountTotal,
    totalPrice,
    paymentMethod,
  } = summary;
  const readyText = getOrderReadyText(
    orderData,
    orderType === "delivery"
      ? orderData?.cooking_time
      : orderData?.pickup_time,
  );

  const handleCopyOrderId = () => {
    if (!orderId || orderId === "N/A") return;
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    toast.success("Order ID copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-md p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="bg-card dark:bg-[#101722] border border-border/80 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col my-auto max-h-[90vh]"
        >
          <div className="bg-[#1A2433] px-6 pt-7 pb-6 relative overflow-hidden flex-shrink-0 text-white border-b border-border/40">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 pointer-events-none">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyellow rounded-full blur-3xl"></div>
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-500 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: 0.15,
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                }}
                className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-3 ring-4 ring-emerald-500/30"
              >
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </motion.div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
                Order Placed!
                <Utensils className="w-5 h-5 text-cyellow" />
              </h2>
              <p className="text-gray-300 text-xs sm:text-sm mt-1 max-w-sm">
                Thank you! The kitchen has received your order and started
                preparation.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 bg-white/10 dark:bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                <span className="text-xs text-gray-300">Order ID:</span>
                <span className="text-xs font-mono font-bold text-cyellow">
                  {orderId}
                </span>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="inline-flex items-center text-gray-300 hover:text-white transition-colors ml-1 p-0.5"
                  title="Copy Order ID"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                {dayOrderNumber && (
                  <>
                    <span className="text-white/30">•</span>
                    <span className="text-[11px] font-semibold text-white/90">
                      Day #{dayOrderNumber}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-grow min-h-0 text-foreground">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <OrderSuccessStat
                icon={
                  orderType === "delivery" ? (
                    <Bike className="w-3.5 h-3.5 text-cyellow" />
                  ) : (
                    <Store className="w-3.5 h-3.5 text-cyellow" />
                  )
                }
                label="Order Type"
                value={
                  orderType === "delivery" ? "Delivery" : "Pickup / Collection"
                }
              />

              {readyText && (
                <OrderSuccessStat
                  icon={<Clock className="w-3.5 h-3.5 text-emerald-500" />}
                  label="Est. Ready"
                  value={readyText}
                />
              )}

              <OrderSuccessStat
                icon={<Receipt className="w-3.5 h-3.5 text-blue-400" />}
                label="Payment"
                value={paymentMethod === "card" ? "Card (Paid)" : "Cash"}
                className="col-span-2 sm:col-span-1"
              />
            </div>

            <div className="p-4 bg-secondary/30 dark:bg-muted/15 rounded-xl border border-border/60 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-medium text-foreground">
                <User className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>{customerName}</span>
                {customerPhone && (
                  <span className="text-muted-foreground font-normal">
                    • {customerPhone}
                  </span>
                )}
              </div>

              {orderType === "delivery" && formattedAddress && (
                <div className="flex items-start gap-2 text-muted-foreground pt-1 border-t border-border/40">
                  <MapPin className="w-4 h-4 text-cyellow shrink-0 mt-0.5" />
                  <span className="leading-snug">{formattedAddress}</span>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 pb-1 border-b border-border/50">
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Items ({items.length})
                </span>
                <span>Amount</span>
              </div>

              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {items.map((item: any, idx: number) => {
                  const customizations = getItemCustomizations(item);
                  return (
                    <div
                      key={item.order_item_id || item.id || idx}
                      className="p-2.5 bg-secondary/20 dark:bg-muted/10 rounded-lg flex justify-between items-start text-xs sm:text-sm"
                    >
                      <div className="space-y-0.5 pr-2">
                        <div className="font-medium text-foreground">
                          <span className="font-semibold text-cyellow mr-1.5">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </div>
                        {item.variant?.name && (
                          <div className="text-[11px] text-muted-foreground">
                            Variant: {item.variant.name}
                          </div>
                        )}
                        {customizations.length > 0 && (
                          <div className="text-[11px] text-muted-foreground space-y-0.5 pt-0.5">
                            {customizations.map((cust, cIdx) => (
                              <div key={cIdx} className="flex items-center gap-1">
                                <span>+ {cust.name}</span>
                                {cust.isExtra &&
                                  cust.price !== undefined &&
                                  cust.price > 0 && (
                                    <span className="text-foreground/90 font-medium">
                                      (+{formatCurrency(cust.price)})
                                    </span>
                                  )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="font-semibold text-foreground whitespace-nowrap">
                        {formatCurrency(item.calculated_price ?? item.price ?? 0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-secondary/30 dark:bg-muted/15 rounded-xl border border-border/60 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              {vatAmount > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>VAT{vatType ? ` (${vatType})` : ""}</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(vatAmount)}
                  </span>
                </div>
              )}

              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Discount</span>
                  <span>-{formatCurrency(discountTotal)}</span>
                </div>
              )}

              {serviceCharge > 0 && (
                <div className="flex justify-between items-center text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <span>Service Charge</span>
                    <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                      {orderType === "pickup" ? "Pickup" : "Delivery"}
                    </span>
                  </div>
                  <span className="font-medium text-foreground">
                    {formatCurrency(serviceCharge)}
                  </span>
                </div>
              )}

              {deliveryCharge > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charge</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(deliveryCharge)}
                  </span>
                </div>
              )}

              <Separator className="my-2 border-border/80" />

              <div className="flex justify-between items-baseline pt-1">
                <div>
                  <span className="text-sm sm:text-base font-bold text-foreground">
                    Total to Pay
                  </span>
                  <p className="text-[10px] text-muted-foreground">
                    All taxes & applicable fees included
                  </p>
                </div>
                <span className="text-xl sm:text-2xl font-bold text-cyellow">
                  {formatCurrency(totalPrice)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-secondary/20 dark:bg-black/30 border-t border-border flex flex-col sm:flex-row gap-2.5 flex-shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => printOrderReceipt(summary)}
              className="flex-1 h-11 border-border/80 hover:bg-secondary text-foreground text-sm font-medium"
            >
              <Printer className="w-4 h-4 mr-2 text-muted-foreground" />
              Print Receipt
            </Button>
            <Button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 bg-cyellow hover:bg-[#a6764b] text-white text-sm font-semibold shadow-md"
            >
              Back to Menu
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
