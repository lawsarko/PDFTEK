"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, errMsg } from "@/lib/client/api";
import { I } from "@/components/icons";
import { Modal } from "@/components/modal";
import { notifyPaywall } from "@/components/paywall";
import { useToast } from "@/components/toast";
import { STARTERS, STARTER_AUDIENCES, type Starter, type StarterAudience } from "@/lib/esign-starters";

/* Ready-made e-signature templates: pdftek's document templates with roles and fields already set up. */

type Made<T> = { template: T; documentId: string };
const BEST: Record<Starter["best"][number], string> = { send: "Send", bulk: "Bulk send", link: "Signing link" };

export function StarterGallery<T extends { id: string }>({
  wid,
  member,
  compact,
  focus,
  onMade,
}: {
  wid: string;
  member: boolean;
  compact?: boolean;
  /** Opens this template's set-up straight away (from /go/esign-starter?t=…). */
  focus?: string | null;
  onMade: (made: Made<T>, starter: Starter) => void;
}) {
  const [aud, setAud] = useState<StarterAudience | "all">("all");
  const [open, setOpen] = useState<Starter | null>(null);
  const [expanded, setExpanded] = useState(!compact);
  const shown = useMemo(() => STARTERS.filter((s) => aud === "all" || s.audience === aud), [aud]);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !focus) return;
    const s = STARTERS.find((x) => x.slug === focus);
    if (s) {
      done.current = true;
      setExpanded(true);
      if (member) setOpen(s);
      else notifyPaywall({ code: "membership_required", message: "Templates need a Day Pass, Pro or Team." });
    }
  }, [focus, member]);

  const pick = (s: Starter) => {
    if (!member) return notifyPaywall({ code: "membership_required", message: "Templates need a Day Pass, Pro or Team." });
    setOpen(s);
  };

  return (
    <section className="st-gallery" aria-labelledby="st-h">
      <div className="st-head">
        <div>
          <b id="st-h">
            <I.sparkle size={14} /> Ready-made templates
          </b>
          <p className="small muted">Signature, name and date fields already placed for every signer. Fill in your details, then send, bulk send or share a link.</p>
        </div>
        {compact && (
          <button className="btn btn-sm" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
            {expanded ? "Hide" : `Show all ${STARTERS.length}`}
          </button>
        )}
      </div>
      {expanded && (
        <>
          <div className="st-filters" role="group" aria-label="Who it's for">
            {[{ key: "all" as const, label: "All" }, ...STARTER_AUDIENCES].map((a) => (
              <button key={a.key} className={`chip ${aud === a.key ? "on" : ""}`} aria-pressed={aud === a.key} onClick={() => setAud(a.key)}>
                {a.label}
              </button>
            ))}
          </div>
          <div className="st-grid">
            {shown.map((s) => (
              <button key={s.slug} className="st-card" onClick={() => pick(s)}>
                <span className="st-pv">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/forms/previews/${s.slug}-1.jpg`} alt="" loading="lazy" />
                </span>
                <span className="st-body">
                  <b>{s.name}</b>
                  <span className="tiny muted">{s.who}</span>
                  <span className="st-best">
                    {s.best.map((b) => (
                      <span key={b} className="chip">
                        {BEST[b]}
                      </span>
                    ))}
                  </span>
                  <span className="st-use">
                    Use this template <I.right size={12} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {open && (
        <StarterModal<T>
          wid={wid}
          s={open}
          onClose={() => setOpen(null)}
          onMade={(m) => {
            setOpen(null);
            onMade(m, open);
          }}
        />
      )}
    </section>
  );
}

function StarterModal<T>({ wid, s, onClose, onMade }: { wid: string; s: Starter; onClose: () => void; onMade: (m: Made<T>) => void }) {
  const toast = useToast();
  const [optional, setOptional] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const make = async () => {
    setBusy(true);
    try {
      const r = await api<Made<T>>(`/api/workspaces/${wid}/sign-templates/starter`, { method: "POST", json: { slug: s.slug, optional } });
      onMade(r);
    } catch (e) {
      toast(errMsg(e), "error");
      setBusy(false);
    }
  };
  return (
    <Modal
      title={`${s.name} template`}
      onClose={onClose}
      footer={
        <>
          <Link className="btn" href={`/templates/${s.slug}`} target="_blank">
            Preview the document
          </Link>
          <button className="btn btn-primary" disabled={busy} onClick={() => void make()}>
            {busy ? <span className="spinner" /> : <I.plus size={14} />} Add to my templates
          </button>
        </>
      }
    >
      <div className="st-modal">
        <span className="st-pv lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/forms/previews/${s.slug}-1.jpg`} alt={`First page of the ${s.name.toLowerCase()}`} />
        </span>
        <div className="col gap-12">
          <div>
            <div className="tiny muted" style={{ textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6 }}>
              Signers
            </div>
            <div className="col gap-6">
              {s.roles.map((r) =>
                r.optional ? (
                  <label key={r.key} className="st-role opt">
                    <input type="checkbox" checked={optional.includes(r.key)} onChange={(e) => setOptional(e.target.checked ? [...optional, r.key] : optional.filter((k) => k !== r.key))} />
                    <span>
                      <b>{r.label}</b> <span className="tiny muted">optional</span>
                    </span>
                  </label>
                ) : (
                  <div key={r.key} className="st-role">
                    <I.check size={13} />
                    <span>
                      <b>{r.label}</b> {r.me && <span className="tiny muted">· you, filled in for you</span>}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>
          <ol className="es-steps small">
            <li>We add the document and the template to your workspace, with every signature, name and date field placed.</li>
            {s.fillFirst && <li>Fill in your details (names, amounts, dates) in Fill form. Saving updates the template.</li>}
            <li>Send it to one person, bulk send it to a list, or share a signing link.</li>
          </ol>
          {s.sequential && <div className="tiny muted">Signed in order: you sign first, then the others.</div>}
        </div>
      </div>
    </Modal>
  );
}

/** Shown after a ready-made template is added: what to do next. */
export function StarterNext({ wid, starter, documentId, templateId, onSend, onClose }: { wid: string; starter: Starter; documentId: string; templateId: string; onSend: () => void; onClose: () => void }) {
  return (
    <Modal title="Your template is ready" onClose={onClose}>
      <div className="col gap-12">
        <p className="small muted" style={{ margin: 0 }}>
          <b style={{ color: "var(--text-hi)" }}>{starter.name}</b> is in your templates, with fields placed for {starter.roles.filter((r) => !r.optional).map((r) => r.label).join(" and ")}.
        </p>
        <div className="st-next">
          {starter.fillFirst && (
            <Link className="st-next-item primary" href={`/app/${wid}/fill/${documentId}?template=${templateId}`}>
              <I.form size={18} />
              <span>
                <b>Fill in your details</b>
                <small>Recommended. Names, amounts and dates, in Fill form.</small>
              </span>
            </Link>
          )}
          <Link className="st-next-item" href={`/app/${wid}/send/${documentId}?template=${templateId}`}>
            <I.edit size={18} />
            <span>
              <b>Review roles and fields</b>
              <small>Rename a role, move a field or add one.</small>
            </span>
          </Link>
          <button className="st-next-item" onClick={onSend}>
            <I.sign size={18} />
            <span>
              <b>Send it now</b>
              <small>To one person, or bulk send and signing links from the card.</small>
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
