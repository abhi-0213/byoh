type Numeric = number | string | { toString(): string };

function toNumber(value: Numeric): number {
  const num = typeof value === "number" ? value : Number(value.toString());
  return Number.isFinite(num) ? num : 0;
}

/** Formats a number/decimal as Indian Rupees, e.g. ₹1,25,000 */
export function formatINR(value: Numeric): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

/** Formats a plain Indian-style number, e.g. 1,25,000 (no currency symbol). */
export function formatIndianNumber(value: Numeric): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(toNumber(value));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}
