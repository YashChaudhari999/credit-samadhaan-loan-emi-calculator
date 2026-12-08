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
      className="summary-band"
      aria-labelledby="summary-heading"
    >
      <h2 id="summary-heading" className="summary-heading">
        Loan summary &amp; assumptions
      </h2>

      {result ? (
        <dl className="summary-columns">
          <div className="summary-column">
            <dt className="summary-term">Principal</dt>
            <dd className="summary-detail" data-testid="summary-principal">
              {formatINR(result.principal)}
            </dd>
          </div>
          <div className="summary-column">
            <dt className="summary-term">Annual rate</dt>
            <dd className="summary-detail" data-testid="summary-rate">
              {result.annualRate}% p.a.
            </dd>
          </div>
          <div className="summary-column">
            <dt className="summary-term">Tenure</dt>
            <dd className="summary-detail" data-testid="summary-tenure">
              {formatTenureSummary(result.tenureMonths, tenureUnit)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="summary-empty-note">
          Loan summary parameters display once all inputs are valid.
        </p>
      )}

      <div className="assumptions-note">
        <Info size={15} className="assumptions-icon" aria-hidden="true" />
        <p className="assumptions-text">
          Assumes a fixed annual interest rate and monthly reducing-balance
          repayments. Internal calculations run at full precision and displayed
          INR figures are rounded to two decimal places.
        </p>
      </div>
    </section>
  );
}
