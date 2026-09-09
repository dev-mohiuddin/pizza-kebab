"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { MotionDiv } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function PaymentCallbackPage() {
  const [status, setStatus] = useState<"processing" | "success" | "failed">("processing");
  const [message, setMessage] = useState("Processing payment return...");

  useEffect(() => {
    // Check URL parameters for payment status
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get("status");
    const orderId = urlParams.get("order_id");
    const paymentMethod = urlParams.get("payment_method");

    if (paymentStatus === "success") {
      setStatus("success");
      setMessage("Payment completed successfully!");
    } else if (paymentStatus === "failed") {
      setStatus("failed");
      setMessage("Payment failed. Please try again.");
    } else {
      // Default to success if no status parameter
      setStatus("success");
      setMessage("Payment completed successfully!");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <MotionDiv
        className="max-w-md w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-card text-card-foreground rounded-xl border shadow-lg p-8 text-center">
          {/* Status Icon */}
          <MotionDiv
            className="mx-auto w-20 h-20 mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
          >
            {status === "success" ? (
              <div className="bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center w-full h-full">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
            ) : (
              <div className="bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center w-full h-full">
                <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
              </div>
            )}
          </MotionDiv>

          {/* Status Message */}
          <h1 className="text-2xl font-bold mb-3 text-foreground">
            {status === "success" ? "Payment Successful!" : "Payment Failed"}
          </h1>
          <p className="text-muted-foreground mb-8">{message}</p>

          {/* Processing State */}
          {status === "processing" && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-6">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing...</span>
            </div>
          )}

          {/* Home Button */}
          <Button
            asChild
            className="w-full bg-cyellow hover:bg-cyellow/90 text-cblack font-bold"
          >
            <Link href="/" className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </MotionDiv>
    </div>
  );
}
