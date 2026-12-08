import { AlertTriangle, IndianRupee } from "lucide-react";
import type {
  CalculatorValidationResult,
  EmiCalculationResult,
} from "../types/calculator";
import { formatINR } from "../utils/currency";

interface ResultCardsProps {
  result: EmiCalculationResult | null;
  validation: CalculatorValidationResult;
}

export function ResultCards({ result, validation }: ResultCardsProps) {
  if (!result || !validation.isValid) {
    const invalidFields: string[] = [];
    if (!validation.loanAmount.isValid) invalidFields.push("loan amount");
    if (!validation.annualRate.isValid) invalidFields.push("interest rate");
    if (!validation.tenure.isValid) invalidFields.push("loan tenure");

    return (
      <section
        className="sheet statement-sheet"
        aria-labelledby="results-heading"
      >
        <div className="sheet-header">
          <div>
            <h2 id="results-heading" className="sheet-title">
              Repayment breakdown
            </h2>
            <p className="sheet-subtitle">
              Figures update live as soon as all inputs are valid.
            </p>
          </div>
        </div>

        <div className="statement-empty" role="status" aria-live="polite">
          <div className="empty-banner">
            <span className="empty-icon" aria-hidden="true">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h3 className="empty-title">
                Enter valid {invalidFields.join(" and ")} to calculate EMI
              </h3>
              <p className="empty-description">
                Calculation is paused until the highlighted{" "}
                {invalidFields.length === 1 ? "field meets" : "fields meet"} the
                allowed range.
              </p>
            </div>
          </div>

          <div className="empty-ledger" aria-hidden="true">
            <div className="empty-ledger-row">
              <span>Monthly EMI</span>
              <strong>—</strong>
            </div>
            <div className="empty-ledger-row">
              <span>Total Interest</span>
              <strong>—</strong>
            </div>
            <div className="empty-ledger-row">
              <span>Total Payment</span>
              <strong>—</strong>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const principalShare =
    result.totalPayment > 0
      ? (result.principal / result.totalPayment) * 100
      : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return (
    <section
      className="sheet statement-sheet"
      aria-labelledby="results-heading"
    >
      <div className="statement-hero" aria-live="polite">
        <div className="statement-hero-top">
          <h2 id="results-heading" className="statement-hero-label">
            Monthly EMI
          </h2>
          <span className="statement-hero-badge" aria-hidden="true">
            <IndianRupee size={16} />
          </span>
        </div>

        <p
          className="statement-hero-amount"
          data-testid="monthly-emi-value"
        >
          {formatINR(result.monthlyEmi)}
        </p>

        <p className="statement-hero-caption">
          Payable monthly across {result.tenureMonths}{" "}
          {result.tenureMonths === 1 ? "instalment" : "instalments"}
        </p>
      </div>

      <div className="ledger-metrics">
        <article className="ledger-cell ledger-cell--interest">
          <h3 className="ledger-label">Total Interest</h3>
          <p
            className="ledger-amount ledger-amount--teal"
            data-testid="total-interest-value"
          >
            {formatINR(result.totalInterest)}
          </p>
          <p className="ledger-meta">
            {interestShare.toFixed(1)}% of total repayment
          </p>
        </article>

        <article className="ledger-cell">
          <h3 className="ledger-label">Total Payment</h3>
          <p className="ledger-amount" data-testid="total-payment-value">
            {formatINR(result.totalPayment)}
          </p>
          <p className="ledger-meta">Principal plus interest</p>
        </article>
      </div>

      <div className="composition-section">
        <div className="composition-header">
          <span className="composition-title">Repayment composition</span>
          <span className="composition-ratio">
            {principalShare.toFixed(1)}% principal, {interestShare.toFixed(1)}%
            interest
          </span>
        </div>

        <div
          className="composition-track"
          role="img"
          aria-label={`Principal accounts for ${principalShare.toFixed(
            1
          )}% and interest accounts for ${interestShare.toFixed(
            1
          )}% of total payment`}
        >
          <div
            className="composition-principal"
            style={{ width: `${principalShare}%` }}
          />
          <div
            className="composition-interest"
            style={{ width: `${interestShare}%` }}
          />
        </div>

        <div className="composition-legend">
          <div className="legend-row">
            <span
              className="legend-swatch legend-swatch--principal"
              aria-hidden="true"
            />
            <span className="legend-name">Principal</span>
            <span className="legend-value">{formatINR(result.principal)}</span>
          </div>
          <div className="legend-row">
            <span
              className="legend-swatch legend-swatch--interest"
              aria-hidden="true"
            />
            <span className="legend-name">Total interest</span>
            <span className="legend-value">
              {formatINR(result.totalInterest)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
