"use client";

import { format } from "date-fns";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import TimeSelectInput from "@/components/checkout/time-select-input";
import { cn } from "@/lib/utils";
import {
  type FulfillmentTimeOption,
  formatTimeLabel,
  getEarliestFulfillmentTime,
  hasRemainingSameDayTime,
} from "@/lib/checkout-fulfillment-time";

type FulfillmentTimeCardProps = {
  deliveryType: "pickup" | "delivery" | string;
  leadMinutes: number;
  option: FulfillmentTimeOption;
  customTime: string;
  onOptionChange: (option: FulfillmentTimeOption) => void;
  onCustomTimeChange: (value: string) => void;
};

function TimeRadio({
  checked,
  label,
  hint,
  disabled,
  onSelect,
}: {
  checked: boolean;
  label: string;
  hint?: string;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-md px-1 py-2 text-left transition-colors",
        disabled ? "cursor-not-allowed opacity-50" : "hover:bg-accent/40",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
          checked ? "border-cyellow" : "border-input",
        )}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-cyellow" />}
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block text-sm",
            checked ? "font-medium text-foreground" : "text-muted-foreground",
          )}
        >
          {label}
        </span>
        {hint && (
          <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
        )}
      </span>
    </button>
  );
}

export default function FulfillmentTimeCard({
  deliveryType,
  leadMinutes,
  option,
  customTime,
  onOptionChange,
  onCustomTimeChange,
}: FulfillmentTimeCardProps) {
  const isPickup = deliveryType === "pickup";
  const title = isPickup ? "Pickup Time" : "Delivery Time";
  const asapHint = isPickup
    ? `Ready for pickup in about ${leadMinutes} min`
    : `Delivered in about ${leadMinutes} min`;
  const now = new Date();
  const todayLabel = format(now, "dd MMM yyyy");
  const earliest = getEarliestFulfillmentTime(leadMinutes, now);
  const canChooseLaterTime = hasRemainingSameDayTime(leadMinutes, now);
  const isCustom = option === "custom";

  return (
    <Card className="shadow-none dark:bg-cblack">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-5 text-muted-foreground">
          <Clock className="w-5 h-5" />
          <span className="text-lg font-normal">{title}</span>
        </div>

        <div role="radiogroup" aria-label={title} className="space-y-1">
          <TimeRadio
            checked={option === "asap"}
            label="As soon as possible"
            hint={asapHint}
            onSelect={() => onOptionChange("asap")}
          />
          <TimeRadio
            checked={isCustom}
            label="Choose your own time"
            disabled={!canChooseLaterTime}
            onSelect={() => onOptionChange("custom")}
          />
        </div>

        {isCustom && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pl-7">
            <div className="h-11 rounded-md border border-input bg-muted/30 px-3 text-sm flex items-center text-muted-foreground">
              {todayLabel}
            </div>
            <TimeSelectInput
              value={customTime}
              date={now}
              minTime={earliest}
              disabled={!canChooseLaterTime}
              placeholder="h:mm AM/PM"
              onActivate={() => onOptionChange("custom")}
              onChange={(value) => {
                onOptionChange("custom");
                onCustomTimeChange(value);
              }}
            />
          </div>
        )}

        {isCustom && canChooseLaterTime && (
          <p className="mt-2 pl-7 text-xs text-muted-foreground">
            Earliest available today: {formatTimeLabel(earliest)}
          </p>
        )}

        {!canChooseLaterTime && (
          <p className="mt-2 text-xs text-muted-foreground">
            No remaining time today. Please choose Pre-Order for a future date.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
