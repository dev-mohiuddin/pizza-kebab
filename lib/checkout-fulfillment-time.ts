export type FulfillmentTimeOption = "asap" | "custom";

export function readPositiveMinutes(
  values: Array<unknown>,
  fallback: number,
): number {
  for (const value of values) {
    const minutes = Number(value);
    if (Number.isFinite(minutes) && minutes > 0) {
      return minutes;
    }
  }
  return fallback;
}

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(23, 59, 0, 0);
  return next;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isFutureCalendarDay(date: Date, now = new Date()): boolean {
  return startOfDay(date).getTime() > startOfDay(now).getTime();
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function toLocalDateTimeValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function parseLocalDateTime(value?: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function combineDateAndTime(
  date: Date,
  hours: number,
  minutes: number,
): Date {
  const next = new Date(date);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

export function formatTimeLabel(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${minutes} ${period}`;
}

export function sanitizeTimeDraft(raw: string): string {
  const upper = raw.toUpperCase();
  const periodIndex = upper.search(/[AP]/);
  const timePart = periodIndex >= 0 ? upper.slice(0, periodIndex) : upper;
  const periodPart = periodIndex >= 0 ? upper.slice(periodIndex) : "";
  const colonIndex = timePart.indexOf(":");

  let hour = "";
  let minute = "";
  let hasColon = colonIndex >= 0;

  if (hasColon) {
    hour = timePart.slice(0, colonIndex).replace(/\D/g, "").slice(0, 2);
    minute = timePart.slice(colonIndex + 1).replace(/\D/g, "").slice(0, 2);
  } else {
    const digits = timePart.replace(/\D/g, "");
    if (digits.length <= 2) {
      hour = digits;
    } else {
      hour = digits.slice(0, digits.length - 2);
      minute = digits.slice(-2);
      hasColon = true;
    }
  }

  if (hour.length === 2 && (Number(hour) < 1 || Number(hour) > 12)) {
    hour = hour.slice(0, 1);
  }
  if (hour === "0") hour = "";
  if (minute.length === 2 && Number(minute) > 59) {
    minute = minute.slice(0, 1);
  }

  let period = "";
  if (hour || hasColon || minute) {
    const compactPeriod = periodPart.replace(/[^APM]/g, "");
    if (compactPeriod.startsWith("AM")) period = "AM";
    else if (compactPeriod.startsWith("PM")) period = "PM";
    else if (compactPeriod.startsWith("A")) period = "A";
    else if (compactPeriod.startsWith("P")) period = "P";
  }

  let draft = hour;
  if (hasColon || minute) draft += `:${minute}`;
  if (period) draft += `${draft ? " " : ""}${period}`;
  return draft;
}

export function parseTimeInput(
  raw: string,
): { hours: number; minutes: number } | null {
  const value = raw.trim().toUpperCase().replace(/\s+/g, " ");
  const match = value.match(/^(1[0-2]|[1-9]):([0-5]\d) (AM|PM)$/);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3] as "AM" | "PM";

  if (period === "AM") hours = hours === 12 ? 0 : hours;
  if (period === "PM") hours = hours === 12 ? 12 : hours + 12;
  return { hours, minutes };
}

export function getEarliestFulfillmentTime(
  leadMinutes: number,
  now = new Date(),
): Date {
  const next = addMinutes(now, leadMinutes);
  next.setSeconds(0, 0);
  return next;
}

export function hasRemainingSameDayTime(
  leadMinutes: number,
  now = new Date(),
): boolean {
  const earliest = getEarliestFulfillmentTime(leadMinutes, now);
  return (
    isSameCalendarDay(earliest, now) &&
    earliest.getTime() <= endOfDay(now).getTime()
  );
}

export function resolveFulfillmentDateTime(
  option: FulfillmentTimeOption,
  customValue: string | undefined,
  leadMinutes: number,
  now = new Date(),
): Date | null {
  if (option === "asap") {
    const earliest = getEarliestFulfillmentTime(leadMinutes, now);
    return isSameCalendarDay(earliest, now) ? earliest : null;
  }

  const stored = parseLocalDateTime(customValue);
  if (stored && isSameCalendarDay(stored, now)) {
    return stored;
  }

  return null;
}

export function isValidSameDayFutureTime(
  value: Date | null,
  leadMinutes: number,
  now = new Date(),
): boolean {
  if (!value) return false;
  if (!isSameCalendarDay(value, now)) return false;
  return value.getTime() >= getEarliestFulfillmentTime(leadMinutes, now).getTime();
}

export function isValidTimeOnDate(
  value: Date | null,
  date: Date,
  minTime?: Date | null,
): boolean {
  if (!value) return false;
  if (!isSameCalendarDay(value, date)) return false;
  if (minTime && value.getTime() < minTime.getTime()) return false;
  return true;
}
