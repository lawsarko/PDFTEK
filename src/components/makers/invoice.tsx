"use client";
import { useMemo, useState } from "react";
import { useT } from "../i18n";
import { I } from "../icons";
import { invoiceTotals, nextNumber } from "@/lib/makers";
import { CurrencySelect, Field, MakerActions, Section, shiftDays, today, useFormat, useStored } from "./maker-ui";
import { BrandSection, PaperHead, brandPayload, nameBesideLogo, useBrand } from "./brand";

type Item = { description: string; qty: string; rate: string };
const blank = (): Item => ({ description: "", qty: "1", rate: "" });
const num = (s: string) => Number(String(s).replace(",", ".")) || 0;

export function InvoiceMaker() {
  const t = useT();
  const f = useFormat();
  const [v, set] = useStored("pdftek-maker-invoice", {
    from: "",
    fromDetails: "",
    to: "",
    toDetails: "",
    number: "INV-0001",
    issued: today(),
    terms: 14,
    currency: "USD",
    items: [blank()] as Item[],
    taxRate: "",
    discount: "",
    notes: "",
  });
  const up = (patch: Partial<typeof v>) => set({ ...v, ...patch });
  const setItem = (i: number, patch: Partial<Item>) => up({ items: v.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  const due = v.issued ? shiftDays(v.issued, Number(v.terms) || 0) : "";
  const items = v.items.map((it) => ({ description: it.description, qty: num(it.qty), rate: num(it.rate) }));
  const tt = invoiceTotals({ items, taxRate: num(v.taxRate), discount: num(v.discount) });
  const [made, setMade] = useState(false);
  const brand = useBrand(v.from);
  const beside = nameBesideLogo(brand.out, v.from);

  const labels = useMemo(
    () => ({
      title: t("Invoice"),
      number: t("Invoice no."),
      issued: t("Issue date"),
      due: t("Due date"),
      from: t("From"),
      billTo: t("Bill to"),
      description: t("Description"),
      qty: t("Qty"),
      rate: t("Rate"),
      amount: t("Amount"),
      subtotal: t("Subtotal"),
      discount: t("Discount"),
      tax: t("Tax"),
      total: t("Total due"),
      notes: t("Notes and payment details"),
    }),
    [t],
  );
  const missing = !v.from.trim() ? t("Add your name or business.") : !v.to.trim() ? t("Add who you're billing.") : !items.some((i) => i.description.trim() && i.qty * i.rate !== 0) ? t("Add at least one line item with a rate.") : null;

  return (
    <div className="mkr">
      <form className="mkr-form" onSubmit={(e) => e.preventDefault()}>
        <Section n={1} title={t("You and your client")}>
          <Field label={t("Your name or business")}>
            <input className="mkr-in" autoComplete="organization" value={v.from} maxLength={120} onChange={(e) => up({ from: e.target.value })} />
          </Field>
          <Field label={t("Bill to")}>
            <input className="mkr-in" autoComplete="off" value={v.to} maxLength={120} onChange={(e) => up({ to: e.target.value })} />
          </Field>
          <Field label={t("Your address, email, tax ID (optional)")}>
            <textarea className="mkr-in" rows={3} value={v.fromDetails} maxLength={500} onChange={(e) => up({ fromDetails: e.target.value })} />
          </Field>
          <Field label={t("Client's address or email (optional)")}>
            <textarea className="mkr-in" rows={3} value={v.toDetails} maxLength={500} onChange={(e) => up({ toDetails: e.target.value })} />
          </Field>
        </Section>

        <BrandSection n={2} brand={brand} defaultName={v.from} />

        <Section n={3} title={t("Invoice details")}>
          <Field label={t("Invoice no.")}>
            <input className="mkr-in" value={v.number} maxLength={40} onChange={(e) => up({ number: e.target.value })} />
          </Field>
          <Field label={t("Currency")}>
            <CurrencySelect value={v.currency} onChange={(currency) => up({ currency })} />
          </Field>
          <Field label={t("Issue date")}>
            <input className="mkr-in" type="date" value={v.issued} onChange={(e) => up({ issued: e.target.value })} />
          </Field>
          <Field label={t("Payment due")} hint={due ? f.date(due) : undefined}>
            <select className="mkr-in" value={v.terms} onChange={(e) => up({ terms: Number(e.target.value) })}>
              <option value={0}>{t("On receipt")}</option>
              {[7, 14, 30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  {t("In {n} days", { n })}
                </option>
              ))}
            </select>
          </Field>
        </Section>

        <Section n={4} title={t("Line items")}>
          <div className="mkr-items wide">
            {v.items.map((it, i) => (
              <div key={i} className="mkr-item">
                <input className="mkr-in d" placeholder={t("Description")} aria-label={t("Description")} value={it.description} maxLength={500} onChange={(e) => setItem(i, { description: e.target.value })} />
                <input className="mkr-in q" inputMode="decimal" aria-label={t("Qty")} placeholder={t("Qty")} value={it.qty} onChange={(e) => setItem(i, { qty: e.target.value.replace(/[^\d.,]/g, "") })} />
                <input className="mkr-in r" inputMode="decimal" aria-label={t("Rate")} placeholder={t("Rate")} value={it.rate} onChange={(e) => setItem(i, { rate: e.target.value.replace(/[^\d.,-]/g, "") })} />
                <span className="mkr-amt">{f.money(num(it.qty) * num(it.rate), v.currency)}</span>
                <button type="button" className="mkr-x" aria-label={t("Remove item")} disabled={v.items.length === 1} onClick={() => up({ items: v.items.filter((_, j) => j !== i) })}>
                  <I.x size={14} />
                </button>
              </div>
            ))}
            <button type="button" className="mkr-add" disabled={v.items.length >= 100} onClick={() => up({ items: [...v.items, blank()] })}>
              <I.plus size={14} /> {t("Add item")}
            </button>
          </div>
          <Field label={t("Tax rate (%)")}>
            <input className="mkr-in" inputMode="decimal" placeholder="0" value={v.taxRate} onChange={(e) => up({ taxRate: e.target.value.replace(/[^\d.,]/g, "") })} />
          </Field>
          <Field label={t("Discount (amount)")}>
            <input className="mkr-in" inputMode="decimal" placeholder="0" value={v.discount} onChange={(e) => up({ discount: e.target.value.replace(/[^\d.,]/g, "") })} />
          </Field>
          <Field label={t("Notes and payment details (optional)")} wide>
            <textarea className="mkr-in" rows={3} placeholder={t("Bank details, payment link, thank-you note…")} value={v.notes} maxLength={2000} onChange={(e) => up({ notes: e.target.value })} />
          </Field>
        </Section>
      </form>

      <aside className="mkr-side">
        <div className="mkr-paper" aria-label={t("Preview")}>
          <div className="mkr-band" style={brand.out.color ? { background: brand.out.color } : undefined} />
          <PaperHead
            out={brand.out}
            title={labels.title}
            rows={[
              [labels.number, v.number],
              [labels.issued, f.date(v.issued)],
              [labels.due, f.date(due)],
            ]}
            beside={{ name: v.from, details: v.fromDetails }}
          />
          <div className={`mkr-parties ${beside ? "one" : ""}`}>
            {!beside && (
              <div>
                <small>{labels.from}</small>
                <b>{v.from || "—"}</b>
                <span>{v.fromDetails}</span>
              </div>
            )}
            <div>
              <small>{labels.billTo}</small>
              <b>{v.to || "—"}</b>
              <span>{v.toDetails}</span>
            </div>
          </div>
          <table className="mkr-table">
            <thead>
              <tr>
                <th>{labels.description}</th>
                <th>{labels.qty}</th>
                <th>{labels.amount}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td>{it.description || "—"}</td>
                  <td>{it.qty}</td>
                  <td>{f.money(it.qty * it.rate, v.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mkr-totals">
            <div>
              <span>{labels.subtotal}</span>
              <b>{f.money(tt.subtotal, v.currency)}</b>
            </div>
            {tt.discount > 0 && (
              <div>
                <span>{labels.discount}</span>
                <b>-{f.money(tt.discount, v.currency)}</b>
              </div>
            )}
            {num(v.taxRate) > 0 && (
              <div>
                <span>
                  {labels.tax} ({num(v.taxRate)}%)
                </span>
                <b>{f.money(tt.tax, v.currency)}</b>
              </div>
            )}
            <div className="grand">
              <span>{labels.total}</span>
              <b>{f.money(tt.total, v.currency)}</b>
            </div>
          </div>
          {v.notes && <p className="mkr-pnote">{v.notes}</p>}
        </div>
        <MakerActions
          kind="invoice"
          labels={labels}
          disabled={missing}
          filename={`${t("Invoice")} ${v.number} ${v.to}`}
          payload={() => ({
            from: v.from,
            fromDetails: v.fromDetails,
            to: v.to,
            toDetails: v.toDetails,
            number: v.number,
            issued: v.issued,
            due,
            currency: v.currency,
            items: items.filter((i) => i.description.trim() || i.qty * i.rate),
            taxRate: num(v.taxRate),
            discount: num(v.discount),
            notes: v.notes,
            brand: brandPayload(brand.out),
          })}
          onDone={() => setMade(true)}
        />
        {made && (
          <button
            type="button"
            className="mkr-next"
            onClick={() => {
              set({ ...v, number: nextNumber(v.number, 1), issued: today(), to: "", toDetails: "", items: [blank()] });
              setMade(false);
            }}
          >
            {t("Start the next invoice: {no}", { no: nextNumber(v.number, 1) })} <span aria-hidden>→</span>
          </button>
        )}
      </aside>
    </div>
  );
}
