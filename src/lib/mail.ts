import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null | undefined;

function getTransport(): Transporter | null {
  if (transporter !== undefined) return transporter;
  transporter = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : null;
  return transporter;
}

export function appUrl(pathname = ""): string {
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return base + pathname;
}

export function mailConfigured() {
  return Boolean(process.env.SMTP_URL);
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendMail(opts: {
  to: string;
  subject: string;
  heading: string;
  paragraphs: string[];
  cta?: { label: string; url: string };
  /** Where replies go, e.g. the visitor who sent a contact message. */
  replyTo?: string;
  footer?: string;
  /** "Sent with pdftek" line under the footer (emails to people outside pdftek), linking here. */
  sentWith?: string;
  /** One-click "turn off these emails" link (also sent as a List-Unsubscribe header). */
  unsubscribeUrl?: string;
}): Promise<{ delivered: boolean; error?: string }> {
  const text = [
    opts.heading,
    "",
    ...opts.paragraphs,
    "",
    opts.cta ? `${opts.cta.label}: ${opts.cta.url}` : "",
    ...(opts.sentWith ? ["", `Sent with pdftek, free PDF tools and e-signatures: ${opts.sentWith}`] : []),
    ...(opts.unsubscribeUrl ? ["", `Turn off these emails: ${opts.unsubscribeUrl}`] : []),
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f3f0e8;font-family:Helvetica,Arial,sans-serif;color:#2b2a26">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;padding:32px">
<tr><td style="font-weight:700;font-size:15px;letter-spacing:.02em;color:#10151c">pdftek</td></tr>
<tr><td style="padding-top:20px;font-size:20px;font-weight:600;color:#10151c">${escape(opts.heading)}</td></tr>
${opts.paragraphs.map((p) => `<tr><td style="padding-top:12px;font-size:14px;line-height:1.6">${escape(p)}</td></tr>`).join("")}
${opts.cta ? `<tr><td style="padding-top:24px"><a href="${escape(opts.cta.url)}" style="background:#d98e2b;color:#1a1206;text-decoration:none;font-weight:600;padding:12px 18px;border-radius:7px;display:inline-block">${escape(opts.cta.label)}</a></td></tr>` : ""}
<tr><td style="padding-top:28px;font-size:12px;color:#8a8471">${escape(opts.footer ?? "Sent by pdftek on behalf of your team.")}</td></tr>
${opts.unsubscribeUrl ? `<tr><td style="padding-top:8px;font-size:12px;color:#8a8471"><a href="${escape(opts.unsubscribeUrl)}" style="color:#8a8471">Turn off these emails</a></td></tr>` : ""}
</table>
${opts.sentWith ? `<table width="560" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding-top:16px;font-size:12px;color:#8a8471">Sent with <a href="${escape(opts.sentWith)}" style="color:#d94a0b;font-weight:700;text-decoration:none">pdftek</a> &middot; free PDF tools, e-signatures and document requests</td></tr></table>` : ""}</td></tr></table></body></html>`;

  const t = getTransport();
  if (!t) {
    console.info(`[pdftek mail] (SMTP not configured) to=${opts.to} subject="${opts.subject}"\n${text}`);
    return { delivered: false, error: "Email isn't set up on this server (SMTP_URL)." };
  }
  try {
    await t.sendMail({
      from: process.env.MAIL_FROM || "pdftek <no-reply@pdftek.app>",
      to: opts.to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      text,
      html,
      headers: opts.unsubscribeUrl ? { "List-Unsubscribe": `<${opts.unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
    });
    return { delivered: true };
  } catch (err) {
    console.error("[pdftek mail] send failed", { to: opts.to, subject: opts.subject }, err);
    return { delivered: false, error: mailErrorText(err) };
  }
}

/** The email provider's reason for refusing a message, short enough to show the sender. */
function mailErrorText(err: unknown): string {
  const e = err as { response?: string; code?: string; message?: string };
  const raw = (e.response || e.message || e.code || "unknown error").replace(/\s+/g, " ").trim();
  return `The email provider refused the message: ${raw.slice(0, 240)}`;
}
