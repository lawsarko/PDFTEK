// Bookkeeping engagement letter: monthly services, the client's part, fees, what's not
// included (no audit or review), management responsibility, term and ending.
module.exports = {
  slug: "bookkeeping-engagement-letter",
  title: "Bookkeeping Engagement Letter",
  subject: "Engagement letter for monthly bookkeeping services",
  keywords: ["bookkeeping engagement letter", "bookkeeping agreement", "bookkeeper", "accountant"],
  footer: "Bookkeeping engagement letter",
  ink: "#10201f",
  accent: "#0f766e",
  fill: "#f4f8f7",
  soft: "#f9fcfb",
  pages: ({ f, row, sec, top, clause, clauses, b, cb, pick, signers, choice }) => [
    [
      top("Engagement letter", "Bookkeeping Engagement", "This letter sets out the bookkeeping we'll do for your business and how it works.",
        f("firm_name", "Firm", { span: 12, tip: "Your firm's name" }) + f("letter_date", "Date", { span: 12, tip: "Date of this letter" })),
      sec(1, "Client", "", row(
        f("client_business", "Business name", { span: 6, tip: "Client's business name" }),
        f("client_contact", "Contact person", { span: 6, tip: "Client's contact person" }),
        f("start_date", "Services start", { span: 4, tip: "Date services start" }),
        f("software", "Accounting software", { span: 4, tip: "Accounting software used" }),
        f("fiscal_year_end", "Fiscal year ends", { span: 4, tip: "Fiscal year end" }),
      )),
      sec(2, "Services", "", choice("frequency", "We'll update your books", ["Monthly", "Quarterly", "Weekly"], "How often the books are updated") + `<div class="grid" style="gap:7px 18px;margin-top:4px">${[
        ["svc_categorize", "Record and categorize transactions"],
        ["svc_reconcile", "Reconcile bank and credit card accounts"],
        ["svc_ap", "Track bills and payables"],
        ["svc_ar", "Send invoices and track receivables"],
        ["svc_payroll", "Record payroll from your payroll provider"],
        ["svc_statements", "Profit and loss and balance sheet each period"],
        ["svc_salestax", "Sales tax returns"],
        ["svc_yearend", "Year-end package for your tax preparer"],
      ].map(([n, l]) => `<div style="grid-column:span 6">${cb(n, l, `Service: ${l.toLowerCase()}`)}</div>`).join("")}</div>` + row(f("svc_other", "Other services", { span: 12, tip: "Other bookkeeping services included" }))),
      sec(3, "How this works", "", clauses([
        clause("3.1", "Your part", `<p>You'll give us access to your bank, card and accounting accounts, and send statements, receipts and answers to our questions by day ${b("docs_day", "Day of the month the client sends documents", 30)} of the following month. You make the business decisions, approve the financial statements, and are responsible for them.</p>`),
        clause("3.2", "What this isn't", `<p>We record and organize the information you give us. We don't audit, review or compile it, so we give no assurance on the statements, and our work isn't designed to find fraud or theft. We'll tell you if something looks wrong.</p>`),
        clause("3.3", "Fees", `<p>Our fee is ${b("monthly_fee", "Monthly fee in dollars", 70)} per ${pick("fee_period", ["Month", "Quarter"], "Fee period")}, covering up to ${b("txn_limit", "Transactions included per period", 50)} transactions per period. Clean-up of past periods and extra work are billed at ${b("hourly_rate", "Hourly rate for extra work", 60)} per hour. Invoices are due within ${b("invoice_days", "Days to pay each invoice", 30)} days.</p>`),
        clause("3.4", "Taxes", `<p>Income tax returns aren't part of this engagement unless we agree to them in a separate letter.</p>`),
        clause("3.5", "Records and privacy", `<p>The books and records belong to you. We keep your information confidential and exchange documents through a secure upload link or portal.</p>`),
        clause("3.6", "Term and ending", `<p>This engagement continues until either of us ends it with ${b("notice_days", "Days of written notice to end the engagement", 30)} days' written notice. You'll pay for work done up to the end date, and we'll hand over your files.</p>`),
      ])),
      sec(4, "Other terms", "", row(f("other_terms", "Anything else we've agreed", { span: 12, t: "multi", h: 34, tip: "Other terms agreed" }))),
      sec(5, "Agreed", "Please sign and return this letter", `<p class="lead">If this letter matches your understanding of our engagement, please sign below.</p>` + signers([["firm", "For the firm", true], ["client", "For the client", true]])),
    ].join(""),
  ],
};
