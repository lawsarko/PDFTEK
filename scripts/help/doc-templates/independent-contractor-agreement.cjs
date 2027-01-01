// Independent contractor agreement, from the hiring business's side: services, pay, contractor
// status (taxes, control, tools), confidentiality, work product, non-solicitation, insurance,
// termination and return of property. No non-compete: those vary too much by state.
module.exports = {
  slug: "independent-contractor-agreement",
  title: "Independent Contractor Agreement",
  subject: "Agreement between a business and an independent contractor",
  keywords: ["independent contractor agreement", "contractor agreement", "1099 contractor", "small business"],
  footer: "Independent contractor agreement",
  ink: "#0f172a",
  accent: "#1d4ed8",
  fill: "#f5f7fb",
  soft: "#fafbfe",
  pages: ({ f, row, sec, top, mini, party, clause, clauses, b, pick, choice, signers }) => [
    [
      top("Contractor agreement", "Independent Contractor Agreement", "Sets out the work, the pay and how the contractor relationship works.",
        f("agreement_date", "Effective date", { span: 12, tip: "Date this agreement takes effect" })),
      `<div class="parties">
        ${party("Company", f("company_name", "Legal name", { span: 12, tip: "Company's legal name" }) + f("company_address", "Address", { span: 12, tip: "Company's address" }) + f("company_contact", "Contact and email", { span: 12, tip: "Company contact and email" }))}
        ${party("Contractor", f("contractor_name", "Name or business", { span: 12, tip: "Contractor's name or business" }) + f("contractor_address", "Address", { span: 12, tip: "Contractor's address" }) + f("contractor_contact", "Email and phone", { span: 12, tip: "Contractor's email and phone" }))}
      </div>`,
      sec(1, "Services", "", row(
        f("services", "Work the contractor will do", { span: 12, t: "multi", h: 96, tip: "Description of the services" }),
        f("start_date", "Start date", { span: 4, tip: "Start date" }),
        f("end_date", "End date", { span: 4, hint: "or 'until finished'", tip: "End date, or until the work is finished" }),
        f("work_location", "Where", { span: 4, hint: "remote, on site…", tip: "Where the work is done" }),
      )),
      sec(2, "Pay", "", choice("pay_basis", "The contractor is paid", ["Hourly", "Per project", "Monthly retainer"], "How the contractor is paid") + row(
        f("pay_rate", "Rate or fee", { span: 4, hint: "$", tip: "Rate or fee in dollars" }),
        f("pay_cap", "Maximum without approval", { span: 4, hint: "$, optional", tip: "Most the contractor can bill without written approval" }),
        f("invoice_frequency", "Invoices sent", { span: 4, hint: "e.g. monthly", tip: "How often the contractor invoices" }),
        f("payment_days", "Paid within", { span: 4, hint: "days of invoice", tip: "Days the company has to pay each invoice" }),
        f("payment_method", "Paid by", { span: 8, hint: "bank transfer, check…", tip: "How the contractor is paid" }),
      ) + `<p class="note">Expenses are reimbursed only if the company approves them in writing beforehand, with receipts.</p>`),
      sec(3, "Terms", "", clauses([
        clause("3.1", "Independent contractor", `<p>The contractor is self-employed, not an employee. The contractor decides how, when and where to do the work, uses their own equipment, may work for others, and gets no employee benefits. The contractor pays their own taxes; the company will issue a Form 1099 where required and may ask for a Form W-9.</p>`),
        clause("3.2", "Confidentiality", `<p>The contractor keeps the company's non-public information confidential during and after this agreement and uses it only for this work.</p>`),
        clause("3.3", "Work product", `<p>Once paid for, work the contractor creates for the company under this agreement belongs to the company, and the contractor assigns any rights in it. The contractor keeps tools and know-how they had before, and gives the company a license to use any that are built into the work.</p>`),
        clause("3.4", "Non-solicitation", `<p>For ${b("nonsolicit_months", "Months after the agreement ends that the contractor won't solicit company staff or clients", 30)} months after this agreement ends, the contractor won't try to hire away the company's employees or take the clients they served through this work.</p>`),
      ])),
    ].join(""),
    [
      mini("Independent contractor agreement", "Contractor:", "contractor_name", "Contractor's name or business"),
      sec(4, "More terms", "", clauses([
        clause("3.5", "Insurance", `<p>The contractor ${pick("insurance_required", ["Must", "Need not"], "Must the contractor carry liability insurance")} carry general liability insurance of at least ${b("insurance_amount", "Minimum insurance amount", 70)}.</p>`),
        clause("3.6", "Ending the agreement", `<p>Either side may end this agreement with ${b("notice_days", "Days of written notice to end the agreement", 30)} days' written notice, or right away for a serious breach. The company pays for work done up to the end date. The contractor returns company property and information.</p>`),
        clause("3.7", "Responsibility", `<p>Each side is responsible for its own negligence and for claims caused by its breach of this agreement.</p>`),
        clause("3.8", "General", `<p>This is the whole agreement; changes must be in writing and signed by both. It's governed by the laws of ${b("governing_law", "State whose laws govern this agreement", 100)}. If any part can't be enforced, the rest still applies.</p>`),
      ])),
      sec(5, "Other terms", "", row(f("other_terms", "Anything else agreed", { span: 12, t: "multi", h: 60, tip: "Other terms agreed" }))),
      sec(6, "Signatures", "", signers([["company", "For the company", true], ["contractor", "Contractor"]])),
    ].join(""),
  ],
};
