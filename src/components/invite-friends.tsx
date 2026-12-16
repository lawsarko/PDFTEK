"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/client/api";
import { I } from "./icons";
import { useToast } from "./toast";

type Stats = {
  guest: boolean;
  digest: boolean;
  link?: string;
  joined?: number;
  rewarded?: number;
  pending?: number;
  cap?: number;
  hours?: number;
  invitedBy?: string | null;
};

export function useReferrals() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    api<Stats>("/api/me/referrals")
      .then(setStats)
      .catch(() => setStats({ guest: true, digest: false }));
  }, []);
  return [stats, setStats] as const;
}

/** Settings → Invite friends: the person's link, ways to share it, and what they've earned. */
export function InviteFriends() {
  const toast = useToast();
  const [stats] = useReferrals();
  const [copied, setCopied] = useState(false);
  if (!stats) return <span className="spinner" />;
  if (stats.guest || !stats.link)
    return (
      <div className="card">
        <h3 style={{ fontSize: 16 }}>Invite friends</h3>
        <p className="muted small mt-8">Create a free account to get your invite link.</p>
        <Link className="btn btn-primary mt-12" href="/signup">
          Create free account
        </Link>
      </div>
    );
  const link = stats.link;
  const text = "I use pdftek for PDFs, e-signatures and collecting documents. Sign up with my link and we both get a free Day Pass:";
  const left = Math.max(0, (stats.cap ?? 0) - (stats.rewarded ?? 0));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };
  return (
    <div className="col gap-16">
      <div className="card ref-card">
        <div className="ref-glow" aria-hidden />
        <div className="eyebrow">Invite friends</div>
        <h3 className="ref-h">Give a Day Pass, get a Day Pass</h3>
        <p className="muted small">
          When a friend signs up with your link and confirms their email, you both get {stats.hours} hours of everything in Pro: unlimited tasks, Edit PDF,
          e-signatures and document requests. AI credits aren&apos;t included. Your link is also on the &quot;Sent with pdftek&quot; note people see when they sign or
          upload something you sent.
        </p>
        <div className="ref-link mt-12">
          <input className="input mono" readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Your invite link" />
          <button className="btn btn-primary" onClick={() => void copy()}>
            {copied ? <I.check size={14} /> : <I.copy size={14} />} {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <div className="row wrap gap-8 mt-12">
          <a className="btn btn-sm" href={`mailto:?subject=${encodeURIComponent("Try pdftek")}&body=${encodeURIComponent(`${text} ${link}`)}`}>
            <I.mail size={13} /> Email
          </a>
          <a className="btn btn-sm" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`}>
            <I.chat size={13} /> WhatsApp
          </a>
          <a className="btn btn-sm" target="_blank" rel="noopener" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`}>
            <I.share size={13} /> LinkedIn
          </a>
        </div>
        <div className="ref-stats mt-16">
          <div>
            <b>{stats.joined ?? 0}</b>
            <span>joined</span>
          </div>
          <div>
            <b>{stats.rewarded ?? 0}</b>
            <span>Day Passes earned</span>
          </div>
          <div>
            <b>{left}</b>
            <span>left to earn</span>
          </div>
        </div>
        {(stats.pending ?? 0) > 0 && (
          <p className="tiny faint mt-8">
            {stats.pending} {stats.pending === 1 ? "friend hasn't" : "friends haven't"} confirmed their email yet. Your pass starts when they do.
          </p>
        )}
        {stats.invitedBy && <p className="tiny faint mt-8">You joined from {stats.invitedBy}&apos;s invite.</p>}
      </div>
    </div>
  );
}

/** Profile → the weekly summary email switch. */
export function DigestSwitch() {
  const toast = useToast();
  const [stats, setStats] = useReferrals();
  if (!stats || stats.guest) return null;
  return (
    <div className="card">
      <h3 style={{ fontSize: 16 }}>Emails</h3>
      <label className="check mt-12">
        <input
          type="checkbox"
          checked={stats.digest}
          onChange={async (e) => {
            const on = e.target.checked;
            setStats({ ...stats, digest: on });
            try {
              await api("/api/me", { method: "PATCH", json: { digest: on } });
              toast(on ? "Weekly summary turned on" : "Weekly summary turned off", "success");
            } catch (err) {
              setStats({ ...stats, digest: !on });
              toast(errMsg(err), "error");
            }
          }}
        />
        <span>
          <b>Weekly summary</b>
          <span className="small muted" style={{ display: "block" }}>
            Every Monday: documents waiting for signatures, files received, requests coming due and payments collected. Only sent when there&apos;s something to report.
          </span>
        </span>
      </label>
    </div>
  );
}
