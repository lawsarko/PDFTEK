"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Stage } from "@/lib/audiences";
import shots from "@/lib/hero-shots.json";
import { I } from "./icons";
import { Typewriter } from "./motion";

/** Real screenshots from the app, one set per audience (made by scripts/help/hero.cjs). */
const SHOTS = shots as unknown as Record<string, Record<string, [number, number]>>;
const CARDS = ["request", "doc", "ai", "extra"] as const;
type Card = (typeof CARDS)[number];
const shotSrc = (slug: string, card: Card) => `/hero/${slug}/${card}.webp`;

function ShotImg({ slug, card, alt, eager }: { slug: string; card: Card; alt: string; eager: boolean }) {
  const [w, h] = SHOTS[slug]?.[card] ?? [800, 600];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={shotSrc(slug, card)} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
  );
}

function Shot({ className, ...img }: { slug: string; card: Card; alt: string; eager: boolean; className: string }) {
  return (
    <figure className={`nx-shot ${className}`}>
      <ShotImg {...img} />
    </figure>
  );
}

const WORK_BY_AUDIENCE: Record<string, string> = { landlords: "landlord", freelancers: "freelancer", accountants: "accountant", "small-business": "small-business" };

/** Text is translated on the server and passed in, so the hero arrives in the page's language. */
export type NxPick = { slug: string; icon: string; label: string; href: string; stage: Stage };

type Props = {
  kicker: string;
  h1: string;
  emphasis: string;
  /** Words the headline types through; the last one is shown first and server-rendered. */
  typed: string[];
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string; icon?: string };
  /** Audience pages: "Solutions / Landlords" above the headline. */
  crumb?: { section: string; href: string; here: string };
  pickTitle: string;
  picks: NxPick[];
  /** The audience page being shown, if any: its button stays selected and its stage never rotates away. */
  active?: string;
  /** Freezes the stage on the active audience (audience pages). */
  fixed?: boolean;
  proof: string[];
  labels: { askAi: string };
  /** Shown in place of the kicker to visitors who came from a friend's invite link. */
  invited?: string;
};

/**
 * The dark homepage hero: copy and an "I'm a…" picker on the left, and on the right real screenshots of
 * the app (a document request filling up, a signed document, an Ask AI answer and a payment or result).
 * On the homepage the scene rotates through the audiences; hovering a button shows that one.
 */
export function NxHero(p: Props) {
  const start = Math.max(0, p.picks.findIndex((x) => x.slug === p.active));
  const [i, setI] = useState(start);
  const [held, setHeld] = useState(!!p.fixed);
  const [invited, setInvited] = useState(false);
  useEffect(() => {
    if (p.invited && /(?:^|;\s*)pdftek_ref=/.test(document.cookie)) setInvited(true);
  }, [p.invited]);

  // Remember who this visitor is, so the workbench Home starts with their tools.
  useEffect(() => {
    const work = p.active ? WORK_BY_AUDIENCE[p.active] : undefined;
    if (!work) return;
    try {
      localStorage.setItem("pdftek-work", work);
    } catch {}
  }, [p.active]);

  useEffect(() => {
    if (held || p.picks.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % p.picks.length), 6500);
    return () => clearInterval(id);
  }, [held, p.picks.length]);

  const show = (n: number) => {
    if (p.fixed) return;
    setHeld(true);
    setI(n);
  };
  const s = p.picks[i].stage;
  const slug = p.picks[i].slug;
  const extra = SHOTS[slug]?.extra;
  const wide = !!extra && extra[0] > extra[1] * 1.2;
  // The first scene is the page's main image; the rest load as the homepage rotates to them.
  const eager = i === start;

  // Fetch the other audiences' screenshots once the page has settled, so rotating never shows a gap.
  useEffect(() => {
    if (p.fixed) return;
    const id = setTimeout(() => {
      for (const x of p.picks) for (const c of CARDS) new Image().src = shotSrc(x.slug, c);
    }, 2500);
    return () => clearTimeout(id);
  }, [p.fixed, p.picks]);

  return (
    <section className="nx-hero">
      <div className="nx-glow e" aria-hidden />
      <div className="nx-glow v" aria-hidden />
      <div className="nx-hero-inner">
        <div className="nx-copy">
          {invited && p.invited ? (
            <Link className="nx-chip nx-chip-gift" href="/signup">
              <I.sparkle size={13} />
              {p.invited}
            </Link>
          ) : (
            <>
              {p.crumb && (
                <nav className="nx-crumbs nx-hero-crumbs" aria-label="Breadcrumb">
                  <Link href={p.crumb.href}>{p.crumb.section}</Link> <span aria-hidden>/</span> <span aria-current="page">{p.crumb.here}</span>
                </nav>
              )}
              <span className="nx-chip">
                <b aria-hidden />
                {p.kicker}
              </span>
            </>
          )}
          <h1 className="nx-h1">
            {p.h1} <em><Typewriter className="nx-tw" words={p.typed} /></em>
          </h1>
          <p className="nx-lead">{p.lead}</p>
          <div className="nx-cta">
            <Link prefetch={false} className="nx-btn primary" href={p.primary.href}>
              {p.primary.label} <span aria-hidden>→</span>
            </Link>
            <Link prefetch={p.secondary.href.startsWith("/go/") ? false : undefined} className="nx-btn" href={p.secondary.href}>
              <span aria-hidden>{p.secondary.icon ?? "▶"}</span> {p.secondary.label}
            </Link>
          </div>
          <div className="nx-who">
            <small>{p.pickTitle}</small>
            <div className="nx-picks">
              {p.picks.map((x, n) => (
                <Link
                  key={x.slug}
                  href={x.href}
                  className={`nx-pick ${x.slug === p.active || (!p.active && n === i && held) ? "on" : ""} ${!p.active && n === i ? "live" : ""}`}
                  onMouseEnter={() => show(n)}
                  onFocus={() => show(n)}
                  aria-current={x.slug === p.active ? "page" : undefined}
                >
                  <span className="ic" aria-hidden>
                    {x.icon}
                  </span>
                  {x.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="nx-stage" key={i}>
          <Shot slug={slug} card="request" alt={s.requestAlt} className="nx-req nx-float" eager={eager} />
          <Shot slug={slug} card="doc" alt={s.docAlt} className="nx-doc nx-float d2" eager={eager} />
          <span className="nx-live" aria-hidden>
            {s.signedNote}
          </span>
          <figure className="nx-shot nx-ai nx-float d3">
            <figcaption className="t">{p.labels.askAi}</figcaption>
            <ShotImg slug={slug} card="ai" alt={s.aiAlt} eager={eager} />
          </figure>
          <Shot slug={slug} card="extra" alt={s.extraAlt} className={`nx-toast nx-float ${wide ? "wide" : ""}`} eager={eager} />
        </div>
      </div>
      <div className="nx-proof">
        {p.proof.map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
    </section>
  );
}
