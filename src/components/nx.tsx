import Link from "next/link";
import { AUDIENCES, type Audience, type Stage } from "@/lib/audiences";
import { LOCALES } from "@/lib/i18n/locales";
import type { NxPick } from "./nx-hero";

type T = (s: string, v?: Record<string, string | number>) => string;
type LP = (p: string) => string;

const stageT = (t: T, s: Stage): Stage => ({
  requestAlt: t(s.requestAlt),
  docAlt: t(s.docAlt),
  signedNote: t(s.signedNote),
  aiAlt: t(s.aiAlt),
  extraAlt: t(s.extraAlt),
});

/** Props for the dark hero, translated. Without an audience it's the homepage version. */
export function nxHeroProps(t: T, lp: LP, signedIn: boolean, audience?: Audience) {
  const picks: NxPick[] = AUDIENCES.map((a) => ({ slug: a.slug, icon: a.icon, label: t(a.label), href: lp(`/for/${a.slug}`), stage: stageT(t, a.stage) }));
  return {
    kicker: audience ? t(audience.kicker) : t("For freelancers, landlords and accountants"),
    h1: audience ? t(audience.h1) : t("Your clients' paperwork,"),
    emphasis: audience ? t(audience.emphasis) : t("handled."),
    typed: [t("converted."), t("edited."), t("signed."), t("understood."), audience ? t(audience.emphasis) : t("handled.")],
    lead: audience
      ? t(audience.lead)
      : t("Collect documents, fill forms, get signatures and get paid. One place, with AI that checks the work, priced for one person."),
    // On an audience page the buttons start that audience's main job; the homepage keeps the general ones.
    primary: audience
      ? { label: t(audience.actions.primary.label), href: audience.actions.primary.href.startsWith("/go/") ? audience.actions.primary.href : lp(audience.actions.primary.href) }
      : signedIn
        ? { label: t("Open your workbench"), href: "/app" }
        : { label: t("Start free, no card"), href: "/go/start" },
    secondary: audience
      ? { label: t(audience.actions.secondary.label), href: audience.actions.secondary.href.startsWith("/go/") ? audience.actions.secondary.href : lp(audience.actions.secondary.href), icon: "✦" }
      : { label: t("See how it works"), href: lp("/help") },
    crumb: audience ? { section: t("Solutions"), href: lp("/#who"), here: t(audience.navLabel) } : undefined,
    pickTitle: audience ? t("Not you? I'm a…") : t("I'm a…"),
    picks,
    active: audience?.slug,
    fixed: !!audience,
    proof: [t("Encrypted connections (HTTPS)"), t("ESIGN and eIDAS signatures"), t("Works on any phone"), t("{n} languages", { n: LOCALES.length })],
    labels: { askAi: t("ASK AI") },
    invited: signedIn ? undefined : t("A friend invited you: sign up and you both get a free Day Pass"),
  };
}

/**
 * Real photos of the people pdftek is for (public/people/<slug>.webp), each with a notification from
 * the product on top, so the page shows real people next to real results. Alt text describes the photo.
 */
export const AUDIENCE_PHOTOS: Record<string, { caption: string; toastTitle: string; toastNote: string; lead: string }> = {
  landlords: { caption: "A printed rental contract on a table, with a model house and floor plans behind it", toastTitle: "Lease signed", toastNote: "14 Oak St · deposit paid", lead: "Applications, leases and deposits in one place." },
  freelancers: { caption: "A freelancer in sunglasses working on a laptop by a pool", toastTitle: "Contract signed", toastNote: "Brightside Studio · 50% deposit in", lead: "Contracts signed and deposits in, from anywhere." },
  accountants: { caption: "An accountant in a suit standing in front of shelves of tax and finance books", toastTitle: "W-2s received", toastNote: "The Parks · 3 of 4 documents", lead: "Every client's documents, without the chasing." },
  "small-business": { caption: "A café owner at the till, holding a receipt", toastTitle: "New hire paperwork", toastNote: "Sam Lee · 4 of 4 received", lead: "New hires, contracts and invoices, sorted." },
};

