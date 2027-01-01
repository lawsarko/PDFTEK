// Project quote / estimate with line items, totals, terms and an acceptance signature.
module.exports = {
  slug: "project-quote",
  title: "Project Quote",
  subject: "Project quote or estimate with line items, totals and client acceptance",
  keywords: ["quote template", "estimate template", "project quote", "freelancer"],
  footer: "Project quote",
  ink: "#17142a",
  accent: "#6d28d9",
  fill: "#f7f6fb",
  soft: "#fbfaff",
  pages: ({ f, row, sec, top, table, party, sig }) => [
    [
      top("Estimate", "Project Quote", "",
        f("quote_number", "Quote no.", { span: 4, tip: "Quote number" }) + f("quote_date", "Date", { span: 4, tip: "Date of this quote" }) + f("valid_until", "Valid until", { span: 4, tip: "Date this quote expires" })),
      `<div class="parties">
        ${party("From", f("from_name", "Name or business", { span: 12, tip: "Your name or business" }) + f("from_contact", "Email and phone", { span: 12, tip: "Your email and phone" }) + f("from_address", "Address", { span: 12, tip: "Your address" }))}
        ${party("Prepared for", f("client_name", "Client", { span: 12, tip: "Client's name or company" }) + f("client_contact", "Contact and email", { span: 12, tip: "Client's contact person and email" }) + f("client_address", "Address", { span: 12, tip: "Client's address" }))}
      </div>`,
      sec(1, "Project", "", row(
        f("project_name", "Project", { span: 8, tip: "Project name" }),
        f("timeline", "Timeline", { span: 4, hint: "e.g. 4 weeks", tip: "How long the project will take" }),
        f("project_summary", "Summary", { span: 12, t: "multi", h: 40, tip: "Short summary of the work" }),
      )),
      sec(2, "Line items", "", table("line", [["item", "Item", 3], ["description", "Description", 5], ["qty", "Qty", 1], ["rate", "Rate ($)", 1], ["amount", "Amount ($)", 2]], 10, "Line") + `<div class="grid" style="align-items:start">
        <div class="grid" style="grid-column:span 7">
          ${f("payment_terms", "Payment terms", { span: 12, hint: "e.g. 50% to start, 50% on delivery", tip: "Payment terms" })}
          ${f("notes", "Notes", { span: 12, t: "multi", h: 50, tip: "Notes, assumptions or what's not included" })}
        </div>
        <div class="grid" style="grid-column:9 / span 4">
          ${f("subtotal", "Subtotal", { span: 12, hint: "$", tip: "Subtotal in dollars" })}
          ${f("discount", "Discount", { span: 6, hint: "$", tip: "Discount in dollars" })}${f("tax", "Tax", { span: 6, hint: "$", tip: "Tax in dollars" })}
          ${f("total", "Total", { span: 12, hint: "$", tip: "Total in dollars" })}
        </div>
      </div>`),
      sec(3, "Accept this quote", "Sign to go ahead", row(
        sig("client_signature", "Client signature", "Client's signature accepting the quote"),
        f("client_printed_name", "Printed name", { span: 3, tip: "Client's printed name" }),
        f("accepted_date", "Date", { span: 3, tip: "Date accepted" }),
      )),
    ].join(""),
  ],
};
