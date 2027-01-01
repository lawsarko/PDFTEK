import { json, route } from "@/lib/http";
import { requireMember } from "@/lib/auth";
import { todaySummary } from "@/lib/today";

type P = { params: Promise<{ wid: string }> };

/** Signatures waiting, uploads received, requests due soon and recent payments, for Home. */
export const GET = route<P>(async (_req, { params }) => {
  const { wid } = await params;
  await requireMember(wid);
  return json(todaySummary(wid));
});
