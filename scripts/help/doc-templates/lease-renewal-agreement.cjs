// Lease renewal: extends an existing lease with a new term and rent; everything else carries over.
module.exports = {
  slug: "lease-renewal-agreement",
  title: "Lease Renewal Agreement",
  subject: "Lease renewal agreement extending a residential lease with a new term and rent",
  keywords: ["lease renewal", "lease extension", "renew lease", "landlord"],
  footer: "Lease renewal agreement",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, top, signers, choice, clause, clauses, b, party }) => [
    [
      top("Lease renewal", "Lease Renewal Agreement", "Renews the lease below for a new term. Anything not changed here stays as the lease says.",
        f("renewal_date", "Date of this renewal", { span: 12, tip: "Date of this renewal agreement" })),
      `<div class="parties">
        ${party("Landlord", f("landlord_name", "Name or company", { span: 12, tip: "Landlord's name or company" }) + f("landlord_contact", "Phone and email", { span: 12, tip: "Landlord's phone and email" }))}
        ${party("Tenants", f("tenant1_name", "Tenant 1", { span: 12, tip: "Tenant 1 full name" }) + f("tenant2_name", "Tenant 2", { span: 12, tip: "Tenant 2 full name" }))}
      </div>`,
      sec(1, "The current lease", "", row(
        f("property_address", "Property address", { span: 8, tip: "Address of the rental home" }),
        f("original_lease_date", "Original lease dated", { span: 4, tip: "Date of the original lease" }),
        f("current_end_date", "Current lease ends", { span: 4, tip: "When the current lease ends" }),
        f("current_rent", "Current monthly rent", { span: 4, hint: "$", tip: "Current monthly rent in dollars" }),
        f("current_deposit", "Deposit held", { span: 4, hint: "$", tip: "Security deposit currently held" }),
      )),
      sec(2, "The new term", "", choice("renewal_type", "The lease renews as", ["Fixed term", "Month-to-month"], "Renewal type") + row(
        f("new_start", "New term starts", { span: 4, tip: "New term start date" }),
        f("new_end", "New term ends", { span: 4, hint: "fixed term only", tip: "New term end date" }),
        f("new_rent", "New monthly rent", { span: 4, hint: "$", tip: "New monthly rent in dollars" }),
      )),
      sec(3, "Deposit", "", choice("deposit_change", "The security deposit", ["Stays the same", "Changes"], "Does the deposit change") + row(
        f("new_deposit", "New deposit amount", { span: 4, hint: "$, if it changes", tip: "New security deposit amount" }),
        f("deposit_difference_due", "Difference due by", { span: 4, tip: "Date any extra deposit is due" }),
      )),
      sec(4, "Other changes", "Leave blank if nothing else changes", row(f("other_changes", "Changes to the lease", { span: 12, t: "multi", h: 44, tip: "Other changes to the lease" }))),
      `<div class="card lead"><p>All other terms of the original lease and its addenda continue unchanged through the new term. To move out when the new term ends, tenants give at least ${b("notice_days", "Days of written notice to move out", 34)} days' written notice.</p></div>`,
      sec(5, "Signatures", "", signers([["landlord", "Landlord or agent"], ["tenant1", "Tenant 1"], ["tenant2", "Tenant 2"]])),
    ].join(""),
  ],
};
