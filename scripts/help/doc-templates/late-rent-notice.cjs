// Late rent notice: a clear reminder of what's owed and how to pay. It is deliberately not a
// formal "pay or quit" notice, whose wording and deadlines are set by each state.
module.exports = {
  slug: "late-rent-notice",
  title: "Late Rent Notice",
  subject: "Reminder to a tenant that rent is late, with the amount due and how to pay",
  keywords: ["late rent notice", "late rent letter", "past due rent", "landlord"],
  footer: "Late rent notice",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, top, table, b, sig, cb }) => [
    [
      top("Notice to tenant", "Late Rent Notice", "",
        f("notice_date", "Date of this notice", { span: 12, tip: "Date of this notice" })),
      sec(1, "To", "", row(
        f("tenant_names", "Tenants", { span: 12, tip: "Tenants' names" }),
        f("property_address", "Property address", { span: 8, tip: "Address of the rental home" }),
        f("property_unit", "Unit", { span: 4, tip: "Unit number" }),
      )),
      `<div class="card lead"><p>Our records show that rent for ${b("rent_period", "Rent period that's late, e.g. December 2026", 140)} was due on ${b("rent_due_date", "Date the rent was due", 100)} and hasn't been paid in full. Please pay the balance below by ${b("pay_by_date", "Date to pay by", 100)}.</p></div>`,
      sec(2, "Amount due", "", table("charge", [["item", "Item", 8], ["amount", "Amount ($)", 4]], 5, "Charge") + `<div class="total"><div class="grid">
        ${f("payments_received", "Payments received", { span: 12, hint: "$", tip: "Payments already received in dollars" })}
        ${f("total_due", "Total due now", { span: 12, hint: "$", tip: "Total due now in dollars" })}
      </div></div>`),
      sec(3, "How to pay", "", `<div class="opts">${cb("pay_bank", "Bank transfer", "Pay by bank transfer")}${cb("pay_online", "Online payment link", "Pay by online payment link")}${cb("pay_check", "Check or money order", "Pay by check or money order")}${cb("pay_person", "In person", "Pay in person")}</div>` + row(
        f("pay_details", "Payment details", { span: 12, hint: "account, link or address", tip: "Where or how to pay" }),
      )),
      sec(4, "Can't pay in full?", "", `<p class="lead">Please contact us before the date above to talk about it. Additional late fees may apply under your lease. This is a reminder, not a notice to end your tenancy.</p>` + row(f("message", "Message to the tenant", { span: 12, t: "multi", h: 46, tip: "Message to the tenant (optional)" }))),
      sec(5, "From", "", row(
        f("landlord_name", "Landlord or property manager", { span: 6, tip: "Landlord or property manager name" }),
        f("landlord_contact", "Phone and email", { span: 6, tip: "Landlord's phone and email" }),
        sig("landlord_signature", "Signature", "Landlord's signature"),
        f("landlord_sign_date", "Date", { span: 6, tip: "Date signed" }),
      )),
    ].join(""),
  ],
};
