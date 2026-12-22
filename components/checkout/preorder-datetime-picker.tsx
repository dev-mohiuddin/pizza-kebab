"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import TimeSelectInput from "@/components/checkout/time-select-input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  isFutureCalendarDay,
  parseLocalDateTime,
  startOfDay,
  toLocalDateTimeValue,
} from "@/lib/checkout-fulfillment-time";

type PreorderDateTimePickerProps = {
  value?: string;
  onChange: (value: string) => void;
};

export default function PreorderDateTimePicker({
  value,
  onChange,
}: PreorderDateTimePickerProps) {
  const selected = parseLocalDateTime(value);
  const [dateOpen, setDateOpen] = useState(false);
  const selectedDate = selected ? startOfDay(selected) : undefined;

  const updateDate = (date?: Date) => {
    if (!date || !isFutureCalendarDay(date)) return;
    const next = new Date(date);
    if (selected) {
      next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    } else {
      next.setHours(12, 0, 0, 0);
    }
    onChange(toLocalDateTimeValue(next));
    setDateOpen(false);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Popover open={dateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "h-11 w-full rounded-md border border-input bg-background px-3 text-left text-sm flex items-center justify-between",
              "hover:bg-accent/40 transition-colors",
            )}
          >
            <span className={selectedDate ? "text-foreground" : "text-muted-foreground"}>
              {selectedDate ? format(selectedDate, "dd MMM yyyy") : "Select future date"}
            </span>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={updateDate}
            disabled={(date) => !isFutureCalendarDay(date)}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      <TimeSelectInput
        value={selected ? toLocalDateTimeValue(selected) : ""}
        date={selectedDate || new Date()}
        disabled={!selectedDate}
        placeholder="h:mm AM/PM"
        onChange={onChange}
      />
    </div>
  );
}
