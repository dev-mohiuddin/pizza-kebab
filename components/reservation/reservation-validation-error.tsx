"use client";

import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ReservationValidationErrorProps {
  errorCode: "reservation_not_approved" | "order_already_placed";
  message: string;
  data?: {
    reservation_id?: number;
    status?: string;
    order_count?: number;
    order_ids?: number[];
  };
}

export default function ReservationValidationError({
  errorCode,
  message,
  data,
}: ReservationValidationErrorProps) {
  const router = useRouter();

  const isNotApproved = errorCode === "reservation_not_approved";
  const isOrderAlreadyPlaced = errorCode === "order_already_placed";

  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-2">
        <CardHeader className="pb-6">
          <div className="flex items-center gap-3 mb-2">
            {isNotApproved ? (
              <Clock className="w-8 h-8 text-amber-500" />
            ) : (
              <CheckCircle2 className="w-8 h-8 text-blue-500" />
            )}
            <CardTitle className="text-xl">
              {isNotApproved ? "Reservation Pending" : "Order Already Placed"}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Main Message */}
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {message}
            </p>
          </div>

          {/* Details Section */}
          <div className="space-y-3 text-sm">
            {isNotApproved && (
              <div className="space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Reservation Status
                </p>
                <div className="bg-amber-50 dark:bg-amber-950 p-3 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-amber-900 dark:text-amber-100 capitalize">
                    Status: <span className="font-semibold">{data?.status || "Pending"}</span>
                  </p>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs">
                  Your reservation is being reviewed. You'll be able to place an order once it's approved.
                </p>
              </div>
            )}

            {isOrderAlreadyPlaced && (
              <div className="space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Existing Orders
                </p>
                <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-blue-900 dark:text-blue-100">
                    <span className="font-semibold">{data?.order_count || 1}</span> order{" "}
                    {data?.order_count === 1 ? "has" : "have"} already been placed
                  </p>
                  {data?.order_ids && data.order_ids.length > 0 && (
                    <p className="text-blue-800 dark:text-blue-200 text-xs mt-1">
                      Order ID{data.order_ids.length > 1 ? "s" : ""}: {data.order_ids.join(", ")}
                    </p>
                  )}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs">
                  Your menu has already been selected and confirmed for this reservation.
                </p>
              </div>
            )}

            {/* Reservation ID */}
            {data?.reservation_id && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                <p className="text-slate-500 dark:text-slate-400">
                  Reservation ID: <span className="font-mono font-semibold">{data.reservation_id}</span>
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {/* <Button
              variant="outline"
              onClick={() => router.back()}
              className="w-full"
            >
              Go Back
            </Button> */}
            <Button
              onClick={() => router.push("/")}
              className="w-full"
            >
              Return to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
