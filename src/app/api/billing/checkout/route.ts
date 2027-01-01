import { z } from "zod";
import { body, json, publicOrigin, route, badRequest, HttpError } from "@/lib/http";
import { currentOrGuest, membership } from "@/lib/auth";
import { get } from "@/lib/db";
import { PRODUCTS, canStartTrial, fakePayments, fulfill, paymentsEnabled, type ProductId } from "@/lib/billing";
import { stripe } from "@/lib/stripe";
import { id } from "@/lib/ids";
import { MAKERS } from "@/lib/makers";

/** Maker pages (optionally under a language prefix): people who start the trial there come back to download. */
const MAKER_PAGE = new RegExp(`^(/[a-z]{2}(-[a-z]{2})?)?/(${MAKERS.map((m) => m.slug).join("|")})([?#]|$)`);

const Input = z.object({
  product: z.enum(Object.keys(PRODUCTS) as [ProductId, ...ProductId[]]),
  workspaceId: z.string().max(60).optional(),
  /** Where to come back to afterwards (a path on this site). */
  returnTo: z.string().max(500).optional(),
});

/**
 * Starts a purchase. The Day Pass and credit packs work without an account (visitors get a guest
 * workspace and Stripe asks for an email); subscriptions need a signed-in account. Prices are defined in code (billing.PRODUCTS), so no Stripe price IDs need configuring.
 */
export const POST = route(async (req) => {
  const input = await body(req, Input);
  if (!paymentsEnabled()) throw new HttpError(503, "Payments aren't set up on this server yet.", "payments_disabled");
  const { user, workspaceId: own } = await currentOrGuest(req);
  let wid = own;
  if (input.workspaceId && input.workspaceId !== own) {
    if (!membership(input.workspaceId, user.id)) throw badRequest("You're not a member of that workspace.");
    wid = input.workspaceId;
  }
  const product = PRODUCTS[input.product];
  if (product.mode === "subscription") {
    // Subscriptions belong to an account, so they can be managed, cancelled and never lost. The
    // Day Pass and credit packs still work without one.
    if (user.is_guest) {
      throw new HttpError(403, "Create a free account or sign in to subscribe. Your plan is then tied to your email, so you can always get back to it.", "account_required");
    }
    const role = membership(wid, user.id)?.role;
    if (role !== "owner") throw badRequest("Only the workspace owner can start a subscription.");
    const ws = get<{ plan: string }>("SELECT plan FROM workspaces WHERE id = ?", wid);
    if (ws?.plan === product.plan) throw badRequest("This workspace already has that plan. Manage it from Settings → Billing.");
    if (product.trialDays && !canStartTrial(user.id, wid)) {
      throw new HttpError(409, "This account has already had its free trial. You can subscribe to Pro directly, or get a Day Pass for 24 hours.", "trial_used");
    }
  }
  const origin = publicOrigin(req);
  // After paying, people go where they can use what they bought: back to the app page they were on
  // (mid-task, e.g. the upgrade window while editing), or to their workbench when they bought from a
  // website page such as Pricing.
  const asked = input.returnTo?.startsWith("/") && !input.returnTo.startsWith("//") ? input.returnTo : "";
  const back = asked.startsWith(`/app/${wid}`) || MAKER_PAGE.test(asked) ? asked : `/app/${wid}`;

  if (fakePayments()) {
    const sessionId = id("fake_");
    fulfill({ workspaceId: wid, product: input.product, sessionId, amountCents: product.cents, email: user.is_guest ? null : user.email });
    return json({ url: `${back}${back.includes("?") ? "&" : "?"}purchased=${input.product}` });
  }

  const ret = `${origin}/api/billing/return?session_id={CHECKOUT_SESSION_ID}&to=${encodeURIComponent(back)}`;
  const priceData = {
    currency: "usd",
    unit_amount: product.cents,
    product_data: { name: product.name, description: product.description },
    ...(product.interval ? { recurring: { interval: product.interval } } : {}),
  };
  const ws = get<{ stripe_customer_id: string | null }>("SELECT stripe_customer_id FROM workspaces WHERE id = ?", wid);
  const session = await stripe<{ url: string }>("/checkout/sessions", {
    mode: product.mode,
    success_url: ret,
    cancel_url: `${origin}${back}`,
    client_reference_id: wid,
    customer: ws?.stripe_customer_id ?? undefined,
    customer_email: ws?.stripe_customer_id || user.is_guest ? undefined : user.email,
    line_items: { 0: { price_data: priceData, quantity: 1 } },
    metadata: { workspace_id: wid, product: input.product },
    ...(product.mode === "subscription"
      ? {
          subscription_data: {
            metadata: { workspace_id: wid, product: input.product, plan: product.plan },
            // Free trial: Stripe collects the card now and charges when the trial ends; if the card is
            // removed or the subscription cancelled before then, it simply ends.
            ...(product.trialDays ? { trial_period_days: product.trialDays, trial_settings: { end_behavior: { missing_payment_method: "cancel" } } } : {}),
          },
          ...(product.trialDays ? { payment_method_collection: "always" } : {}),
        }
      : {
          // Stripe refuses customer_creation together with an existing customer (someone who has
          // bought before), so it's only sent for first-time buyers.
          ...(ws?.stripe_customer_id ? {} : { customer_creation: "if_required" }),
          payment_intent_data: { metadata: { workspace_id: wid, product: input.product } },
        }),
    allow_promotion_codes: true,
  });
  return json({ url: session.url });
});
