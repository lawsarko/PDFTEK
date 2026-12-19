import "server-only";
import crypto from "node:crypto";
import { all, get, insert, run, tx } from "./db";
import { id, now } from "./ids";
import { appUrl, mailConfigured, sendMail } from "./mail";

/**
 * Invite a friend. Everyone has a link (pdftek.com/?ref=code); "Sent with pdftek" on signing and
 * upload pages carries the sender's code too. When someone who arrived that way signs up and
 * confirms their email, both people get a free Day Pass (24 hours of everything in Pro, AI credits
 * not included, so it costs nothing to hand out). A person can earn at most REFERRAL_CAP passes,
 * so throwaway accounts can't farm them.
 */
export const REF_COOKIE = "pdftek_ref";
export const REFERRAL_CAP = 10;
export const REFERRAL_PASS_HOURS = 24;
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export const isRefCode = (code: string | null | undefined): code is string => Boolean(code && /^[a-z0-9]{6,12}$/.test(code));

/** A person's invite code, made the first time it's asked for. Guests have none. */
export function refCodeFor(userId: string): string | null {
  const u = get<{ ref_code: string | null; is_guest: number }>("SELECT ref_code, is_guest FROM users WHERE id = ?", userId);
  if (!u || u.is_guest) return null;
  if (u.ref_code) return u.ref_code;
  for (let i = 0; i < 6; i++) {
    const code = Array.from(crypto.randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join("");
    if (get("SELECT 1 FROM users WHERE ref_code = ?", code)) continue;
    run("UPDATE users SET ref_code = ? WHERE id = ? AND ref_code IS NULL", code, userId);
    return get<{ ref_code: string }>("SELECT ref_code FROM users WHERE id = ?", userId)?.ref_code ?? null;
  }
  return null;
}

/** Link to pdftek's homepage with the person's code, for "Sent with pdftek" and the invite card. */
export function refLink(userId: string | null | undefined, source?: string): string {
  const code = userId ? refCodeFor(userId) : null;
  const q = new URLSearchParams();
  if (code) q.set("ref", code);
  if (source) q.set("utm_source", source);
  const s = q.toString();
  return appUrl(`/${s ? `?${s}` : ""}`);
}

/** Records that a new account came from someone's invite. Never the person themselves, and only once. */
export function claimReferral(userId: string, code: string | null | undefined, source?: string): boolean {
  if (!isRefCode(code)) return false;
  const referrer = get<{ id: string; email: string }>("SELECT id, email FROM users WHERE ref_code = ? AND is_guest = 0", code);
  const me = get<{ email: string; is_guest: number }>("SELECT email, is_guest FROM users WHERE id = ?", userId);
  if (!referrer || !me || me.is_guest || referrer.id === userId || referrer.email === me.email) return false;
  if (get("SELECT 1 FROM referrals WHERE referee_id = ?", userId)) return false;
  // Someone who invited this person can't in turn be "invited" by them (no swapping codes back and forth).
  if (get("SELECT 1 FROM referrals WHERE referrer_id = ? AND referee_id = ?", userId, referrer.id)) return false;
  insert("referrals", { id: id("ref_"), referrer_id: referrer.id, referee_id: userId, source: source ?? null, created_at: now() });
  return true;
}

/** Reads the invite cookie set when the visitor first opened a ?ref= link (in a route handler). */
export async function claimReferralFromCookie(userId: string) {
  try {
    const { cookies } = await import("next/headers");
    const jar = await cookies();
    const raw = jar.get(REF_COOKIE)?.value ?? "";
    const [code, source] = raw.split(".");
    if (claimReferral(userId, code, source)) jar.delete(REF_COOKIE);
  } catch (err) {
    console.error("[pdftek] referral claim failed", err);
  }
}

function addPass(userId: string): number | null {
  const ws = get<{ id: string; pass_until: number | null }>(
    `SELECT w.id, w.pass_until FROM memberships m JOIN workspaces w ON w.id = m.workspace_id
      WHERE m.user_id = ? AND m.role = 'owner' ORDER BY m.created_at LIMIT 1`,
    userId,
  );
  if (!ws) return null;
  const until = Math.max(now(), ws.pass_until ?? 0) + REFERRAL_PASS_HOURS * 3_600_000;
  run("UPDATE workspaces SET pass_until = ? WHERE id = ?", until, ws.id);
  return until;
}

const when = (t: number) => new Date(t).toUTCString().replace(/:\d\d GMT$/, " UTC");

/** Hands out Day Passes once invited people have confirmed their email. Run by the scheduler. */
export async function grantReferralRewards() {
  const mustVerify = mailConfigured();
  const due = all<{ id: string; referrer_id: string; referee_id: string; referee_name: string }>(
    `SELECT r.id, r.referrer_id, r.referee_id, u.name AS referee_name FROM referrals r JOIN users u ON u.id = r.referee_id
      WHERE r.rewarded_at IS NULL AND u.is_guest = 0 ${mustVerify ? "AND u.email_verified_at IS NOT NULL" : ""}
      ORDER BY r.created_at LIMIT 100`,
  );
  for (const r of due) {
    const mail: { to: string; name: string; until: number; friend: string; left: number }[] = [];
    tx(() => {
      // Claimed by another run in the meantime.
      if (get("SELECT 1 FROM referrals WHERE id = ? AND rewarded_at IS NOT NULL", r.id)) return;
      const earned = get<{ n: number }>("SELECT count(*) AS n FROM referrals WHERE referrer_id = ? AND outcome = 'rewarded'", r.referrer_id)?.n ?? 0;
      const capped = earned >= REFERRAL_CAP;
      addPass(r.referee_id);
      const mineUntil = capped ? null : addPass(r.referrer_id);
      run("UPDATE referrals SET rewarded_at = ?, outcome = ? WHERE id = ?", now(), capped ? "capped" : "rewarded", r.id);
      const referrer = get<{ email: string; name: string }>("SELECT email, name FROM users WHERE id = ?", r.referrer_id);
      if (referrer && mineUntil) mail.push({ to: referrer.email, name: referrer.name, until: mineUntil, friend: r.referee_name, left: REFERRAL_CAP - earned - 1 });
    });
    for (const m of mail) {
      await sendMail({
        to: m.to,
        subject: `${m.friend} joined pdftek: your free Day Pass is on`,
        heading: "You earned a free Day Pass",
        paragraphs: [
          `${m.friend} signed up from your invite and confirmed their email, so you both get 24 hours of everything in Pro: unlimited tasks, Edit PDF, e-signatures and document requests.`,
          `Your pass is active until ${when(m.until)}.`,
          m.left > 0 ? `You can earn ${m.left} more. Share your invite link from Settings in pdftek.` : "That was your last invite reward. Thanks for spreading the word!",
        ],
        cta: { label: "Open pdftek", url: appUrl("/app") },
        footer: "You're getting this because someone joined pdftek from your invite.",
      }).catch(() => {});
    }
  }
}

export type ReferralStats = { link: string; code: string | null; joined: number; rewarded: number; pending: number; cap: number; hours: number; invitedBy: string | null };

export function referralStats(userId: string): ReferralStats {
  const code = refCodeFor(userId);
  const rows = all<{ outcome: string | null }>("SELECT outcome FROM referrals WHERE referrer_id = ?", userId);
  const by = get<{ name: string }>("SELECT u.name FROM referrals r JOIN users u ON u.id = r.referrer_id WHERE r.referee_id = ?", userId);
  return {
    link: refLink(userId),
    code,
    joined: rows.length,
    rewarded: rows.filter((r) => r.outcome === "rewarded").length,
    pending: rows.filter((r) => !r.outcome).length,
    cap: REFERRAL_CAP,
    hours: REFERRAL_PASS_HOURS,
    invitedBy: by?.name ?? null,
  };
}
