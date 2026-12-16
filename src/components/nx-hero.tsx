"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Stage } from "@/lib/audiences";
import { I } from "./icons";

const WORK_BY_AUDIENCE: Record<string, string> = { landlords: "landlord", freelancers: "freelancer", accountants: "accountant", "small-business": "small-business" };

/** Text is translated on the server and passed in, so the hero arrives in the page's language. */
export type NxPick = { slug: string; icon: string; label: string; href: string; stage: Stage };

type Props = {
  kicker: string;
  h1: string;
  emphasis: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  pickTitle: string;
  picks: NxPick[];
  /** The audience page being shown, if any: its button stays selected and its stage never rotates away. */
  active?: string;
  /** Freezes the stage on the active audience (audience pages). */
  fixed?: boolean;
  proof: string[];
  labels: { askAi: string; progress: string };
  /** Shown in place of the kicker to visitors who came from a friend's invite link. */
  invited?: string;
};

/**
 * The dark homepage hero: copy and an "I'm a…" picker on the left, a live-looking product scene on the
 * right (a document request filling up, a lease being signed, an AI answer and a payment). On the
 * homepage the scene rotates through the audiences; hovering a button shows that one.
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
  const done = s.items.filter((x) => x.done).length;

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
            <span className="nx-chip">
              <b aria-hidden />
              {p.kicker}
            </span>
          )}
          <h1 className="nx-h1">
            {p.h1} <em>{p.emphasis}</em>
          </h1>
          <p className="nx-lead">{p.lead}</p>
          <div className="nx-cta">
            <Link prefetch={false} className="nx-btn primary" href={p.primary.href}>
              {p.primary.label} <span aria-hidden>→</span>
            </Link>
            <Link className="nx-btn" href={p.secondary.href}>
              <span aria-hidden>▶</span> {p.secondary.label}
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

        <div className="nx-stage" aria-hidden key={i}>
          <div className="nx-glass nx-req nx-float">
            <div className="hd">
              <div>
                <h4>{s.title}</h4>
                <div className="meta">{s.metaLine}</div>
              </div>
              <span className="nx-pill">
                {done} / {s.items.length}
              </span>
            </div>
            <div className="items">
              {s.items.map((it) => (
                <div key={it.label} className={`it ${it.done ? "done" : "wait"}`}>
                  <span className="ck">{it.done ? "✓" : ""}</span>
                  <span className="lb">{it.label}</span>
                  <span className="r">{it.note}</span>
                </div>
              ))}
            </div>
            <div className="bar" title={p.labels.progress}>
              <i style={{ width: `${(done / s.items.length) * 100}%` }} />
            </div>
          </div>
          <div className="nx-glass nx-doc nx-float d2">
            <h5>{s.docTitle}</h5>
            {[1, 1, 0, 1, 1, 0, 1, 0].map((full, n) => (
              <div key={n} className={`ln ${full ? "" : "s"}`} />
            ))}
            <div className="sig">
              <svg width="160" height="40" viewBox="0 0 160 40">
                <path d="M4 30 C 20 4, 30 36, 44 18 S 70 6, 78 26 S 104 34, 118 12 S 140 20, 156 16" />
              </svg>
              {s.signerLabel}
            </div>
          </div>
          <span className="nx-live">{s.signedNote}</span>
          <div className="nx-glass nx-ai nx-float d3">
            <div className="t">{p.labels.askAi}</div>
            <p className="q">{s.aiQuestion}</p>
            <p>{s.aiAnswer}</p>
          </div>
          <div className="nx-glass nx-toast nx-float">
            <span className="ic">{s.toastIcon}</span>
            <div>
              <b>{s.toastTitle}</b>
              <span>{s.toastNote}</span>
            </div>
          </div>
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
