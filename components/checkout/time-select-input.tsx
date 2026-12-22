"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import AnalogTimeClock from "@/components/checkout/analog-time-clock";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  combineDateAndTime,
  filterTimeDraft,
  findEarliestMinute,
  formatTimeLabel,
  getHour12,
  getPeriod,
  hasSelectableTimeInPeriod,
  isCompleteTimeDraft,
  isSameCalendarDay,
  isSelectableTime,
  laterTimeMessage,
  needsMeridiem,
  parseLocalDateTime,
  parseTimeInput,
  toHour24,
  toLocalDateTimeValue,
} from "@/lib/checkout-fulfillment-time";

type TimeSelectInputProps = {
  value?: string;
  date: Date;
  minTime?: Date | null;
  disabled?: boolean;
  placeholder?: string;
  invalidMessage?: string;
  onChange: (value: string) => void;
  onActivate?: () => void;
};

function formatParsedTime(hours: number, minutes: number): string {
  const next = new Date();
  next.setHours(hours, minutes, 0, 0);
  return formatTimeLabel(next);
}

export default function TimeSelectInput({
  value,
  date,
  minTime,
  disabled = false,
  placeholder = "h:mm AM/PM",
  invalidMessage = "Use a time like 8:30 PM.",
  onChange,
  onActivate,
}: TimeSelectInputProps) {
  const selected = parseLocalDateTime(value);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusedRef = useRef(false);
  const dirtyRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(selected ? formatTimeLabel(selected) : "");
  const [error, setError] = useState("");
  const [pendingHour12, setPendingHour12] = useState<number | null>(
    selected ? getHour12(selected) : null,
  );
  const [pendingMinute, setPendingMinute] = useState<number | null>(
    selected ? selected.getMinutes() : null,
  );
  const [pendingPeriod, setPendingPeriod] = useState<"AM" | "PM">(
    selected
      ? getPeriod(selected)
      : minTime && minTime.getHours() >= 12
        ? "PM"
        : minTime
          ? "AM"
          : "PM",
  );

  useEffect(() => {
    if (focusedRef.current || error) return;
    const nextSelected = parseLocalDateTime(value);
    setDraft(nextSelected ? formatTimeLabel(nextSelected) : "");
    setPendingHour12(nextSelected ? getHour12(nextSelected) : null);
    setPendingMinute(nextSelected ? nextSelected.getMinutes() : null);
    if (nextSelected) setPendingPeriod(getPeriod(nextSelected));
  }, [value, error]);

  const selectedHour12 = selected ? getHour12(selected) : pendingHour12;
  const selectedMinute = selected ? selected.getMinutes() : pendingMinute;
  const selectedPeriod = selected ? getPeriod(selected) : pendingPeriod;

  const applyTime = (hours: number, minutes: number) => {
    const next = combineDateAndTime(date, hours, minutes);
    if (!isSameCalendarDay(next, date)) {
      setError("Please choose a time for the selected date.");
      return false;
    }
    if (!isSelectableTime(date, hours, minutes, minTime)) {
      setError(laterTimeMessage(minTime));
      return false;
    }
    onChange(toLocalDateTimeValue(next));
    setDraft(formatTimeLabel(next));
    setPendingHour12(getHour12(next));
    setPendingMinute(next.getMinutes());
    setPendingPeriod(getPeriod(next));
    setError("");
    dirtyRef.current = false;
    return true;
  };

  const commitDraft = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      if (dirtyRef.current || selected) {
        onChange("");
        setError("Please enter a time.");
      }
      return;
    }

    const parsed = parseTimeInput(trimmed);
    if (!parsed) {
      onChange("");
      setError(needsMeridiem(trimmed) ? "Please add AM or PM." : invalidMessage);
      return;
    }

    setDraft(formatParsedTime(parsed.hours, parsed.minutes));
    if (!applyTime(parsed.hours, parsed.minutes)) {
      onChange("");
    }
  };

  const chooseHour = (hour12: number) => {
    onActivate?.();
    const hours = toHour24(hour12, selectedPeriod);
    const minute = findEarliestMinute(
      date,
      hours,
      minTime,
      selectedMinute ?? 0,
    );
    setPendingHour12(hour12);
    if (minute == null) {
      setError(laterTimeMessage(minTime));
      return;
    }
    applyTime(hours, minute);
  };

  const chooseMinute = (minute: number) => {
    onActivate?.();
    if (selectedHour12 == null) {
      setPendingMinute(minute);
      setError("Please select an hour first.");
      return;
    }
    const hours = toHour24(selectedHour12, selectedPeriod);
    setPendingMinute(minute);
    applyTime(hours, minute);
  };

  const choosePeriod = (period: "AM" | "PM") => {
    onActivate?.();
    setPendingPeriod(period);
    if (!hasSelectableTimeInPeriod(date, period, minTime)) {
      setError(
        minTime
          ? `${period} is no longer available today. ${laterTimeMessage(minTime)}`
          : "Please choose a valid time.",
      );
      return;
    }
    if (selectedHour12 == null) return;
    const hours = toHour24(selectedHour12, period);
    const minute = findEarliestMinute(
      date,
      hours,
      minTime,
      selectedMinute ?? 0,
    );
    if (minute == null) {
      setError(laterTimeMessage(minTime));
      return;
    }
    applyTime(hours, minute);
  };

  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          "h-11 scroll-mt-20 rounded-md border bg-background flex items-center overflow-hidden",
          error ? "border-destructive" : "border-input",
          disabled && "opacity-50",
        )}
      >
        <Input
          ref={inputRef}
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          onFocus={(event) => {
            focusedRef.current = true;
            onActivate?.();
            setOpen(false);
            if (error) {
              const input = event.currentTarget;
              requestAnimationFrame(() => input.select());
            }
          }}
          onMouseUp={(event) => {
            if (!error) return;
            event.preventDefault();
            event.currentTarget.select();
          }}
          onChange={(event) => {
            onActivate?.();
            dirtyRef.current = true;
            const nextDraft = filterTimeDraft(event.target.value);
            setDraft(nextDraft);
            const parsed = parseTimeInput(nextDraft);
            if (parsed && isCompleteTimeDraft(nextDraft)) {
              if (!applyTime(parsed.hours, parsed.minutes)) onChange("");
              return;
            }
            if (isCompleteTimeDraft(nextDraft) || !nextDraft.trim()) {
              setError("");
            }
          }}
          onBlur={() => {
            focusedRef.current = false;
            commitDraft();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitDraft();
            }
          }}
          className="h-11 scroll-mt-20 border-0 shadow-none focus-visible:ring-0 rounded-none"
        />
        <Popover
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) return;
            requestAnimationFrame(() => {
              inputRef.current?.scrollIntoView({
                block: "start",
                behavior: "smooth",
              });
            });
          }}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              onMouseDown={(event) => {
                event.preventDefault();
                onActivate?.();
                if (focusedRef.current && draft.trim()) commitDraft();
              }}
              className="h-11 w-11 shrink-0 border-l border-input flex items-center justify-center text-muted-foreground hover:bg-accent/40 disabled:cursor-not-allowed"
              aria-label="Select time"
            >
              <Clock className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto max-h-[min(28rem,calc(100vh-1rem))] overflow-y-auto p-3"
            align="end"
            side="bottom"
            sideOffset={8}
            avoidCollisions={false}
            collisionPadding={12}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
          >
            <AnalogTimeClock
              date={date}
              minTime={minTime}
              hour12={selectedHour12}
              minute={selectedMinute}
              period={selectedPeriod}
              onHourSelect={chooseHour}
              onMinuteSelect={chooseMinute}
              onPeriodSelect={choosePeriod}
            />
          </PopoverContent>
        </Popover>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
