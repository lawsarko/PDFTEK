"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PRODUCTS, EXTRA_TASK_CREDITS, FREE_LIMITS, TRIAL_DAYS, type Entitlements, type ProductId, usd } from "@/lib/plans";
import { I } from "./icons";
import { stripLocale } from "@/lib/i18n/locales";
import { Modal } from "./modal";
import { useToast } from "./toast";

/** Error codes from the API that mean "this needs a purchase". */
export const PAYWALL_CODES = new Set(["limit_reached", "membership_required", "credits_required", "file_too_large", "batch_limit", "seat_limit"]);

type Reason = { code: string; message: string } | { code: "browse"; message?: string };

/** Opens the paywall from anywhere (the API client calls this on a 402). */
export function notifyPaywall(reason: Reason) {
  if (typeof window === "undefined") return;
  (window as unknown as { __pdftekPaywall?: string }).__pdftekPaywall = reason.message;
  window.dispatchEvent(new CustomEvent("pdftek:paywall", { detail: reason }));
}

/** Opens "save your purchase" (create an account) for guests who paid. */
export function openSaveAccount() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("pdftek:save-account"));
}

/** Tells usage meters to refresh after a task ran or a purchase completed. */
export function notifyUsage() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("pdftek:usage"));
}

/** Days left until a time, rounded up (a trial ending later today still shows 1). */
export const daysLeft = (until: number) => Math.max(1, Math.ceil((until - Date.now()) / 86_400_000));

export async function startCheckout(product: ProductId, workspaceId?: string) {
  const res = await fetch("/api/billing/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ product, workspaceId, returnTo: window.location.pathname + window.location.search.replace(/[?&]purchased=[^&]*/, "") }),
  });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; code?: string };
  if (data.code === "account_required") {
    // Sign up (or sign in) first, then come back here and continue to checkout automatically.
    const here = new URL(window.location.href);
    here.searchParams.delete("purchased");
    here.searchParams.set("buy", product);
    const path = window.location.pathname;
    const prefix = path.slice(0, path.length - stripLocale(path).length);
    window.location.href = `${prefix}/signup?plan=${product}&next=${encodeURIComponent(here.pathname + here.search)}`;
    return;
  }
  if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout couldn't start. Try again.");
  window.location.href = data.url;
}

