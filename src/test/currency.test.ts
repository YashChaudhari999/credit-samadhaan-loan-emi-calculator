import { describe, expect, it } from "vitest";
import {
  formatINR,
  formatIndianNumber,
  parseLoanAmountString,
} from "../utils/currency";

describe("currency formatting and parsing", () => {
  it("formats INR values using Indian numbering and two decimal places", () => {
    expect(formatINR(500_000)).toBe("₹5,00,000.00");
    expect(formatINR(10_258.2656)).toBe("₹10,258.27");
    expect(formatINR(0)).toBe("₹0.00");
    expect(formatINR(-0)).toBe("₹0.00");
  });

  it("formats Indian digit grouping for input display without rounding decimals", () => {
    expect(formatIndianNumber(500_000)).toBe("5,00,000");
    expect(formatIndianNumber(100_000_000)).toBe("10,00,00,000");
    expect(formatIndianNumber(500_000.75)).toBe("5,00,000.75");
  });

  it("parses formatted currency strings accurately without truncating at commas", () => {
    expect(parseLoanAmountString("5,00,000")).toBe(500_000);
    expect(parseLoanAmountString("₹5,00,000")).toBe(500_000);
    expect(parseLoanAmountString("10,00,00,000")).toBe(100_000_000);
    expect(parseLoanAmountString("100000.50")).toBe(100_000.5);
  });

  it("rejects empty or malformed numeric strings", () => {
    expect(parseLoanAmountString("")).toBeNull();
    expect(parseLoanAmountString("500abc")).toBeNull();
    expect(parseLoanAmountString("5,,000")).toBeNull();
    expect(parseLoanAmountString("1,23")).toBeNull();
    expect(parseLoanAmountString("₹")).toBeNull();
  });
});
