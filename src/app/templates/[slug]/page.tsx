import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { LIBRARY, librarySlug, templateByRef } from "@/lib/template-library";
import { ACCEPT_LABEL } from "@/lib/request-templates";
import { audienceBySlug } from "@/lib/audiences";
import { siteUrl } from "@/lib/seo-tools";
import { TRIAL_DAYS } from "@/lib/plans";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import { DOC_TEMPLATES, docTemplate } from "@/lib/doc-templates";
import { DocTemplatePage, docTemplateMetadata } from "@/components/doc-template-page";

type P = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return [...DOC_TEMPLATES.map((d) => ({ slug: d.slug })), ...LIBRARY.map((e) => ({ slug: e.slug }))];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const slug = (await params).slug;
  const d = docTemplate(slug);
  if (d) return docTemplateMetadata(d);
  const e = librarySlug(slug);
  if (!e) return {};
  const { t, locale, lp } = await getI18n();
  const title = t(e.title);
  const description = t(e.description);
  return {
    title: { absolute: `${title} | PDFTEK` },
    description,
    alternates: alternatesFor(`/templates/${e.slug}`, locale),
    openGraph: { title, description, url: lp(`/templates/${e.slug}`), type: "article", siteName: "PDFTEK" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** One checklist: the items, a free PDF, and "send it as an upload link". */
export default async function TemplatePage({ params }: P) {
  const slug = (await params).slug;
  const d = docTemplate(slug);
  if (d) return <DocTemplatePage d={d} />;
  const e = librarySlug(slug);
  const tpl = e && templateByRef(e.ref);
  if (!e || !tpl) notFound();
  const user = await currentUser();
  const { t, lp, info } = await getI18n();
  const site = siteUrl();
  const url = `${site}${lp(`/templates/${e.slug}`)}`;
  const aud = audienceBySlug(e.audience);
  const related = LIBRARY.filter((x) => x.slug !== e.slug && (x.category === e.category || x.audience === e.audience)).slice(0, 3);
  const use = `/go/request-documents?template=${encodeURIComponent(e.ref)}`;
  const pdf = `/templates/${e.slug}/pdf`;

  return (
    <div className="mk nx">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "HowTo",
              "@id": `${url}#howto`,
              name: t(e.heading),
              description: t(e.description),
              inLanguage: info.tag,
              step: tpl.items.map((it, i) => ({ "@type": "HowToStep", position: i + 1, name: t(it.label), text: it.note ? t(it.note) : t(it.label) })),
            },
            {
              "@type": "FAQPage",
              inLanguage: info.tag,
              mainEntity: e.faq.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "PDFTEK", item: site },
                { "@type": "ListItem", position: 2, name: t("Templates"), item: `${site}${lp("/templates")}` },
                { "@type": "ListItem", position: 3, name: t(e.heading), item: url },
              ],
            },
          ],
        }}
      />
      <MarketingNav signedIn={!!user} />
      <section className="nx-hero nx-hero-sm">
        <div className="nx-glow e" aria-hidden />
        <div className="nx-section nx-tplv">
          <div className="nx-tplv-copy">
            <nav className="nx-crumbs" aria-label={t("Breadcrumb")}>
              <Link href={lp("/templates")}>{t("Templates")}</Link> <span aria-hidden>/</span> <span>{t(e.heading)}</span>
            </nav>
            <h1 className="nx-h1 nx-h1-sm">{t(e.heading)}</h1>
            <p className="nx-lead">{t(e.lead)}</p>
            <div className="nx-cta">
              <Link prefetch={false} className="nx-btn primary" href={use}>
                {t("Send as an upload link")} <span aria-hidden>→</span>
              </Link>
              <a className="nx-btn" href={pdf} target="_blank" rel="noopener">
                <span aria-hidden>↓</span> {t("Download free PDF")}
              </a>
            </div>
            <p className="nx-fine">{t("The PDF is free, no sign-up. Upload links are part of Pro, free for {n} days.", { n: TRIAL_DAYS })}</p>
          </div>

          <div className="nx-checklist" role="list" aria-label={t("Checklist")}>
            <div className="nx-checklist-head">
              <b>{t(tpl.title)}</b>
              <span>{t("{n} items", { n: tpl.items.length })}</span>
            </div>
            {tpl.items.map((it) => (
              <div key={it.label} className="nx-ci" role="listitem">
                <span className="ck" aria-hidden />
                <span className="tx">
                  <b>{t(it.label)}</b>
                  {it.note && <small>{t(it.note)}</small>}
                </span>
                <span className="tags">
                  {it.required === false && <em>{t("Optional")}</em>}
                  <i>{t(ACCEPT_LABEL[it.accept ?? "any"])}</i>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nx-section">
        <div className="nx-eyebrow">{t("Good to know")}</div>
        <h2 className="nx-h2">{t("Tips before you send it")}</h2>
        <ul className="nx-tips">
          {e.tips.map((tip) => (
            <li key={tip}>{t(tip)}</li>
          ))}
        </ul>
      </section>

      <section className="nx-section">
        <div className="nx-eyebrow">{t("How it works")}</div>
        <h2 className="nx-h2">{t("Send it once. Stop chasing.")}</h2>
        <ol className="nx-steps">
          {[
            ["Send the link", "Add their name and email. They get a secure link to this checklist, with a one-time code."],
            ["They upload from any phone", "Each item takes photos or files. No account needed, and you see progress as it happens."],
            ["Reminders do the chasing", "Automatic reminders go out until every required item is in. You get one tidy PDF packet."],
          ].map(([h, b], n) => (
            <li key={h}>
              <span className="nx-step-n">{String(n + 1).padStart(2, "0")}</span>
              <b>{t(h)}</b>
              <p>{t(b)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="nx-section faq" style={{ maxWidth: 820 }}>
        <h2 className="nx-h2">{t("Questions, answered")}</h2>
        {e.faq.map((f) => (
          <details key={f.question}>
            <summary>{t(f.question)}</summary>
            <p>{t(f.answer)}</p>
          </details>
        ))}
      </section>

      {related.length > 0 && (
        <section className="nx-section">
          <h2 className="nx-h2">{t("Related templates")}</h2>
          <div className="nx-lib-grid">
            {related.map((r) => (
              <Link key={r.slug} href={lp(`/templates/${r.slug}`)} className="nx-lib-card compact">
                <b>{t(r.heading)}</b>
                <small>{t("{n} items", { n: templateByRef(r.ref)!.items.length })} · {t("Free PDF")}</small>
              </Link>
            ))}
          </div>
          {aud && (
            <p style={{ marginTop: 18 }}>
              <Link href={lp(`/for/${aud.slug}`)}>{t(aud.navLabel)} →</Link>
            </p>
          )}
        </section>
      )}

      <section className="nx-section nx-final">
        <h2 className="nx-h2">{t("Send this checklist in a minute.")}</h2>
        <div className="nx-cta" style={{ justifyContent: "center" }}>
          <Link prefetch={false} className="nx-btn primary" href={use}>
            {t("Use this template")} <span aria-hidden>→</span>
          </Link>
          <a className="nx-btn" href={pdf} target="_blank" rel="noopener">
            {t("Download free PDF")}
          </a>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}
