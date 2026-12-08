import { Calculator } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <Calculator size={24} strokeWidth={2.1} />
          </div>
          <div>
            <p className="header-eyebrow">
              Frontend assessment project for Credit Samadhaan
            </p>
            <h1 className="header-title">Loan EMI Calculator</h1>
            <p className="header-subtitle">
              Plan your borrowing with instant monthly instalment, interest
              cost, and total repayment estimates in INR.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
