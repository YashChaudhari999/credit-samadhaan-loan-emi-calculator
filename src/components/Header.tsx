import { Calculator } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-mark" aria-hidden="true">
          <Calculator size={22} strokeWidth={2.1} />
        </div>
        <div className="header-copy">
          <h1 className="header-title">Loan EMI Calculator</h1>
          <p className="header-subtitle">
            Calculate monthly instalments, total interest payable, and total
            repayment in Indian Rupees.
          </p>
        </div>
      </div>
    </header>
  );
}
