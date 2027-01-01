import Link from "next/link";
import { STARTERS, STARTER_AUDIENCES } from "@/lib/esign-starters";
import { JsonLd } from "@/components/json-ld";
import { siteUrl } from "@/lib/seo-tools";

type T = (s: string, v?: Record<string, string | number>) => string;
const BEST = { send: "Send", bulk: "Bulk send", link: "Signing link" } as const;

/** The ready-made e-signature templates, on the public e-signature templates page. */
export function EsignStartersSection({ t, lp }: { t: T; lp: (p: string) => string }) {
  const site = siteUrl();
  return (
    <section className="mk-section" style={{ paddingTop: 40, paddingBottom: 40, maxWidth: 1180 }} id="ready-made">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: t("Ready-made e-signature templates"),
          numberOfItems: STARTERS.length,
          itemListElement: STARTERS.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: t(s.name), url: `${site}${lp(`/templates/${s.slug}`)}` })),
        }}
      />
      <h2 className="mk-h2" style={{ fontSize: 28 }}>{t("Start from a ready-made template")}</h2>
      <p className="mk-sub" style={{ maxWidth: 720 }}>
        {t("{n} documents with every signer's signature, name and date fields already placed. Add one to your workspace, fill in your details and send it.", { n: STARTERS.length })}
      </p>
      {STARTER_AUDIENCES.map((a) => (
        <div key={a.key} className="est-group">
          <h3>{t(a.label)}</h3>
          <div className="est-grid">
            {STARTERS.filter((s) => s.audience === a.key).map((s) => (
              <Link key={s.slug} prefetch={false} href={`/go/esign-starter?t=${s.slug}`} className="est-card">
                <span className="est-pv">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/forms/previews/${s.slug}-1.jpg`} alt={t("First page of the {name}", { name: t(s.name).toLowerCase() })} loading="lazy" width={300} height={388} />
                </span>
                <span className="est-body">
                  <b>{t(s.name)}</b>
                  <small>{t(s.who)}</small>
                  <span className="est-best">
                    {s.best.map((b) => (
                      <span key={b}>{t(BEST[b])}</span>
                    ))}
                  </span>
                  <span className="est-go">
                    {t("Use this template")} <span aria-hidden>→</span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
