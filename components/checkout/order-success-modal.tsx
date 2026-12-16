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

interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: any;
}

interface CustomizationDisplay {
  name: string;
  price?: number;
  isExtra: boolean;
}

const getItemCustomizations = (item: any): CustomizationDisplay[] => {
  const list: CustomizationDisplay[] = [];

  // 1. Default Addons (NO price)
  (item?.addons || []).forEach((a: any) => {
    if (!a?.canceled && a?.name) {
      list.push({ name: a.name, isExtra: false });
    }
  });

  // 2. Default Salads (NO price)
  (item?.salads || []).forEach((s: any) => {
    if (!s?.canceled && s?.name) {
      list.push({ name: s.name, isExtra: false });
    }
  });

  // 3. Default Sauces (NO price)
  (item?.sauces || []).forEach((sc: any) => {
    if (!sc?.canceled && sc?.name) {
      list.push({ name: sc.name, isExtra: false });
    }
  });

  // 4. Default Toppings (NO price)
  (item?.toppings || []).forEach((t: any) => {
    if (!t?.canceled && t?.name) {
      list.push({ name: t.name, isExtra: false });
    }
  });

  // 5. Extra Addons (WITH price)
  (item?.extra_addons || []).forEach((ea: any) => {
    if (!ea?.canceled && ea?.name) {
      list.push({
        name: ea.name,
        price: Number(ea.price || 0),
        isExtra: true,
      });
    }
  });

  // 6. Extra Salads (WITH price)
  (item?.extra_salads || []).forEach((es: any) => {
    if (!es?.canceled && es?.name) {
      list.push({
        name: es.name,
        price: Number(es.price || 0),
        isExtra: true,
      });
    }
  });

  // 7. Extra Sauces (WITH price)
  (item?.extra_sauces || []).forEach((esc: any) => {
    if (!esc?.canceled && esc?.name) {
      list.push({
        name: esc.name,
        price: Number(esc.price || 0),
        isExtra: true,
      });
    }
  });

  // 8. Extra Toppings (WITH price)
  (item?.extra_toppings || []).forEach((et: any) => {
    if (!et?.canceled && et?.name) {
      list.push({
        name: et.name,
        price: Number(et.price || 0),
        isExtra: true,
      });
    }
  });

  return list;
};

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  isOpen,
  onClose,
  orderData,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !orderData) return null;

  const orderId =
    orderData?.online_unique_id ||
    (orderData?.id ? `#${orderData.id}` : "N/A");
  const dayOrderNumber = orderData?.day_order_number;
  const orderType = (orderData?.order_type || "pickup").toLowerCase();
  const cookingTime = orderData?.cooking_time;
  const customerName =
    orderData?.customer_full_name ||
    orderData?.customer?.full_name ||
    "Valued Customer";
  const customerPhone =
    orderData?.customer_number || orderData?.customer?.number;

  const deliveryInfo = orderData?.delivery;
  const formattedAddress = [
    deliveryInfo?.door_no,
    deliveryInfo?.address_line_1 || orderData?.delivery_address,
    deliveryInfo?.address_line_2,
    deliveryInfo?.city,
    deliveryInfo?.postal_code,
  ]
    .filter(Boolean)
    .join(", ");

  const items = orderData?.items || [];
  const subtotal = Number(orderData?.subtotal || orderData?.order_total || 0);
  const vatAmount = Number(
    orderData?.vat?.total_vat ?? orderData?.total_vat ?? 0,
  );
  const vatType = orderData?.vat?.type || orderData?.vat_type || "";
  const serviceCharge = Number(
    orderData?.service_charge_amount ??
      orderData?.service_charge ??
      0,
  );
  const deliveryCharge = Number(orderData?.delivery_charge || 0);
  const discountTotal = Number(
    orderData?.discount_total ?? orderData?.discount_amount ?? 0,
  );
  const totalPrice = Number(
    orderData?.total_price ?? orderData?.order_total ?? subtotal,
  );

  const paymentMethod =
    orderData?.payment?.payment_method ||
    orderData?.payment_method ||
    "cash";

  const handleCopyOrderId = () => {
    if (!orderId || orderId === "N/A") return;
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    toast.success("Order ID copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintReceipt = () => {
    const printIframe = document.createElement("iframe");
    printIframe.style.position = "fixed";
    printIframe.style.top = "-10000px";
    printIframe.style.left = "-10000px";
    document.body.appendChild(printIframe);

    const doc = printIframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>Receipt - Order ${orderId}</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                margin: 0;
                padding: 24px;
                color: #111;
                font-size: 13px;
                line-height: 1.4;
              }
              .receipt-box {
                max-width: 360px;
                margin: 0 auto;
                border: 1px solid #e5e7eb;
                padding: 20px;
                border-radius: 8px;
              }
              .header {
                text-align: center;
                padding-bottom: 16px;
                border-bottom: 1px dashed #cbd5e1;
                margin-bottom: 16px;
              }
              .restaurant-name {
                font-size: 18px;
                font-weight: 700;
                margin: 0 0 4px 0;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              .receipt-title {
                font-size: 12px;
                color: #64748b;
                margin: 0;
                text-transform: uppercase;
              }
              .meta-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 6px;
                font-size: 12px;
              }
              .meta-label {
                color: #64748b;
              }
              .meta-value {
                font-weight: 600;
              }
              .section-divider {
                border-top: 1px dashed #cbd5e1;
                margin: 14px 0;
              }
              .item-row {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 8px;
              }
              .item-details {
                max-width: 70%;
              }
              .item-name {
                font-weight: 600;
              }
              .item-sub {
                font-size: 11px;
                color: #64748b;
                margin-top: 2px;
              }
              .total-row {
                display: flex;
                justify-content: space-between;
                font-size: 15px;
                font-weight: 700;
                padding-top: 8px;
                border-top: 1px solid #111;
                margin-top: 10px;
              }
              .footer {
                text-align: center;
                margin-top: 20px;
                font-size: 11px;
                color: #64748b;
                border-top: 1px dashed #cbd5e1;
                padding-top: 14px;
              }
            </style>
          </head>
          <body>
            <div class="receipt-box">
              <div class="header">
                <h1 class="restaurant-name">Amaanah Restaurant</h1>
                <p class="receipt-title">Order Receipt</p>
                <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8;">${new Date().toLocaleString()}</p>
              </div>

              <div class="meta-row">
                <span class="meta-label">Order ID:</span>
                <span class="meta-value">${orderId}</span>
              </div>
              ${
                dayOrderNumber
                  ? `<div class="meta-row">
                      <span class="meta-label">Day Order #:</span>
                      <span class="meta-value">#${dayOrderNumber}</span>
                    </div>`
                  : ""
              }
              <div class="meta-row">
                <span class="meta-label">Order Type:</span>
                <span class="meta-value" style="text-transform: capitalize;">${orderType}</span>
              </div>
              <div class="meta-row">
                <span class="meta-label">Payment:</span>
                <span class="meta-value" style="text-transform: capitalize;">${paymentMethod}</span>
              </div>

              <div class="section-divider"></div>

              <div class="meta-row">
                <span class="meta-label">Customer:</span>
                <span class="meta-value">${customerName}</span>
              </div>
              ${
                customerPhone
                  ? `<div class="meta-row">
                      <span class="meta-label">Phone:</span>
                      <span class="meta-value">${customerPhone}</span>
                    </div>`
                  : ""
              }
              ${
                orderType === "delivery" && formattedAddress
                  ? `<div class="meta-row" style="align-items: flex-start;">
                      <span class="meta-label">Address:</span>
                      <span class="meta-value" style="text-align: right; max-width: 60%;">${formattedAddress}</span>
                    </div>`
                  : ""
              }

              <div class="section-divider"></div>

              <div style="margin-bottom: 12px;">
                <div style="font-weight: 700; font-size: 12px; text-transform: uppercase; margin-bottom: 8px; color: #475569;">Items Ordered</div>
                ${items
                  .map((item: any) => {
                    const customizations = getItemCustomizations(item);
                    return `
                  <div class="item-row">
                    <div class="item-details">
                      <div class="item-name">${item.quantity}x ${item.name}</div>
                      ${
                        item.variant?.name
                          ? `<div class="item-sub">Variant: ${item.variant.name}</div>`
                          : ""
                      }
                      ${customizations
                        .map(
                          (c) =>
                            `<div class="item-sub">+ ${c.name}${
                              c.isExtra && c.price !== undefined && c.price > 0
                                ? ` (+${formatCurrency(c.price)})`
                                : ""
                            }</div>`,
                        )
                        .join("")}
                    </div>
                    <div style="font-weight: 600;">${formatCurrency(
                      item.calculated_price ?? item.price ?? 0,
                    )}</div>
                  </div>
                `;
                  })
                  .join("")}
              </div>

              <div class="section-divider"></div>

              <div class="meta-row">
                <span class="meta-label">Subtotal:</span>
                <span class="meta-value">${formatCurrency(subtotal)}</span>
              </div>
              ${
                vatAmount > 0
                  ? `<div class="meta-row">
                      <span class="meta-label">VAT${vatType ? ` (${vatType})` : ""}:</span>
                      <span class="meta-value">${formatCurrency(vatAmount)}</span>
                    </div>`
                  : ""
              }
              ${
                serviceCharge > 0
                  ? `<div class="meta-row">
                      <span class="meta-label">Service Charge:</span>
                      <span class="meta-value">${formatCurrency(serviceCharge)}</span>
                    </div>`
                  : ""
              }
              ${
                deliveryCharge > 0
                  ? `<div class="meta-row">
                      <span class="meta-label">Delivery Fee:</span>
                      <span class="meta-value">${formatCurrency(deliveryCharge)}</span>
                    </div>`
                  : ""
              }
              ${
                discountTotal > 0
                  ? `<div class="meta-row" style="color: #16a34a;">
                      <span class="meta-label" style="color: #16a34a;">Discount:</span>
                      <span class="meta-value">-${formatCurrency(discountTotal)}</span>
                    </div>`
                  : ""
              }

              <div class="total-row">
                <span>Total to Pay:</span>
                <span>${formatCurrency(totalPrice)}</span>
              </div>

              <div class="footer">
                <p style="margin: 0 0 4px 0;">Thank you for ordering with us!</p>
                <p style="margin: 0;">Please keep this receipt for your reference.</p>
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
          {/* Header Celebration Banner */}
          <div className="bg-[#1A2433] px-6 pt-7 pb-6 relative overflow-hidden flex-shrink-0 text-white border-b border-border/40">
            {/* Ambient Background Glows */}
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

              {/* Order Identifier Pill */}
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

          {/* Scrollable Content */}
          <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-grow min-h-0 text-foreground">
            {/* Status & Timing Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-secondary/40 dark:bg-muted/20 rounded-xl border border-border/60 flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  {orderType === "delivery" ? (
                    <Bike className="w-3.5 h-3.5 text-cyellow" />
                  ) : (
                    <Store className="w-3.5 h-3.5 text-cyellow" />
                  )}
                  <span>Order Type</span>
                </div>
                <span className="text-sm font-semibold capitalize text-foreground">
                  {orderType === "delivery" ? "Delivery" : "Pickup / Collection"}
                </span>
              </div>

              {cookingTime && (
                <div className="p-3 bg-secondary/40 dark:bg-muted/20 rounded-xl border border-border/60 flex flex-col items-center text-center">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Est. Ready</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    ~{cookingTime} mins
                  </span>
                </div>
              )}

              <div className="p-3 bg-secondary/40 dark:bg-muted/20 rounded-xl border border-border/60 flex flex-col items-center text-center col-span-2 sm:col-span-1">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                  <Receipt className="w-3.5 h-3.5 text-blue-400" />
                  <span>Payment</span>
                </div>
                <span className="text-sm font-semibold capitalize text-foreground">
                  {paymentMethod === "card" ? "Card (Paid)" : "Cash"}
                </span>
              </div>
            </div>

            {/* Customer & Address Details */}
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

            {/* Ordered Items List */}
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
                  const linePrice = Number(
                    item.calculated_price ?? item.price ?? 0,
                  );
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
                        {formatCurrency(linePrice)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-4 bg-secondary/30 dark:bg-muted/15 rounded-xl border border-border/60 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              {vatAmount > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    VAT{vatType ? ` (${vatType})` : ""}
                  </span>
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

          {/* Footer Actions */}
          <div className="p-4 sm:p-5 bg-secondary/20 dark:bg-black/30 border-t border-border flex flex-col sm:flex-row gap-2.5 flex-shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrintReceipt}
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
