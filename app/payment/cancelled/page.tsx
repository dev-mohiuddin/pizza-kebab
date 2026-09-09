"use client";

import { XCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionDiv } from "@/components/ui/motion";
import Link from "next/link";

export default function PaymentCancelledPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <MotionDiv
        className="max-w-md w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="bg-card text-card-foreground rounded-xl border shadow-lg p-8 text-center">
          {/* Cancelled Icon */}
          <MotionDiv
            className="mx-auto w-20 h-20 mb-6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
          >
            <div className="bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center w-full h-full">
              <XCircle className="w-10 h-10 text-amber-600 dark:text-amber-400" />
            </div>
          </MotionDiv>

          {/* Cancelled Message */}
          <h1 className="text-2xl font-bold mb-3 text-foreground">
            Payment Cancelled
          </h1>
          <p className="text-muted-foreground mb-8">
            Your payment was cancelled. If you have any questions, please contact our support team.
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
      </MotionDiv>
    </div>
  );
}
