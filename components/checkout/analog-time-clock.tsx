"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  findEarliestMinute,
  hasSelectableTimeInPeriod,
  isSelectableTime,
  toHour24,
} from "@/lib/checkout-fulfillment-time";

type ClockMode = "hour" | "minute";

type AnalogTimeClockProps = {
  date: Date;
  minTime?: Date | null;
  hour12: number | null;
  minute: number | null;
  period: "AM" | "PM";
  onHourSelect: (hour12: number) => void;
  onMinuteSelect: (minute: number) => void;
  onPeriodSelect: (period: "AM" | "PM") => void;
};

const SIZE = 212;
const CENTER = SIZE / 2;
const NUMBER_RADIUS = 78;
const HAND_RADIUS = 62;
const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTE_MARKS = Array.from({ length: 12 }, (_, index) => index * 5);

function pointOnCircle(index: number, total: number, radius: number) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER + radius * Math.sin(angle),
  };
}

function minuteFromPointer(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): number {
  const x = clientX - rect.left - CENTER;
  const y = clientY - rect.top - CENTER;
  let degrees = (Math.atan2(y, x) * 180) / Math.PI + 90;
  if (degrees < 0) degrees += 360;
  return Math.round(degrees / 6) % 60;
}

function nearestEnabledMinute(
  minute: number,
  isEnabled: (value: number) => boolean,
): number | null {
  if (isEnabled(minute)) return minute;
  for (let offset = 1; offset < 60; offset += 1) {
    const later = (minute + offset) % 60;
    const earlier = (minute - offset + 60) % 60;
    if (isEnabled(later)) return later;
    if (isEnabled(earlier)) return earlier;
  }
  return null;
}

export default function AnalogTimeClock({
  date,
  minTime,
  hour12,
  minute,
  period,
  onHourSelect,
  onMinuteSelect,
  onPeriodSelect,
}: AnalogTimeClockProps) {
  const faceRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<ClockMode>("hour");
  const selectedHour = hour12 ?? 12;
  const selectedMinute = minute ?? 0;

  const hourEnabled = (value: number) =>
    findEarliestMinute(date, toHour24(value, period), minTime) != null;

  const minuteEnabled = (value: number) => {
    if (hour12 == null) return false;
    return isSelectableTime(date, toHour24(hour12, period), value, minTime);
  };

  const handAngle = useMemo(() => {
    if (mode === "hour") return ((selectedHour % 12) / 12) * 360;
    return (selectedMinute / 60) * 360;
  }, [mode, selectedHour, selectedMinute]);

  const applyPointerMinute = (clientX: number, clientY: number) => {
    const face = faceRef.current;
    if (!face || hour12 == null) return;
    const nextMinute = minuteFromPointer(
      clientX,
      clientY,
      face.getBoundingClientRect(),
    );
    const enabledMinute = nearestEnabledMinute(nextMinute, minuteEnabled);
    if (enabledMinute == null) return;
    onMinuteSelect(enabledMinute);
  };

  return (
    <div className="w-[228px] space-y-2.5">
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode("hour")}
          className={cn(
            "min-w-14 rounded-md px-2 py-1 text-2xl font-medium tabular-nums",
            mode === "hour"
              ? "bg-cyellow text-white"
              : "bg-muted/50 text-foreground",
          )}
        >
          {String(selectedHour).padStart(2, "0")}
        </button>
        <span className="text-2xl text-muted-foreground">:</span>
        <button
          type="button"
          onClick={() => setMode("minute")}
          className={cn(
            "min-w-14 rounded-md px-2 py-1 text-2xl font-medium tabular-nums",
            mode === "minute"
              ? "bg-cyellow text-white"
              : "bg-muted/50 text-foreground",
          )}
        >
          {String(selectedMinute).padStart(2, "0")}
        </button>
        <div className="ml-1 grid gap-1">
          {(["AM", "PM"] as const).map((item) => {
            const unavailable = !hasSelectableTimeInPeriod(date, item, minTime);
            return (
              <button
                key={item}
                type="button"
                disabled={unavailable}
                onClick={() => onPeriodSelect(item)}
                className={cn(
                  "h-7 min-w-12 rounded-md px-2 text-xs font-medium",
                  period === item
                    ? "bg-cyellow text-white"
                    : "bg-muted/50 text-foreground",
                  unavailable && "cursor-not-allowed opacity-40",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={faceRef}
        className="relative mx-auto rounded-full border border-input bg-muted/20"
        style={{ width: SIZE, height: SIZE }}
        onPointerDown={(event) => {
          if (mode !== "minute") return;
          if ((event.target as HTMLElement).closest("button")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          applyPointerMinute(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (mode !== "minute" || event.buttons !== 1) return;
          applyPointerMinute(event.clientX, event.clientY);
        }}
      >
        <div
          className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyellow"
          aria-hidden
        />
        <div
          className="absolute rounded-full bg-cyellow"
          style={{
            width: 2,
            height: HAND_RADIUS,
            top: `calc(50% - ${HAND_RADIUS}px)`,
            left: "calc(50% - 1px)",
            transform: `rotate(${handAngle}deg)`,
            transformOrigin: "50% 100%",
          }}
          aria-hidden
        />

        {mode === "hour"
          ? HOURS.map((hour) => {
              const point = pointOnCircle(hour % 12, 12, NUMBER_RADIUS);
              const enabled = hourEnabled(hour);
              const selected = hour12 === hour;
              return (
                <button
                  key={hour}
                  type="button"
                  disabled={!enabled}
                  onClick={() => {
                    onHourSelect(hour);
                    setMode("minute");
                  }}
                  className={cn(
                    "absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm transition-colors",
                    selected
                      ? "bg-cyellow text-white"
                      : "text-foreground hover:bg-accent/50",
                    !enabled && "cursor-not-allowed opacity-35 hover:bg-transparent",
                  )}
                  style={{ left: point.x, top: point.y }}
                >
                  {hour}
                </button>
              );
            })
          : MINUTE_MARKS.map((mark) => {
              const point = pointOnCircle(mark / 5, 12, NUMBER_RADIUS);
              const enabled = minuteEnabled(mark);
              const selected = selectedMinute === mark;
              return (
                <button
                  key={mark}
                  type="button"
                  disabled={!enabled}
                  onClick={(event) => {
                    event.stopPropagation();
                    onMinuteSelect(mark);
                  }}
                  className={cn(
                    "absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs transition-colors",
                    selected
                      ? "bg-cyellow text-white"
                      : "text-foreground hover:bg-accent/50",
                    !enabled && "cursor-not-allowed opacity-35 hover:bg-transparent",
                  )}
                  style={{ left: point.x, top: point.y }}
                >
                  {String(mark).padStart(2, "0")}
                </button>
              );
            })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {mode === "hour"
          ? "Select an hour"
          : "Select minutes, or drag the clock hand"}
      </p>
    </div>
  );
}
