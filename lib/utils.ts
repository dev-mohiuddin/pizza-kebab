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
  return s?.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
};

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
