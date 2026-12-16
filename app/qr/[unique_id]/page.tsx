"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Utensils,
  ShoppingBag,
  Tag,
  BadgePercent,
  Package,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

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
  created_at: string;
  updated_at: string;
}

// Loading skeleton for the popup
function QrPopupSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-card dark:bg-cblack rounded-2xl overflow-hidden shadow-2xl border border-border">
          {/* Header skeleton */}
          <div className="relative h-48 bg-gradient-to-br from-amber-900/40 to-amber-700/20 flex items-center justify-center">
            <Skeleton className="h-16 w-16 rounded-full bg-white/10" />
          </div>
          {/* Content skeleton */}
          <div className="p-6 space-y-4">
            <Skeleton className="h-7 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3 mx-auto" />
            <div className="flex justify-center gap-4 pt-2">
              <Skeleton className="h-10 w-24 rounded-full" />
              <Skeleton className="h-10 w-24 rounded-full" />
            </div>
            <div className="space-y-3 pt-4">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
            <Skeleton className="h-14 w-full rounded-xl mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Error state component
function QrErrorState({ message }: { message: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-card dark:bg-cblack rounded-2xl overflow-hidden shadow-2xl border border-border p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Offer Not Available</h2>
          <p className="text-muted-foreground text-sm mb-6">{message}</p>
          <Button
            variant="outline"
            className="border-cyellow text-cyellow hover:bg-cyellow/10"
            onClick={() => (window.location.href = "/")}
          >
            Go to Homepage
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function QrLandingPage({
  params,
}: {
  params: Promise<{ unique_id: string }>;
}) {
  const { unique_id } = use(params);
  const router = useRouter();
  const [qrData, setQrData] = useState<QrData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const fetchQrData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/smart-qr/${unique_id}`);
        const data = await res.json();

        if (data?.status === "success" && data?.data?.smart_qr_code) {
          const qr = data.data.smart_qr_code;
          if (qr.status !== "active") {
            setError("This offer is no longer active. Please try another QR code.");
            return;
          }
          setQrData(qr);
          // Small delay for the entrance animation
          setTimeout(() => setShowPopup(true), 100);
        } else {
          setError(data?.message || "QR code not found. Please check and try again.");
        }
      } catch (err) {
        setError("Something went wrong. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    if (unique_id) {
      fetchQrData();
    }
  }, [unique_id]);

  const handleOrderNow = () => {
    // Store QR data in sessionStorage for the checkout page
    sessionStorage.setItem(`qr_order_${unique_id}`, JSON.stringify(qrData));
    router.push(`/qr/${unique_id}/checkout`);
  };

  if (loading) {
    return <QrPopupSkeleton />;
  }

  if (error) {
    return <QrErrorState message={error} />;
  }

  if (!qrData) {
    return <QrErrorState message="QR code data could not be loaded." />;
  }

  const originalPrice = parseFloat(qrData.price);
  const discountPrice = parseFloat(qrData.discount_price);
  const savings = originalPrice - discountPrice;
  const savingsPercent = Math.round((savings / originalPrice) * 100);
  const hasDiscount = savings > 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-accent/20">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-cyellow/5 blur-3xl"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-cyellow/5 blur-3xl"
        />
      </div>

      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg relative z-10"
          >
            <div className="bg-card dark:bg-cblack rounded-2xl overflow-hidden shadow-2xl border border-border/50 backdrop-blur-sm">
              {/* Header with gradient */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#1A2433] via-[#1e2d3d] to-[#2a3a4a]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(186,131,89,0.15),transparent_70%)]" />

                {/* Floating particles */}
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-6 right-8 w-2 h-2 rounded-full bg-cyellow/40"
                />
                <motion.div
                  animate={{ y: [5, -5, 5] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-12 right-16 w-1.5 h-1.5 rounded-full bg-cyellow/30"
                />
                <motion.div
                  animate={{ y: [-3, 3, -3] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute bottom-8 left-10 w-1 h-1 rounded-full bg-white/20"
                />

                <div className="relative px-6 py-10 text-center">
                  {/* Sparkle icon */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.5, type: "spring" }}
                    className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-cyellow/30 to-cyellow/10 border border-cyellow/20 flex items-center justify-center backdrop-blur-sm"
                  >
                    <Utensils className="w-8 h-8 text-cyellow" />
                  </motion.div>

                  {/* Offer title */}
                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="text-2xl font-bold text-white mb-2"
                  >
                    {qrData.name}
                  </motion.h1>

                  {/* Description */}
                  {qrData.description && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.5 }}
                      className="text-gray-300 text-sm max-w-xs mx-auto leading-relaxed"
                    >
                      {qrData.description}
                    </motion.p>
                  )}

                  {/* Price display */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="flex items-center justify-center gap-4 mt-5"
                  >
                    {hasDiscount && (
                      <span className="text-gray-400 line-through text-lg">
                        {formatCurrency(originalPrice)}
                      </span>
                    )}
                    <span className="text-3xl font-bold text-cyellow">
                      {formatCurrency(discountPrice)}
                    </span>
                  </motion.div>

                  {/* Savings badge */}
                  {hasDiscount && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.7, duration: 0.4, type: "spring" }}
                      className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 rounded-full bg-green-500/15 border border-green-500/20"
                    >
                      <BadgePercent className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 text-sm font-medium">
                        Save {formatCurrency(savings)} ({savingsPercent}% off)
                      </span>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Items section */}
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Package className="w-4 h-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    What&apos;s Included
                  </h3>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {qrData.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1, duration: 0.4 }}
                      className="group flex items-center gap-4 p-3 rounded-xl bg-secondary/50 dark:bg-input/20 border border-border/50 hover:border-cyellow/30 transition-all duration-300"
                    >
                      {/* Item image */}
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                        {item.file_manager_url ? (
                          <Image
                            src={item.file_manager_url}
                            alt={item.item_name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                            sizes="64px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      {/* Item details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">
                          {item.item_name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          {item.variant && (
                            <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">
                              {item.variant.name}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground capitalize">
                            {item.item_type}
                          </span>
                        </div>
                      </div>

                      {/* Quantity & price */}
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Order Now button */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1, duration: 0.5 }}
                  className="pt-2"
                >
                  <Button
                    id="qr-order-now-btn"
                    onClick={handleOrderNow}
                    className="w-full h-14 bg-gradient-to-r from-cyellow to-[#c8935f] hover:from-[#a6764b] hover:to-[#b5824e] text-white text-lg font-semibold rounded-xl shadow-lg shadow-cyellow/20 hover:shadow-cyellow/30 transition-all duration-300 group"
                  >
                    <ShoppingBag className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    Order Now
                  </Button>
                </motion.div>

                {/* Subtle info */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.5 }}
                  className="text-center text-xs text-muted-foreground pt-1"
                >
                  <Tag className="w-3 h-3 inline-block mr-1" />
                  Limited time offer • Secure checkout
                </motion.p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
