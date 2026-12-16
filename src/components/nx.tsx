import Link from "next/link";
import { AUDIENCES, type Audience, type Stage } from "@/lib/audiences";
import { LOCALES } from "@/lib/i18n/locales";
import type { NxPick } from "./nx-hero";

type T = (s: string, v?: Record<string, string | number>) => string;
type LP = (p: string) => string;

const stageT = (t: T, s: Stage): Stage => ({
  ...s,
  title: t(s.title),
  metaLine: t(s.metaLine),
  items: s.items.map((x) => ({ ...x, label: t(x.label), note: t(x.note) })),
  docTitle: t(s.docTitle),
  signerLabel: t(s.signerLabel),
  signedNote: t(s.signedNote),
  aiQuestion: t(s.aiQuestion),
  aiAnswer: t(s.aiAnswer),
  toastTitle: t(s.toastTitle),
  toastNote: t(s.toastNote),
});

/** Props for the dark hero, translated. Without an audience it's the homepage version. */
export function nxHeroProps(t: T, lp: LP, signedIn: boolean, audience?: Audience) {
  const picks: NxPick[] = AUDIENCES.map((a) => ({ slug: a.slug, icon: a.icon, label: t(a.label), href: lp(`/for/${a.slug}`), stage: stageT(t, a.stage) }));
  return {
    kicker: audience ? t(audience.kicker) : t("For freelancers, landlords and accountants"),
    h1: audience ? t(audience.h1) : t("Your clients' paperwork,"),
    emphasis: audience ? t(audience.emphasis) : t("handled."),
    lead: audience
      ? t(audience.lead)
      : t("Collect documents, fill forms, get signatures and get paid. One place, with AI that checks the work, priced for one person."),
    primary: signedIn ? { label: t("Open your workbench"), href: "/app" } : { label: t("Start free, no card"), href: "/go/start" },
    secondary: { label: t("See how it works"), href: lp("/help") },
    pickTitle: audience ? t("Not you? I'm a…") : t("I'm a…"),
    picks,
    active: audience?.slug,
    fixed: !!audience,
    proof: [t("Encrypted connections (HTTPS)"), t("ESIGN and eIDAS signatures"), t("Works on any phone"), t("{n} languages", { n: LOCALES.length })],
    labels: { askAi: t("ASK AI"), progress: t("Progress") },
    invited: signedIn ? undefined : t("A friend invited you: sign up and you both get a free Day Pass"),
  };
}

/** Four cards, one per audience, each linking to its page. */
export function NxAudiences({ t, lp }: { t: T; lp: LP }) {
  return (
    <section className="nx-section" id="who">
      <div className="nx-eyebrow">{t("Built for people who run on paperwork")}</div>
      <h2 className="nx-h2">{t("Pick your path. We'll set up the rest.")}</h2>
      <div className="nx-aud-grid">
        {AUDIENCES.map((a) => (
          <Link key={a.slug} href={lp(`/for/${a.slug}`)} className="nx-aud">
            <span className="nx-aud-ic" aria-hidden>
              {a.icon}
            </span>
            <b>{t(a.navLabel)}</b>
            <ul>
              {a.swaps.map((s) => (
                <li key={s.nowText}>{t(s.nowText)}</li>
              ))}
            </ul>
            <span className="nx-aud-go">
              {t("See how it works")} <span aria-hidden>→</span>
            </span>
          </Link>
        ))}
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
