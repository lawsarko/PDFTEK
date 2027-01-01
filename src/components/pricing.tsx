"use client";
import { useState } from "react";
import { PRODUCTS, FREE_LIMITS, FREE_MONTHLY, PRO_CLIENTS, PRO_SEATS, TRIAL_DAYS, type ProductId, usd } from "@/lib/plans";
import { startCheckout } from "./paywall";
import { I } from "./icons";
import { useToast } from "./toast";
import { useT } from "./i18n";

function useBuy(workspaceId?: string) {
  const toast = useToast();
  const [busy, setBusy] = useState<ProductId | null>(null);
  const buy = async (p: ProductId) => {
    setBusy(p);
    try {
      await startCheckout(p, workspaceId);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Checkout failed.", "error");
      setBusy(null);
    }
  };
  return { busy, buy };
}

type Card = {
  key: string;
  name: string;
  price: string;
  per?: string;
  note: string;
  /** What the list builds on, e.g. "Everything in Free, plus:". */
  lead: string;
  /** The few benefits that decide the plan, always shown. */
  features: string[];
  /** Everything else in the plan, behind "See all … features". */
  more: string[];
  cta: string;
  product?: ProductId;
  href?: string;
  /** A secondary way in, under the main button (e.g. "or subscribe now"). */
  alt?: { label: string; product: ProductId };
  /** Reassurance right under the main button (e.g. "No charge today"). */
  sub?: string;
  featured?: boolean;
};

/** Whether the Pro card offers the free trial (visitors, and accounts that haven't had one). */
export type TrialState = { state: "offer" } | null;

/**
 * The plan cards: Free, Pro (always the highlighted choice) and Team, each with its button right
 * under the price and the four benefits that decide it; "See all … features" opens the rest in the
 * card. The Day Pass sits in a slim strip underneath for one-off jobs. Every detail lives in the
 * "Compare plans" table.
 * `current` shows "Your plan" instead of the button for the plan already active.
 */
