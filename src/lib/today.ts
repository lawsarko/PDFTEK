import { all, get } from "./db";
import { now } from "./ids";

const DAY = 24 * 60 * 60 * 1000;

export type TodaySummary = {
  /** Sent for signature and not finished yet. */
  waiting: { count: number; items: { id: string; title: string; pending: number }[] };
  /** Files clients uploaded to document requests in the last 7 days. */
  received: { count: number; items: { id: string; title: string; who: string; at: number }[] };
  /** Open document requests due in the next 7 days (or already overdue). */
  due: { count: number; next: { id: string; title: string; who: string; date: string } | null };
  /** Payments collected (signing links and client invoices) in the last 7 days. */
  paid: { count: number; cents: number; currency: string };
};

/** What needs attention in a workspace: the workbench Home's "Today" strip. */
export function todaySummary(wid: string): TodaySummary {
  const t = now();
  const week = t - 7 * DAY;

  const waitingRows = all<{ id: string; title: string; pending: number }>(
    `SELECT r.id, r.title, (SELECT count(*) FROM signers s WHERE s.request_id = r.id AND s.status NOT IN ('signed', 'declined')) AS pending
       FROM signature_requests r WHERE r.workspace_id = ? AND r.status = 'sent' ORDER BY r.sent_at DESC LIMIT 50`,
    wid,
  );

  const received = all<{ id: string; title: string; who: string; at: number }>(
    `SELECT r.id, r.title, r.recipient_name AS who, max(i.uploaded_at) AS at
       FROM doc_request_items i JOIN doc_requests r ON r.id = i.request_id
      WHERE r.workspace_id = ? AND i.uploaded_at >= ?
      GROUP BY r.id ORDER BY at DESC LIMIT 50`,
    wid,
    week,
  );
  const receivedFiles = get<{ n: number }>(
    `SELECT count(*) AS n FROM doc_request_items i JOIN doc_requests r ON r.id = i.request_id WHERE r.workspace_id = ? AND i.uploaded_at >= ?`,
    wid,
    week,
  )?.n ?? 0;

  const horizon = new Date(t + 7 * DAY).toISOString().slice(0, 10);
  const due = all<{ id: string; title: string; who: string; date: string }>(
    `SELECT id, title, recipient_name AS who, due_date AS date FROM doc_requests
      WHERE workspace_id = ? AND status IN ('pending', 'viewed', 'in_progress') AND due_date IS NOT NULL AND due_date != '' AND due_date <= ?
        AND (expires_at IS NULL OR expires_at > ?)
      ORDER BY due_date ASC LIMIT 50`,
    wid,
    horizon,
    t,
  );

  const pays = [
    ...all<{ cents: number; currency: string }>(
      `SELECT s.payment_cents AS cents, coalesce(s.payment_currency, 'usd') AS currency FROM signers s JOIN signature_requests r ON r.id = s.request_id
        WHERE r.workspace_id = ? AND s.paid_at >= ? AND s.payment_cents > 0`,
      wid,
      week,
    ),
    ...all<{ cents: number; currency: string }>(
      `SELECT pay_cents AS cents, coalesce(pay_currency, 'usd') AS currency FROM client_files WHERE workspace_id = ? AND paid_at >= ? AND pay_cents > 0`,
      wid,
      week,
    ),
  ];
  // Mixed currencies are rare; show the one with the most payments.
  const byCur = new Map<string, { n: number; cents: number }>();
  for (const p of pays) {
    const c = byCur.get(p.currency.toLowerCase()) ?? { n: 0, cents: 0 };
    c.n++;
    c.cents += p.cents;
    byCur.set(p.currency.toLowerCase(), c);
  }
  const top = [...byCur.entries()].sort((a, b) => b[1].n - a[1].n)[0];

  return {
    waiting: { count: waitingRows.length, items: waitingRows.slice(0, 2) },
    received: { count: receivedFiles, items: received.slice(0, 2) },
    due: { count: due.length, next: due[0] ?? null },
    paid: { count: pays.length, cents: top?.[1].cents ?? 0, currency: top?.[0] ?? "usd" },
  };
}
