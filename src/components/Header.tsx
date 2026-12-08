import { Calculator } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-brand">
          <div className="brand-mark" aria-hidden="true">
            <Calculator size={20} strokeWidth={2.2} />
          </div>
          <div className="header-copy">
            <h1 className="header-title">Loan EMI Calculator</h1>
            <p className="header-subtitle">
              Monthly instalments, total interest, and repayment breakdown in
              Indian Rupees.
            </p>
          </div>
        </div>
        <p className="header-attribution">
          Frontend assessment project for Credit Samadhaan
        </p>
      </div>
    </header>
  );
}
