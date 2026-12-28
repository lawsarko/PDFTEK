// Notice of rent increase. Notice periods and limits are set by state and local law, so the
// landlord fills them in.
module.exports = {
  slug: "rent-increase-notice",
  title: "Notice of Rent Increase",
  subject: "Written notice to a tenant of a rent increase and when it takes effect",
  keywords: ["rent increase notice", "rent increase letter", "notice of rent increase", "landlord"],
  footer: "Notice of rent increase",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, top, b, sig }) => [
    [
      top("Notice to tenant", "Notice of Rent Increase", "",
        f("notice_date", "Date of this notice", { span: 12, tip: "Date of this notice" })),
      sec(1, "To", "", row(
        f("tenant_names", "Tenants", { span: 12, tip: "Tenants' names" }),
        f("property_address", "Property address", { span: 8, tip: "Address of the rental home" }),
        f("property_unit", "Unit", { span: 4, tip: "Unit number" }),
      )),
      `<div class="card lead">
        <p>This is written notice that your rent will change as shown below, starting on ${b("effective_date_inline", "Date the new rent starts", 120)}. This notice is given at least ${b("notice_days", "Days of notice given", 40)} days before that date.</p>
      </div>`,
      sec(2, "Your new rent", "", row(
        f("current_rent", "Current monthly rent", { span: 4, hint: "$", tip: "Current monthly rent in dollars" }),
        f("new_rent", "New monthly rent", { span: 4, hint: "$", tip: "New monthly rent in dollars" }),
        f("increase_amount", "Increase", { span: 4, hint: "$ and %", tip: "Amount and percent of the increase" }),
        f("effective_date", "New rent starts", { span: 4, tip: "Date the new rent starts" }),
        f("first_payment_due", "First payment at new rent due", { span: 8, tip: "When the first payment at the new rent is due" }),
      )),
      sec(3, "Why the rent is changing", "Optional", row(f("reason", "Reason", { span: 12, t: "multi", h: 54, tip: "Reason for the rent increase (optional)" }))),
      sec(4, "What stays the same", "", `<p class="lead">All other terms of your lease stay the same. Pay the new amount the same way you pay rent now. If you have questions, contact us using the details below.</p>`),
      sec(5, "From", "", row(
        f("landlord_name", "Landlord or property manager", { span: 6, tip: "Landlord or property manager name" }),
        f("landlord_contact", "Phone and email", { span: 6, tip: "Landlord's phone and email" }),
        sig("landlord_signature", "Signature", "Landlord's signature"),
        f("landlord_sign_date", "Date", { span: 3, tip: "Date signed" }),
        f("delivery_method", "Delivered by", { span: 3, hint: "hand, mail, email", tip: "How this notice was delivered" }),
      )),
      `<div class="spacer"></div>`,
      `<div class="card"><div class="cardh">Tenant receipt (optional)</div><div class="grid">${sig("tenant_signature", "Tenant signature", "Tenant's signature acknowledging receipt")}${f("tenant_received_date", "Date received", { span: 6, tip: "Date the tenant received this notice" })}</div></div>`,
    ].join(""),
  ],
};
