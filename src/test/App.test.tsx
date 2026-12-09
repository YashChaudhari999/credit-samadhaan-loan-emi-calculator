import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("Loan EMI Calculator UI", () => {
  it("renders default inputs and calculates accurate initial EMI outputs", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /loan emi calculator/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/frontend assessment project for credit samadhaan/i)
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText(/yash chaudhari/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /github repository/i })
    ).toHaveAttribute(
      "href",
      "https://github.com/YashChaudhari999/credit-samadhaan-loan-emi-calculator"
    );

    expect(screen.getByLabelText(/loan amount/i)).toHaveValue("5,00,000");
    expect(screen.getByLabelText(/annual interest rate/i)).toHaveValue("8.5");
    expect(screen.getByLabelText(/loan tenure/i)).toHaveValue("5");
    expect(screen.getByRole("button", { name: /^years$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    expect(screen.getByTestId("monthly-emi-value")).toHaveTextContent(
      "₹10,258.27"
    );
    expect(screen.getByTestId("total-interest-value")).toHaveTextContent(
      "₹1,15,495.94"
    );
    expect(screen.getByTestId("total-payment-value")).toHaveTextContent(
      "₹6,15,495.94"
    );
    expect(screen.getByTestId("summary-principal")).toHaveTextContent(
      "₹5,00,000.00"
    );
    expect(screen.getByTestId("summary-rate")).toHaveTextContent("8.5% p.a.");
    expect(screen.getByTestId("summary-tenure")).toHaveTextContent(
      "5 years (60 months)"
    );
  });

  it("recalculates immediately when valid inputs and tenure unit are updated", async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);
    const monthsButton = screen.getByRole("button", { name: /^months$/i });

    await user.clear(amountInput);
    await user.type(amountInput, "1000000");
    await user.tab();
    expect(amountInput).toHaveValue("10,00,000");

    await user.clear(rateInput);
    await user.type(rateInput, "10");

    await user.click(monthsButton);
    expect(monthsButton).toHaveAttribute("aria-pressed", "true");

    await user.clear(tenureInput);
    await user.type(tenureInput, "24");

    expect(screen.getByTestId("monthly-emi-value")).toHaveTextContent(
      "₹46,144.93"
    );
    expect(screen.getByTestId("total-interest-value")).toHaveTextContent(
      "₹1,07,478.23"
    );
    expect(screen.getByTestId("total-payment-value")).toHaveTextContent(
      "₹11,07,478.23"
    );
  });

  it("restricts all fields to numeric input and clamps values to min/max boundaries", async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    await user.clear(amountInput);
    await user.type(amountInput, "500abc-.");

    // Non-numeric characters are rejected so only numeric digits remain
    expect(amountInput).toHaveValue("500");
    expect(amountInput).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText(/loan amount must be at least ₹1,000/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId("monthly-emi-value")).not.toBeInTheDocument();

    // Below-minimum amount auto-clamps in real time after typing pause (or immediately on blur)
    await waitFor(() => expect(amountInput).toHaveValue("1000"), {
      timeout: 1500,
    });
    await user.tab();
    expect(amountInput).toHaveValue("1,000");

    // Above-maximum amount clamps immediately to ₹10 crore
    await user.clear(amountInput);
    await user.type(amountInput, "200000000");
    expect(amountInput).toHaveValue("100000000");
    await user.tab();
    expect(amountInput).toHaveValue("10,00,00,000");

    // Interest rate ignores non-numeric characters and clamps > 36% to 36%
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    await user.clear(rateInput);
    await user.type(rateInput, "-40abc");
    expect(rateInput).toHaveValue("36");

    // Empty interest rate auto-clamps to 0% in real time
    await user.clear(rateInput);
    await waitFor(() => expect(rateInput).toHaveValue("0"), {
      timeout: 1500,
    });

    // Tenure ignores non-numeric/decimal characters, clamps > 30 to 30, and auto-clamps 0 to 1 in real time
    const tenureInput = screen.getByLabelText(/loan tenure/i);
    await user.clear(tenureInput);
    await user.type(tenureInput, "45.8abc");
    expect(tenureInput).toHaveValue("30");

    await user.clear(tenureInput);
    await user.type(tenureInput, "0");
    expect(tenureInput).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText(/loan tenure must be at least 1 year/i)
    ).toBeInTheDocument();

    await waitFor(() => expect(tenureInput).toHaveValue("1"), {
      timeout: 1500,
    });
  });

  it("resets all inputs and calculated results to defaults", async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);

    await user.clear(amountInput);
    await user.type(amountInput, "120000");
    await user.clear(rateInput);
    await user.type(rateInput, "0");
    await user.click(screen.getByRole("button", { name: /^months$/i }));
    await user.clear(tenureInput);
    await user.type(tenureInput, "12");

    expect(screen.getByTestId("monthly-emi-value")).toHaveTextContent(
      "₹10,000.00"
    );

    const resetButton = screen.getByRole("button", { name: /reset/i });
    await user.click(resetButton);

    expect(amountInput).toHaveValue("5,00,000");
    expect(rateInput).toHaveValue("8.5");
    expect(tenureInput).toHaveValue("5");
    expect(screen.getByRole("button", { name: /^years$/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByTestId("monthly-emi-value")).toHaveTextContent(
      "₹10,258.27"
    );
  });

  it("supports stepper controls and handles temporary empty inputs gracefully", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /increase by ₹25,000/i })
    );
    expect(screen.getByLabelText(/loan amount/i)).toHaveValue("5,25,000");

    await user.click(
      screen.getByRole("button", { name: /increase by 0\.25%/i })
    );
    expect(screen.getByLabelText(/annual interest rate/i)).toHaveValue("8.75");

    await user.click(
      screen.getByRole("button", { name: /decrease by 1 year/i })
    );
    expect(screen.getByLabelText(/loan tenure/i)).toHaveValue("4");

    const amountInput = screen.getByLabelText(/loan amount/i);
    await user.clear(amountInput);
    expect(amountInput).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/loan amount is required/i)).toBeInTheDocument();
    expect(screen.queryByTestId("monthly-emi-value")).not.toBeInTheDocument();

    const rateSlider = screen.getByRole("slider", { name: /percentage scale/i });
    fireEvent.change(rateSlider, { target: { value: "10" } });
    expect(screen.getByLabelText(/annual interest rate/i)).toHaveValue("10");
  });

  it("toggles the year-by-year repayment schedule and handles copy summary action", async () => {
    const user = userEvent.setup();
    render(<App />);

    const scheduleToggle = screen.getByRole("button", {
      name: /view year-by-year schedule/i,
    });
    expect(scheduleToggle).toHaveAttribute("aria-expanded", "false");

    await user.click(scheduleToggle);
    expect(scheduleToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Year 1")).toBeInTheDocument();
    expect(screen.getByText("Year 5")).toBeInTheDocument();

    const copyButton = screen.getByRole("button", {
      name: /copy loan emi summary/i,
    });
    await user.click(copyButton);
    expect(
      screen.getByRole("button", { name: /copied loan emi summary/i })
    ).toBeInTheDocument();
  });

  it("switches KPI cards to full-width single-line layout for crore-scale totals", async () => {
    const user = userEvent.setup();
    render(<App />);

    const amountInput = screen.getByLabelText(/loan amount/i);
    const rateInput = screen.getByLabelText(/annual interest rate/i);
    const tenureInput = screen.getByLabelText(/loan tenure/i);

    await user.clear(amountInput);
    await user.type(amountInput, "100000000");
    await user.clear(rateInput);
    await user.type(rateInput, "36");
    await user.clear(tenureInput);
    await user.type(tenureInput, "30");

    const totalPayment = screen.getByTestId("total-payment-value");
    expect(totalPayment).toHaveTextContent("₹1,08,00,25,824.58");
    expect(totalPayment.closest(".kpi-grid")).toHaveClass("kpi-grid--stacked");

    await user.click(screen.getByRole("button", { name: /^months$/i }));
    expect(tenureInput).toHaveValue("360");
    expect(screen.getByTestId("summary-tenure")).toHaveTextContent(
      "360 months (30 years)"
    );

    await user.click(screen.getByRole("button", { name: /^years$/i }));
    expect(tenureInput).toHaveValue("30");
  });

  it("tracks pointer vs keyboard modality so button clicks avoid focus-outline flashes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /increase by ₹25,000/i })
    );
    expect(document.documentElement.dataset.interaction).toBe("pointer");

    await user.tab();
    expect(document.documentElement.dataset.interaction).toBe("keyboard");
  });
});
