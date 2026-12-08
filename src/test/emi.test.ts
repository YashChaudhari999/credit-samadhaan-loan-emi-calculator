import { describe, expect, it } from "vitest";
import {
  MAX_TENURE_MONTHS,
  MIN_LOAN_AMOUNT,
} from "../types/calculator";
import {
  calculateAmortizationSchedule,
  calculateEmi,
  convertTenureToMonths,
} from "../utils/emi";

describe("calculateEmi & tenure conversion", () => {
  it("calculates EMI, total interest, and total payment for ₹5,00,000 at 8.5% over 60 months", () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 8.5,
      tenureMonths: 60,
    });

    expect(result.monthlyEmi).toBeCloseTo(10258.26566, 4);
    expect(result.totalPayment).toBeCloseTo(615495.9398, 3);
    expect(result.totalInterest).toBeCloseTo(115495.9398, 3);
  });

  it("handles a zero-interest loan without division-by-zero or NaN", () => {
    const result = calculateEmi({
      principal: 120_000,
      annualRate: 0,
      tenureMonths: 12,
    });

    expect(result.monthlyEmi).toBeCloseTo(10_000, 6);
    expect(result.totalPayment).toBeCloseTo(120_000, 6);
    expect(result.totalInterest).toBe(0);
  });

  it("calculates accurately for a one-month tenure", () => {
    const result = calculateEmi({
      principal: 100_000,
      annualRate: 12,
      tenureMonths: 1,
    });

    expect(result.monthlyEmi).toBeCloseTo(101_000, 6);
    expect(result.totalPayment).toBeCloseTo(101_000, 6);
    expect(result.totalInterest).toBeCloseTo(1_000, 6);
  });

  it("calculates accurately for the minimum permitted principal (₹1,000)", () => {
    const result = calculateEmi({
      principal: MIN_LOAN_AMOUNT,
      annualRate: 10,
      tenureMonths: 12,
    });

    expect(result.monthlyEmi).toBeCloseTo(87.91589, 4);
    expect(result.totalPayment).toBeCloseTo(1054.9906, 3);
    expect(result.totalInterest).toBeCloseTo(54.9906, 3);
  });

  it("calculates accurately for the maximum permitted tenure (360 months)", () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 8.5,
      tenureMonths: MAX_TENURE_MONTHS,
    });

    expect(result.monthlyEmi).toBeCloseTo(3844.56742, 4);
    expect(result.totalPayment).toBeCloseTo(1384044.2705, 3);
    expect(result.totalInterest).toBeCloseTo(884044.2705, 3);
  });

  it("converts years to months accurately", () => {
    expect(convertTenureToMonths(5, "years")).toBe(60);
    expect(convertTenureToMonths(30, "years")).toBe(360);
    expect(convertTenureToMonths(18, "months")).toBe(18);
  });

  it("computes total payment as unrounded monthly EMI multiplied by months", () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 8.5,
      tenureMonths: 60,
    });

    expect(result.totalPayment).toBeCloseTo(result.monthlyEmi * 60, 10);
    // Confirm it did not pre-round 10258.26566 -> 10258.27 before multiplying (which would be 615496.20)
    expect(result.totalPayment).toBeLessThan(615496.0);
  });

  it("computes total interest as total payment minus principal", () => {
    const result = calculateEmi({
      principal: 1_000_000,
      annualRate: 10,
      tenureMonths: 24,
    });

    expect(result.totalInterest).toBeCloseTo(
      result.totalPayment - result.principal,
      10
    );
  });

  it("throws on invalid non-positive principal, negative rate, or non-positive tenure", () => {
    expect(() =>
      calculateEmi({ principal: -5000, annualRate: 8.5, tenureMonths: 12 })
    ).toThrow();
    expect(() =>
      calculateEmi({ principal: 500_000, annualRate: -1, tenureMonths: 12 })
    ).toThrow();
    expect(() =>
      calculateEmi({ principal: 500_000, annualRate: 8.5, tenureMonths: 0 })
    ).toThrow();
    expect(() =>
      calculateEmi({ principal: 500_000, annualRate: 8.5, tenureMonths: -6 })
    ).toThrow();
    expect(() =>
      calculateEmi({ principal: 500_000, annualRate: 8.5, tenureMonths: 12.5 })
    ).toThrow();
  });

  it("builds an annual amortization schedule that reconciles principal, interest, and zero balance", () => {
    const schedule = calculateAmortizationSchedule({
      principal: 500_000,
      annualRate: 8.5,
      tenureMonths: 18,
    });

    expect(schedule).toHaveLength(2);
    expect(schedule[0].monthsInPeriod).toBe(12);
    expect(schedule[1].monthsInPeriod).toBe(6);
    expect(schedule[1].closingBalance).toBe(0);

    const totalPrincipalPaid = schedule.reduce(
      (sum, row) => sum + row.principalPaid,
      0
    );
    const totalInterestPaid = schedule.reduce(
      (sum, row) => sum + row.interestPaid,
      0
    );
    const emiSummary = calculateEmi({
      principal: 500_000,
      annualRate: 8.5,
      tenureMonths: 18,
    });

    expect(totalPrincipalPaid).toBeCloseTo(500_000, 6);
    expect(totalInterestPaid).toBeCloseTo(emiSummary.totalInterest, 6);
  });
});
