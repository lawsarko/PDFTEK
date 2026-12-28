// Change order: records a change to scope, cost or schedule, approved before the work starts.
module.exports = {
  slug: "change-order",
  title: "Change Order",
  subject: "Change order recording a change in project scope, cost and schedule",
  keywords: ["change order", "change request", "scope change", "freelancer"],
  footer: "Change order",
  ink: "#17142a",
  accent: "#6d28d9",
  fill: "#f7f6fb",
  soft: "#fbfaff",
  pages: ({ f, row, sec, top, table, signers, choice }) => [
    [
      top("Project change", "Change Order", "Approve this before the extra work starts.",
        f("co_number", "Change order no.", { span: 6, tip: "Change order number" }) + f("co_date", "Date", { span: 6, tip: "Date of this change order" })),
      sec(1, "Project", "", row(
        f("project_name", "Project", { span: 6, tip: "Project name" }),
        f("agreement_ref", "Agreement or SOW", { span: 6, hint: "name or date", tip: "The agreement or statement of work being changed" }),
        f("client_name", "Client", { span: 6, tip: "Client's name or company" }),
        f("provider_name", "Freelancer or provider", { span: 6, tip: "Freelancer's or provider's name" }),
        f("requested_by", "Requested by", { span: 6, tip: "Who asked for the change" }),
        f("requested_date", "Requested on", { span: 6, tip: "When the change was requested" }),
      )),
      sec(2, "The change", "", row(
        f("change_description", "What's changing", { span: 12, t: "multi", h: 96, tip: "Describe the change" }),
        f("change_reason", "Why", { span: 12, tip: "Reason for the change" }),
      )),
      sec(3, "Cost", "", table("item", [["description", "Item", 7], ["hours", "Hours or qty", 2], ["amount", "Amount ($)", 3]], 4, "Change item") + row(
        f("original_total", "Original total", { span: 4, hint: "$", tip: "Original contract total in dollars" }),
        f("change_amount", "This change", { span: 4, hint: "+ or − $", tip: "Cost of this change, plus or minus, in dollars" }),
        f("new_total", "New total", { span: 4, hint: "$", tip: "New contract total in dollars" }),
      )),
      sec(4, "Schedule", "", choice("schedule_impact", "Does this change the delivery date?", ["No", "Yes"], "Does the change move the delivery date") + row(
        f("original_delivery", "Original delivery date", { span: 6, tip: "Original delivery date" }),
        f("new_delivery", "New delivery date", { span: 6, tip: "New delivery date" }),
      )),
      `<p class="lead">Everything else in the agreement stays the same. Once both sides sign, this change order becomes part of the agreement.</p>`,
      sec(5, "Approval", "", signers([["client", "Client", true], ["provider", "Freelancer or provider"]])),
    ].join(""),
  ],
};
