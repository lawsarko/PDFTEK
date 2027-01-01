import Link from "next/link";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/lib/seo-tools";
import { alternatesFor, getI18n } from "@/lib/i18n/server";
import { audienceBySlug } from "@/lib/audiences";
import { MAKERS, MAKER_BY_KIND, type MakerKind } from "@/lib/makers";
import { MakerSlot } from "./maker-slot";

export async function makerMetadata(kind: MakerKind): Promise<Metadata> {
  const m = MAKER_BY_KIND.get(kind)!;
  const { t, locale, lp } = await getI18n();
  const title = t(m.title);
  const description = t(m.description);
  return {
    title: { absolute: `${title} | PDFTEK` },
    description,
    alternates: alternatesFor(`/${m.slug}`, locale),
    openGraph: { title, description, url: lp(`/${m.slug}`), type: "website", siteName: "PDFTEK" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** A maker's page: the tool first, then how it works, tips and questions (readable by crawlers). */
export async function MakerPage({ kind }: { kind: MakerKind }) {
  const m = MAKER_BY_KIND.get(kind)!;
  const user = await currentUser();
  const { t, lp, info } = await getI18n();
  const site = siteUrl();
  const url = `${site}${lp(`/${m.slug}`)}`;
  const aud = audienceBySlug(m.audience);
  const others = MAKERS.filter((x) => x.kind !== kind);

  return (
    <div className="mk nx">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": `${url}#app`,
              name: t(m.title),
              url,
              description: t(m.description),
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any (web browser)",
              inLanguage: info.tag,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
            {
              "@type": "HowTo",
              name: t(m.title),
              inLanguage: info.tag,
              step: m.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: t(s.title), text: t(s.body) })),
            },
            {
              "@type": "FAQPage",
              inLanguage: info.tag,
              mainEntity: m.faq.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "PDFTEK", item: site },
                { "@type": "ListItem", position: 2, name: t(m.name), item: url },
              ],
            },
          ],
        }}
      />
      <MarketingNav signedIn={!!user} />
      <section className="nx-hero nx-hero-sm mkr-hero">
        <div className="nx-glow e" aria-hidden />
        <div className="nx-section mkr-head">
          <span className="nx-chip">
            <b aria-hidden />
            {t(m.kicker)}
          </span>
          <h1 className="nx-h1 nx-h1-sm">
            {t(m.h1)} <em>{t(m.emphasis)}</em>
          </h1>
          <p className="nx-lead">{t(m.lead)}</p>
        </div>
      </section>
      {/* Outside the hero: its overflow clipping would stop the preview from staying in view. */}
      <section className="nx-section mkr-wrap" id="make">
        <MakerSlot kind={kind} />
      </section>

      <section className="nx-section">
        <div className="nx-eyebrow">{t("How it works")}</div>
        <h2 className="nx-h2">{t("Three steps to a finished PDF.")}</h2>
        <ol className="nx-steps">
          {m.steps.map((s, n) => (
            <li key={s.title}>
              <span className="nx-step-n">{String(n + 1).padStart(2, "0")}</span>
              <b>{t(s.title)}</b>
              <p>{t(s.body)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="nx-section">
        <div className="nx-eyebrow">{t("Good to know")}</div>
        <h2 className="nx-h2">{t("Tips from people who do this every month")}</h2>
        <ul className="nx-tips">
          {m.tips.map((tip) => (
            <li key={tip}>{t(tip)}</li>
          ))}
        </ul>
      </section>

      <section className="nx-section">
        <Link className="mkr-nextcard" href={lp(m.next.href)}>
          <span className="mkr-nextcard-k">{t("When you're ready for more")}</span>
          <b>{t(m.next.label)}</b>
          <span>{t(m.next.body)}</span>
          <span className="mkr-nextcard-go" aria-hidden>
            →
          </span>
        </Link>
      </section>

      <section className="nx-section faq" style={{ maxWidth: 820 }}>
        <h2 className="nx-h2">{t("Questions, answered")}</h2>
        {m.faq.map((f) => (
          <details key={f.question}>
            <summary>{t(f.question)}</summary>
            <p>{t(f.answer)}</p>
          </details>
        ))}
      </section>

      <section className="nx-section">
        <h2 className="nx-h2">{t("More document makers")}</h2>
        <div className="nx-lib-grid">
          {others.map((o) => (
            <Link key={o.slug} href={lp(`/${o.slug}`)} className="nx-lib-card compact">
              <b>{t(o.name)}</b>
              <small>{t(o.kicker)}</small>
            </Link>
          ))}
          <Link href={lp("/templates")} className="nx-lib-card compact">
            <b>{t("Checklist templates")}</b>
            <small>{t("Free PDFs, or send as an upload link")}</small>
          </Link>
        </div>
        {aud && (
          <p style={{ marginTop: 18 }}>
            <Link href={lp(`/for/${aud.slug}`)}>{t(aud.navLabel)} →</Link>
          </p>
        )}
      </section>
      <MarketingFooter />
    </div>
  );
}
