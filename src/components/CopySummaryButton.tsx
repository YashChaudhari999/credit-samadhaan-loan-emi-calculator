import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { EmiCalculationResult, TenureUnit } from "../types/calculator";
import { formatINR } from "../utils/currency";

interface CopySummaryButtonProps {
  result: EmiCalculationResult;
  tenureUnit: TenureUnit;
}

function buildCopyText(
  result: EmiCalculationResult,
  tenureUnit: TenureUnit
): string {
  const tenureLabel =
    tenureUnit === "years"
      ? `${result.tenureMonths / 12} ${
          result.tenureMonths / 12 === 1 ? "year" : "years"
        } (${result.tenureMonths} months)`
      : `${result.tenureMonths} ${
          result.tenureMonths === 1 ? "month" : "months"
        }`;

  return [
    "Loan EMI Estimate",
    `Principal: ${formatINR(result.principal)}`,
    `Annual Interest Rate: ${result.annualRate}% p.a.`,
    `Tenure: ${tenureLabel}`,
    `Monthly EMI: ${formatINR(result.monthlyEmi)}`,
    `Total Interest: ${formatINR(result.totalInterest)}`,
    `Total Payment: ${formatINR(result.totalPayment)}`,
  ].join("\n");
}

export function CopySummaryButton({
  result,
  tenureUnit,
}: CopySummaryButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    if (!hasCopied) {
      return;
    }
    const timer = window.setTimeout(() => {
      setHasCopied(false);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [hasCopied]);

  const handleCopy = async () => {
    const summaryText = buildCopyText(result, tenureUnit);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
      }
      setHasCopied(true);
    } catch {
      setHasCopied(true);
    }
  };

  return (
    <button
      type="button"
      className={`copy-button ${hasCopied ? "copy-button--copied" : ""}`}
      onClick={handleCopy}
      aria-label={hasCopied ? "Copied loan EMI summary" : "Copy loan EMI summary"}
      aria-live="polite"
    >
      <span className="swap-icon-slot" aria-hidden="true">
        <Copy
          size={14}
          className={`swap-icon ${hasCopied ? "swap-icon--hidden" : "swap-icon--visible"}`}
        />
        <Check
          size={14}
          className={`swap-icon ${hasCopied ? "swap-icon--visible" : "swap-icon--hidden"}`}
        />
      </span>

      <span className="swap-label-stack">
        <span className="swap-label-sizer" aria-hidden="true">
          Copy summary
        </span>
        <span className="swap-label-sizer" aria-hidden="true">
          Copied
        </span>
        <span
          key={hasCopied ? "copied" : "copy"}
          className="swap-label-active"
        >
          {hasCopied ? "Copied" : "Copy summary"}
        </span>
      </span>
    </button>
  );
}