export function PlanCards({
  workspaceId,
  current,
  yearly: initialYearly = false,
  trial = null,
}: {
  workspaceId?: string;
  current?: string;
  yearly?: boolean;
  trial?: TrialState;
}) {
  const { busy, buy } = useBuy(workspaceId);
  const t = useT();

  const [yearly, setYearly] = useState(initialYearly);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const pro = yearly ? PRODUCTS.pro_year : PRODUCTS.pro_month;
  const proProduct: ProductId = pro === PRODUCTS.pro_year ? "pro_year" : "pro_month";
  const cards: Card[] = [
    {
      key: "free",
      name: t("Free"),
      price: "$0",
      note: t("Free account: {n} tasks a day", { n: FREE_LIMITS.free.tasksPerDay }),
      lead: t("Everyday PDF tools:"),
      features: [
        t("Convert PDF to and from Word, Excel, PowerPoint and JPG"),
        t("Merge, split, compress, protect and OCR"),
        t("Free fillable document templates: leases, contracts, NDAs and more"),
        t("Private cloud storage: you decide what to keep or delete"),
        t("{a} tasks a day, {b} with a free account", { a: FREE_LIMITS.guest.tasksPerDay, b: FREE_LIMITS.free.tasksPerDay }),
      ],
      more: [
        t("Fill and sign forms yourself"),
        t("Scan with your camera and compare two documents"),
        t("Free account: edit {e} PDFs and send {s} for e-signature a month", { e: FREE_MONTHLY.edits, s: FREE_MONTHLY.sends }),
        t("1 AI form fill and 1 statement to Excel a month with a verified account"),
        t("Open from and save to Google Drive, Dropbox and OneDrive"),
        t("Invite friends: you both get a free Day Pass"),
      ],
      cta: t("Create free account"),
      href: "/signup",
    },
    {
      key: "pro",
      name: t("Pro"),
      price: yearly ? usd(Math.round(PRODUCTS.pro_year.cents / 12)) : usd(PRODUCTS.pro_month.cents),
      per: t("/month"),
      note: yearly ? t("{price} billed yearly", { price: usd(PRODUCTS.pro_year.cents) }) : t("Billed monthly · cancel anytime"),
      lead: t("Everything in Free, plus:"),
      features: [
        t("Unlimited tasks, files up to 100 MB"),
        t("Edit any PDF: text, images and true redaction"),
        t("E-signatures with ready-made templates, bulk send and signing links"),
        t("400 AI credits a month: Ask AI, translate, statements to Excel"),
      ],
      more: [
        t("Lease builder, invoice, rent receipt and inspection report makers"),
        t("Clients: a branded portal for up to {n} clients, with document requests and messages", { n: PRO_CLIENTS }),
        t("Collect payments when people sign (Stripe)"),
        t("Document requests with automatic reminders"),
        t("Automations and your own email address to forward files in"),
        t("Fill many forms from a spreadsheet and bulk convert PDFs"),
        t("Many statements or invoices into one spreadsheet"),
        t("Read PDF: listen in 11 languages"),
        t("Bulk send for signature to 200 people"),
        t("Up to {n} people in your workspace", { n: PRO_SEATS }),
      ],
      cta: t("Go Pro"),
      product: proProduct,
      featured: true,
      ...(trial?.state === "offer"
        ? {
            note: t("{days} days free, then {price}/month", { days: TRIAL_DAYS, price: usd(PRODUCTS.pro_trial.cents) }),
            cta: t("Try Pro free for {days} days", { days: TRIAL_DAYS }),
            sub: t("No charge today · cancel anytime"),
            product: "pro_trial" as ProductId,
            alt: { label: t("or subscribe now"), product: proProduct },
          }
        : {}),
    },
    {
      key: "team",
      name: t("Team"),
      price: yearly ? usd(Math.round(PRODUCTS.team_year.cents / 12)) : usd(PRODUCTS.team_month.cents),
      per: t("/month"),
      note: yearly ? t("{price} billed yearly", { price: usd(PRODUCTS.team_year.cents) }) : t("Unlimited people"),
      lead: t("Everything in Pro, plus:"),
      features: [
        t("Unlimited people in one workspace"),
        t("Unlimited clients in your client portal"),
        t("Shared library, roles and hand-offs"),
        t("1,500 AI credits a month, shared by the team"),
      ],
      more: [t("Bulk send for signature to 500 people"), t("Invite as many teammates as you need, at no extra cost")],
      cta: t("Start Team"),
      product: yearly ? "team_year" : "team_month",
    },
  ];
  return (
    <div>
      <div className="billing-toggle" role="tablist" aria-label={t("Billing period")}>
        <button role="tab" aria-selected={!yearly} className={!yearly ? "on" : ""} onClick={() => setYearly(false)}>
          {t("Monthly")}
        </button>
        <button role="tab" aria-selected={yearly} className={yearly ? "on" : ""} onClick={() => setYearly(true)}>
          {t("Yearly")} <span className="badge badge-good">{t("2 months free")}</span>
        </button>
      </div>
      <div className="price-grid price-grid-3">
        {cards.map((c) => {
          const isCurrent = current === c.key;
          const lit = !!c.featured;
          return (
            <div key={c.key} className={`price ${lit ? "featured" : ""}`}>
              {lit && <div className="price-ribbon">{t("Most popular")}</div>}
              <div className="eyebrow" style={lit ? { color: "var(--amber)" } : undefined}>{c.name}</div>
              <div className="amount">
                {c.price}
                {c.per && <span className="small muted" style={{ fontSize: 14, fontWeight: 400 }}> {c.per}</span>}
              </div>
              <div className="small muted price-note">{c.note}</div>
              <div className="price-cta">
                {isCurrent ? (
                  <span className="btn btn-lg" style={{ pointerEvents: "none", opacity: 0.7 }}>
                    <I.check size={14} /> {t("Your plan")}
                  </span>
                ) : c.href ? (
                  <a href={c.href} className={`btn btn-lg ${lit ? "btn-primary" : ""}`}>
                    {c.cta}
                  </a>
                ) : (
                  <button className={`btn btn-lg ${lit ? "btn-primary" : ""}`} disabled={!!busy} onClick={() => buy(c.product!)}>
                    {busy === c.product && <span className="spinner" />} {c.cta}
                  </button>
                )}
                {c.sub && !isCurrent && <div className="price-sub">{c.sub}</div>}
                {c.alt && !isCurrent && (
                  <button className="price-alt" disabled={!!busy} onClick={() => buy(c.alt!.product)}>
                    {busy === c.alt.product && <span className="spinner" />} {c.alt.label}
                  </button>
                )}
              </div>
              <div className="price-lead">{c.lead}</div>
              <ul>
                {(open[c.key] ? [...c.features, ...c.more] : c.features).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {c.more.length > 0 && (
                <button type="button" className="price-more" aria-expanded={!!open[c.key]} onClick={() => setOpen((o) => ({ ...o, [c.key]: !o[c.key] }))}>
                  {open[c.key] ? t("Show fewer") : t("See all {plan} features", { plan: c.name })}
                  <I.chevron size={14} />
                </button>
              )}
              {open[c.key] && (
                <a href={current ? "/pricing#compare" : "#compare"} className="price-compare">
                  {t("Compare every plan, feature by feature")} →
                </a>
              )}
            </div>
          );
        })}
      </div>
      <div className="pass-strip">
        <div className="grow">
          <b>{t("Need it just once?")}</b>{" "}
          <span className="muted">
            {t("The Day Pass gives you Pro's tools for 24 hours (everything but Clients), with 50 AI credits. {price}, pay once, nothing renews.", { price: usd(PRODUCTS.pass.cents) })}
          </span>
        </div>
        {current === "pass" ? (
          <span className="btn" style={{ pointerEvents: "none", opacity: 0.7 }}>
            <I.check size={14} /> {t("Your plan")}
          </span>
        ) : (
          <button className="btn" disabled={!!busy} onClick={() => buy("pass")}>
            {busy === "pass" && <span className="spinner" />} {t("Get a Day Pass · {price}", { price: usd(PRODUCTS.pass.cents) })}
          </button>
        )}
      </div>
    </div>
  );
}

/** Pay-as-you-go credit packs (AI and extra tasks). */
export function CreditPacks({ workspaceId }: { workspaceId?: string }) {
  const { busy, buy } = useBuy(workspaceId);
  const t = useT();
  const packs: { id: ProductId; tag?: string }[] = [{ id: "credits_250" }, { id: "credits_900", tag: t("Save {p}%", { p: 17 }) }, { id: "credits_3000", tag: t("Save {p}%", { p: 30 }) }];
  return (
    <div className="credit-packs">
      {packs.map(({ id, tag }) => {
        const p = PRODUCTS[id];
        return (
          <button key={id} className="plan-option" disabled={!!busy} onClick={() => buy(id)}>
            <span className="grow" style={{ textAlign: "left" }}>
              <span className="row" style={{ gap: 8 }}>
                <b>{t("{n} credits", { n: p.credits!.toLocaleString() })}</b>
                {tag && <span className="badge badge-good">{tag}</span>}
              </span>
              <span className="tiny muted">{t("{price} per 100 · never expire", { price: usd(Math.round((p.cents / p.credits!) * 1000) / 10) })}</span>
            </span>
            <span className="plan-price">{busy === id ? <span className="spinner" /> : usd(p.cents)}</span>
          </button>
        );
      })}
    </div>
  );
}
