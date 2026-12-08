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
      className="card summary-card"
      aria-labelledby="summary-heading"
    >
      <h2 id="summary-heading" className="card-title">
        Loan Summary &amp; Assumptions
      </h2>

      {result ? (
        <dl className="summary-list">
          <div className="summary-item">
            <dt className="summary-term">Principal Loan Amount</dt>
            <dd className="summary-detail" data-testid="summary-principal">
              {formatINR(result.principal)}
            </dd>
          </div>
          <div className="summary-item">
            <dt className="summary-term">Annual Interest Rate</dt>
            <dd className="summary-detail" data-testid="summary-rate">
              {result.annualRate}% p.a.
            </dd>
          </div>
          <div className="summary-item">
            <dt className="summary-term">Loan Tenure</dt>
            <dd className="summary-detail" data-testid="summary-tenure">
              {formatTenureSummary(result.tenureMonths, tenureUnit)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="summary-empty-note">
          Enter valid loan inputs above to view the loan parameter summary.
        </p>
      )}

      <div className="assumptions-box">
        <Info size={17} className="assumptions-icon" aria-hidden="true" />
        <div className="assumptions-copy">
          <p>
            <strong>Calculation assumptions:</strong> This calculator assumes a
            fixed annual interest rate with equal monthly instalments under a
            monthly reducing-balance schedule.
          </p>
          <p>
            Intermediate values stay at full precision internally and monetary
            outputs are rounded to two decimal places for display only.
          </p>
        </div>
      </div>
    </section>
  );
}
