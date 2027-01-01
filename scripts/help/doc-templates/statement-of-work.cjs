// Statement of work: the project detail under an existing agreement — scope in and out,
// deliverables, milestones and payments, assumptions, acceptance and contacts.
module.exports = {
  slug: "statement-of-work",
  title: "Statement of Work",
  subject: "Statement of work with scope, deliverables, milestones, payments and acceptance",
  keywords: ["statement of work", "SOW", "project scope", "freelancer"],
  footer: "Statement of work",
  ink: "#17142a",
  accent: "#6d28d9",
  fill: "#f7f6fb",
  soft: "#fbfaff",
  pages: ({ f, row, sec, top, mini, table, b, signers }) => [
    [
      top("Project scope", "Statement of Work", "The details of one project, under the agreement named below.",
        f("sow_number", "SOW number", { span: 6, tip: "Statement of work number" }) + f("sow_date", "Date", { span: 6, tip: "Date of this statement of work" })),
      sec(1, "Project", "", row(
        f("project_name", "Project name", { span: 6, tip: "Name of the project" }),
        f("agreement_ref", "Under the agreement dated", { span: 6, tip: "Date or name of the main agreement this SOW falls under" }),
        f("client_name", "Client", { span: 6, tip: "Client's name or company" }),
        f("provider_name", "Freelancer or provider", { span: 6, tip: "Freelancer's or provider's name" }),
        f("objectives", "Goals of the project", { span: 12, t: "multi", h: 40, tip: "What the project should achieve" }),
      )),
      sec(2, "Scope", "", row(
        f("in_scope", "Included", { span: 6, t: "multi", h: 86, tip: "Work included in this project" }),
        f("out_of_scope", "Not included", { span: 6, t: "multi", h: 86, tip: "Work not included in this project" }),
      )),
      sec(3, "Deliverables", "", table("deliverable", [["name", "Deliverable", 4], ["description", "Description and format", 6], ["due", "Due date", 2]], 5, "Deliverable")),
      sec(4, "Milestones and payments", "", table("milestone", [["name", "Milestone", 5], ["date", "Date", 3], ["amount", "Amount ($)", 4]], 4, "Milestone") + `<div class="total"><div class="grid">${f("total_fee", "Total fee", { span: 12, hint: "$", tip: "Total fee for this statement of work" })}</div></div>`),
    ].join(""),
    [
      mini("Statement of work", "Project:", "project_name", "Name of the project"),
      sec(5, "Assumptions and dependencies", "What the plan relies on", row(f("assumptions", "Assumptions", { span: 12, t: "multi", h: 130, hint: "e.g. client supplies copy and photos by…", tip: "Assumptions and dependencies the plan relies on" }))),
      sec(6, "Acceptance", "", `<p class="lead">The client reviews each deliverable within ${b("review_days", "Business days the client has to review each deliverable", 34)} business days and either accepts it or lists what doesn't meet the description above. The provider fixes listed items and resubmits. A deliverable not commented on within that time counts as accepted.</p>` + row(f("acceptance_criteria", "Acceptance criteria", { span: 12, t: "multi", h: 110, tip: "How each deliverable will be judged complete" }))),
      sec(7, "Changes", "", `<p class="lead">Any change to scope, dates or fees needs a written change order signed by both sides before the extra work starts.</p>`),
      sec(8, "Contacts", "", row(
        f("client_contact", "Client contact", { span: 6, hint: "name, email, phone", tip: "Client's project contact: name, email and phone" }),
        f("provider_contact", "Provider contact", { span: 6, hint: "name, email, phone", tip: "Provider's project contact: name, email and phone" }),
      )),
      sec(9, "Signatures", "Both sides approve this statement of work", signers([["client", "Client", true], ["provider", "Freelancer or provider", true]])),
    ].join(""),
  ],
};