/** After signing up for a subscription, continue to its checkout (the ?buy= left by startCheckout). */
function useResumeCheckout(onError: (msg: string) => void) {
  useEffect(() => {
    const url = new URL(window.location.href);
    const buy = url.searchParams.get("buy") as ProductId | null;
    if (!buy || !(buy in PRODUCTS)) return;
    url.searchParams.delete("buy");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    const wid = window.location.pathname.match(/^\/app\/(ws_[^/]+)/)?.[1];
    startCheckout(buy, wid).catch((e) => onError(e instanceof Error ? e.message : "Checkout couldn't start. Try again."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const PURCHASED: Record<string, string> = {
  pass: "Day Pass active: everything is unlocked for 24 hours.",
  pro_trial: "Your free Pro trial has started. Everything is unlocked; you won't be charged until it ends.",
  pro_month: "Welcome to pdftek Pro! Unlimited tasks, editing, e-signatures and 400 AI credits are ready.",
  pro_year: "Welcome to pdftek Pro! Unlimited tasks, editing, e-signatures and 400 AI credits are ready.",
  team_month: "Welcome to pdftek Team! Invite your teammates from the account menu → Members.",
  team_year: "Welcome to pdftek Team! Invite your teammates from the account menu → Members.",
  credits_250: "250 credits added.",
  credits_900: "900 credits added.",
  credits_3000: "3,000 credits added.",
};

/** Mounted once in the root layout: shows the upgrade modal and confirms purchases. */
export function PaywallHost() {
  const toast = useToast();
  const [reason, setReason] = useState<Reason | null>(null);
  const [busy, setBusy] = useState<ProductId | null>(null);
  const [wid, setWid] = useState<string | undefined>();
  const [save, setSave] = useState<{ email: string | null } | null>(null);
  const [ent, setEnt] = useState<Entitlements | null>(null);
  useResumeCheckout((msg) => toast(msg, "error"));

  // Guests who paid are asked to create an account right away, so the purchase isn't tied to one browser.
  const offerSave = useCallback(async (force = false) => {
    const w = window.location.pathname.match(/\/app\/(ws_[^/?#]+)/)?.[1];
    if (!w) return;
    const e = (await fetch(`/api/workspaces/${w}/usage`).then((r) => (r.ok ? r.json() : null)).catch(() => null)) as Entitlements | null;
    if (e?.guest && (force || e.membership || e.credits > 0)) setSave({ email: e.purchaseEmail });
  }, []);

  useEffect(() => {
    const onSave = () => void offerSave(true);
    window.addEventListener("pdftek:save-account", onSave);
    return () => window.removeEventListener("pdftek:save-account", onSave);
  }, [offerSave]);

  useEffect(() => {
    const open = (e: Event) => {
      setReason((e as CustomEvent<Reason>).detail);
      const w = window.location.pathname.match(/\/app\/(ws_[^/?#]+)/)?.[1];
      setWid(w);
      // Whether to offer the free trial (accounts that haven't had one) or an account (guests).
      setEnt(null);
      if (w) void fetch(`/api/workspaces/${w}/usage`).then((r) => (r.ok ? r.json() : null)).then(setEnt).catch(() => {});
      else {
        // A website page (e.g. a document maker): look up the visitor's own workspace. Visitors
        // without a session are offered the trial too (they create an account on the way).
        void fetch("/api/me")
          .then((r) => (r.ok ? r.json() : null))
          .then(async (me: { workspaces?: { id: string }[] } | null) => {
            const id = me?.workspaces?.[0]?.id;
            if (!id) return setEnt({ guest: true, membership: false, trialAvailable: true } as Entitlements);
            setWid(id);
            const e = await fetch(`/api/workspaces/${id}/usage`).then((r) => (r.ok ? r.json() : null));
            if (e) setEnt(e);
          })
          .catch(() => {});
      }
    };
    window.addEventListener("pdftek:paywall", open);
    const url = new URL(window.location.href);
    const bought = url.searchParams.get("purchased");
    const restored = url.searchParams.get("save");
    const verified = url.searchParams.get("verified");
    if (verified === "1") {
      toast("Email confirmed. Thanks!", "success");
      url.searchParams.delete("verified");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    if (bought || restored) {
      if (bought) toast(PURCHASED[bought] ?? "Thanks for your purchase!", "success");
      else toast("Welcome back! Your purchase is restored.", "success");
      for (const k of ["purchased", "save", "order", "paid", "new"]) url.searchParams.delete(k);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      notifyUsage();
      void offerSave(Boolean(restored));
    }
    return () => window.removeEventListener("pdftek:paywall", open);
  }, [toast, offerSave]);

  const buy = useCallback(
    async (p: ProductId) => {
      setBusy(p);
      try {
        await startCheckout(p, wid);
      } catch (e) {
        toast(e instanceof Error ? e.message : "Checkout failed.", "error");
        setBusy(null);
      }
    },
    [toast, wid],
  );

  if (save) return <SaveAccountModal email={save.email} onClose={() => setSave(null)} />;
  if (!reason) return null;
  const code = reason.code;
  const ai = code === "credits_required";
  const seats = code === "seat_limit";
  const title = ai
    ? "Get AI credits"
    : seats
      ? "Add more people with Team"
    : code === "limit_reached"
      ? "You've reached today's free limit"
      : code === "membership_required"
        ? "Unlock this with a Day Pass or Pro"
        : code === "browse"
          ? "pdftek plans"
          : "This file needs a Day Pass or Pro";

  const options: { id: ProductId; badge?: string; sub: string }[] = seats
    ? [{ id: "team_month", badge: "Unlimited people", sub: "Everything in Pro for your whole team, plus 1,500 AI credits a month" }]
    : ai
    ? [
        { id: "credits_250", sub: "About 10–20 questions on a typical contract" },
        { id: "credits_900", badge: "Best value", sub: "Never expire" },
        { id: "pro_month", sub: "Includes 400 credits every month, plus every Pro tool" },
      ]
    : [
        { id: "pass", badge: "No subscription", sub: "Everything unlocked for 24 hours + 50 AI credits" },
        { id: "pro_month", badge: "Most popular", sub: "Unlimited tasks, Edit PDF, Read PDF, e-sign + 400 AI credits/mo" },
        ...(code === "limit_reached" ? [{ id: "credits_250" as ProductId, sub: `Pay per task: ${EXTRA_TASK_CREDITS} credits each (≈125 tasks), never expire` }] : [{ id: "pro_year" as ProductId, sub: "Pro billed yearly: 2 months free" }]),
      ];

  return (
    <Modal title={title} onClose={() => { setReason(null); setBusy(null); }}>
      <div className="col gap-12">
        {reason.message && <p className="muted" style={{ margin: 0 }}>{reason.message}</p>}
        {!seats && ent && !ent.membership && (ent.trialAvailable || ent.guest) && (
          <div className="trial-offer">
            <span className="grow">
              <b>Try Pro free for {TRIAL_DAYS} days</b>
              <span className="tiny muted" style={{ display: "block" }}>
                Then {usd(PRODUCTS.pro_trial.cents)}/month. Cancel anytime before the trial ends and you won&apos;t be charged.
              </span>
            </span>
            <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => buy("pro_trial")}>
              {busy === "pro_trial" && <span className="spinner" />} Start free trial
            </button>
          </div>
        )}
        <div className="col gap-8">
          {options.map((o) => {
            const p = PRODUCTS[o.id];
            return (
              <button key={o.id} className={`plan-option ${o.badge === "Most popular" || ((ai || seats) && o.badge) ? "featured" : ""}`} onClick={() => buy(o.id)} disabled={!!busy}>
                <span className="grow" style={{ textAlign: "left" }}>
                  <span className="row" style={{ gap: 8 }}>
                    <b>{p.name.replace("pdftek ", "")}</b>
                    {o.badge && <span className="badge badge-warn">{o.badge}</span>}
                  </span>
                  <span className="tiny muted">{o.sub}</span>
                </span>
                <span className="plan-price">
                  {busy === o.id ? <span className="spinner" /> : usd(p.cents)}
                  {p.interval && <span className="tiny muted">/{p.interval === "month" ? "mo" : "yr"}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <div className="row between tiny muted wrap" style={{ gap: 8 }}>
          <span>
            <I.lock size={11} /> Secure checkout by Stripe · no account needed · cancel anytime
          </span>
          <Link href="/pricing" onClick={() => setReason(null)}>Compare all plans →</Link>
        </div>
        {code === "limit_reached" && (
          <p className="tiny faint" style={{ margin: 0 }}>
            Free limits reset every day at midnight UTC ({FREE_LIMITS.guest.tasksPerDay} tasks without an account, {FREE_LIMITS.free.tasksPerDay} with a free account).
          </p>
        )}
      </div>
    </Modal>
  );
}

/** The workspace's plan, tasks and AI credits, kept fresh after every task and once a minute. */
export function useUsage(wid: string) {
  const [e, setE] = useState<Entitlements | null>(null);
  const load = useCallback(() => {
    fetch(`/api/workspaces/${wid}/usage`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setE)
      .catch(() => {});
  }, [wid]);
  useEffect(() => {
    load();
    window.addEventListener("pdftek:usage", load);
    const t = setInterval(load, 60_000);
    return () => {
      window.removeEventListener("pdftek:usage", load);
      clearInterval(t);
    };
  }, [load]);
  return e;
}

/** "Pro", "Day Pass · 5h left", "2 of 3 free tasks left"… */
export function planLabel(e: Entitlements) {
  const hours = e.passUntil ? Math.max(1, Math.round((e.passUntil - Date.now()) / 3_600_000)) : 0;
  return e.tier === "admin"
    ? "Admin"
    : e.tier === "team"
      ? "Team"
      : e.tier === "pro"
        ? e.trialEndsAt
          ? `Pro trial · ${daysLeft(e.trialEndsAt)}d left`
          : "Pro"
        : e.tier === "pass"
          ? `Day Pass · ${hours}h left`
          : `${Math.max(0, (e.taskLimit ?? 0) - e.tasksToday)} of ${e.taskLimit} free tasks left`;
}

export const openPlans = (e: Entitlements | null) =>
  notifyPaywall({ code: "browse", message: e?.membership ? undefined : "Free tools stay free. Upgrade only when you need more." });

/** Compact plan / usage / credits indicator for the app header. */
export function UsageMeter({ wid }: { wid: string }) {
  const e = useUsage(wid);
  if (!e) return null;
  const credits = e.credits + e.allowance;
  const low = !e.membership && e.taskLimit !== null && e.tasksToday >= e.taskLimit * 0.7;
  return (
    <button className={`usage-meter ${e.membership ? "paid" : ""} ${low ? "low" : ""}`} onClick={() => openPlans(e)} title="Plan and credits">
      <span>{planLabel(e)}</span>
      {(credits > 0 || e.tier !== "guest") && (
        <span className="usage-credits">
          <I.sparkle size={11} /> {credits.toLocaleString()}
        </span>
      )}
      {!e.membership && <span className="usage-upgrade">Upgrade</span>}
    </button>
  );
}

/** The plan and credits as a card (the workbench's left navigation). */
export function UsageCard({ wid }: { wid: string }) {
  const e = useUsage(wid);
  if (!e) return null;
  const credits = e.credits + e.allowance;
  const used = e.taskLimit ? Math.min(1, e.tasksToday / e.taskLimit) : null;
  return (
    <div className="wb-credits">
      <b>{planLabel(e)}</b>
      {used !== null && (
        <div className="wb-bar" aria-hidden>
          <i style={{ width: `${Math.round(used * 100)}%` }} />
        </div>
      )}
      <div className="wb-credits-row">
        <span>
          <I.sparkle size={12} /> {credits.toLocaleString()} AI credits
        </span>
        <button className="link-btn" onClick={() => openPlans(e)}>
          {e.membership ? "Top up" : "Upgrade"}
        </button>
      </div>
    </div>
  );
}

/** Turns a guest (who has paid) into a real account in one step; the purchase and files come along. */
function SaveAccountModal({ email: initialEmail, onClose }: { email: string | null; onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail ?? "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exists, setExists] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name.trim() || email.split("@")[0], email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      window.location.reload();
      return;
    }
    setBusy(false);
    setExists(res.status === 409);
    setError(data.error ?? "Couldn't create the account. Try again.");
  };

  return (
    <Modal title="Save your purchase to an account" onClose={onClose}>
      <form className="col gap-12" onSubmit={submit}>
        <p className="small muted" style={{ margin: 0 }}>
          Right now your plan and credits live in this browser only. Create a free account to keep them and use them on any device. Your files come along too.
        </p>
        <div className="field">
          <label htmlFor="sa-name">Your name</label>
          <input id="sa-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="sa-email">Email</label>
          <input id="sa-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="sa-pw">Choose a password</label>
          <input id="sa-pw" className="input" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <span className="tiny faint">At least 8 characters.</span>
        </div>
        {error && (
          <div className="error-text">
            {error}
            {exists && (
              <>
                {" "}
                <Link href="/login">Sign in</Link> and your purchase will move into that account.
              </>
            )}
          </div>
        )}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Later
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy && <span className="spinner" />} Save my purchase
          </button>
        </div>
      </form>
    </Modal>
  );
}
