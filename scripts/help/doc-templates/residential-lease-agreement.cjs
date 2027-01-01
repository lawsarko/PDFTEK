// Residential lease: a plain-English, general US lease. Anything that state or local law sets
// (deposit limits, return deadlines, notice periods, late-fee caps) is a blank, not a number.
module.exports = {
  slug: "residential-lease-agreement",
  title: "Residential Lease Agreement",
  subject: "Residential lease agreement between a landlord and tenants",
  keywords: ["residential lease", "lease agreement", "rental agreement", "landlord", "tenant"],
  footer: "Residential lease agreement",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, cb, choice, b, top, mini, clause, clauses, party, signers, pick }) => [
    // ---------- page 1: who, what, when, how much ----------
    [
      top("Lease", "Residential Lease Agreement", "An agreement to rent the home described below. Read it fully before you sign; every tenant named here signs page 2.",
        f("lease_date", "Date of this lease", { span: 12, tip: "Date this lease is made" })),
      `<div class="parties">
        ${party("Landlord", f("landlord_name", "Name or company", { span: 12, tip: "Landlord's name or company" }) + f("landlord_address", "Address for notices", { span: 12, tip: "Landlord's address for notices" }) + f("landlord_contact", "Phone and email", { span: 12, tip: "Landlord's phone and email" }))}
        ${party("Tenants", f("tenant1_name", "Tenant 1", { span: 12, tip: "Tenant 1 full name" }) + f("tenant2_name", "Tenant 2", { span: 12, tip: "Tenant 2 full name" }) + f("tenant3_name", "Tenant 3", { span: 12, tip: "Tenant 3 full name" }))}
      </div>`,
      sec(1, "The home", "", row(
        f("property_address", "Street address", { span: 7, tip: "Street address of the rental home" }),
        f("property_unit", "Unit", { span: 2, tip: "Unit number" }),
        f("property_city_state_zip", "City, state, ZIP", { span: 3, tip: "City, state and ZIP of the rental home" }),
      ) + `<div class="opts">${cb("incl_parking", "Parking", "Included: parking")}${cb("incl_storage", "Storage", "Included: storage")}${cb("incl_furnished", "Furnished", "Included: furniture")}${cb("incl_appliances", "Appliances listed below", "Included: appliances")}</div>` + row(
        f("included_items", "Parking space, storage unit, appliances and anything else included", { span: 12, tip: "Parking space, storage and appliances included with the home" }),
      )),
      sec(2, "Lease term", "", choice("lease_type", "This lease is", ["Fixed term", "Month-to-month"], "Lease type") + row(
        f("term_start", "Starts on", { span: 4, tip: "Lease start date" }),
        f("term_end", "Ends on", { span: 4, hint: "fixed term only", tip: "Lease end date (fixed term)" }),
        f("move_in_date", "Move-in date", { span: 4, tip: "Move-in date" }),
      ) + choice("after_term", "When a fixed term ends, the lease", ["Ends", "Continues month-to-month"], "What happens when the fixed term ends")),
      sec(3, "Rent", "", row(
        f("monthly_rent", "Monthly rent", { span: 3, hint: "$", tip: "Monthly rent in dollars" }),
        f("rent_due_day", "Due on day", { span: 2, hint: "of each month", tip: "Day of the month rent is due" }),
        f("grace_days", "Grace period", { span: 2, hint: "days", tip: "Grace period in days before a late fee" }),
        f("late_fee", "Late fee", { span: 2, hint: "$", tip: "Late fee in dollars" }),
        f("returned_payment_fee", "Returned payment fee", { span: 3, hint: "$", tip: "Fee for a bounced or returned payment" }),
        f("first_month_prorated", "Prorated first month", { span: 4, hint: "$, if any", tip: "Prorated rent for the first partial month" }),
        f("pay_to", "Pay to / where to pay", { span: 8, tip: "Who to pay and where or how" }),
      ) + `<div class="opts"><span class="note">Accepted payment:</span>${cb("pay_bank", "Bank transfer", "Payment accepted: bank transfer")}${cb("pay_online", "Online payment link", "Payment accepted: online payment link")}${cb("pay_check", "Check or money order", "Payment accepted: check or money order")}${cb("pay_other", "Other", "Payment accepted: other")}</div>`),
      sec(4, "Deposit and money due at signing", "", row(
        f("security_deposit", "Security deposit", { span: 3, hint: "$", tip: "Security deposit in dollars" }),
        f("pet_deposit", "Pet deposit", { span: 3, hint: "$, if any", tip: "Pet deposit in dollars" }),
        f("other_charges", "Other move-in charges", { span: 3, hint: "$", tip: "Other move-in charges in dollars" }),
        f("total_due", "Total due at signing", { span: 3, hint: "$", tip: "Total due at signing in dollars" }),
        f("deposit_return_days", "Deposit returned within", { span: 4, hint: "days after move-out", tip: "Days after move-out to return the deposit (as your state requires)" }),
        f("deposit_held_at", "Deposit held at", { span: 8, hint: "bank, if your state requires it", tip: "Where the deposit is held, if your state requires it" }),
      )),
      sec(5, "Utilities and services", "Who pays each one", `<div class="grid" style="gap:0 28px">${[
        ["util_electric", "Electricity"], ["util_gas", "Gas or heating oil"], ["util_water", "Water and sewer"],
        ["util_trash", "Trash and recycling"], ["util_internet", "Internet and TV"], ["util_lawn", "Lawn and snow care"],
      ].map(([n, l]) => `<div style="grid-column:span 6">${choice(n, l, ["Landlord", "Tenant"], `Who pays: ${l.toLowerCase()}`)}</div>`).join("")}</div>`),
    ].join(""),
    // ---------- page 2: the terms ----------
    [
      mini("Residential lease agreement", "Property:", "property_address", "Street address of the rental home"),
      sec(6, "Terms", "", clauses([
        clause("6.1", "Occupants", `<p>Only the tenants named on page 1 and these people may live in the home: ${b("other_occupants", "Other people who may live in the home", 210)}. Guests may stay up to ${b("guest_days", "Days a guest may stay", 34)} days in a row.</p>`),
        clause("6.2", "Use of the home", `<p>The home is for living only. Tenants will follow the law and any written house rules, and won't disturb neighbors or let anyone damage the property.</p>`),
        clause("6.3", "Pets", `<p>${pick("pets_allowed", ["No pets", "Pets allowed under the attached pet addendum"], "Pets")}</p><p>Assistance animals are not pets and are allowed as the law requires.</p>`),
        clause("6.4", "Smoking", `<p>Smoking and vaping inside the home are ${pick("smoking", ["Not allowed", "Allowed"], "Smoking and vaping inside")}.</p>`),
        clause("6.5", "Care and repairs", `<p>Tenants keep the home clean and safe, and report problems promptly in writing. The landlord makes repairs needed to keep the home livable. Tenants pay for damage they, their guests or pets cause beyond normal wear and tear.</p>`),
        clause("6.6", "Changes", `<p>Tenants won't paint, change locks or make alterations without the landlord's written OK.</p>`),
        clause("6.7", "Entry", `<p>The landlord may enter for repairs, inspections or showings after giving at least ${b("entry_notice_hours", "Hours of notice before entry", 34)} hours' notice, or without notice in an emergency.</p>`),
        clause("6.8", "Subletting", `<p>Tenants may not sublet or assign this lease without the landlord's written consent.</p>`),
        clause("6.9", "Renters insurance", `<p>Renters insurance is ${pick("renters_insurance", ["Required", "Recommended"], "Renters insurance")}. The landlord's insurance doesn't cover tenants' belongings.</p>`),
        clause("6.10", "Moving out", `<p>To end the lease, give at least ${b("moveout_notice_days", "Days of written notice to move out", 34)} days' written notice. Return all keys and leave the home clean and in the condition it was in at move-in, apart from normal wear and tear. The deposit, less any lawful deductions with an itemized list, is returned as section 4 says.</p>`),
        clause("6.11", "Late or unpaid rent", `<p>If rent isn't paid when due, the late fee in section 3 applies after the grace period. The landlord may use any remedy the law allows, following the required notices.</p>`),
        clause("6.12", "Lead paint", `<p>${cb("built_before_1978", "The home was built before 1978. The lead-based paint disclosure and the EPA pamphlet are attached.", "Built before 1978: lead disclosure attached")}</p>`),
        clause("6.13", "The whole agreement", `<p>This lease and its attachments are the whole agreement. Changes must be in writing and signed by everyone. If a part of it can't be enforced, the rest still applies. The law of the state where the home is located governs this lease.</p>`),
      ])),
      sec(7, "Additional terms", "", row(f("additional_terms", "Anything else you've agreed", { span: 12, t: "multi", h: 54, tip: "Additional terms agreed by landlord and tenants" }))),
      sec(8, "Attached to this lease", "", `<div class="opts" style="gap:6px 13px">${cb("att_pet", "Pet addendum", "Attached: pet addendum")}${cb("att_inspection", "Move-in inspection report", "Attached: move-in inspection report")}${cb("att_lead", "Lead-based paint disclosure", "Attached: lead-based paint disclosure")}${cb("att_rules", "House rules", "Attached: house rules")}${cb("att_other", "Other:", "Attached: other")}${b("att_other_name", "Other attachment", 110)}</div>`),
      sec(9, "Keys", "", row(
        f("keys_given", "Keys, fobs and remotes given", { span: 8, tip: "Keys, fobs and remotes given to the tenants" }),
        f("keys_date", "Date given", { span: 4, tip: "Date keys were given" }),
      )),
      sec(10, "Signatures", "By signing, everyone agrees to this lease", signers([["landlord", "Landlord or agent", true], ["tenant1", "Tenant 1"], ["tenant2", "Tenant 2"], ["tenant3", "Tenant 3"]])),
      `<p class="note" style="margin-top:auto">Each tenant is responsible for the full rent and for following this lease, together and individually. Keep a signed copy for your records.</p>`,
    ].join(""),
  ],
};
