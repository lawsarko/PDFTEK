"use client";
import { I, Logo } from "./icons";

/**
 * "Sent with pdftek" on signing and upload pages. A quiet line while the person is busy; once they've
 * signed or uploaded, a small card that invites them to send their own. The link carries the
 * sender's invite code, so the sender gets a free Day Pass if this person signs up.
 */
export function SentWith({ href, done, kind }: { href?: string | null; done?: boolean; kind: "sign" | "request" }) {
  if (!href) return null;
  if (done)
    return (
      <a className="sw-card" href={href} target="_blank" rel="noopener">
        <span className="sw-mark">
          <Logo size={20} />
        </span>
        <span className="sw-txt">
          <b>{kind === "sign" ? "Need someone's signature?" : "Collecting documents from people?"}</b>
          <span>
            {kind === "sign"
              ? "Send your own documents for e-signature with pdftek. Free account, no card needed."
              : "pdftek sends secure upload links with automatic reminders. Free account, no card needed."}
          </span>
        </span>
        <span className="sw-go" aria-hidden>
          <I.right size={16} />
        </span>
      </a>
    );
  return (
    <a className="sw-line" href={href} target="_blank" rel="noopener">
      <span>Sent with</span> <b>pdftek</b> <span className="sw-dot">·</span> <span className="sw-cta">Send your own, free</span>
    </a>
  );
}
