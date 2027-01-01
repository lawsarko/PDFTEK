"use client";
import { useMemo, useState } from "react";
import { useT } from "../i18n";
import { nextNumber } from "@/lib/makers";
import { CurrencySelect, Field, MakerActions, Section, shiftDays, today, useFormat, useStored } from "./maker-ui";
import { BrandSection, PaperHead, brandPayload, useBrand } from "./brand";

const METHODS = [{ label: "Bank transfer" }, { label: "Cash" }, { label: "Check" }, { label: "Card" }, { label: "Mobile money" }, { label: "Online payment" }, { label: "Other" }];

function monthBounds(iso: string) {
  const [y, m] = iso.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).toISOString().slice(0, 10);
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return [first, last];
}
function addMonths(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

export function RentReceiptMaker() {
  const t = useT();
  const f = useFormat();
  const [first, last] = monthBounds(today());
  const [v, set] = useStored("pdftek-maker-receipt", {
    landlord: "",
    landlordDetails: "",
    tenant: "",
    property: "",
    amount: "",
    currency: "USD",
    method: "Bank transfer",
    paidOn: today(),
    from: first,
    to: last,
    months: 1,
    receiptNo: "R-0001",
    balance: "",
    notes: "",
  });
  const up = (patch: Partial<typeof v>) => set({ ...v, ...patch });
  const [made, setMade] = useState(false);
  const brand = useBrand(v.landlord);
  // After a download: move on to the next receipt (number and period), keeping everyone's details.
  const next = () => {
    const n = Number(v.months) || 1;
    const whole = v.from === monthBounds(v.from)[0] && v.to === monthBounds(v.from)[1];
    const from = n > 1 || whole ? addMonths(v.from, n) : v.from;
    set({ ...v, receiptNo: nextNumber(v.receiptNo, n), from, to: n === 1 && whole ? monthBounds(from)[1] : v.to, paidOn: v.paidOn ? addMonths(v.paidOn, n) : v.paidOn });
    setMade(false);
  };
  const months = Number(v.months) || 1;
  const periodEnd = months > 1 ? shiftDays(addMonths(v.from, months), -1) : v.to;

  const labels = useMemo(
    () => ({
      title: t("Rent receipt"),
      receiptNo: t("Receipt no."),
      paidOn: t("Date paid"),
      amountReceived: t("Amount received"),
      method: t("Paid by"),
      receivedFrom: t("Received from"),
      property: t("Property"),
      period: t("Rent period"),
      balance: t("Balance due"),
      notes: t("Notes"),
      landlord: t("Landlord"),
      signature: t("Signature"),
    }),
    [t],
  );

  const missing = !v.tenant.trim() ? t("Add the tenant's name.") : !(Number(v.amount) > 0) ? t("Add the amount received.") : !v.from ? t("Pick the rent period.") : null;

  return (
    <div className="mkr">
      <form className="mkr-form" onSubmit={(e) => e.preventDefault()}>
        <Section n={1} title={t("Payment")}>
          <Field label={t("Amount received")}>
            <div className="mkr-money">
              <input className="mkr-in" inputMode="decimal" placeholder="1250.00" value={v.amount} onChange={(e) => up({ amount: e.target.value.replace(/[^\d.,]/g, "").replace(",", ".") })} />
              <CurrencySelect value={v.currency} onChange={(currency) => up({ currency })} />
            </div>
          </Field>
          <Field label={t("Paid by")}>
            <select className="mkr-in" value={v.method} onChange={(e) => up({ method: e.target.value })}>
              {METHODS.map((m) => (
                <option key={m.label} value={m.label}>
                  {t(m.label)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("Date paid")}>
            <input className="mkr-in" type="date" value={v.paidOn} onChange={(e) => up({ paidOn: e.target.value })} />
          </Field>
          <Field label={t("Receipt no.")} hint={months > 1 ? t("Counts up for each month.") : undefined}>
            <input className="mkr-in" value={v.receiptNo} maxLength={40} onChange={(e) => up({ receiptNo: e.target.value })} />
          </Field>
        </Section>

        <Section n={2} title={t("Rent period")}>
          <Field label={t("Receipts")} wide>
            <div className="mkr-seg" role="group">
              {[1, 3, 6, 12].map((n) => (
                <button key={n} type="button" className={months === n ? "on" : ""} aria-pressed={months === n} onClick={() => up({ months: n, from: n > 1 ? monthBounds(v.from || today())[0] : v.from })}>
                  {n === 1 ? t("One receipt") : t("{n} months", { n })}
                </button>
              ))}
            </div>
          </Field>
          <Field label={months > 1 ? t("First month starts") : t("From")}>
            <input className="mkr-in" type="date" value={v.from} onChange={(e) => up({ from: e.target.value })} />
          </Field>
          {months === 1 ? (
            <Field label={t("To")}>
              <input className="mkr-in" type="date" value={v.to} onChange={(e) => up({ to: e.target.value })} />
            </Field>
          ) : (
            <Field label={t("Last month ends")}>
              <input className="mkr-in" value={f.date(periodEnd)} readOnly tabIndex={-1} />
            </Field>
          )}
        </Section>

        <Section n={3} title={t("Tenant and property")}>
          <Field label={t("Tenant's name")}>
            <input className="mkr-in" autoComplete="off" value={v.tenant} maxLength={120} onChange={(e) => up({ tenant: e.target.value })} />
          </Field>
          <Field label={t("Property address")}>
            <input className="mkr-in" autoComplete="off" value={v.property} maxLength={300} onChange={(e) => up({ property: e.target.value })} />
          </Field>
        </Section>

        <Section n={4} title={t("Landlord")}>
          <Field label={t("Your name or company")}>
            <input className="mkr-in" autoComplete="name" value={v.landlord} maxLength={120} onChange={(e) => up({ landlord: e.target.value })} />
          </Field>
          <Field label={t("Address, phone or email (optional)")}>
            <textarea className="mkr-in" rows={2} value={v.landlordDetails} maxLength={400} onChange={(e) => up({ landlordDetails: e.target.value })} />
          </Field>
          <Field label={t("Balance still due (optional)")}>
            <input className="mkr-in" inputMode="decimal" value={v.balance} onChange={(e) => up({ balance: e.target.value.replace(/[^\d.,]/g, "").replace(",", ".") })} />
          </Field>
          <Field label={t("Notes (optional)")}>
            <input className="mkr-in" value={v.notes} maxLength={1000} onChange={(e) => up({ notes: e.target.value })} />
          </Field>
        </Section>

        <BrandSection n={5} brand={brand} defaultName={v.landlord} />
      </form>

      <aside className="mkr-side">
        <div className="mkr-paper" aria-label={t("Preview")}>
          <div className="mkr-band" style={brand.out.color ? { background: brand.out.color } : undefined} />
          <PaperHead
            out={brand.out}
            title={labels.title}
            rows={[
              [labels.receiptNo, v.receiptNo],
              [labels.paidOn, f.date(v.paidOn)],
            ]}
            beside={{ name: v.landlord, details: v.landlordDetails }}
          />
          <div className="mkr-amount">
            <div>
              <small>{labels.amountReceived}</small>
              <b>{f.money(Number(v.amount) || 0, v.currency)}</b>
            </div>
            <div className="r">
              <small>{labels.method}</small>
              <b>{t(v.method)}</b>
            </div>
          </div>
          <div className="mkr-rows">
            <div>
              <span>{labels.receivedFrom}</span>
              <b>{v.tenant || "—"}</b>
            </div>
            <div>
              <span>{labels.property}</span>
              <b>{v.property || "—"}</b>
            </div>
            <div>
              <span>{labels.period}</span>
              <b>
                {f.date(v.from)} – {f.date(months > 1 ? shiftDays(addMonths(v.from, 1), -1) : v.to)}
              </b>
            </div>
            {Number(v.balance) > 0 && (
              <div>
                <span>{labels.balance}</span>
                <b>{f.money(Number(v.balance), v.currency)}</b>
              </div>
            )}
          </div>
          {v.notes && <p className="mkr-pnote">{v.notes}</p>}
          <div className="mkr-sign">
            <div>
              <small>{labels.landlord}</small>
              <b>{v.landlord || "—"}</b>
              <span>{v.landlordDetails}</span>
            </div>
            <div className="line">
              <i>{v.landlord}</i>
              <small>{labels.signature}</small>
            </div>
          </div>
          {months > 1 && <div className="mkr-stack" aria-hidden>{t("+ {n} more receipts in the same PDF", { n: months - 1 })}</div>}
        </div>
        <MakerActions
          kind="rent-receipt"
          labels={labels}
          disabled={missing}
          filename={`${t("Rent receipt")} ${v.tenant} ${v.receiptNo}`}
          payload={() => ({
            ...v,
            method: t(v.method),
            amount: Number(v.amount) || 0,
            balance: Number(v.balance) > 0 ? Number(v.balance) : null,
            months,
            to: months > 1 ? periodEnd : v.to,
            brand: brandPayload(brand.out),
          })}
          onDone={() => setMade(true)}
        />
        {made && (
          <button type="button" className="mkr-next" onClick={next}>
            {t("Next receipt: {no}", { no: nextNumber(v.receiptNo, months) })} <span aria-hidden>→</span>
          </button>
        )}
      </aside>
    </div>
  );
}
