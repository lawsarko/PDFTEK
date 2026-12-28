// Rental application: one adult applicant per form. Built by scripts/help/doc-templates.cjs.
// Covers what screening guides list (identity, address history, income, references, pets and
// vehicles, written consent to screening under the FCRA) and leaves out questions fair housing
// guidance warns against (health, disability, religion, family plans, children's ages).
module.exports = {
  slug: "rental-application",
  title: "Rental Application",
  subject: "Rental application form for one adult applicant, with screening consent",
  keywords: ["rental application", "tenant application", "landlord", "lease application"],
  footer: "Rental application",
  ink: "#141a2a",
  accent: "#c2410c",
  fill: "#f6f7f9",
  soft: "#fafafb",
  pages: ({ f, row, sec, cb, yn, sig, table }) => [
    // ---------- page 1 ----------
    [
      `<div class="top">
        <div>
          <div class="kicker">Tenant screening</div>
          <h1>Rental Application</h1>
          <p class="sub">One application for each adult (18+) who will live in the home. Please fill in every section; write "N/A" if something doesn't apply.</p>
        </div>
        <div class="from grid">
          ${f("landlord_name", "Landlord or property manager", { span: 12, tip: "Landlord or property manager name" })}
          ${f("landlord_contact", "Phone or email", { span: 12, tip: "Landlord phone or email" })}
        </div>
      </div>`,
      sec(1, "The rental", "Filled in by the landlord", row(
        f("property_address", "Property address", { span: 7, tip: "Address of the property you're applying for" }),
        f("property_unit", "Unit", { span: 2, tip: "Unit number" }),
        f("monthly_rent", "Monthly rent", { span: 3, hint: "$", tip: "Monthly rent in dollars" }),
        f("move_in_date", "Desired move-in date", { span: 4 }),
        f("lease_term", "Lease term", { span: 4, hint: "e.g. 12 months", tip: "Lease term, e.g. 12 months" }),
        f("application_fee", "Application fee", { span: 4, hint: "$", tip: "Application fee in dollars" }),
      )),
      sec(2, "About you", "", row(
        f("applicant_full_name", "Full legal name", { span: 6, tip: "Your full legal name" }),
        f("applicant_other_names", "Other names used", { span: 6, hint: "maiden, previous", tip: "Other names you have used" }),
        f("applicant_date_of_birth", "Date of birth", { span: 3, tip: "Your date of birth" }),
        f("applicant_phone", "Phone", { span: 4, tip: "Your phone number" }),
        f("applicant_email", "Email", { span: 5, tip: "Your email address" }),
        f("applicant_id_number", "Driver's license or ID number", { span: 5, tip: "Driver's license or state ID number" }),
        f("applicant_id_state", "Issuing state", { span: 2, tip: "State that issued your ID" }),
        f("applicant_ssn", "SSN or ITIN", { span: 5, hint: "for screening only", tip: "Social Security number or ITIN, used only for the credit and background check" }),
      )),
      sec(3, "Who else will live there", "Adults 18+ also fill out their own application",
        table("occupant", [["name", "Full name", 6], ["relationship", "Relationship to you", 4], ["adult", "18 or older? Y/N", 2]], 4, "Other occupant")),
      sec(4, "Where you live now", "", row(
        f("current_address", "Street address", { span: 8, tip: "Your current street address" }),
        f("current_city_state_zip", "City, state, ZIP", { span: 4, tip: "Current city, state and ZIP" }),
        f("current_move_in", "Moved in", { span: 3, hint: "month/year", tip: "When you moved into your current home (month/year)" }),
        f("current_rent", "Monthly rent", { span: 3, hint: "$", tip: "Your current monthly rent" }),
        f("current_landlord", "Landlord's name", { span: 3, tip: "Current landlord's name" }),
        f("current_landlord_phone", "Landlord's phone", { span: 3, tip: "Current landlord's phone number" }),
        f("current_reason", "Why are you moving?", { span: 12, tip: "Why you are moving" }),
      )),
      sec(5, "Where you lived before", "If less than 2 years at your current home", row(
        f("previous_address", "Street address", { span: 8, tip: "Your previous street address" }),
        f("previous_city_state_zip", "City, state, ZIP", { span: 4, tip: "Previous city, state and ZIP" }),
        f("previous_dates", "Dates lived there", { span: 3, hint: "from–to", tip: "Dates you lived at your previous address" }),
        f("previous_rent", "Monthly rent", { span: 3, hint: "$", tip: "Rent at your previous address" }),
        f("previous_landlord", "Landlord's name", { span: 3, tip: "Previous landlord's name" }),
        f("previous_landlord_phone", "Landlord's phone", { span: 3, tip: "Previous landlord's phone number" }),
      )),
      sec(6, "Emergency contact", "", row(
        f("emergency_name", "Name", { span: 5, tip: "Emergency contact name" }),
        f("emergency_relationship", "Relationship", { span: 3, tip: "Emergency contact's relationship to you" }),
        f("emergency_phone", "Phone", { span: 4, tip: "Emergency contact phone" }),
      )),
      `<div class="pair" style="margin-top:auto">
        <div class="card">
          <div class="cardh">Attach with this application</div>
          <div class="list">
            ${cb("attach_id", "Photo ID (driver's license, state ID or passport)", "Attached: photo ID")}
            ${cb("attach_income", "Proof of income: last 2 pay stubs, an offer letter or 2 months of bank statements", "Attached: proof of income")}
            ${cb("attach_fee", "Application fee, if any", "Attached: application fee")}
          </div>
        </div>
        <div class="card office">
          <div class="cardh">Office use only</div>
          <div class="grid">
            ${f("office_received", "Date received", { span: 6, tip: "Office use: date the application was received" })}
            ${f("office_fee", "Fee received", { span: 6, hint: "$", tip: "Office use: application fee received" })}
          </div>
          <div class="opts" style="margin-top:8px">
            ${cb("office_screened", "Screening done", "Office use: screening done")}
            <span class="opt"><i class="box round" data-f="office_decision" data-t="radio" data-v="Approved" data-tip="Office use: decision"></i>Approved</span>
            <span class="opt"><i class="box round" data-f="office_decision" data-t="radio" data-v="Conditional" data-tip="Office use: decision"></i>Conditional</span>
            <span class="opt"><i class="box round" data-f="office_decision" data-t="radio" data-v="Denied" data-tip="Office use: decision"></i>Denied</span>
          </div>
        </div>
      </div>`,
    ].join(""),
    // ---------- page 2 ----------
    [
      `<div class="mini"><span>Rental application</span><b>Applicant: <span style="display:inline-block;width:260px;vertical-align:-6px"><i data-f="applicant_full_name" data-t="text" data-tip="Your full legal name" style="display:block;height:18px;border-bottom:1.2px solid #b9bec8"></i></span></b></div>`,
      sec(7, "Work and income", "", row(
        f("employer_name", "Employer", { span: 6, tip: "Your current employer" }),
        f("employer_position", "Position", { span: 6, tip: "Your job title or position" }),
        f("employer_start", "Start date", { span: 3, tip: "When you started at this job" }),
        f("employer_supervisor", "Supervisor", { span: 3, tip: "Your supervisor's name" }),
        f("employer_phone", "Employer phone", { span: 3, tip: "Employer or supervisor phone number" }),
        f("monthly_income", "Gross monthly income", { span: 3, hint: "$", tip: "Your gross monthly income from this job" }),
        f("other_income_source", "Other income", { span: 9, hint: "source", tip: "Other income you want considered, and where it comes from" }),
        f("other_income_amount", "Per month", { span: 3, hint: "$", tip: "Other income per month" }),
      ) + `<p class="note">You don't have to list alimony, child support or separate maintenance income unless you want it considered.</p>`),
      sec(8, "References", "Not related to you", table("reference", [["name", "Name", 5], ["relationship", "How you know them", 4], ["phone", "Phone", 3]], 2, "Reference")),
      sec(9, "Pets and vehicles", "Assistance animals aren't pets and need no pet fee", [
        yn("has_pets", "Will any pets live in the home?"),
        row(f("pets_details", "Type, breed and weight of each pet", { span: 12, tip: "Type, breed and weight of each pet" })),
        table("vehicle", [["make", "Make and model", 5], ["color", "Color", 2], ["plate", "License plate", 3], ["state", "State", 2]], 2, "Vehicle"),
      ].join("")),
      sec(10, "A few questions", "", [
        yn("ever_evicted", "Have you ever been evicted or asked to move out?"),
        yn("broken_lease", "Have you ever broken a lease?"),
        yn("smoker", "Does anyone who will live in the home smoke or vape?"),
        row(f("questions_explain", "If you answered yes, please explain", { span: 12, t: "multi", tip: "Explain any yes answers above" })),
      ].join("")),
      sec(11, "Consent and signature", "", `<div class="card legal">
          <p>I certify that the information in this application is true and complete. I understand that false or missing information may be a reason to deny this application or to end a lease.</p>
          <p>I authorize the landlord or property manager named on page 1, and any screening company acting for them, to obtain my consumer credit report, rental and eviction history and background information, and to contact the employers, landlords and references I have listed, to evaluate this application.</p>
        </div>` + row(
          sig("applicant_signature", "Applicant signature", "Your signature"),
          f("signature_date", "Date", { span: 3, tip: "Date you signed" }),
          f("signature_printed_name", "Printed name", { span: 3, tip: "Your printed name" }),
        )),
      `<p class="note" style="margin-top:auto">We follow federal, state and local fair housing laws and don't discriminate based on race, color, religion, sex, national origin, disability, familial status or any other protected status.</p>`,
    ].join(""),
  ],
};
