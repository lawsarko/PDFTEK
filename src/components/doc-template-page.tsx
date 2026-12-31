import Link from "next/link";
import { starterBySlug } from "@/lib/esign-starters";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { DOC_TEMPLATES, docFileName, docMeta, docPdfPath, docPreview, type DocTemplate } from "@/lib/doc-templates";
import { audienceBySlug } from "@/lib/audiences";
import { siteUrl } from "@/lib/seo-tools";
import { alternatesFor, getI18n } from "@/lib/i18n/server";

export const fillHref = (slug: string) => `/go/form?t=${slug}`;

export async function docTemplateMetadata(d: DocTemplate): Promise<Metadata> {
  const { t, locale, lp } = await getI18n();
  const title = t(d.title);
  const description = t(d.description);
  const image = `${siteUrl()}${docPreview(d.slug)}`;
  return {
    title: { absolute: `${title} | PDFTEK` },
    description,
    alternates: alternatesFor(`/templates/${d.slug}`, locale),
    openGraph: { title, description, url: lp(`/templates/${d.slug}`), type: "article", siteName: "PDFTEK", images: [{ url: image, width: 816, height: 1056 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** The preview: page 1 in front, the next page peeking out behind it. */
export function DocPreview({ d, alt, size = "lg" }: { d: DocTemplate; alt: string; size?: "lg" | "sm" }) {
  const { pages } = docMeta(d.slug);
  return (
    <span className={`nx-docprev ${size}${pages > 1 ? " stacked" : ""}`}>
      {pages > 1 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="back" src={docPreview(d.slug, 2)} alt="" width={816} height={1056} loading="lazy" aria-hidden />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="front" src={docPreview(d.slug)} alt={alt} width={816} height={1056} loading={size === "lg" ? "eager" : "lazy"} />
    </span>
  );
}

/** One ready-to-use document: preview, what's inside, fill-in-and-sign, and a free PDF. */
export async function DocTemplatePage({ d }: { d: DocTemplate }) {
  const user = await currentUser();
  const { t, lp, info } = await getI18n();
  const site = siteUrl();
  const url = `${site}${lp(`/templates/${d.slug}`)}`;
  const meta = docMeta(d.slug);
  const aud = audienceBySlug(d.audience);
  const related = DOC_TEMPLATES.filter((x) => x.slug !== d.slug && x.audience === d.audience).slice(0, 4);
  const use = fillHref(d.slug);
  const pdf = docPdfPath(d.slug);
  // Documents that are also ready-made e-signature templates say so in their FAQ (and its schema).
  const faq = starterBySlug(d.slug)
    ? [
        ...d.faq,
        {
          question: "Can I send it for e-signature again and again?",
          answer: "Yes. Use it as a ready-made e-signature template: every signer's signature, name and date fields are already placed, and your own role is filled in for you. Send it to one person, bulk send it to a list, or share a signing link. Templates need a Day Pass, Pro or Team.",
        },
      ]
    : d.faq;

  return (
    <div className="mk nx">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "DigitalDocument",
              "@id": `${url}#doc`,
              name: t(d.heading),
              description: t(d.description),
              inLanguage: info.tag,
              encodingFormat: "application/pdf",
              url: `${site}${pdf}`,
              image: `${site}${docPreview(d.slug)}`,
              isAccessibleForFree: true,
              numberOfPages: meta.pages,
            },
            {
              "@type": "FAQPage",
              inLanguage: info.tag,
              mainEntity: faq.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "PDFTEK", item: site },
                { "@type": "ListItem", position: 2, name: t("Templates"), item: `${site}${lp("/templates")}` },
                { "@type": "ListItem", position: 3, name: t(d.heading), item: url },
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
              <Link href={lp("/templates")}>{t("Templates")}</Link> <span aria-hidden>/</span> <span>{t(d.heading)}</span>
            </nav>
            <h1 className="nx-h1 nx-h1-sm">{t(d.heading)}</h1>
            <p className="nx-lead">{t(d.lead)}</p>
            <div className="nx-docfacts">
              <span>
                <b>{meta.pages}</b> {meta.pages === 1 ? t("page") : t("pages")}
              </span>
              <span>
                <b>{meta.fields}</b> {t("fill-in fields")}
              </span>
              <span>
                {t("Signed by")} <b>{t(d.signers)}</b>
              </span>
            </div>
            <div className="nx-cta">
              <Link prefetch={false} className="nx-btn primary" href={use}>
                {t("Fill in and sign online")} <span aria-hidden>→</span>
              </Link>
              <a className="nx-btn" href={pdf} download={docFileName(d)}>
                <span aria-hidden>↓</span> {t("Download free PDF")}
              </a>
            </div>
            <p className="nx-fine">{t("Free, no sign-up. The PDF has real form fields, so it also works in any PDF reader.")}</p>
            {starterBySlug(d.slug) && (
              <p className="nx-fine">
                <Link prefetch={false} href={`/go/esign-starter?t=${d.slug}`}>
                  {t("Send it again and again? Use it as an e-signature template")} <span aria-hidden>→</span>
                </Link>
              </p>
            )}
          </div>
          <a className="nx-docprev-link" href={pdf} target="_blank" rel="noopener" aria-label={t("Open the PDF")}>
            <DocPreview d={d} alt={t("Preview of the {name} template", { name: t(d.heading).toLowerCase() })} />
          </a>
        </div>
      </section>

      {d.audience === "landlords" && /lease/.test(d.slug) && (
        <section className="nx-section">
          <Link className="mkr-nextcard" href={lp("/lease-agreement-generator")}>
            <span className="mkr-nextcard-k">{t("Want it written for your state or country?")}</span>
            <b>{t("Build a lease with local rules")}</b>
            <span>{t("Answer a few questions and get a ready-to-sign lease with your state's notes, disclosures and addenda, or a link to the official form where the law requires one.")}</span>
            <span className="mkr-nextcard-go" aria-hidden>
              →
            </span>
          </Link>
        </section>
      )}

      <section className="nx-section">
        <div className="nx-eyebrow">{t("What's inside")}</div>
        <h2 className="nx-h2">{t("Everything it covers")}</h2>
        <ul className="nx-tips">
          {d.inside.map((x) => (
            <li key={x}>{t(x)}</li>
          ))}
        </ul>
        <p className="nx-fine" style={{ maxWidth: 820 }}>
          {t("A well-organized starting point, not legal advice. Laws differ by state and city, so check the blanks that depend on local rules.")}
        </p>
      </section>

      <section className="nx-section">
        <div className="nx-eyebrow">{t("How it works")}</div>
        <h2 className="nx-h2">{t("From template to signed, in one place.")}</h2>
        <ol className="nx-steps">
          {[
            ["Open the template", "It opens in Fill form, with every blank turned into a plain question. Your profile can fill in your own details."],
            ["Make it yours", "Fill in the blanks. Change any wording or add your logo in the editor."],
            ["Send it for signature", "Send a signing link. They sign from any phone, and you get the signed PDF with a certificate."],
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
        {faq.map((f) => (
          <details key={f.question}>
            <summary>{t(f.question)}</summary>
            <p>{t(f.answer)}</p>
          </details>
        ))}
      </section>

      {related.length > 0 && (
        <section className="nx-section">
          <h2 className="nx-h2">{t("More templates like this")}</h2>
          <div className="nx-lib-grid">
            {related.map((r) => (
              <DocCard key={r.slug} d={r} href={lp(`/templates/${r.slug}`)} t={t} />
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
        <h2 className="nx-h2">{t("Ready in minutes, signed today.")}</h2>
        <div className="nx-cta" style={{ justifyContent: "center" }}>
          <Link prefetch={false} className="nx-btn primary" href={use}>
            {t("Use this template")} <span aria-hidden>→</span>
          </Link>
          <a className="nx-btn" href={pdf} download={docFileName(d)}>
            {t("Download free PDF")}
          </a>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}

/** A template card for grids: preview on top, name and size below. */
export function DocCard({ d, href, t }: { d: DocTemplate; href: string; t: (s: string, v?: Record<string, string | number>) => string }) {
  const m = docMeta(d.slug);
  return (
    <Link href={href} className="nx-lib-card nx-doc-card">
      <DocPreview d={d} alt="" size="sm" />
      <b>{t(d.heading)}</b>
      <small>
        {m.pages === 1 ? t("1 page") : t("{n} pages", { n: m.pages })} · {t("Fill in and sign")}
      </small>
    </Link>
  );
}
