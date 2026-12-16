import "server-only";
import crypto from "node:crypto";
import { all, get, run } from "./db";
import { now } from "./ids";
import { appUrl, mailConfigured, sendMail } from "./mail";
import { todaySummary } from "./today";
import { formatMoney } from "./esign";

/**
 * The weekly summary email: every Monday, what's waiting for signatures, files that came in, requests
 * coming due and payments collected. Sent only when there's something to report, and one click
 * turns it off (Settings turns it back on).
 */
const DAY = 86_400_000;
/** Mondays from 13:00 UTC (morning in the Americas, afternoon in Europe). */
const SEND_DAY = 1;
const SEND_HOUR = 13;

export function digestToken(userId: string): string {
  const row = get<{ digest_token: string | null }>("SELECT digest_token FROM users WHERE id = ?", userId);
  if (row?.digest_token) return row.digest_token;
  const t = crypto.randomBytes(18).toString("base64url");
  run("UPDATE users SET digest_token = ? WHERE id = ? AND digest_token IS NULL", t, userId);
  return get<{ digest_token: string }>("SELECT digest_token FROM users WHERE id = ?", userId)!.digest_token;
}

export function unsubscribeUrl(userId: string) {
  return appUrl(`/api/digest/unsubscribe?t=${digestToken(userId)}`);
}

/** Turns the email off for whoever holds this link's key. */
export function unsubscribe(token: string): boolean {
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(token)) return false;
  const u = get<{ id: string }>("SELECT id FROM users WHERE digest_token = ?", token);
  if (!u) return false;
  run("UPDATE users SET digest_off = 1 WHERE id = ?", u.id);
  return true;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The lines of one person's summary, or null when there's nothing to say. */
export function digestFor(workspaceId: string): { lines: string[]; headline: string } | null {
  const s = todaySummary(workspaceId);
  const lines: string[] = [];
  if (s.waiting.count) {
    const names = s.waiting.items.map((i) => `“${i.title}”`).join(", ");
    lines.push(`Waiting for signatures: ${plural(s.waiting.count, "document")}${names ? `, including ${names}` : ""}.`);
  }
  if (s.received.count) {
    const from = s.received.items.map((i) => i.who).filter(Boolean).join(", ");
    lines.push(`Received this week: ${plural(s.received.count, "file")}${from ? ` from ${from}` : ""}.`);
  }
  if (s.due.count) {
    lines.push(`Due in the next 7 days: ${plural(s.due.count, "document request")}${s.due.next ? `. Next up: “${s.due.next.title}” from ${s.due.next.who}, due ${s.due.next.date}` : ""}.`);
  }
  if (s.paid.count) lines.push(`Collected this week: ${formatMoney(s.paid.cents, s.paid.currency)} from ${plural(s.paid.count, "payment")}.`);
  if (!lines.length) return null;
  const headline = s.waiting.count
    ? `${plural(s.waiting.count, "document")} waiting for signatures`
    : s.received.count
      ? `${plural(s.received.count, "file")} received this week`
      : s.due.count
        ? `${plural(s.due.count, "request")} due this week`
        : "Payments collected this week";
  return { lines, headline };
}

export function digestWindowOpen(t = now()) {
  // For trying the email out on a test server any day of the week.
  if (process.env.PDFTEK_DIGEST_ANYDAY === "1") return true;
  const d = new Date(t);
  return d.getUTCDay() === SEND_DAY && d.getUTCHours() >= SEND_HOUR;
}

/** Run by the scheduler; does nothing outside Monday's window or for people who already got this week's. */
export async function sendWeeklyDigests(opts: { force?: boolean } = {}) {
  if (!mailConfigured() || (!opts.force && !digestWindowOpen())) return 0;
  const t = now();
  const people = all<{ id: string; email: string; name: string }>(
    `SELECT id, email, name FROM users
      WHERE is_guest = 0 AND digest_off = 0 AND email_verified_at IS NOT NULL AND created_at < ?
        AND (digest_sent_at IS NULL OR digest_sent_at < ?)
      ORDER BY id LIMIT 200`,
    t - 2 * DAY,
    t - 6 * DAY,
  );
  let sent = 0;
  for (const p of people) {
    // Marked first, so a failure can't make it send twice.
    run("UPDATE users SET digest_sent_at = ? WHERE id = ?", t, p.id);
    const wid = get<{ workspace_id: string }>("SELECT workspace_id FROM memberships WHERE user_id = ? ORDER BY created_at LIMIT 1", p.id)?.workspace_id;
    if (!wid) continue;
    const d = digestFor(wid);
    if (!d) continue;
    const first = p.name.split(" ")[0] || "there";
    const r = await sendMail({
      to: p.email,
      subject: `Your week on pdftek: ${d.headline}`,
      heading: `Hi ${first}, here's your week`,
      paragraphs: [...d.lines, "Free checklist templates for your next request: " + appUrl("/templates")],
      cta: { label: "Open pdftek", url: appUrl(`/app/${wid}`) },
      footer: "Your weekly pdftek summary. It only comes when there's something to report.",
      unsubscribeUrl: unsubscribeUrl(p.id),
    }).catch(() => ({ delivered: false }));
    if (r.delivered) sent++;
  }
  return sent;
}
