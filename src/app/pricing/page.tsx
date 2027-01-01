import { Fragment } from "react";
import { pageMeta } from "@/lib/seo-meta";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { CreditPacks, PlanCards, type TrialState } from "@/components/pricing";
import { firstWorkspaceFor } from "@/lib/auth";
import { canStartTrial } from "@/lib/billing";
import { FREE_LIMITS, FREE_MONTHLY, PRICING_FAQ, PRODUCTS, PRO_CLIENTS, PRO_SEATS, TRIAL_DAYS } from "@/lib/plans";
import { Reveal } from "@/components/motion";
import { I } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/lib/seo-tools";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata() {
  return pageMeta("/pricing", {
    title: "Pricing – Free PDF Tools, $1.99 Day Pass, Pro $5.99/mo",
    description: "Free PDF tools and fillable templates. Day Pass $1.99 for 24 hours, Pro $5.99/month with the lease builder, invoice makers, e-signatures and a client portal (3 days free), Team $14.99/month for unlimited people, and AI credits that never expire.",
  });
}
export const dynamic = "force-dynamic";

type Cell = boolean | string;
type Row = [string, Cell, Cell, Cell, Cell];

/** Every feature, by plan (Free, Day Pass, Pro, Team), grouped the way people look for them. */
function compareGroups(t: (s: string, v?: Record<string, string | number>) => string): { group: string; rows: Row[] }[] {
  const unlimited = t("Unlimited");
  const credits = t("Uses credits");
  const freeEdits = t("{n} documents / month (free account)", { n: FREE_MONTHLY.edits });
  return [
    {
      group: t("Usage"),
      rows: [
        [t("Tasks a day"), t("{a} ({b} with a free account)", { a: FREE_LIMITS.guest.tasksPerDay, b: FREE_LIMITS.free.tasksPerDay }), unlimited, unlimited, unlimited],
        [t("Max file size"), t("{a} MB ({b} MB with a free account)", { a: FREE_LIMITS.guest.maxFileMb, b: FREE_LIMITS.free.maxFileMb }), "100 MB", "100 MB", "100 MB"],
        [t("Files at once"), t("{a} ({b} with a free account)", { a: FREE_LIMITS.guest.maxFiles, b: FREE_LIMITS.free.maxFiles }), "50", "50", "50"],
        [t("Private cloud storage for your documents"), t("Free account"), true, true, true],
        [t("AI credits included"), t("Buy as needed"), "50", t("400 / month"), t("1,500 / month")],
        [t("People"), t("Just you"), t("Up to {n}", { n: PRO_SEATS }), t("Up to {n}", { n: PRO_SEATS }), unlimited],
      ],
    },
    {
      group: t("Convert"),
      rows: [
        [t("PDF to Word, Excel and PowerPoint"), true, true, true, true],
        [t("PDF to JPG, PNG, WEBP and TIFF"), true, true, true, true],
        [t("Word, Excel, PowerPoint, images and TIFF to PDF"), true, true, true, true],
        [t("Scan to PDF with your camera"), true, true, true, true],
        [t("OCR: make scans searchable"), true, true, true, true],
        [t("Bulk convert many PDFs to Word or Excel (one ZIP)"), false, true, true, true],
      ],
    },
    {
      group: t("Organize and optimize"),
      rows: [
        [t("Merge, split, extract, delete and reorder pages"), true, true, true, true],
        [t("Rotate, watermark and page numbers"), true, true, true, true],
        [t("Compress PDF"), true, true, true, true],
        [t("Password-protect and unlock"), true, true, true, true],
        [t("Compare two documents"), true, true, true, true],
      ],
    },
    {
      group: t("Edit"),
      rows: [
        [t("Edit PDF: change text and images"), freeEdits, true, true, true],
        [t("Add text, highlight, draw and shapes"), freeEdits, true, true, true],
        [t("True redaction (content removed, not just covered)"), freeEdits, true, true, true],
      ],
    },
    {
      group: t("Forms and signatures"),
      rows: [
        [t("Fill and sign forms yourself"), true, true, true, true],
        [t("AI form filler"), t("1 form / month"), credits, credits, credits],
        [t("Fill many forms from a spreadsheet"), false, true, true, true],
        [t("E-signature requests with audit certificates"), t("{n} / month (free account, verified email)", { n: FREE_MONTHLY.sends }), true, true, true],
        [t("Ready-made e-signature templates (leases, NDAs, contracts and more)"), false, true, true, true],
        [t("Signing templates, bulk send and signing links"), false, true, true, true],
        [t("People per bulk send"), false, "100", "200", "500"],
        [t("Collect payments when people sign (Stripe)"), false, true, true, true],
        [t("Document requests (collect files from others)"), false, true, true, true],
      ],
    },
    {
      group: t("Templates and makers"),
      rows: [
        [t("Lease builder for your state or country"), false, true, true, true],
        [t("Invoice, rent receipt and inspection report makers, with your logo"), false, true, true, true],
        [t("Fillable document templates"), true, true, true, true],
      ],
    },
    {
      group: t("Clients"),
      rows: [
        [t("Branded client portal: sign in with an emailed code, no passwords"), false, false, t("Up to {n} clients", { n: PRO_CLIENTS }), unlimited],
        [t("Client profiles, document requests, messages and a pipeline board"), false, false, true, true],
      ],
    },
    {
      group: t("AI and data"),
      rows: [
        [t("Chat with PDFs, answers cite the page"), credits, credits, credits, credits],
        [t("Bank statements and invoices to Excel"), t("1 document / month"), credits, credits, credits],
        [t("Many statements or invoices into one spreadsheet"), false, true, true, true],
        [t("Read PDF: listen in 11 languages"), false, true, true, true],
        [t("Translate PDF, keeping the layout (35+ languages)"), credits, credits, credits, credits],
      ],
    },
    {
      group: t("Workflow and teams"),
      rows: [
        [t("Automations"), false, true, true, true],
        [t("Open from and save to Google Drive, Dropbox and OneDrive"), true, true, true, true],
        [t("Your own email address: forward files straight into pdftek"), false, true, true, true],
        [t("Invite teammates"), false, t("Up to {n}", { n: PRO_SEATS - 1 }), t("Up to {n}", { n: PRO_SEATS - 1 }), unlimited],
        [t("Shared library, roles and hand-offs"), false, true, true, true],
        [t("Invite friends: you both get a free Day Pass"), t("Free account"), true, true, true],
      ],
    },
  ];
}

