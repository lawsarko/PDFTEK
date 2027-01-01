// Tax return engagement letter: services, responsibilities on both sides, limits (not an audit,
// not designed to find fraud), fees, deadlines, records, e-file authorization, notices,
// electronic communication and termination.
module.exports = {
  slug: "tax-engagement-letter",
  title: "Tax Preparation Engagement Letter",
  subject: "Engagement letter for individual income tax return preparation",
  keywords: ["tax engagement letter", "engagement letter", "tax preparer", "accountant", "CPA"],
  footer: "Tax preparation engagement letter",
  ink: "#10201f",
  accent: "#0f766e",
  fill: "#f4f8f7",
  soft: "#f9fcfb",
  pages: ({ f, row, sec, top, clause, clauses, b, cb, pick, signers }) => [
    [
      top("Engagement letter", "Tax Engagement Letter", "This letter confirms the tax services we'll provide, and what we each agree to.",
        f("firm_name", "Firm", { span: 12, tip: "Your firm's name" }) + f("letter_date", "Date", { span: 12, tip: "Date of this letter" })),
      sec(1, "Client", "", row(
        f("client_names", "Client name(s)", { span: 7, hint: "both spouses if filing jointly", tip: "Client name or names (both spouses if filing jointly)" }),
        f("tax_year", "Tax year", { span: 2, tip: "Tax year covered" }),
        f("client_email", "Email", { span: 3, tip: "Client's email" }),
        f("client_address", "Address", { span: 12, tip: "Client's address" }),
      )),
      sec(2, "Services", "We will prepare these returns", `<div class="grid" style="gap:7px 10px">
        <div style="grid-column:span 12" class="opts">${cb("svc_1040", "Federal Form 1040 and schedules", "Service: federal Form 1040 and schedules")}${cb("svc_state", "State return(s)", "Service: state returns")}${cb("svc_local", "Local return(s)", "Service: local returns")}${cb("svc_est", "Estimated tax payments for next year", "Service: next year's estimated tax payments")}</div>
        ${f("svc_states", "Which states or localities", { span: 6, tip: "Which state or local returns" })}
        ${f("svc_other", "Other services", { span: 6, hint: "e.g. FBAR, gift tax return", tip: "Other services included" })}
      </div>`),
      sec(3, "How this works", "", clauses([
        clause("3.1", "Your part", `<p>You'll give us complete and accurate information, including all income, expenses and records we ask for, by ${b("info_deadline", "Date the client provides all documents", 90)}. You're responsible for the accuracy of that information and for the returns once you sign them. Please keep receipts and records that support your deductions.</p>`),
        clause("3.2", "Our part", `<p>We'll prepare your returns from the information you give us, under the tax law in effect, and tell you about positions that need your decision. We won't audit or verify your information, though we may ask questions. Our work isn't designed to find fraud, errors or theft.</p>`),
        clause("3.3", "Fees", `<p>Our fee is ${pick("fee_basis", ["A fixed fee of", "Estimated at"], "Fee basis")} ${b("fee_amount", "Fee amount in dollars", 70)}. Extra work outside this letter is billed at ${b("hourly_rate", "Hourly rate for extra work", 60)} per hour. A retainer of ${b("retainer", "Retainer amount, if any", 60)} is due before we start. Invoices are due ${b("invoice_terms", "When invoices are due", 90)}; we may hold returns until they're paid.</p>`),
        clause("3.4", "Deadlines and extensions", `<p>If we don't have everything by the date in 3.1, we may file an extension. An extension gives more time to file, not to pay; any tax owed is still due on the original date.</p>`),
        clause("3.5", "E-filing", `<p>We'll e-file your returns once you've reviewed them and signed the e-file authorization (Form 8879 or the state version). We can't file without it.</p>`),
        clause("3.6", "IRS and state letters", `<p>If a tax agency contacts you about these returns, send us the letter right away. Help with notices, audits or appeals isn't included and is billed separately.</p>`),
        clause("3.7", "Records", `<p>We return your original documents and keep copies of our files for ${b("retention_years", "Years the firm keeps its files", 34)} years. Keeping your own records is your responsibility.</p>`),
        clause("3.8", "Sending documents", `<p>We'll exchange documents through a secure upload link or portal, not plain email. By signing, you agree to receive our letters and returns electronically.</p>`),
        clause("3.9", "Ending this engagement", `<p>Either of us may end this engagement in writing. You'll pay for work done up to then. This letter covers only the tax year above and ends when those returns are filed.</p>`),
      ])),
      sec(4, "Agreed", "Please sign and return this letter", `<p class="lead">If this letter matches your understanding of our engagement, please sign below. Thank you for choosing us.</p>` + signers([["firm", "For the firm", true], ["client1", "Client"], ["client2", "Spouse, if filing jointly"]])),
    ].join(""),
  ],
};
