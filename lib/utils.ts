import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";


export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a 24-hour time string "HH:MM:SS" or "HH:MM" into "h:mm AM/PM"
 */
export function formatTimeToAMPM(time24?: string | null): string {
  if (!time24) return "";
  const parts = time24.split(":");
  if (parts.length < 2) return time24;
  let hour = parseInt(parts[0], 10);
  const minute = parts[1];
  if (Number.isNaN(hour)) return time24;
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minute} ${ampm}`;
}

export const fullDashedBorder = (
  color: string = "#8c8c8c",
  dash: number = 10,
  gap: number = 10,
  width: number = 2,
): Record<string, string> => ({
  background: `
    repeating-linear-gradient(90deg, ${color} 0 ${dash}px, transparent ${dash}px ${
      dash + gap
    }px),
    repeating-linear-gradient(90deg, ${color} 0 ${dash}px, transparent ${dash}px ${
      dash + gap
    }px),
    repeating-linear-gradient(0deg,  ${color} 0 ${dash}px, transparent ${dash}px ${
      dash + gap
    }px),
    repeating-linear-gradient(0deg,  ${color} 0 ${dash}px, transparent ${
      dash + gap
    }px)
  `,
  backgroundPosition: `
    top left,
    bottom left,
    top left,
    top right
  `,
  backgroundSize: `
    100% ${width}px,
    100% ${width}px,
    ${width}px 100%,
    ${width}px 100%
  `,
  backgroundRepeat: "no-repeat",
});

export const formatLabel = (s: string): string => {
  if (!s) return "";
  return s
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/(?:^|\s|-|\/|"|')([a-z])/g, (match) => match.toUpperCase())
    .trim();
};

export const toTitleCase = formatLabel;


const currencyLocaleMap: Record<string, string> = {
  GBP: "en-GB",
  USD: "en-US",
  EUR: "de-DE",
  BDT: "bn-BD",
};

const currencySymbolMap: Record<string, string> = {
  GBP: "£",
  USD: "$",
  EUR: "€",
  BDT: "৳",
};

/**
 * Resolve active currency.
 * Priority: explicit arg → NEXT_PUBLIC_CURRENCY → window settings → GBP
 */
export function getActiveCurrency(currency?: string): string {
  if (currency) return String(currency).toUpperCase();

  const envCurrency = process.env.NEXT_PUBLIC_CURRENCY?.trim();
  if (envCurrency) return envCurrency.toUpperCase();

  if (typeof window !== "undefined") {
    try {
      const settings = (window as any).__SETTINGS_DATA__;
      const fromSettings =
        settings?.restaurantSettings?.currency ||
        settings?.config?.setting?.currency ||
        settings?.config?.setting?.restaurant?.currency ||
        settings?.currency;
      if (fromSettings) return String(fromSettings).toUpperCase();
    } catch {
      // ignore
    }
  }

  return "GBP";
}

/**
 * Format a monetary value using the restaurant currency (GBP / USD / EUR / …).
 * Call with no value to get just the currency symbol: formatCurrency() → "£" | "$" | "€"
 */
export function formatCurrency(
  value?: number | string,
  currency?: string,
): string {
  const activeCurrency = getActiveCurrency(currency);
  const locale = currencyLocaleMap[activeCurrency] || "en-GB";

  if (value === undefined) {
    try {
      const parts = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: activeCurrency,
      }).formatToParts(0);
      const symbol = parts.find((part) => part.type === "currency")?.value;
      if (symbol) return symbol;
    } catch {
      // fallback below
    }
    return currencySymbolMap[activeCurrency] || "£";
  }

  const number = Number(value);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: activeCurrency,
  }).format(Number.isNaN(number) ? 0 : number);
}

export const getCurrencySymbol = (currency?: string): string =>
  formatCurrency(undefined, currency);

const hasMenuPrice = (value: unknown) =>
  value !== undefined && value !== null && value !== "";

/** Combo meals store price on the item, not on variants. Prefer in_price, then out_price. */
export function getComboMealPrice(foodItem?: {
  in_price?: number | string | null;
  out_price?: number | string | null;
  price?: number | string | null;
} | null): number | string {
  if (hasMenuPrice(foodItem?.in_price)) return foodItem?.in_price as number | string;
  if (hasMenuPrice(foodItem?.out_price)) return foodItem?.out_price as number | string;
  if (hasMenuPrice(foodItem?.price)) return foodItem?.price as number | string;
  return 0;
}



export function calculateVAT(
  amount: number,
  vatRate: number,
  type: string = "exclusive",
): { type: string; net: number; vatAmount: number; totalWithVAT: number } {
  let net: number, vatAmount: number, totalWithVAT: number;

  if (type === "exclusive") {
    // amount is before VAT
    net = amount;
    vatAmount = net * (vatRate / 100);
    totalWithVAT = net + vatAmount;
  } else if (type === "inclusive") {
    // amount includes VAT
    totalWithVAT = amount;
    net = totalWithVAT / (1 + vatRate / 100);
    vatAmount = totalWithVAT - net;
  } else {
    totalWithVAT = amount;
    net = amount;
    vatAmount = 0;
  }

  // Optional: round to 2 decimal places
  if (typeof net === "number") {
    net = parseFloat(Number(net).toFixed(2));
  } else {
    net = 0;
  }
  if (typeof vatAmount === "number") {
    vatAmount = parseFloat(Number(vatAmount).toFixed(2));
  } else {
    vatAmount = 0;
  }
  if (typeof totalWithVAT === "number") {
    totalWithVAT = parseFloat(Number(totalWithVAT).toFixed(2));
  }
  return { type, net, vatAmount, totalWithVAT };
}

export function getWeightedVatRate(items: any[]): number {
  let weighted = 0;
  let weight = 0;
  for (const item of items || []) {
    const amount = Number(item?.price || 0) * Number(item?.quantity || 0);
    const rate = Number(item?.main_item?.vat || 0);
    if (amount > 0 && rate > 0) {
      weighted += rate * amount;
      weight += amount;
    }
  }
  return weight > 0 ? weighted / weight : 0;
}

/**
 * Pickup only: VAT on (subtotal + service charge - discount).
 * Delivery quotes/logic are left untouched.
 */
export function applyPickupServiceChargeVat<
  T extends { subtotal: number; totalVatAmount: number; finalTotal: number },
>(
  breakdown: T,
  opts: {
    deliveryType?: string | null;
    serviceCharge?: number | null;
    discount?: number | null;
    isVatEnabled?: boolean;
    items?: any[];
  },
): T {
  if (opts.deliveryType !== "pickup" || !opts.isVatEnabled) {
    return breakdown;
  }

  const rate = getWeightedVatRate(opts.items || []);
  if (rate <= 0) return breakdown;

  const serviceCharge = Number(opts.serviceCharge || 0);
  const discount = Number(opts.discount || 0);
  if (serviceCharge <= 0 && discount <= 0) {
    return breakdown;
  }

  const subtotal = Number(breakdown.subtotal || 0);
  const taxableBase = Math.max(0, subtotal + serviceCharge - discount);
  const vatAmount = calculateVAT(taxableBase, rate, "exclusive").vatAmount;

  return {
    ...breakdown,
    totalVatAmount: vatAmount,
    finalTotal: parseFloat((subtotal + vatAmount).toFixed(2)),
  };
}


// export const handleLogout = (): void => {
//   if (isLoggingOut) return;
//   isLoggingOut = true;
//   toast.error("Session expired! Please login again.");
//   localStorage.removeItem("persist:root");
//   localStorage.removeItem("token");
//   setTimeout(() => {
//     window.location.href = "/auth/login";
//   }, 2000);
// };
