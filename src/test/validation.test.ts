import { describe, expect, it } from "vitest";
import {
  validateCalculatorInputs,
  validateInterestRate,
  validateLoanAmount,
  validateTenure,
} from "../utils/validation";

describe("validation logic", () => {
  describe("loan amount validation", () => {
    it("accepts valid plain and Indian-formatted amounts within bounds", () => {
      expect(validateLoanAmount("1000")).toEqual({
        isValid: true,
        value: 1000,
        error: null,
      });
      expect(validateLoanAmount("5,00,000")).toEqual({
        isValid: true,
        value: 500_000,
        error: null,
      });
      expect(validateLoanAmount("10,00,00,000")).toEqual({
        isValid: true,
        value: 100_000_000,
        error: null,
      });
    });

    it("rejects negative loan amounts", () => {
      const result = validateLoanAmount("-5000");
      expect(result.isValid).toBe(false);
      expect(result.value).toBeNull();
      expect(result.error).toMatch(/negative/i);
    });

    it("rejects loan amounts below ₹1,000 or above ₹10 crore", () => {
      expect(validateLoanAmount("999").isValid).toBe(false);
      expect(validateLoanAmount("100000001").isValid).toBe(false);
    });

    it("rejects empty or malformed numeric strings", () => {
      expect(validateLoanAmount("").isValid).toBe(false);
      expect(validateLoanAmount("500abc").isValid).toBe(false);
      expect(validateLoanAmount("5,,000").isValid).toBe(false);
      expect(validateLoanAmount("1,23").isValid).toBe(false);
    });
  });

  describe("interest rate validation", () => {
    it("accepts 0% interest rate and valid decimals up to 36%", () => {
      expect(validateInterestRate("0")).toEqual({
        isValid: true,
        value: 0,
        error: null,
      });
      expect(validateInterestRate("8.5")).toEqual({
        isValid: true,
        value: 8.5,
        error: null,
      });
      expect(validateInterestRate("36")).toEqual({
        isValid: true,
        value: 36,
        error: null,
      });
    });

    it("rejects interest rate above 36% or negative values", () => {
      const aboveMax = validateInterestRate("36.01");
      expect(aboveMax.isValid).toBe(false);
      expect(aboveMax.error).toMatch(/36%/i);

      expect(validateInterestRate("-0.5").isValid).toBe(false);
      expect(validateInterestRate("").isValid).toBe(false);
      expect(validateInterestRate("8..5").isValid).toBe(false);
    });
  });

  describe("tenure validation", () => {
    it("rejects zero, negative, and decimal tenures", () => {
      expect(validateTenure("0", "months").isValid).toBe(false);
      expect(validateTenure("-12", "months").isValid).toBe(false);
      expect(validateTenure("0", "years").isValid).toBe(false);
      expect(validateTenure("-2", "years").isValid).toBe(false);
      expect(validateTenure("2.5", "years").isValid).toBe(false);
    });

    it("enforces 1-30 years and 1-360 months limits", () => {
      expect(validateTenure("1", "years").isValid).toBe(true);
      expect(validateTenure("30", "years").isValid).toBe(true);
      expect(validateTenure("31", "years").isValid).toBe(false);

      expect(validateTenure("1", "months").isValid).toBe(true);
      expect(validateTenure("360", "months").isValid).toBe(true);
      expect(validateTenure("361", "months").isValid).toBe(false);
    });
  });

  describe("combined calculator validation & years-to-months conversion", () => {
    it("converts years to months when all inputs are valid", () => {
      const validation = validateCalculatorInputs({
        loanAmount: "5,00,000",
        annualRate: "8.5",
        tenure: "5",
        tenureUnit: "years",
      });

      expect(validation.isValid).toBe(true);
      expect(validation.tenureMonths).toBe(60);
    });

    it("marks overall validation invalid when any input fails", () => {
      const validation = validateCalculatorInputs({
        loanAmount: "-1000",
        annualRate: "8.5",
        tenure: "5",
        tenureUnit: "years",
      });

      expect(validation.isValid).toBe(false);
      expect(validation.loanAmount.isValid).toBe(false);
    });
  });
});
