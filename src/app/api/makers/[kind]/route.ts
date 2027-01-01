import { z } from "zod";
import { badRequest, body, clientIp, json, notFound, route } from "@/lib/http";
import { currentUser, rateLimit } from "@/lib/auth";
import { memberWorkspaceFor } from "@/lib/billing";
import { PRODUCTS, TRIAL_DAYS, usd } from "@/lib/plans";
import { HttpError } from "@/lib/http";
import { createDocument } from "@/lib/documents";
import { MAKER_BY_KIND, MAKER_CURRENCIES, type MakerKind } from "@/lib/makers";
import { inspectionPdf, invoicePdf, rentReceiptPdf } from "@/lib/maker-pdf";
import { appUrl } from "@/lib/mail";
import { leasePdf } from "@/lib/lease-pdf";
import { buildLease } from "@/lib/lease/lease";
import { resolvePlace } from "@/lib/lease/places";

type P = { params: Promise<{ kind: string }> };

const txt = (max: number) => z.string().max(max).default("");
const date = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default("");
const money = z.coerce.number().min(0).max(1e10);
const Common = {
  currency: z.enum(MAKER_CURRENCIES).default("USD"),
  page: z.enum(["letter", "a4"]).default("letter"),
  locale: z.string().regex(/^[a-zA-Z-]{2,12}$/).default("en"),
  labels: z.record(z.string().max(40), z.string().max(240)).default({}),
  /** Put the PDF in the visitor's pdftek workbench instead of downloading it. */
  save: z.boolean().default(false),
};

/** The visitor's logo (made or trimmed in the browser) and brand colour. */
const Brand = z
  .object({
    logo: z.string().max(1_500_000).regex(/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/).nullable().default(null),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  })
  .nullable()
  .default(null);
const Receipt = z.object({
  ...Common,
  landlord: txt(120),
  landlordDetails: txt(400),
  tenant: txt(120),
  property: txt(300),
  amount: money,
  from: date,
  to: date,
  paidOn: date,
  method: txt(60),
  receiptNo: txt(40),
  months: z.coerce.number().int().min(1).max(12).default(1),
  balance: money.nullable().default(null),
  notes: txt(1000),
  brand: Brand,
});

const Invoice = z.object({
  ...Common,
  from: txt(120),
  fromDetails: txt(500),
  to: txt(120),
  toDetails: txt(500),
  number: txt(40),
  issued: date,
  due: date,
  items: z.array(z.object({ description: txt(500), qty: z.coerce.number().min(0).max(1e7), rate: z.coerce.number().min(-1e9).max(1e9) })).min(1).max(100),
  taxRate: z.coerce.number().min(0).max(100).default(0),
  discount: money.default(0),
  notes: txt(2000),
  brand: Brand,
});

const Photo = z.string().max(1_500_000).regex(/^data:image\/(jpeg|jpg|png);base64,/);
const Inspection = z.object({
  ...Common,
  kind: z.enum(["move-in", "move-out", "routine"]).default("move-in"),
  property: txt(300),
  date: date,
  landlord: txt(120),
  tenant: txt(120),
  rooms: z.array(z.object({ name: z.string().max(80), condition: z.enum(["good", "fair", "poor", "na"]), notes: txt(1500), photos: z.array(Photo).max(4).default([]) })).min(1).max(40),
  meters: z.array(z.object({ name: txt(60), reading: txt(60) })).max(10).default([]),
  keys: txt(300),
  notes: txt(2000),
});

const n0 = z.coerce.number().min(0).max(1e10).default(0);
const Lease = z.object({
  page: z.enum(["letter", "a4"]).default("letter"),
  save: z.boolean().default(false),
  country: z.string().max(4),
  region: txt(8),
  city: txt(20),
  landlord: z.object({ name: txt(160), address: txt(400), contact: txt(200) }),
  manager: txt(300),
  tenants: z.array(z.string().max(120)).max(8).default([]),
  occupants: txt(400),
  property: z.object({
    address: txt(400),
    type: z.enum(["apartment", "house", "room", "other"]).default("apartment"),
    furnished: z.enum(["no", "partly", "yes"]).default("no"),
    includes: txt(600),
    parking: txt(300),
  }),
  term: z.object({ kind: z.enum(["fixed", "periodic"]).default("fixed"), start: date, end: date, after: z.enum(["periodic", "end"]).default("periodic"), period: z.enum(["month", "week", "year"]).default("month") }),
  rent: z.object({
    amount: n0,
    currency: z.string().regex(/^[A-Z]{3}$/).default("USD"),
    per: z.enum(["month", "week", "year"]).default("month"),
    due: txt(120),
    pay: txt(300),
    advance: z.coerce.number().int().min(0).max(60).default(0),
    firstAmount: z.coerce.number().min(0).max(1e10).nullable().default(null),
  }),
  late: z.object({ grace: z.coerce.number().int().min(0).max(60).default(0), fee: n0, feeKind: z.enum(["flat", "percent"]).default("flat"), returned: n0 }),
  deposit: z.object({ amount: n0, held: txt(300), returnDays: z.coerce.number().int().min(0).max(365).default(0) }),
  utilities: z.array(z.object({ name: z.string().max(60), payer: z.enum(["landlord", "tenant", "split"]) })).max(20).default([]),
  rules: z.object({
    pets: z.enum(["no", "addendum", "ask"]).default("no"),
    smoking: z.enum(["no", "outside", "yes"]).default("no"),
    sublet: z.enum(["no", "consent"]).default("no"),
    guests: z.coerce.number().int().min(0).max(365).default(14),
    insurance: z.enum(["required", "recommended", "none"]).default("recommended"),
    entryHours: z.coerce.number().int().min(0).max(720).default(24),
    noticeDays: z.coerce.number().int().min(0).max(365).default(30),
  }),
  addenda: z.object({ pet: z.boolean().default(false), petList: txt(600), petDeposit: n0, petRent: n0, smoke: z.boolean().default(false), bedbugs: z.boolean().default(false), mold: z.boolean().default(false), parking: z.boolean().default(false), shortTerm: z.boolean().default(false) }),
  lead: z.enum(["na", "after", "before"]).default("na"),
  leadKnown: txt(600),
  extra: txt(6000),
  date: date,
});

