const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerInFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const UNGROUPED_NUMBER_PATTERN = /^-?\d+(?:\.\d+)?$/;
const INDIAN_GROUPED_NUMBER_PATTERN = /^-?\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d+)?$/;
const INTERNATIONAL_GROUPED_NUMBER_PATTERN = /^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;

/**
 * Formats a finite numeric value in INR (₹) using the Indian numbering system
 * rounded to exactly two decimal places for display.
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError("Currency amount must be a finite number.");
  }

  const safeAmount = amount === 0 ? 0 : amount;
  return inrFormatter.format(safeAmount);
}

/**
 * Formats a finite numeric value using Indian digit grouping without forcing
 * trailing decimal zeroes (used inside the loan amount input).
 */
export function formatIndianNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError("Numeric value must be finite.");
  }

  const safeValue = value === 0 ? 0 : value;
  const [integerPart, fractionalPart] = safeValue.toString().split(".");
  const formattedInt = integerInFormatter.format(Number(integerPart));

  return fractionalPart !== undefined
    ? `${formattedInt}.${fractionalPart}`
    : formattedInt;
}

/**
 * Formats a compact Indian denomination helper (Lakh / Crore) for secondary
 * visual context alongside the loan amount field.
 */
export function formatIndianMagnitude(amount: number): string {
  if (!Number.isFinite(amount) || amount < 100_000) {
    return "";
  }

  if (amount >= 10_000_000) {
    const crores = Number((amount / 10_000_000).toFixed(2));
    return `₹${crores} Crore`;
  }

  const lakhs = Number((amount / 100_000).toFixed(2));
  return `₹${lakhs} Lakh`;
}

/**
 * Strictly parses a user-entered loan amount string that may contain valid
 * Indian/international comma grouping or an optional leading ₹ symbol.
 * Returns null for empty or malformed strings instead of silently truncating.
 */
export function parseLoanAmountString(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return null;
  }

  const withoutSymbol = trimmed.startsWith("₹")
    ? trimmed.slice(1).trim()
    : trimmed;

  if (withoutSymbol === "") {
    return null;
  }

  const isValidFormat =
    UNGROUPED_NUMBER_PATTERN.test(withoutSymbol) ||
    INDIAN_GROUPED_NUMBER_PATTERN.test(withoutSymbol) ||
    INTERNATIONAL_GROUPED_NUMBER_PATTERN.test(withoutSymbol);

  if (!isValidFormat) {
    return null;
  }

  const normalized = withoutSymbol.replace(/,/g, "");
  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return parsed === 0 ? 0 : parsed;
}
