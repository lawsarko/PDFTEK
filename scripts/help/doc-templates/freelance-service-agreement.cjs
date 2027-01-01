// Freelance service agreement: scope, revisions, fees, deposit and kill fee, IP on full payment,
// portfolio rights, confidentiality, contractor status, liability cap and termination.
module.exports = {
  slug: "freelance-service-agreement",
  title: "Freelance Service Agreement",
  subject: "Freelance contract between a client and an independent freelancer",
  keywords: ["freelance contract", "freelance agreement", "service agreement", "freelancer"],
  footer: "Freelance service agreement",
  ink: "#17142a",
  accent: "#6d28d9",
  fill: "#f7f6fb",
  soft: "#fbfaff",
  pages: ({ f, row, sec, top, mini, party, clause, clauses, b, pick, choice, signers }) => [
    // ---------- page 1: the deal ----------
    [
      top("Freelance contract", "Freelance Service Agreement", "What will be delivered, by when, and how and when the freelancer gets paid.",
        f("agreement_date", "Date of this agreement", { span: 12, tip: "Date of this agreement" })),
      `<div class="parties">
        ${party("Client", f("client_name", "Name or company", { span: 12, tip: "Client's name or company" }) + f("client_address", "Address", { span: 12, tip: "Client's address" }) + f("client_contact", "Contact person and email", { span: 12, tip: "Client's contact person and email" }))}
        ${party("Freelancer", f("freelancer_name", "Name or business", { span: 12, tip: "Freelancer's name or business" }) + f("freelancer_address", "Address", { span: 12, tip: "Freelancer's address" }) + f("freelancer_contact", "Email and phone", { span: 12, tip: "Freelancer's email and phone" }))}
      </div>`,
      sec(1, "The project", "", row(
        f("project_name", "Project name", { span: 12, tip: "Name of the project" }),
        f("deliverables", "What the freelancer will deliver", { span: 12, t: "multi", h: 120, tip: "The deliverables: what the freelancer will hand over" }),
        f("not_included", "Not included", { span: 12, hint: "anything clearly outside this project", tip: "What is not included in this project" }),
        f("start_date", "Start date", { span: 4, tip: "Project start date" }),
        f("delivery_date", "Final delivery date", { span: 4, tip: "Final delivery date" }),
        f("revision_rounds", "Revision rounds included", { span: 4, tip: "Number of revision rounds included" }),
      )),
      sec(2, "Fees", "", choice("fee_type", "The fee is", ["Fixed price", "Hourly", "Daily rate"], "How the fee is charged") + row(
        f("fee_amount", "Fixed price or rate", { span: 4, hint: "$", tip: "Fixed price, or hourly or daily rate, in dollars" }),
        f("fee_estimate", "Estimated total", { span: 4, hint: "$, for hourly or daily", tip: "Estimated total for hourly or daily work" }),
        f("extra_rate", "Extra work rate", { span: 4, hint: "$ per hour", tip: "Rate for extra revisions or work outside the scope" }),
      )),
      sec(3, "Payment", "", row(
        f("deposit", "Deposit before work starts", { span: 4, hint: "$ or %", tip: "Deposit due before work starts" }),
        f("invoice_days", "Invoices due within", { span: 4, hint: "days", tip: "Days the client has to pay each invoice" }),
        f("late_fee", "Late fee", { span: 4, hint: "% per month", tip: "Late fee per month on overdue invoices" }),
        f("payment_schedule", "Payment schedule", { span: 12, t: "multi", h: 54, hint: "e.g. 50% deposit, 50% on delivery", tip: "When each payment is due" }),
        f("payment_method", "How to pay", { span: 12, hint: "bank transfer, payment link…", tip: "How the client pays" }),
      )),
    ].join(""),
    // ---------- page 2: the terms and signatures ----------
    [
      mini("Freelance service agreement", "Project:", "project_name", "Name of the project"),
      sec(4, "Terms", "", clauses([
        clause("4.1", "Feedback and approvals", `<p>The client gives feedback within ${b("feedback_days", "Business days the client has to give feedback", 30)} business days of each draft. Delays on the client's side move the delivery date by the same amount. Work outside the deliverables or beyond the included revisions is billed at the extra work rate, after the client agrees in writing (email is fine).</p>`),
        clause("4.2", "Cancellation (kill fee)", `<p>If the client cancels, the client pays for work done to date, and at least ${b("kill_fee", "Kill fee: percent of the total paid if the client cancels", 44)}% of the total fee. The deposit is non-refundable once work has started.</p>`),
        clause("4.3", "Expenses", `<p>Pre-approved expenses (stock assets, fonts, printing, travel) are billed at cost with receipts.</p>`),
        clause("4.4", "Ownership", `<p>When the client has paid in full, ownership of the final deliverables passes to the client. The freelancer keeps ownership of tools, templates, code and know-how they had before this project, and gives the client a license to use any that are built into the deliverables. Drafts and unused concepts stay with the freelancer.</p>`),
        clause("4.5", "Portfolio", `<p>The freelancer ${pick("portfolio", ["May", "May not"], "May the freelancer show the work in their portfolio")} show the finished work in their portfolio once it's public.</p>`),
        clause("4.6", "Confidentiality", `<p>Both sides keep the other's non-public business information confidential and use it only for this project, during and after it.</p>`),
        clause("4.7", "Independent contractor", `<p>The freelancer is an independent contractor, not an employee. They choose how, when and where to do the work, use their own equipment, and pay their own taxes.</p>`),
        clause("4.8", "Liability", `<p>The freelancer's total liability under this agreement is limited to the fees paid. Neither side is liable for indirect or lost-profit damages. The client confirms it has the rights to any materials it provides.</p>`),
        clause("4.9", "Ending early", `<p>Either side may end this agreement with ${b("termination_days", "Days of written notice to end the agreement", 30)} days' written notice, or right away if the other side seriously breaks it. The client pays for work done up to the end date, plus the kill fee if the client ended it.</p>`),
        clause("4.10", "General", `<p>This is the whole agreement; changes must be in writing. It's governed by the laws of ${b("governing_law", "State or country whose laws govern this agreement", 110)}. If any part can't be enforced, the rest still applies.</p>`),
      ])),
      sec(5, "Other terms", "", row(f("other_terms", "Anything else agreed", { span: 12, t: "multi", h: 44, tip: "Other terms agreed" }))),
      sec(6, "Signatures", "By signing, both sides agree to this agreement", signers([["client", "Client", true], ["freelancer", "Freelancer"]])),
    ].join(""),
  ],
};