const slugify = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/**
 * Makes a lease, rent receipt, invoice or inspection report PDF. Anyone can fill in a maker on its
 * public page; downloading or opening the PDF needs the free Pro trial, Pro, Team or a Day Pass.
 */
export const POST = route<P>(async (req, { params }) => {
  const kind = (await params).kind as MakerKind;
  const maker = MAKER_BY_KIND.get(kind);
  if (!maker) throw notFound("Unknown document type.");
  rateLimit(`maker:${clientIp(req)}`, 120, 3600_000);
  const user = await currentUser();
  const workspaceId = user ? memberWorkspaceFor(user) : null;
  if (!user || !workspaceId) {
    const what = { "rent-receipt": "rent receipt", invoice: "invoice", inspection: "inspection report", lease: "lease" }[kind] ?? "document";
    throw new HttpError(402, `Download your ${what} with the free Pro trial: ${TRIAL_DAYS} days free, then ${usd(PRODUCTS.pro_trial.cents)}/month, cancel anytime. A Day Pass, Pro or Team works too.`, "membership_required");
  }
  const footer = `Made with pdftek: ${appUrl(`/${maker.slug}`).replace(/^https?:\/\//, "")}`;

  let pdf: Buffer, name: string, save: boolean;
  if (kind === "rent-receipt") {
    const r = await body(req, Receipt);
    if (r.months === 1 && r.from && r.to && r.to < r.from) throw badRequest("The rent period ends before it starts.");
    if (r.months > 1 && !r.from) throw badRequest("Pick the first day of the first month.");
    pdf = await rentReceiptPdf({ ...r, locale: r.locale }, footer);
    name = `Rent receipt${r.months > 1 ? "s" : ""} ${slugify(r.tenant || r.property) || r.receiptNo || ""}`.trim();
    save = r.save;
  } else if (kind === "invoice") {
    const r = await body(req, Invoice);
    pdf = await invoicePdf(r, footer);
    name = `Invoice ${slugify(r.number) || ""} ${slugify(r.to)}`.replace(/\s+/g, " ").trim();
    save = r.save;
  } else if (kind === "lease") {
    const r = await body(req, Lease);
    const place = resolvePlace(r.country, r.region || undefined, r.city || undefined);
    if (!place) throw badRequest("Choose where the home is.");
    if (place.route === "official") throw badRequest(`Use the official form for ${place.label}: ${place.official?.name ?? ""}.`);
    if (r.term.kind === "fixed" && r.term.start && r.term.end && r.term.end <= r.term.start) throw badRequest("The lease ends before it starts.");
    pdf = await leasePdf(buildLease({ ...r, date: r.date || new Date().toISOString().slice(0, 10) }, place), r.page, footer);
    const who = r.tenants.find((t) => t.trim()) || r.property.address;
    name = `Lease ${slugify(who)}`.trim();
    save = r.save;
  } else {
    const r = await body(req, Inspection);
    const photos = r.rooms.reduce((n, room) => n + room.photos.length, 0);
    if (photos > 24) throw badRequest("Up to 24 photos per report.");
    pdf = await inspectionPdf(r, footer);
    name = `${r.kind === "move-in" ? "Move-in" : r.kind === "move-out" ? "Move-out" : "Inspection"} report ${slugify(r.property)}`.trim();
    save = r.save;
  }
  const file = `${name || maker.name}.pdf`;

  if (save) {
    const doc = await createDocument({ workspaceId, userId: user.id, name: file, data: pdf, tags: [maker.name.replace(/ maker$/, "").toLowerCase()] });
    return json({ url: `/app/${workspaceId}?doc=${doc.id}` });
  }
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "")}"; filename*=UTF-8''${encodeURIComponent(file)}`,
      "Cache-Control": "no-store",
    },
  });
});
