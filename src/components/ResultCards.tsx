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

const DONUT_RADIUS = 50;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function ResultCards({ result, validation }: ResultCardsProps) {
  if (!result || !validation.isValid) {
    const invalidFields: string[] = [];
    if (!validation.loanAmount.isValid) invalidFields.push("loan amount");
    if (!validation.annualRate.isValid) invalidFields.push("interest rate");
    if (!validation.tenure.isValid) invalidFields.push("loan tenure");

    return (
      <section
        className="statement-section"
        aria-labelledby="results-heading"
      >
        <div className="statement-empty" role="status" aria-live="polite">
          <div className="empty-banner">
            <span className="empty-icon" aria-hidden="true">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h2 id="results-heading" className="empty-title">
                Enter valid {invalidFields.join(" and ")} to calculate EMI
              </h2>
              <p className="empty-description">
                Results pause until the highlighted{" "}
                {invalidFields.length === 1 ? "field meets" : "fields meet"} the
                supported limits.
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

  const principalArc = (principalShare / 100) * DONUT_CIRCUMFERENCE;
  const interestArc = Math.max(0, DONUT_CIRCUMFERENCE - principalArc);

  return (
    <section className="statement-section" aria-labelledby="results-heading">
      <div className="emi-plaque" aria-live="polite">
        <div className="emi-plaque-header">
          <h2 id="results-heading" className="emi-plaque-label">
            Monthly EMI
          </h2>
          <span className="emi-plaque-icon" aria-hidden="true">
            <IndianRupee size={16} />
          </span>
        </div>

        <p className="emi-plaque-amount" data-testid="monthly-emi-value">
          {formatINR(result.monthlyEmi)}
        </p>

        <p className="emi-plaque-caption">
          Due every month across {result.tenureMonths}{" "}
          {result.tenureMonths === 1 ? "instalment" : "instalments"}
        </p>
      </div>

      <div className="breakdown-grid">
        <div className="donut-wrapper">
          <svg
            className="donut-svg"
            viewBox="0 0 132 132"
            role="img"
            aria-label={`Repayment split: ${principalShare.toFixed(
              1
            )}% principal and ${interestShare.toFixed(1)}% total interest`}
          >
            <circle
              cx="66"
              cy="66"
              r={DONUT_RADIUS}
              fill="none"
              stroke="var(--rule-line)"
              strokeWidth="14"
            />
            <circle
              cx="66"
              cy="66"
              r={DONUT_RADIUS}
              fill="none"
              stroke="var(--ink-navy)"
              strokeWidth="14"
              strokeDasharray={`${principalArc} ${DONUT_CIRCUMFERENCE}`}
              strokeDashoffset={0}
              transform="rotate(-90 66 66)"
            />
            {interestArc > 0.01 && (
              <circle
                cx="66"
                cy="66"
                r={DONUT_RADIUS}
                fill="none"
                stroke="var(--accent-teal)"
                strokeWidth="14"
                strokeDasharray={`${interestArc} ${DONUT_CIRCUMFERENCE}`}
                strokeDashoffset={-principalArc}
                transform="rotate(-90 66 66)"
              />
            )}
            <text
              x="66"
              y="62"
              textAnchor="middle"
              className="donut-center-value"
            >
              {interestShare.toFixed(1)}%
            </text>
            <text
              x="66"
              y="79"
              textAnchor="middle"
              className="donut-center-label"
            >
              interest
            </text>
          </svg>
        </div>

        <div className="accounting-ledger">
          <article className="accounting-row">
            <div className="accounting-key">
              <span
                className="legend-swatch legend-swatch--principal"
                aria-hidden="true"
              />
              <span>Principal</span>
            </div>
            <p className="accounting-value">{formatINR(result.principal)}</p>
          </article>

          <article className="accounting-row">
            <div className="accounting-key">
              <span
                className="legend-swatch legend-swatch--interest"
                aria-hidden="true"
              />
              <div>
                <h3>Total Interest</h3>
                <span className="accounting-sub">
                  {interestShare.toFixed(1)}% of total
                </span>
              </div>
            </div>
            <p
              className="accounting-value accounting-value--teal"
              data-testid="total-interest-value"
            >
              {formatINR(result.totalInterest)}
            </p>
          </article>

          <article className="accounting-row accounting-row--total">
            <div className="accounting-key">
              <h3>Total Payment</h3>
            </div>
            <p
              className="accounting-value accounting-value--total"
              data-testid="total-payment-value"
            >
              {formatINR(result.totalPayment)}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
