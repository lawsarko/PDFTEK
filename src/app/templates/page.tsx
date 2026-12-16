import Link from "next/link";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { LIBRARY, LIBRARY_CATEGORIES, templateByRef } from "@/lib/template-library";
import { siteUrl } from "@/lib/seo-tools";
import { alternatesFor, getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale, lp } = await getI18n();
  const title = t("Free document checklist templates");
  const description = t("Free printable checklists for rental applications, tax documents, client onboarding, new hires, loans and insurance claims. Download the PDF, or send any of them as a secure upload link.");
  return {
    title: { absolute: `${title} | PDFTEK` },
    description,
    alternates: alternatesFor("/templates", locale),
    openGraph: { title, description, url: lp("/templates"), type: "website", siteName: "PDFTEK" },
  };
}

/** The template library: every checklist that ships with pdftek, grouped by use. */
export default async function Templates() {
  const user = await currentUser();
  const { t, lp, info } = await getI18n();
  const url = `${siteUrl()}${lp("/templates")}`;
  return (
    <div className="mk nx">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${url}#page`,
          url,
          name: t("Free document checklist templates"),
          inLanguage: info.tag,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: LIBRARY.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl()}${lp(`/templates/${e.slug}`)}`, name: t(e.heading) })),
          },
        }}
      />
      <MarketingNav signedIn={!!user} />
      <section className="nx-hero nx-hero-sm">
        <div className="nx-glow e" aria-hidden />
        <div className="nx-section nx-lib-head">
          <span className="nx-chip">
            <b aria-hidden />
            {t("{n} free templates", { n: LIBRARY.length })}
          </span>
          <h1 className="nx-h1 nx-h1-sm">
            {t("Checklists for the paperwork")} <em>{t("you chase.")}</em>
          </h1>
          <p className="nx-lead">{t("Download any checklist as a free PDF, or send it as a secure upload link: clients tick items off from their phone and reminders go out for you.")}</p>
          <nav className="nx-lib-cats" aria-label={t("Categories")}>
            {LIBRARY_CATEGORIES.map((c) => (
              <a key={c.key} href={`#${c.key}`} className="nx-tpl">
                {t(c.label)}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {LIBRARY_CATEGORIES.map((c) => {
        const entries = LIBRARY.filter((e) => e.category === c.key);
        if (!entries.length) return null;
        return (
          <section key={c.key} className="nx-section nx-lib-sec" id={c.key}>
            <h2 className="nx-h2">{t(c.label)}</h2>
            <div className="nx-lib-grid">
              {entries.map((e) => {
                const tpl = templateByRef(e.ref)!;
                return (
                  <Link key={e.slug} href={lp(`/templates/${e.slug}`)} className="nx-lib-card">
                    <span className="nx-lib-sheet" aria-hidden>
                      {tpl.items.slice(0, 4).map((it) => (
                        <span key={it.label}>
                          <i />
                          {t(it.label)}
                        </span>
                      ))}
                      {tpl.items.length > 4 && <em>{t("+{n} more", { n: tpl.items.length - 4 })}</em>}
                    </span>
                    <b>{t(e.heading)}</b>
                    <small>{t("{n} items", { n: tpl.items.length })} · {t("Free PDF")}</small>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="nx-section nx-final">
        <h2 className="nx-h2">{t("Need a different checklist?")}</h2>
        <p className="nx-sub">{t("Start from any template and change it, or build your own from scratch and save it for next time.")}</p>
        <div className="nx-cta" style={{ justifyContent: "center" }}>
          <Link prefetch={false} className="nx-btn primary" href="/go/request-documents">
            {t("Build a checklist")} <span aria-hidden>→</span>
          </Link>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}
