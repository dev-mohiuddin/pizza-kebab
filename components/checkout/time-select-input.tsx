"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  combineDateAndTime,
  formatTimeLabel,
  parseLocalDateTime,
  parseTimeInput,
  sanitizeTimeDraft,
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

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTES = Array.from({ length: 60 }, (_, index) => index);

export default function TimeSelectInput({
  value,
  date,
  minTime,
  disabled = false,
  placeholder = "h:mm AM/PM",
  invalidMessage = "Use time format h:mm AM/PM.",
  onChange,
  onActivate,
}: TimeSelectInputProps) {
  const selected = parseLocalDateTime(value);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const caretRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(selected ? formatTimeLabel(selected) : "");
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(selected ? formatTimeLabel(selected) : "");
    setError("");
  }, [value]);

  useLayoutEffect(() => {
    if (caretRef.current == null || !inputRef.current) return;
    const nextCaret = Math.max(0, Math.min(caretRef.current, draft.length));
    inputRef.current.setSelectionRange(nextCaret, nextCaret);
    caretRef.current = null;
  }, [draft]);

  const selectedHour12 = selected ? selected.getHours() % 12 || 12 : null;
  const selectedMinute = selected ? selected.getMinutes() : null;
  const selectedPeriod = selected
    ? selected.getHours() >= 12
      ? "PM"
      : "AM"
    : "PM";

  const applyTime = (hours: number, minutes: number) => {
    const next = combineDateAndTime(date, hours, minutes);
    if (minTime && next.getTime() < minTime.getTime()) {
      setError("Please choose a later time.");
      return false;
    }
    onChange(toLocalDateTimeValue(next));
    setDraft(formatTimeLabel(next));
    setError("");
    return true;
  };

  const commitDraft = () => {
    if (!draft.trim()) {
      setDraft(selected ? formatTimeLabel(selected) : "");
      setError("");
      return;
    }

    const parsed = parseTimeInput(draft);
    if (!parsed) {
      setError(invalidMessage);
      setDraft(selected ? formatTimeLabel(selected) : "");
      return;
    }

    if (!applyTime(parsed.hours, parsed.minutes)) {
      setDraft(selected ? formatTimeLabel(selected) : "");
    }
  };

  const hourChoices = useMemo(() => HOURS, []);
  const minuteChoices = useMemo(() => MINUTES, []);

  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          "h-11 rounded-md border bg-background flex items-center overflow-hidden",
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
          maxLength={8}
          onFocus={() => onActivate?.()}
          onChange={(event) => {
            onActivate?.();
            const nextDraft = sanitizeTimeDraft(event.target.value);
            const rawCaret = event.target.selectionStart ?? nextDraft.length;
            caretRef.current = Math.min(rawCaret, nextDraft.length);
            setDraft(nextDraft);
            setError("");
          }}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitDraft();
            }
          }}
          className="h-11 border-0 shadow-none focus-visible:ring-0 rounded-none"
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onActivate?.()}
              className="h-11 w-11 shrink-0 border-l border-input flex items-center justify-center text-muted-foreground hover:bg-accent/40 disabled:cursor-not-allowed"
              aria-label="Select time"
            >
              <Clock className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-[248px] p-3" align="end">
            <div className="grid grid-cols-3 gap-2">
              <TimeColumn
                label="Hour"
                values={hourChoices}
                selected={selectedHour12}
                formatValue={(hour) => String(hour)}
                onSelect={(hour) => {
                  const period = selectedPeriod;
                  const hours =
                    period === "AM"
                      ? hour === 12
                        ? 0
                        : hour
                      : hour === 12
                        ? 12
                        : hour + 12;
                  applyTime(hours, selectedMinute ?? 0);
                }}
              />
              <TimeColumn
                label="Min"
                values={minuteChoices}
                selected={selectedMinute}
                formatValue={(minute) => String(minute).padStart(2, "0")}
                onSelect={(minute) => {
                  const hours = selected?.getHours() ?? (selectedPeriod === "PM" ? 12 : 0);
                  applyTime(hours, minute);
                }}
              />
              <div>
                <p className="mb-2 text-center text-xs text-muted-foreground">
                  AM/PM
                </p>
                <div className="space-y-1">
                  {(["AM", "PM"] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        const hour12 = selectedHour12 ?? 12;
                        const hours =
                          period === "AM"
                            ? hour12 === 12
                              ? 0
                              : hour12
                            : hour12 === 12
                              ? 12
                              : hour12 + 12;
                        applyTime(hours, selectedMinute ?? 0);
                      }}
                      className={cn(
                        "h-9 w-full rounded-md text-sm transition-colors",
                        selectedPeriod === period && selected
                          ? "bg-cyellow text-white"
                          : "hover:bg-accent/40 text-foreground",
                      )}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function TimeColumn({
  label,
  values,
  selected,
  formatValue,
  onSelect,
}: {
  label: string;
  values: number[];
  selected: number | null;
  formatValue: (value: number) => string;
  onSelect: (value: number) => void;
}) {
  const selectedRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "center" });
  }, [selected]);

  return (
    <div>
      <p className="mb-2 text-center text-xs text-muted-foreground">{label}</p>
      <div className="max-h-44 overflow-auto rounded-md border border-input">
        {values.map((value) => (
          <button
            key={value}
            ref={selected === value ? selectedRef : undefined}
            type="button"
            onClick={() => onSelect(value)}
            className={cn(
              "h-8 w-full text-sm transition-colors",
              selected === value
                ? "bg-cyellow text-white"
                : "hover:bg-accent/40 text-foreground",
            )}
          >
            {formatValue(value)}
          </button>
        ))}
      </div>
    </div>
  );
}
