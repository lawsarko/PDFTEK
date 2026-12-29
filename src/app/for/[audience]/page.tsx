import Link from "next/link";
import { MAKERS, MAKER_AUDIENCES } from "@/lib/makers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { MarketingNav, MarketingFooter } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { NxHero } from "@/components/nx-hero";
import { NxStart, NxSteps, nxHeroProps } from "@/components/nx";
import { ToolTile } from "@/components/tool-tile";
import { AUDIENCES, audienceBySlug } from "@/lib/audiences";
import { LIBRARY, templateByRef } from "@/lib/template-library";
import { DOC_TEMPLATES } from "@/lib/doc-templates";
import { DocCard } from "@/components/doc-template-page";
import { SEO_TOOL_BY_SLUG, siteUrl } from "@/lib/seo-tools";
import { TRIAL_DAYS } from "@/lib/plans";
import { alternatesFor, getI18n } from "@/lib/i18n/server";

type P = { params: Promise<{ audience: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return AUDIENCES.map((a) => ({ audience: a.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = audienceBySlug((await params).audience);
  if (!a) return {};
  const { t, locale, lp } = await getI18n();
  const title = t(a.title);
  const description = t(a.description);
  return {
    title: { absolute: `${title} | PDFTEK` },
    description,
    alternates: alternatesFor(`/for/${a.slug}`, locale),
    openGraph: { title, description, url: lp(`/for/${a.slug}`), type: "website", siteName: "PDFTEK" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** A landing page for one audience (landlords, freelancers…), in the dark website design. */
export default async function AudiencePage({ params }: P) {
  const a = audienceBySlug((await params).audience);
  if (!a) notFound();
  const user = await currentUser();
  const { t, lp, info } = await getI18n();
  const url = `${siteUrl()}${lp(`/for/${a.slug}`)}`;
  const tools = a.tools.map((s) => SEO_TOOL_BY_SLUG.get(s)!).filter(Boolean);
  const makers = MAKERS.filter((m) => (MAKER_AUDIENCES[m.kind] ?? []).includes(a.slug));
  const docs = DOC_TEMPLATES.filter((d) => d.audience === a.slug);
  const start = user ? "/app" : "/go/start";

  return (
    <div className="mk nx">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebPage", "@id": `${url}#page`, url, name: t(a.title), description: t(a.description), inLanguage: info.tag },
            {
              "@type": "FAQPage",
              inLanguage: info.tag,
              mainEntity: a.faq.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
            },
          ],
        }}
      />
      <MarketingNav signedIn={!!user} />
      <NxHero {...nxHeroProps(t, lp, !!user, a)} />
      <NxStart t={t} lp={lp} audience={a} />

      <section className="nx-section">
        <div className="nx-eyebrow">{t("What changes")}</div>
        <h2 className="nx-h2">{t("Less chasing. More done.")}</h2>
        <div className="nx-swaps">
          {a.swaps.map((s) => (
            <div key={s.nowText} className="nx-swap">
              <span className="before">{t(s.wasText)}</span>
              <span className="arrow" aria-hidden>
                →
              </span>
              <span className="after">{t(s.nowText)}</span>
            </div>
          ))}
        </div>
      </section>

      <NxSteps t={t} eyebrow={t("How it works")} title={t("Three steps, one place.")} steps={a.steps} />

      <section className="nx-section">
        <div className="nx-eyebrow">{t("Ready-made checklists")}</div>
        <h2 className="nx-h2">{t("Start from a template, not a blank page.")}</h2>
        <p className="nx-sub">{t("These document request templates come with pdftek. Change any item, add your own, and save it for next time.")}</p>
        <div className="nx-tpls">
          {a.templates.map((name) => (
            <Link key={name} href={lp(libraryHref(name))} className="nx-tpl">
              <span aria-hidden>▤</span> {t(name)}
            </Link>
          ))}
        </div>
        {makers.length > 0 && (
          <div className="nx-tpls" style={{ marginTop: 12 }}>
            {makers.map((m) => (
              <Link key={m.slug} href={lp(`/${m.slug}`)} className="nx-tpl nx-tpl-maker">
                <span aria-hidden>✦</span> {t(m.name)} · {t("free")}
              </Link>
            ))}
          </div>
        )}
      </section>

      {docs.length > 0 && (
        <section className="nx-section">
          <div className="nx-eyebrow">{t("Ready-to-use documents")}</div>
          <h2 className="nx-h2">{t("Fill in, sign, done.")}</h2>
          <p className="nx-sub">{t("Designed, fillable templates. Open one, fill in the blanks, and send it for signature.")}</p>
          <div className="nx-lib-grid nx-doc-row">
            {docs.map((d) => (
              <DocCard key={d.slug} d={d} href={lp(`/templates/${d.slug}`)} t={t} />
            ))}
          </div>
        </section>
      )}

      <section className="nx-section" id="tools">
        <div className="nx-eyebrow">{t("Your toolkit")}</div>
        <h2 className="nx-h2">{t("The tools you'll use every week.")}</h2>
        <div className="tool-grid-x">
          {tools.map((tool) => (
            <ToolTile
              key={tool.slug}
              href={lp(`/${tool.slug}`)}
              slug={tool.slug}
              name={t(tool.name)}
              desc={t(`${tool.description.split(". ")[0]}.`)}
              badge={tool.access === "free" ? t("Free") : tool.access === "member" ? t("Pro") : t("AI credits")}
              badgeKind={tool.access}
            />
          ))}
        </div>
      </section>

      <section className="nx-section faq" style={{ maxWidth: 820 }}>
        <h2 className="nx-h2">{t("Questions, answered")}</h2>
        {a.faq.map((f) => (
          <details key={f.question}>
            <summary>{t(f.question)}</summary>
            <p>{t(f.answer)}</p>
          </details>
        ))}
      </section>

      <section className="nx-section nx-final">
        <h2 className="nx-h2">{t(a.title)}</h2>
        <p className="nx-sub">{t("Free to start. Pro is free for {n} days when you need more.", { n: TRIAL_DAYS })}</p>
        <div className="nx-cta" style={{ justifyContent: "center" }}>
          <Link prefetch={false} className="nx-btn primary" href={start}>
            {user ? t("Open your workbench") : t("Start free, no card")} <span aria-hidden>→</span>
          </Link>
          <Link className="nx-btn" href={lp("/pricing")}>
            {t("See plans")}
          </Link>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}

/** The template-library page for a checklist name, or the request tool if it has none. */
function libraryHref(name: string) {
  const e = LIBRARY.find((x) => templateByRef(x.ref)?.name === name);
  return e ? `/templates/${e.slug}` : "/request-documents";
}
