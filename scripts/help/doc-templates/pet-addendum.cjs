// Pet addendum: adds pets to an existing lease, with fees and rules. Assistance animals are
// excluded, as fair housing rules require.
module.exports = {
  slug: "pet-addendum",
  title: "Pet Addendum to Lease",
  subject: "Pet addendum adding pets, fees and pet rules to a residential lease",
  keywords: ["pet addendum", "pet agreement", "lease addendum", "landlord"],
  footer: "Pet addendum",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, table, clause, clauses, b, top, signers, cb }) => [
    [
      top("Lease addendum", "Pet Addendum", "Adds the pets below to the lease. Everything else in the lease stays the same.",
        f("addendum_date", "Date of this addendum", { span: 12, tip: "Date of this pet addendum" })),
      sec(1, "The lease", "", row(
        f("landlord_name", "Landlord", { span: 6, tip: "Landlord's name or company" }),
        f("tenant_names", "Tenants", { span: 6, tip: "Tenants' names" }),
        f("property_address", "Property address", { span: 8, tip: "Address of the rental home" }),
        f("lease_date", "Lease dated", { span: 4, tip: "Date of the original lease" }),
      )),
      sec(2, "Pets allowed", "Only these pets may live in the home", table("pet", [["name", "Name", 3], ["type", "Type and breed", 3], ["color", "Color", 2], ["weight", "Weight", 2], ["vaccinated", "Vaccines current? Y/N", 2]], 3, "Pet")),
      sec(3, "Pet fees", "", row(
        f("pet_deposit", "Pet deposit", { span: 4, hint: "$, refundable", tip: "Refundable pet deposit in dollars" }),
        f("pet_fee", "One-time pet fee", { span: 4, hint: "$, non-refundable", tip: "One-time non-refundable pet fee in dollars" }),
        f("pet_rent", "Monthly pet rent", { span: 4, hint: "$", tip: "Monthly pet rent in dollars" }),
      ) + `<p class="note">Only charge what your state allows. Fees and deposits don't apply to assistance animals.</p>`),
      sec(4, "Pet rules", "", clauses([
        clause("4.1", "Licenses and vaccines", `<p>Pets are licensed and vaccinated as local law requires. Tenants show proof when asked.</p>`),
        clause("4.2", "Outside the home", `<p>Pets are leashed or carried in shared areas and never left alone outside. Tenants pick up after pets right away.</p>`),
        clause("4.3", "Noise and behavior", `<p>Pets may not disturb neighbors with ongoing noise, or threaten or harm anyone.</p>`),
        clause("4.4", "Damage", `<p>Tenants pay for any damage, cleaning or pest treatment the pets cause, beyond what the deposit covers.</p>`),
        clause("4.5", "Responsibility", `<p>Tenants are responsible for any injury or loss their pets cause to people, animals or property.</p>`),
        clause("4.6", "New or replacement pets", `<p>Tenants need the landlord's written OK before bringing in any other animal, including a replacement pet.</p>`),
        clause("4.7", "Breaking these rules", `<p>If a rule is broken, the landlord gives written notice. If the problem isn't fixed within ${b("cure_days", "Days to fix a broken pet rule", 34)} days, the landlord may require the pet to be removed.</p>`),
        clause("4.8", "Assistance animals", `<p>Service and assistance animals aren't pets. They're covered by fair housing law, not by this addendum.</p>`),
      ])),
      sec(5, "Other pet terms", "", row(f("other_terms", "Anything else agreed about the pets", { span: 12, t: "multi", h: 46, tip: "Other pet terms" }))),
      sec(6, "Signatures", "", signers([["landlord", "Landlord or agent"], ["tenant", "Tenant"]])),
    ].join(""),
  ],
};
