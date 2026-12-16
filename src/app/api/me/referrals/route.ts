import { get } from "@/lib/db";
import { json, route } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { referralStats } from "@/lib/referrals";

/** The invite-a-friend card and the weekly email switch in Settings. */
export const GET = route(async () => {
  const user = await requireUser();
  const digestOff = get<{ digest_off: number }>("SELECT digest_off FROM users WHERE id = ?", user.id)?.digest_off ?? 0;
  if (user.is_guest) return json({ guest: true, digest: false });
  return json({ ...referralStats(user.id), guest: false, digest: !digestOff });
});
