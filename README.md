# Loan EMI Calculator

A responsive, accessible Loan EMI Calculator built with React, TypeScript, and Vite by **Yash Chaudhari** as a frontend development assessment for **Credit Samadhaan**. All calculations, currency formatting, and input validations execute entirely in the browser.

- **Live Demo (Vercel):** [https://credit-samadhaan-loan-emi-calculato.vercel.app](https://credit-samadhaan-loan-emi-calculato.vercel.app)
- **GitHub Repository:** [https://github.com/YashChaudhari999/credit-samadhaan-loan-emi-calculator](https://github.com/YashChaudhari999/credit-samadhaan-loan-emi-calculator)

## Features

- **Indian Rupee (INR) Formatting:** Displays monetary outputs using `Intl.NumberFormat("en-IN")` (`₹5,00,000.00`) and formats the loan amount input using Indian digit grouping (`5,00,000`) with a live Lakh/Crore magnitude badge.
- **Accurate Reducing-Balance EMI Calculation:** Computes Monthly EMI, Total Interest Payable, and Total Repayment Amount at full floating-point precision before rounding displayed outputs to two decimal places.
- **Flexible Tenure Toggle:** Switch cleanly between **Years** (`1–30`) and **Months** (`1–360`)—automatically converting values across units (e.g., `30 years` → `360 months`) while keeping the equivalent duration visible.
- **Convenient Controls, Scales & Reset:** Synchronized range sliders (including a logarithmic scale across ₹1,000–₹10 crore), increment/decrement stepper buttons (`-` / `+`), and a one-click **Reset** button restoring default values (`₹5,00,000`, `8.5%`, `5 years`).
- **Robust Validation & Safe Error States:** Rejects negative amounts, out-of-range values, decimals in tenure, empty fields, and malformed numeric strings without silently clamping user input or showing misleading results.
- **Accessible & Responsive Design:** Semantic HTML5 landmarks (`header`, `main`, `section`, `footer`), explicit labels, `aria-invalid`, `aria-describedby`, `role="alert"` error announcements, visible keyboard focus rings, and responsive desktop/mobile layouts with zero horizontal overflow.

## Tech Stack

- **React 19** + **TypeScript 5.8**
- **Vite 8**
- **Modern CSS** (modular `global.css` and `calculator.css` with CSS custom properties)
- **Lucide React** icons
- **Vitest** + **React Testing Library** + **jsdom**

## Project Structure

```text
src/
  components/
    CalculatorForm.tsx    # Controlled inputs, synced range scales, sliding toggle, steppers, and reset
    CopySummaryButton.tsx # Animated copy-to-clipboard quote pill button (Swap + Shine)
    Footer.tsx            # Estimate disclaimer and project attribution
    Header.tsx            # Brand gradient header with animated calculator emblem
    LoanSummary.tsx       # Loan summary, assumptions, and collapsible annual repayment schedule
    ResultCards.tsx       # Ice-blue results card, animated EMI hero, split bar, and KPI tiles
  hooks/
    useAnimatedNumber.ts # Reduced-motion-aware requestAnimationFrame numeric interpolation
  styles/
    calculator.css       # Credit Samadhaan palette theme, sliders, cards, and responsive grid
    global.css           # Brand color tokens, Poppins + Open Sans typography, and focus styles
  test/
    App.test.tsx         # Component and user-interaction tests
    currency.test.ts     # INR formatting and strict currency string parsing tests
    emi.test.ts          # EMI formula, edge-case, precision, and tenure conversion tests
    validation.test.ts   # Field and combined validation tests
    setup.ts             # Testing Library cleanup and jest-dom matchers
  types/
    calculator.ts        # Shared TypeScript interfaces and domain boundary constants
  utils/
    currency.ts          # en-IN currency formatters and strict Indian-number parser
    emi.ts               # Reducing-balance EMI calculation and tenure conversion
    validation.ts        # Field-level and form-level validation helpers
  App.tsx                # Top-level controlled state and derived validation/calculation flow
  main.tsx               # Application entry point
  vite-env.d.ts          # Vite client type declarations
```

## Setup & Scripts

### Prerequisites

- Node.js 20+ (verified with Node v24.18.0 and npm 11.16.0)

### Installation

```bash
npm install
```

### Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm test` | Run all Vitest unit and component tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run typecheck` | Run TypeScript typechecking (`tsc -b --noEmit`) |
| `npm run build` | Typecheck and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Calculation Logic (`src/utils/emi.ts`)

The calculator uses the standard fixed-rate reducing-balance EMI formula:

$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

Where:
- $P$ = principal loan amount in INR
- $r$ = monthly interest rate ($\text{annualRate} / 12 / 100$)
- $n$ = loan tenure in months ($\text{years} \times 12$ when `Years` is selected)

### Special Cases & Precision Rules

- **Zero-interest loans (`annualRate === 0`):** Uses $\text{EMI} = P / n$ directly and sets total interest to `0`, preventing division-by-zero or `NaN`.
- **Numerical accuracy:** Computes $(1 + r)^n - 1$ using `Math.expm1(n * Math.log1p(r))` to prevent precision loss at low monthly rates.
- **No intermediate rounding:** `totalPayment` is computed as `monthlyEmi * tenureMonths` using the unrounded internal EMI, and `totalInterest` is `Math.max(0, totalPayment - principal)`. Monetary amounts are rounded to two decimal places only when formatted for display via `formatINR`.

## Validation & Parsing (`src/utils/validation.ts`, `src/utils/currency.ts`)

| Field | Accepted Range | Rules |
| --- | --- | --- |
| **Loan amount** | `₹1,000` – `₹10,00,00,000` (`₹10 crore`) | Numeric-only input (`0–9` digits; accepts pasted `₹`/comma-grouped integers like `₹5,00,000`). Values above `₹10 crore` clamp immediately to `₹10,00,00,000`; empty or below-minimum values automatically clamp to `₹1,000` in real time after a brief 600ms typing pause (or immediately on blur/Enter). |
| **Annual interest rate** | `0%` – `36%` (inclusive) | Numeric decimal input only (`0–9` and up to two decimal places). Values above `36%` clamp immediately to `36%`; empty/incomplete values normalize automatically in real time (after 600ms or immediately on blur/Enter). |
| **Loan tenure** | `1–30 years` or `1–360 months` | Whole-number numeric input only (`0–9`). Values above the active unit's limit clamp immediately to `30` years or `360` months; `0` or empty fields automatically clamp to `1` in real time after 600ms (or immediately on blur/Enter). |

Whenever any input is empty, incomplete, or invalid:
- The field receives `aria-invalid="true"` and links its `role="alert"` error message via `aria-describedby`.
- The results panel pauses calculation and displays an informative waiting state instead of stale or misleading figures.

## Testing

The automated test suite (`src/test/`) uses **Vitest** and **React Testing Library** and verifies:

- Standard EMI scenario (`₹5,00,000`, `8.5%`, `60 months`)
- Zero-interest loan (`0%`) and `1`-month tenure edge cases
- Minimum permitted principal (`₹1,000`) and maximum permitted tenure (`360 months`)
- Unrounded `totalPayment = EMI × n` and `totalInterest = totalPayment - principal` relationships
- Years-to-months conversion (`5 years -> 60 months`)
- Rejection of negative principal, rates above `36%`, zero/negative/decimal tenure, and malformed currency strings
- Strict INR currency formatting (`₹5,00,000.00`) and comma-safe parsing (`"5,00,000" -> 500000`)
- Full UI interactions: initial default rendering, live recalculation on input and unit changes, stepper controls, accessible validation errors, temporary empty-field handling, and resetting to defaults

Run the full test suite with:

```bash
npm test
```

## Disclaimer

Displayed EMI, total interest, and total repayment figures are estimates for informational purposes only. Actual lender terms, interest rates, processing fees, and repayment schedules may differ.

*Built by Yash Chaudhari — Frontend assessment project for Credit Samadhaan.*