function CellView({ c, yes, no }: { c: Cell; yes: string; no: string }) {
  if (c === true)
    return (
      <span className="yes" title={yes}>
        <I.check size={15} />
        <span className="sr-only">{yes}</span>
      </span>
    );
  if (c === false)
    return (
      <span className="no" title={no}>
        —<span className="sr-only">{no}</span>
      </span>
    );
  return <>{c}</>;
}

export default async function Pricing() {
  const user = await currentUser();
  const { t, info, lp } = await getI18n();
  // The free trial is offered to visitors (they create an account first) and to accounts that haven't had it.
  let trial: TrialState = { state: "offer" };
  if (user && !user.is_guest) {
    const wid = firstWorkspaceFor(user.id);
    trial = wid && canStartTrial(user.id, wid) ? { state: "offer" } : null;
  }
  return (
    <div className="mk">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "PDFTEK",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any (web browser)",
          inLanguage: info.tag,
          url: `${siteUrl()}${lp("/pricing")}`,
          offers: [
            { "@type": "Offer", name: t("Free"), price: "0", priceCurrency: "USD", description: t("Free PDF tools and templates") },
            { "@type": "Offer", name: t("Day Pass"), price: (PRODUCTS.pass.cents / 100).toFixed(2), priceCurrency: "USD", description: t("24 hours · no subscription") },
            { "@type": "Offer", name: t("Pro"), price: (PRODUCTS.pro_month.cents / 100).toFixed(2), priceCurrency: "USD", description: t("Billed monthly · cancel anytime") },
            { "@type": "Offer", name: t("Team"), price: (PRODUCTS.team_month.cents / 100).toFixed(2), priceCurrency: "USD", description: t("Unlimited people") },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: info.tag,
          mainEntity: PRICING_FAQ.map(([q, a]) => ({ "@type": "Question", name: t(q), acceptedAnswer: { "@type": "Answer", text: t(a) } })),
        }}
      />
      <MarketingNav signedIn={!!user} />
      <section className="mk-section" style={{ textAlign: "center", paddingBottom: 24 }}>
        <div className="eyebrow">{t("Pricing")}</div>
        <h1 className="mk-h2" style={{ fontSize: "clamp(34px, 5vw, 54px)", marginTop: 10 }}>
          {t("Every PDF tool you need.")}{" "}
          <span style={{ color: "var(--amber)" }}>{trial ? t("Try Pro free for {days} days.", { days: TRIAL_DAYS }) : t("Simple, fair pricing.")}</span>
        </h1>
        <p className="mk-sub" style={{ margin: "14px auto 0" }}>
          {t("Start with free tools and templates. Go Pro for the document makers, unlimited tasks, editing, e-signatures, your client portal and AI.")}
        </p>
      </section>
      <section className="mk-section" style={{ paddingTop: 0 }}>
        <PlanCards trial={trial} />
        <div className="trust-strip">
          <span>
            <I.lock size={15} /> {t("Secure checkout with Stripe")}
          </span>
          <span>
            <I.check size={15} /> {t("Cancel anytime in Settings")}
          </span>
          <span>
            <I.bell size={15} /> {t("We email you before a trial ends")}
          </span>
          <span>
            <I.shield size={15} /> {t("Your files stay private")}
          </span>
        </div>
        <a href="#compare" className="compare-more">
          {t("See every feature by plan")} ↓
        </a>
      </section>
      <section className="mk-section" style={{ paddingTop: 0 }}>
        <Reveal className="mk-split" style={{ alignItems: "start" }}>
          <div>
            <div className="eyebrow">{t("Pay as you go")}</div>
            <h2 className="mk-h2" style={{ marginTop: 10 }}>{t("AI credits, only when you use them.")}</h2>
            <p className="mk-sub">
              {t("Ask questions about a contract, summarize a report or pull figures into Excel. AI is charged on what each request actually costs, so a quick question uses a few credits. Credits also cover extra tasks beyond the free daily limit. They never expire.")}
            </p>
          </div>
          <CreditPacks />
        </Reveal>
      </section>
      <section className="mk-section" id="compare">
        <Reveal>
          <h2 className="mk-h2">{t("Compare plans")}</h2>
          <p className="mk-sub">{t("Every feature, plan by plan. AI features use credits, charged on what each request actually costs.")}</p>
          <div className="table-wrap mt-16">
            <table className="table compare-table">
              <thead>
                <tr>
                  <th>{t("Feature")}</th>
                  <th>{t("Free")}</th>
                  <th>{t("Day Pass")}</th>
                  <th>{t("Pro")}</th>
                  <th>{t("Team")}</th>
                </tr>
              </thead>
              <tbody>
                {compareGroups(t).map(({ group, rows }) => (
                  <Fragment key={group}>
                    <tr className="compare-group">
                      <td colSpan={5}>{group}</td>
                    </tr>
                    {rows.map((r) => (
                      <tr key={r[0]}>
                        <td>{r[0]}</td>
                        {r.slice(1).map((c, i) => (
                          <td key={i} className="small">
                            <CellView c={c} yes={t("Included")} no={t("Not included")} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>
      <section className="mk-section faq" style={{ maxWidth: 820 }}>
        <h2 className="mk-h2">{t("Pricing questions")}</h2>
        {PRICING_FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{t(q)}</summary>
            <p>{t(a)}</p>
          </details>
        ))}
      </section>
      <MarketingFooter />
    </div>
  );
}