/** Four photo cards, one per audience, each linking to its page. */
export function NxAudiences({ t, lp }: { t: T; lp: LP }) {
  return (
    <section className="nx-section" id="who">
      <div className="nx-eyebrow">{t("Built for people who run on paperwork")}</div>
      <h2 className="nx-h2">{t("Pick your path. We'll set up the rest.")}</h2>
      <div className="nx-aud-grid photo">
        {AUDIENCES.map((a) => {
          const ph = AUDIENCE_PHOTOS[a.slug];
          return (
            <Link key={a.slug} href={lp(`/for/${a.slug}`)} className="nx-aud nx-aud-photo">
              {ph && (
                <span className="nx-aud-pic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/people/${a.slug}.webp`} alt={t(ph.caption)} width={800} height={1000} loading="lazy" decoding="async" />
                  <span className="nx-aud-chip" aria-hidden>
                    <i>✓</i>
                    <span>
                      <b>{t(ph.toastTitle)}</b>
                      <small>{t(ph.toastNote)}</small>
                    </span>
                  </span>
                </span>
              )}
              <span className="nx-aud-body">
                <span className="nx-aud-head">
                  <span className="nx-aud-ic" aria-hidden>
                    {a.icon}
                  </span>
                  <b>{t(a.navLabel)}</b>
                </span>
                {ph && <span className="nx-aud-promise">{t(ph.lead)}</span>}
                <ul>
                  {a.swaps.map((s) => (
                    <li key={s.nowText}>{t(s.nowText)}</li>
                  ))}
                </ul>
                <span className="nx-aud-go">
                  {t("See how it works")} <span aria-hidden>→</span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** "Start here": the audience's most-used tools and templates, straight under the hero. */
export function NxStart({ t, lp, audience }: { t: T; lp: LP; audience: Audience }) {
  return (
    <section className={`nx-section nx-start ${AUDIENCE_PHOTOS[audience.slug] ? "with-pic" : ""}`} aria-labelledby="nx-start-h">
      <h2 id="nx-start-h" className="nx-start-h">
        {t("Start here")}
      </h2>
      <div className="nx-start-wrap">
      {AUDIENCE_PHOTOS[audience.slug] && (
        <figure className="nx-start-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/people/${audience.slug}.webp`} alt={t(AUDIENCE_PHOTOS[audience.slug].caption)} width={800} height={1000} loading="lazy" decoding="async" />
          <figcaption className="nx-aud-chip">
            <i aria-hidden>✓</i>
            <span>
              <b>{t(AUDIENCE_PHOTOS[audience.slug].toastTitle)}</b>
              <small>{t(AUDIENCE_PHOTOS[audience.slug].toastNote)}</small>
            </span>
          </figcaption>
        </figure>
      )}
      <div className="nx-start-grid">
        {audience.start.map((x) => (
          <Link key={x.href} prefetch={x.href.startsWith("/go/") ? false : undefined} href={x.href.startsWith("/go/") ? x.href : lp(x.href)} className="nx-start-card">
            <span className="ic" aria-hidden>
              {x.icon}
            </span>
            <span className="tx">
              <b>{t(x.label)}</b>
              <small>{t(x.sub)}</small>
            </span>
            <span className="go" aria-hidden>
              →
            </span>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}

/** Three numbered steps. */
export function NxSteps({ t, eyebrow, title, steps }: { t: T; eyebrow: string; title: string; steps: { title: string; body: string }[] }) {
  return (
    <section className="nx-section">
      <div className="nx-eyebrow">{eyebrow}</div>
      <h2 className="nx-h2">{title}</h2>
      <ol className="nx-steps">
        {steps.map((s, n) => (
          <li key={s.title}>
            <span className="nx-step-n">{String(n + 1).padStart(2, "0")}</span>
            <b>{t(s.title)}</b>
            <p>{t(s.body)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const HOME_STEPS = [
  { title: "Request", body: "Send one secure link with a checklist. Clients and tenants upload from their phone, no account needed, and reminders go out for you." },
  { title: "Sign and get paid", body: "Send contracts for e-signature in order, or share a signing link that collects a payment through Stripe as it's signed." },
  { title: "Ask and find", body: "Every document is searchable. Ask AI anything and get the answer with the page it came from." },
];
