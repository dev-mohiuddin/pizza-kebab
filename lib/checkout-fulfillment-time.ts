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
  const raw = String(value).trim();
  const localMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/,
  );
  if (localMatch) {
    const parsed = new Date(
      Number(localMatch[1]),
      Number(localMatch[2]) - 1,
      Number(localMatch[3]),
      Number(localMatch[4]),
      Number(localMatch[5]),
      Number(localMatch[6] || 0),
    );
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatReadyWhen(date: Date, now = new Date()): string {
  const time = formatTimeLabel(date);
  if (isSameCalendarDay(date, now)) return time;

  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
  return date.getFullYear() !== now.getFullYear()
    ? `${day} ${date.getFullYear()}, ${time}`
    : `${day}, ${time}`;
}

export function getOrderReadyText(
  orderData: any,
  asapMinutes?: unknown,
): string {
  const orderType = String(orderData?.order_type || "pickup").toLowerCase();
  const timeOption = String(
    orderData?.delivery?.time_option || orderData?.time_option || "",
  ).toLowerCase();

  if (timeOption === "custom") {
    const requestedAt = parseLocalDateTime(
      orderData?.delivery?.requested_time || orderData?.requested_time,
    );
    if (requestedAt) {
      const when = formatReadyWhen(requestedAt);
      return orderType === "delivery"
        ? `Delivery by ${when}`
        : `Pickup at ${when}`;
    }
  }

  return asapMinutes ? `~${asapMinutes} mins` : "";
}

// The order response may leave out the ready time, so keep what the customer saw at checkout
export function withReadyTime(
  orderData: any,
  payload: any,
  leadMinutes: number,
): any {
  const preOrderAt = payload?.pre_order_date_and_time;
  return {
    ...orderData,
    delivery: {
      ...orderData?.delivery,
      time_option: preOrderAt ? "custom" : payload?.delivery?.time_option,
      requested_time: preOrderAt || payload?.delivery?.requested_time,
    },
    pickup_time: orderData?.pickup_time || leadMinutes,
    delivery_time: orderData?.delivery_time || leadMinutes,
    cooking_time: orderData?.cooking_time || leadMinutes,
  };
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

export function getHour12(date: Date): number {
  return date.getHours() % 12 || 12;
}

export function getPeriod(date: Date): "AM" | "PM" {
  return date.getHours() >= 12 ? "PM" : "AM";
}

export function toHour24(hour12: number, period: "AM" | "PM"): number {
  if (period === "AM") return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

export function filterTimeDraft(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\./g, ":")
    .replace(/[^0-9:APM ]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 12);
}

export function sanitizeTimeDraft(raw: string): string {
  return filterTimeDraft(raw);
}

function resolvePeriod(periodRaw?: string): "AM" | "PM" | null {
  if (!periodRaw) return null;
  if (periodRaw === "A" || periodRaw === "AM") return "AM";
  if (periodRaw === "P" || periodRaw === "PM") return "PM";
  return null;
}

function fromHourPeriod(
  hour: number,
  minutes: number,
  periodRaw?: string,
): { hours: number; minutes: number } | null {
  if (!Number.isInteger(hour) || !Number.isInteger(minutes)) return null;
  if (minutes < 0 || minutes > 59) return null;

  const period = resolvePeriod(periodRaw);
  if (period) {
    if (hour < 1 || hour > 12) return null;
    return { hours: toHour24(hour, period), minutes };
  }

  if (hour === 0 || (hour >= 13 && hour <= 23)) {
    return { hours: hour, minutes };
  }

  return null;
}

export function parseTimeInput(
  raw: string,
): { hours: number; minutes: number } | null {
  const value = filterTimeDraft(raw).trim();
  if (!value) return null;

  const colonMatch = value.match(
    /^(\d{1,2}):(\d{1,2})(?:\s*(AM|PM|A|P))?$/,
  );
  if (colonMatch) {
    return fromHourPeriod(
      Number(colonMatch[1]),
      Number(colonMatch[2]),
      colonMatch[3],
    );
  }

  const hourPeriodMatch = value.match(/^(\d{1,2})\s*(AM|PM|A|P)$/);
  if (hourPeriodMatch) {
    return fromHourPeriod(Number(hourPeriodMatch[1]), 0, hourPeriodMatch[2]);
  }

  const hourColonPeriodMatch = value.match(/^(\d{1,2}):\s*(AM|PM|A|P)$/);
  if (hourColonPeriodMatch) {
    return fromHourPeriod(
      Number(hourColonPeriodMatch[1]),
      0,
      hourColonPeriodMatch[2],
    );
  }

  const compactMatch = value.match(/^(\d{3,4})\s*(AM|PM|A|P)?$/);
  if (compactMatch) {
    const digits = compactMatch[1];
    const hour =
      digits.length === 3 ? Number(digits.slice(0, 1)) : Number(digits.slice(0, 2));
    const minutes = Number(digits.slice(-2));
    return fromHourPeriod(hour, minutes, compactMatch[2]);
  }

  return null;
}

export function needsMeridiem(raw: string): boolean {
  const value = filterTimeDraft(raw).trim();
  return /^(\d{1,2}|\d{1,2}:\d{1,2}|\d{3,4})$/.test(value);
}

export function isCompleteTimeDraft(raw: string): boolean {
  const value = filterTimeDraft(raw).trim();
  return (
    /^(\d{1,2}):([0-5]\d)\s*(AM|PM)$/.test(value) ||
    /^(\d{1,2}):\s*(AM|PM)$/.test(value) ||
    /^(\d{3,4})\s*(AM|PM)$/.test(value) ||
    /^([01]?\d|2[0-3]):[0-5]\d$/.test(value)
  );
}

export function isSelectableTime(
  date: Date,
  hours: number,
  minutes: number,
  minTime?: Date | null,
): boolean {
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return false;
  const next = combineDateAndTime(date, hours, minutes);
  if (!isSameCalendarDay(next, date)) return false;
  if (minTime && next.getTime() < minTime.getTime()) return false;
  return true;
}

export function findEarliestMinute(
  date: Date,
  hours: number,
  minTime?: Date | null,
  preferredMinute = 0,
): number | null {
  if (isSelectableTime(date, hours, preferredMinute, minTime)) {
    return preferredMinute;
  }

  for (let minute = 0; minute < 60; minute += 1) {
    if (isSelectableTime(date, hours, minute, minTime)) return minute;
  }

  return null;
}

export function hasSelectableTimeInPeriod(
  date: Date,
  period: "AM" | "PM",
  minTime?: Date | null,
): boolean {
  for (let hour12 = 1; hour12 <= 12; hour12 += 1) {
    if (findEarliestMinute(date, toHour24(hour12, period), minTime) != null) {
      return true;
    }
  }
  return false;
}

export function laterTimeMessage(minTime?: Date | null): string {
  if (!minTime) return "Please choose a valid time.";
  return `Please choose a time at or after ${formatTimeLabel(minTime)} today.`;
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
