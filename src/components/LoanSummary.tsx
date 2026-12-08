import { Info } from "lucide-react";
import type { EmiCalculationResult, TenureUnit } from "../types/calculator";
import { formatINR } from "../utils/currency";

interface LoanSummaryProps {
  result: EmiCalculationResult | null;
  tenureUnit: TenureUnit;
}

function formatTenureSummary(tenureMonths: number, unit: TenureUnit): string {
  const monthsText = `${tenureMonths} ${
    tenureMonths === 1 ? "month" : "months"
  }`;

  if (unit === "years") {
    const years = tenureMonths / 12;
    const yearsText = `${years} ${years === 1 ? "year" : "years"}`;
    return `${yearsText} (${monthsText})`;
  }

  if (tenureMonths >= 12 && tenureMonths % 12 === 0) {
    const years = tenureMonths / 12;
    return `${monthsText} (${years} ${years === 1 ? "year" : "years"})`;
  }

  return monthsText;
}

export function LoanSummary({ result, tenureUnit }: LoanSummaryProps) {
  return (
    <section
      className="sheet summary-sheet"
      aria-labelledby="summary-heading"
    >
      <h2 id="summary-heading" className="sheet-title">
        Loan summary and assumptions
      </h2>

      {result ? (
        <dl className="summary-grid">
          <div className="summary-cell">
            <dt className="summary-term">Principal amount</dt>
            <dd className="summary-detail" data-testid="summary-principal">
              {formatINR(result.principal)}
            </dd>
          </div>
          <div className="summary-cell">
            <dt className="summary-term">Annual interest rate</dt>
            <dd className="summary-detail" data-testid="summary-rate">
              {result.annualRate}% p.a.
            </dd>
          </div>
          <div className="summary-cell">
            <dt className="summary-term">Loan tenure</dt>
            <dd className="summary-detail" data-testid="summary-tenure">
              {formatTenureSummary(result.tenureMonths, tenureUnit)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="summary-empty-note">
          Loan summary will display once all input fields are valid.
        </p>
      )}

      <div className="assumptions-note">
        <Info size={16} className="assumptions-icon" aria-hidden="true" />
        <p className="assumptions-text">
          Assumes a fixed annual interest rate and monthly reducing-balance
          repayments. Intermediate calculations run at full precision and
          displayed INR figures are rounded to two decimal places.
        </p>
      </div>
    </section>
  );
}
