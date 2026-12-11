"use client";
import { useState } from "react";
import { PRODUCTS, FREE_LIMITS, PRO_SEATS, TRIAL_DAYS, type ProductId, usd } from "@/lib/plans";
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
  features: string[];
  cta: string;
  product?: ProductId;
  href?: string;
  /** A secondary way in, under the main button (e.g. "or subscribe now"). */
  alt?: { label: string; product: ProductId };
  featured?: boolean;
};

/** Whether the Pro card offers the free trial (visitors, and accounts that haven't had one). */
export type TrialState = { state: "offer" } | null;

/** The four plan cards. `current` hides the buy button for the plan already active. */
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
  // The highlight follows the plan being pointed at, tapped or tabbed to; Pro when none is.
  const [active, setActive] = useState<string | null>(null);
  const pro = yearly ? PRODUCTS.pro_year : PRODUCTS.pro_month;
  const cards: Card[] = [
    {
      key: "free",
      name: t("Free"),
      price: "$0",
      note: t("No account needed"),
      lead: t("Everyday PDF tools:"),
      features: [
        t("{a} tasks a day without an account, {b} with a free account", { a: FREE_LIMITS.guest.tasksPerDay, b: FREE_LIMITS.free.tasksPerDay }),
        t("Convert PDF to and from Word, Excel, PowerPoint, JPG and TIFF"),
        t("Merge, split, compress, rotate, watermark, protect, OCR"),
        t("Fill and sign forms yourself"),
        t("With a verified free account: 1 AI-filled form and 1 statement or invoice to Excel a month"),
        t("Translate PDFs into 35+ languages, keeping the layout (uses AI credits)"),
        t("Files up to {mb} MB, {n} at a time", { mb: FREE_LIMITS.free.maxFileMb, n: FREE_LIMITS.free.maxFiles }),
      ],
      cta: t("Start now"),
      href: "/go/start",
    },
    {
      key: "pass",
      name: t("Day Pass"),
      price: usd(PRODUCTS.pass.cents),
      per: t("one time"),
      note: t("No account, no subscription · 24 hours"),
      lead: t("Everything in Pro, for 24 hours:"),
      features: [
        t("Unlimited conversions and tasks"),
        t("Files up to 100 MB, 50 at a time"),
        t("Edit PDF: text, images and true redaction"),
        t("Bulk convert, e-signatures, Read PDF"),
        t("E-sign templates, bulk send to 100 people and signing links"),
        t("Invite up to {n} people", { n: PRO_SEATS - 1 }),
        t("50 AI credits included"),
        t("Pay once, nothing renews"),
      ],
      cta: t("Get a Day Pass"),
      product: "pass",
    },
    {
      key: "pro",
      name: t("Pro"),
      price: yearly ? usd(Math.round(PRODUCTS.pro_year.cents / 12)) : usd(PRODUCTS.pro_month.cents),
      per: t("/month"),
      note: yearly ? t("{price} billed yearly", { price: usd(PRODUCTS.pro_year.cents) }) : t("Billed monthly · cancel anytime"),
      lead: t("Everything in Free, plus:"),
      features: [
        t("Unlimited conversions and tasks, no daily limit"),
        t("Files up to 100 MB, 50 at a time"),
        t("Edit PDF: text, images, highlight, draw and true redaction"),
        t("Bulk convert many PDFs to Word or Excel in one ZIP"),
        t("E-signature requests with audit certificates"),
        t("E-sign templates, bulk send to 200 people and signing links that can collect payments"),
        t("Read PDF: listen in 11 languages"),
        t("Automations and document requests"),
        t("Up to {n} people: you and {m} teammates", { n: PRO_SEATS, m: PRO_SEATS - 1 }),
        t("400 AI credits a month: chat with PDFs, translate PDFs, AI form filling, statements and invoices to Excel"),
      ],
      cta: t("Go Pro"),
      product: pro === PRODUCTS.pro_year ? "pro_year" : "pro_month",
      featured: true,
      ...(trial?.state === "offer"
        ? {
            note: t("{days} days free, then {price}/month. Cancel anytime before the trial ends and you won't be charged.", { days: TRIAL_DAYS, price: usd(PRODUCTS.pro_trial.cents) }),
            cta: t("Start {days}-day free trial", { days: TRIAL_DAYS }),
            product: "pro_trial" as ProductId,
            alt: { label: t("or subscribe now"), product: (pro === PRODUCTS.pro_year ? "pro_year" : "pro_month") as ProductId },
          }
        : {}),
    },
    {
      key: "team",
      name: t("Team"),
      price: usd(PRODUCTS.team_month.cents),
      per: t("/month"),
      note: t("Unlimited people"),
      lead: t("Everything in Pro, plus:"),
      features: [
        t("Unlimited people in one workspace"),
        t("Shared document library for everyone"),
        t("Roles and hand-offs between teammates"),
        t("Bulk send for signature to 500 people at once"),
        t("1,500 AI credits a month, shared by the team"),
      ],
      cta: t("Start Team"),
      product: "team_month",
    },
  ];
  return (
    <div>
      <div className="billing-toggle" role="tablist" aria-label={t("Billing period")}>
        <button role="tab" aria-selected={!yearly} className={!yearly ? "on" : ""} onClick={() => setYearly(false)}>
          {t("Monthly")}
        </button>
        <button role="tab" aria-selected={yearly} className={yearly ? "on" : ""} onClick={() => setYearly(true)}>
          {t("Yearly")} <span className="badge badge-good">{t("4 months free")}</span>
        </button>
      </div>
      <div className="price-grid price-grid-4" onMouseLeave={() => setActive(null)}>
        {cards.map((c) => {
          const isCurrent = current === c.key;
          const lit = (active ?? cards.find((x) => x.featured)?.key) === c.key;
          return (
            <div
              key={c.key}
              className={`price ${lit ? "featured" : ""}`}
              onMouseEnter={() => setActive(c.key)}
              onFocus={() => setActive(c.key)}
              onClick={() => setActive(c.key)}
            >
              <div className="row between">
                <div className="eyebrow" style={lit ? { color: "var(--amber)" } : undefined}>{c.name}</div>
                {c.featured && <span className="badge badge-warn">{t("Most popular")}</span>}
              </div>
              <div className="amount">
                {c.price}
                {c.per && <span className="small muted" style={{ fontSize: 14, fontWeight: 400 }}> {c.per}</span>}
              </div>
              <div className="small muted">{c.note}</div>
              <div className="price-lead">{c.lead}</div>
              <ul>
                {c.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {isCurrent ? (
                <span className="btn btn-lg" style={{ marginTop: "auto", pointerEvents: "none", opacity: 0.7 }}>
                  <I.check size={14} /> {t("Your plan")}
                </span>
              ) : c.href ? (
                <a href={c.href} className={`btn btn-lg ${lit ? "btn-primary" : ""}`} style={{ marginTop: "auto" }}>
                  {c.cta}
                </a>
              ) : (
                <button className={`btn btn-lg ${lit ? "btn-primary" : ""}`} style={{ marginTop: "auto" }} disabled={!!busy} onClick={() => buy(c.product!)}>
                  {busy === c.product && <span className="spinner" />} {c.cta}
                </button>
              )}
              {c.alt && !isCurrent && (
                <button className="price-alt" disabled={!!busy} onClick={() => buy(c.alt!.product)}>
                  {busy === c.alt.product && <span className="spinner" />} {c.alt.label}
                </button>
              )}
            </div>
          );
        })}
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
