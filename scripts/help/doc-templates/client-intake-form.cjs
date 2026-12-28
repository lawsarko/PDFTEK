// Tax client intake form (individual): who you are, dependents, what income and deductions to
// expect, life changes this year, refund deposit, and a signature.
module.exports = {
  slug: "client-intake-form",
  title: "Tax Client Intake Form",
  subject: "Intake questionnaire for new individual tax clients",
  keywords: ["tax intake form", "client intake form", "tax organizer", "accountant"],
  footer: "Tax client intake form",
  ink: "#10201f",
  accent: "#0f766e",
  fill: "#f4f8f7",
  soft: "#f9fcfb",
  pages: ({ f, row, sec, top, mini, table, cb, yn, choice, sig }) => [
    [
      top("New client", "Tax Client Intake Form", "Tell us about your year so we can prepare your return. Write \"N/A\" if something doesn't apply.",
        f("firm_name", "Prepared for", { span: 12, hint: "firm", tip: "The firm this form is for" }) + f("tax_year", "Tax year", { span: 12, tip: "Tax year" })),
      sec(1, "You", "", row(
        f("taxpayer_name", "Full name", { span: 5, tip: "Your full name" }),
        f("taxpayer_dob", "Date of birth", { span: 3, tip: "Your date of birth" }),
        f("taxpayer_ssn", "SSN or ITIN", { span: 4, tip: "Your Social Security number or ITIN" }),
        f("taxpayer_occupation", "Occupation", { span: 4, tip: "Your occupation" }),
        f("taxpayer_phone", "Phone", { span: 3, tip: "Your phone number" }),
        f("taxpayer_email", "Email", { span: 5, tip: "Your email address" }),
        f("home_address", "Home address", { span: 12, hint: "street, city, state, ZIP", tip: "Your home address" }),
      )),
      sec(2, "Spouse", "If married", row(
        f("spouse_name", "Full name", { span: 5, tip: "Spouse's full name" }),
        f("spouse_dob", "Date of birth", { span: 3, tip: "Spouse's date of birth" }),
        f("spouse_ssn", "SSN or ITIN", { span: 4, tip: "Spouse's Social Security number or ITIN" }),
        f("spouse_occupation", "Occupation", { span: 6, tip: "Spouse's occupation" }),
        f("spouse_email", "Email", { span: 6, tip: "Spouse's email address" }),
      )),
      sec(3, "Filing status", "As of Dec 31", `<div class="opts">${["Single", "Married filing jointly", "Married filing separately", "Head of household", "Qualifying surviving spouse"].map((o) => `<span class="opt"><i class="box round" data-f="filing_status" data-t="radio" data-v="${o}" data-tip="Filing status"></i>${o}</span>`).join("")}</div>`),
      sec(4, "Dependents", "", table("dependent", [["name", "Full name", 4], ["relationship", "Relationship", 2], ["dob", "Date of birth", 2], ["ssn", "SSN", 2], ["months", "Months lived with you", 2]], 5, "Dependent")),
      sec(5, "Income this year", "Tick all that apply and attach the forms", `<div class="grid" style="gap:6px 14px">${[
        ["inc_w2", "Wages (W-2)"], ["inc_1099nec", "Freelance or business income (1099-NEC, 1099-K)"], ["inc_interest", "Interest and dividends (1099-INT, 1099-DIV)"],
        ["inc_brokerage", "Investment sales (1099-B)"], ["inc_crypto", "Cryptocurrency"], ["inc_rental", "Rental property income"],
        ["inc_k1", "Partnership, S corp or trust (K-1)"], ["inc_retirement", "Retirement distributions (1099-R)"], ["inc_ssa", "Social Security (SSA-1099)"],
        ["inc_unemployment", "Unemployment (1099-G)"], ["inc_foreign", "Foreign income or accounts"], ["inc_other", "Other income"],
      ].map(([n, l]) => `<div style="grid-column:span 4">${cb(n, l, `Income: ${l}`)}</div>`).join("")}</div>` + row(f("income_notes", "Anything else about your income", { span: 12, t: "multi", h: 46, tip: "Other income details" }))),
    ].join(""),
    [
      mini("Tax client intake form", "Name:", "taxpayer_name", "Your full name"),
      sec(6, "Deductions and credits", "Tick all that apply", `<div class="grid" style="gap:6px 14px">${[
        ["ded_mortgage", "Mortgage interest (1098)"], ["ded_property_tax", "Property taxes"], ["ded_charity", "Charitable donations"],
        ["ded_childcare", "Child or dependent care"], ["ded_education", "Tuition or student loan interest (1098-T, 1098-E)"], ["ded_hsa", "HSA contributions"],
        ["ded_ira", "IRA or retirement contributions"], ["ded_energy", "Energy-efficient home improvements or EV"], ["ded_medical", "Large medical expenses"],
      ].map(([n, l]) => `<div style="grid-column:span 4">${cb(n, l, `Deduction: ${l}`)}</div>`).join("")}</div>`),
      sec(7, "This year, did you…", "", [
        yn("chg_marital", "Get married, divorced or separated?"),
        yn("chg_child", "Have or adopt a child?"),
        yn("chg_home", "Buy, sell or refinance a home?"),
        yn("chg_move", "Move to a different state?"),
        yn("chg_business", "Start, buy or close a business?"),
        yn("chg_irs_letter", "Get a letter from the IRS or a state tax agency?"),
        yn("chg_estimates", "Make estimated tax payments?"),
        row(f("chg_explain", "Tell us more about any yes answers", { span: 12, t: "multi", h: 80, tip: "More detail about any yes answers" })),
      ].join("")),
      sec(8, "Refund or balance due", "", choice("refund_method", "If you get a refund", ["Direct deposit", "Paper check", "Apply to next year"], "How to receive a refund") + row(
        f("bank_routing", "Routing number", { span: 4, tip: "Bank routing number for direct deposit" }),
        f("bank_account", "Account number", { span: 5, tip: "Bank account number for direct deposit" }),
        f("bank_type", "Checking or savings", { span: 3, tip: "Checking or savings account" }),
      )),
      sec(9, "Last year", "", row(
        f("prior_preparer", "Who prepared last year's return?", { span: 8, tip: "Who prepared last year's return" }),
        f("prior_refund", "Refund or amount owed last year", { span: 4, hint: "$", tip: "Last year's refund or amount owed" }),
      )),
      sec(10, "Signature", "", `<p class="note">I confirm this information is true and complete to the best of my knowledge.</p>` + row(
        sig("taxpayer_signature", "Your signature", "Your signature"),
        f("signed_date", "Date", { span: 3, tip: "Date signed" }),
      )),
    ].join(""),
  ],
};
