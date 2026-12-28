// Purchase order: buyer, vendor, ship-to, delivery and payment terms, line items, totals and
// an authorized signature.
module.exports = {
  slug: "purchase-order",
  title: "Purchase Order",
  subject: "Purchase order with line items, delivery and payment terms",
  keywords: ["purchase order", "PO template", "purchase order form", "small business"],
  footer: "Purchase order",
  ink: "#0f172a",
  accent: "#1d4ed8",
  fill: "#f5f7fb",
  soft: "#fafbfe",
  pages: ({ f, row, sec, top, table, party, sig }) => [
    [
      top("Order", "Purchase Order", "",
        f("po_number", "PO number", { span: 6, tip: "Purchase order number" }) + f("po_date", "Date", { span: 6, tip: "Date of this purchase order" })),
      `<div class="parties" style="grid-template-columns:1fr 1fr 1fr">
        ${party("Buyer", f("buyer_name", "Company", { span: 12, tip: "Buyer company name" }) + f("buyer_address", "Address", { span: 12, tip: "Buyer's address" }) + f("buyer_contact", "Contact and email", { span: 12, tip: "Buyer contact and email" }))}
        ${party("Vendor", f("vendor_name", "Company", { span: 12, tip: "Vendor company name" }) + f("vendor_address", "Address", { span: 12, tip: "Vendor's address" }) + f("vendor_contact", "Contact and email", { span: 12, tip: "Vendor contact and email" }))}
        ${party("Ship to", f("ship_name", "Name", { span: 12, tip: "Ship to: name" }) + f("ship_address", "Address", { span: 12, tip: "Ship to: address" }) + f("ship_phone", "Phone", { span: 12, tip: "Ship to: phone" }))}
      </div>`,
      sec(1, "Terms", "", row(
        f("delivery_date", "Deliver by", { span: 3, tip: "Delivery date" }),
        f("shipping_method", "Shipping method", { span: 3, tip: "Shipping method" }),
        f("shipping_terms", "Shipping terms", { span: 3, hint: "e.g. FOB destination", tip: "Shipping terms" }),
        f("payment_terms", "Payment terms", { span: 3, hint: "e.g. Net 30", tip: "Payment terms" }),
      )),
      sec(2, "Items", "", table("item", [["number", "Item no.", 2], ["description", "Description", 5], ["qty", "Qty", 1], ["unit_price", "Unit price ($)", 2], ["total", "Total ($)", 2]], 12, "Item") + `<div class="grid" style="align-items:start">
        <div class="grid" style="grid-column:span 7">${f("notes", "Notes or special instructions", { span: 12, t: "multi", h: 96, tip: "Notes or special instructions" })}</div>
        <div class="grid" style="grid-column:9 / span 4">
          ${f("subtotal", "Subtotal", { span: 12, hint: "$", tip: "Subtotal in dollars" })}
          ${f("tax", "Tax", { span: 6, hint: "$", tip: "Tax in dollars" })}${f("shipping", "Shipping", { span: 6, hint: "$", tip: "Shipping in dollars" })}
          ${f("total", "Total", { span: 12, hint: "$", tip: "Total in dollars" })}
        </div>
      </div>`),
      sec(3, "Authorized by", "", row(
        sig("authorized_signature", "Signature", "Authorized signature"),
        f("authorized_name", "Name and title", { span: 3, tip: "Authorized person's name and title" }),
        f("authorized_date", "Date", { span: 3, tip: "Date authorized" }),
      )),
    ].join(""),
  ],
};
