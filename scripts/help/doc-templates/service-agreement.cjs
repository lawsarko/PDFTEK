// Service agreement for a small business serving a customer (cleaning, repairs, lawn care,
// consulting…): services, schedule, price, payment, cancellations, access, workmanship
// guarantee, liability, insurance and ending.
module.exports = {
  slug: "service-agreement",
  title: "Service Agreement",
  subject: "Agreement for a business providing ongoing or one-time services to a customer",
  keywords: ["service agreement", "service contract", "customer agreement", "small business"],
  footer: "Service agreement",
  ink: "#0f172a",
  accent: "#1d4ed8",
  fill: "#f5f7fb",
  soft: "#fafbfe",
  pages: ({ f, row, sec, top, mini, party, clause, clauses, b, choice, signers, cb }) => [
    [
      top("Services", "Service Agreement", "What we'll do for you, when, and what it costs.",
        f("agreement_date", "Date", { span: 12, tip: "Date of this agreement" })),
      `<div class="parties">
        ${party("Provider", f("provider_name", "Business name", { span: 12, tip: "Provider's business name" }) + f("provider_contact", "Phone and email", { span: 12, tip: "Provider's phone and email" }) + f("provider_license", "License or insurance no.", { span: 12, hint: "if any", tip: "Provider's license or insurance number" }))}
        ${party("Customer", f("customer_name", "Name or company", { span: 12, tip: "Customer's name or company" }) + f("customer_contact", "Phone and email", { span: 12, tip: "Customer's phone and email" }) + f("service_address", "Service address", { span: 12, tip: "Address where services are done" }))}
      </div>`,
      sec(1, "Services", "", row(
        f("services", "What's included", { span: 12, t: "multi", h: 150, tip: "Services included" }),
        f("not_included", "Not included", { span: 12, tip: "What is not included" }),
      )),
      sec(2, "Schedule", "", choice("frequency", "Services are", ["One-time", "Weekly", "Every 2 weeks", "Monthly"], "How often") + row(
        f("start_date", "Start date", { span: 4, tip: "Start date" }),
        f("service_day", "Day and time", { span: 4, hint: "e.g. Tuesdays, 9–11am", tip: "Usual day and time" }),
        f("end_date", "End date", { span: 4, hint: "or ongoing", tip: "End date, or ongoing" }),
      )),
      sec(3, "Price and payment", "", choice("price_basis", "Price is", ["Per visit", "Per month", "Fixed total", "Hourly"], "How the price is charged") + row(
        f("price", "Price", { span: 3, hint: "$", tip: "Price in dollars" }),
        f("deposit", "Deposit", { span: 3, hint: "$, if any", tip: "Deposit in dollars" }),
        f("payment_due", "Payment due", { span: 3, hint: "e.g. on completion", tip: "When payment is due" }),
        f("late_fee", "Late fee", { span: 3, hint: "$ or %", tip: "Late fee for overdue payments" }),
      ) + `<div class="opts"><span class="note">Payment by:</span>${cb("pay_card", "Card or payment link", "Payment by card or payment link")}${cb("pay_bank", "Bank transfer", "Payment by bank transfer")}${cb("pay_check", "Check", "Payment by check")}${cb("pay_cash", "Cash", "Payment by cash")}</div>`),
    ].join(""),
    [
      mini("Service agreement", "Customer:", "customer_name", "Customer's name or company"),
      sec(4, "Terms", "", clauses([
        clause("4.1", "Rescheduling and cancelling", `<p>Either side can reschedule or cancel a visit with at least ${b("cancel_hours", "Hours of notice to cancel or reschedule a visit", 30)} hours' notice. A late cancellation, or no access on arrival, may be charged ${b("late_cancel_fee", "Late cancellation fee", 60)}.</p>`),
        clause("4.2", "Access and safety", `<p>The customer gives safe access to the service address, secures pets, and tells the provider about any hazards beforehand.</p>`),
        clause("4.3", "Extra work", `<p>Work beyond section 1 is quoted first and only done after the customer agrees in writing (a text or email is fine).</p>`),
        clause("4.4", "Satisfaction guarantee", `<p>If the work isn't done as agreed, tell us within ${b("guarantee_days", "Days the customer has to report a problem", 30)} days and we'll fix it at no charge.</p>`),
        clause("4.5", "Liability and insurance", `<p>The provider carries insurance for its work and is responsible for damage it causes through negligence. Neither side is liable for indirect or lost-profit damages. Total liability is limited to the amount paid under this agreement in the last ${b("liability_months", "Months of fees that cap liability", 30)} months, except where the law doesn't allow that limit.</p>`),
        clause("4.6", "Ending this agreement", `<p>Either side may end ongoing services with ${b("termination_days", "Days of written notice to end services", 30)} days' written notice. The customer pays for services done up to the end date.</p>`),
        clause("4.7", "General", `<p>This is the whole agreement; changes must be in writing. It's governed by the laws of the state where the services are done. If any part can't be enforced, the rest still applies.</p>`),
      ])),
      sec(5, "Other terms", "", row(f("other_terms", "Anything else agreed", { span: 12, t: "multi", h: 150, tip: "Other terms agreed" }))),
      sec(6, "Signatures", "", signers([["provider", "For the provider", true], ["customer", "Customer"]])),
    ].join(""),
  ],
};
