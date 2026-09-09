"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Home, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const orderIdParam = searchParams.get("order_id") || "";
  const sourceParam = searchParams.get("source") || "";
  const tokenParam = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [qrUniqueId, setQrUniqueId] = useState<string | null>(null);

  const isQrCodeOrder = sourceParam === "smart_qr_code";

  useEffect(() => {
    if (typeof window !== "undefined") {
      setQrUniqueId(localStorage.getItem("qr_unique_id"));
    }
  }, []);

  useEffect(() => {
    if (!isQrCodeOrder) {
      setLoading(false);
      return;
    }

    const fetchOrderData = async () => {
      try {
        setLoading(true);
        // Get receipt token from localStorage or query params
        const receiptToken = localStorage.getItem("receipt_token") || tokenParam;
        // Get order database ID from localStorage or query params
        const orderDbId = localStorage.getItem("online_order_id") || orderIdParam;

        if (!orderDbId || !receiptToken) {
          throw new Error("Missing order ID or receipt token in local storage.");
        }

        const res = await fetch(`/api/orders/${orderDbId}?receipt_token=${receiptToken}`);
        if (!res.ok) {
          throw new Error("Failed to fetch order receipt details.");
        }

        const result = await res.json();
        if (result.status === "success" && result.data?.order) {
          setOrderData(result.data.order);
        } else if (result.order) {
          setOrderData(result.order);
        } else if (result.data) {
          setOrderData(result.data);
        } else {
          setOrderData(result);
        }
      } catch (err: any) {
        console.error("Error loading order receipt details:", err);
        setError(err.message || "Could not retrieve order details.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderData();
  }, [isQrCodeOrder, orderIdParam, tokenParam]);

  // If loading, show loader
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-cyellow animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your receipt...</p>
        </div>
      </div>
    );
  }

  // If it's not a QR code order, or if fetching failed, display standard success screen
  if (!isQrCodeOrder || error || !orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
        <motion.div
          className="max-w-md w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-card text-card-foreground rounded-xl border shadow-lg p-8 text-center">
            {/* Success Icon */}
            <motion.div
              className="mx-auto w-20 h-20 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.1 }}
            >
              <div className="bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center w-full h-full">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
            </motion.div>

            {/* Success Message */}
            <h1 className="text-2xl font-bold mb-3 text-foreground">
              Payment Successful!
            </h1>
            <p className="text-muted-foreground mb-8">
              {error ? "Your payment was processed successfully. However, we could not display the receipt details." : "Your order has been placed successfully. You will receive a confirmation email shortly."}
            </p>

            {/* Home Button */}
            <Button
              asChild
              className="w-full bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
            >
              <Link href="/" className="flex items-center justify-center gap-2">
                <Home className="w-4 h-4" />
                Back to Home
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Define receipt items
  const items = orderData.order_items || orderData.items || [];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="bg-card dark:bg-cblack border border-border rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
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
            <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Payment Successful!</h2>
            <p className="text-gray-300 text-sm">
              Your order has been placed and is being processed.
            </p>
          </div>
        </div>
        
        {/* Scrollable Receipt Area */}
        <div className="overflow-y-auto p-6 flex-grow min-h-0 custom-scrollbar">
          <div id="receipt-content" className="space-y-6">
            
            {/* Order Details Grid */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/30 dark:bg-input/20 rounded-lg border border-border/50">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Order ID</div>
                <div className="font-semibold text-foreground">#{orderData.id || "N/A"}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Date</div>
                <div className="font-semibold text-sm text-foreground">
                  {orderData.created_at ? new Date(orderData.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Type</div>
                <div className="font-semibold capitalize text-foreground">{orderData.order_type || "N/A"}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Payment</div>
                <div className="font-semibold capitalize text-cyellow">{orderData.payment?.payment_method || "card"}</div>
              </div>
            </div>
            
            {/* Customer Details */}
            <div className="p-4 bg-secondary/30 dark:bg-input/20 rounded-lg border border-border/50">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 border-b border-border/50 pb-1">Customer Info</div>
              <div className="space-y-1 mt-2">
                <div className="text-sm font-medium text-foreground">
                  {orderData.customer_full_name || orderData.customer?.full_name || "N/A"}
                </div>
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <span>{orderData.customer_number || orderData.customer?.number || "N/A"}</span>
                </div>
                {orderData.customer?.email && (
                  <div className="text-sm text-muted-foreground">{orderData.customer.email}</div>
                )}
                {(orderData.delivery_address || orderData.delivery) && orderData.order_type === "delivery" && (
                  <div className="text-sm text-muted-foreground mt-2 pt-2 border-t border-border/50">
                    {orderData.delivery?.door_no && <span>{orderData.delivery.door_no}, </span>}
                    {orderData.delivery?.address_line_1 || orderData.delivery_address || ""}
                    {orderData.delivery?.postal_code && <span><br />{orderData.delivery.postal_code}</span>}
                  </div>
                )}
              </div>
            </div>
            
            {/* Items List */}
            <div>
              <div className="text-sm font-semibold mb-3 border-b border-dashed border-border pb-2 text-foreground">Order Summary</div>
              <div className="space-y-3">
                {items.map((item: any, idx: number) => {
                  const itemName = item.item_name || item.name || "N/A";
                  const variantName = item.variants?.[0]?.name || item.variant?.name || "";
                  return (
                    <div key={idx} className="flex justify-between items-start text-sm">
                      <div className="flex gap-2">
                        <span>{itemName}</span>
                        {variantName && <span className="text-xs text-muted-foreground block mt-0.5">({variantName})</span>}
                        <span className="font-medium text-muted-foreground">x{item.quantity || 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Totals */}
            <div className="border-t border-dashed border-border pt-4 space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground">£{parseFloat(orderData.subtotal || 0).toFixed(2)}</span>
              </div>
              {(orderData.discount_total > 0 || orderData.discount_amount > 0) && (
                <div className="flex justify-between text-sm text-green-500">
                  <span>Discount</span>
                  <span>-£{parseFloat(orderData.discount_total || orderData.discount_amount || 0).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                <span className="text-foreground">Total</span>
                <span className="text-cyellow">£{parseFloat(orderData.order_total || orderData.total_price || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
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
                      <title>Receipt - Order #${orderData?.id || ''}</title>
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
                          <p>${new Date(orderData.created_at || Date.now()).toLocaleString()}</p>
                        </div>
                        
                        <div class="row">
                          <span class="label">Order ID:</span>
                          <span>#${orderData?.id || "N/A"}</span>
                        </div>
                        <div class="row">
                          <span class="label">Type:</span>
                          <span style="text-transform: capitalize;">${orderData?.order_type || "N/A"}</span>
                        </div>
                        <div class="row">
                          <span class="label">Payment:</span>
                          <span style="text-transform: capitalize;">${orderData?.payment?.payment_method || "N/A"}</span>
                        </div>
                      
                      <div class="section">
                        <div class="section-title">Customer Info</div>
                        <div class="row">
                          <span class="label">Name:</span>
                          <span>${orderData?.customer_full_name || orderData?.customer?.full_name || "N/A"}</span>
                        </div>
                        <div class="row">
                          <span class="label">Phone:</span>
                          <span>${orderData?.customer_number || orderData?.customer?.number || "N/A"}</span>
                        </div>
                        ${(orderData?.delivery_address || orderData?.delivery) && orderData?.order_type === "delivery" ? `
                          <div class="row" style="align-items: flex-start;">
                            <span class="label">Address:</span>
                            <span style="text-align: right; max-width: 60%;">
                              ${orderData.delivery?.door_no ? `${orderData.delivery.door_no}, ` : ""}
                              ${orderData.delivery?.address_line_1 || orderData.delivery_address || ""}
                              ${orderData.delivery?.postal_code ? `<br>${orderData.delivery.postal_code}` : ""}
                            </span>
                          </div>
                        ` : ""}
                      </div>
                      
                      <div class="section">
                        <div class="section-title">Items</div>
                          ${items?.map((item: any) => {
                            const itemName = item.item_name || item.name || "N/A";
                            const variantName = item.variants?.[0]?.name || item.variant?.name || "";
                            return `
                              <div class="item">
                                <span>${item.quantity || 1}x ${itemName} ${variantName ? `(${variantName})` : ""}</span>
                              </div>
                            `;
                          }).join('')}
                        </div>
                        
                        <div class="section">
                          <div class="row">
                            <span class="label">Subtotal:</span>
                            <span>£${parseFloat(orderData?.subtotal || 0).toFixed(2)}</span>
                          </div>
                          ${(orderData?.discount_total > 0 || orderData?.discount_amount > 0) ? `
                            <div class="row" style="color: green;">
                              <span>Discount:</span>
                              <span>-£${parseFloat(orderData?.discount_total || orderData?.discount_amount || 0).toFixed(2)}</span>
                            </div>
                          ` : ''}
                          <div class="total-row">
                            <span>Total:</span>
                            <span>£${parseFloat(orderData?.order_total || orderData?.total_price || 0).toFixed(2)}</span>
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
              router.push(qrUniqueId ? `/qr/${qrUniqueId}` : "/");
            }}
          >
            Back to Menu
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-8 h-8 text-cyellow animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
