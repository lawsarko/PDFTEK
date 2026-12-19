import { z } from "zod";
import { badRequest, body, clientIp, json, notFound, route } from "@/lib/http";
import { currentOrGuest, rateLimit } from "@/lib/auth";
import { createDocument } from "@/lib/documents";
import { MAKER_BY_KIND, MAKER_CURRENCIES, type MakerKind } from "@/lib/makers";
import { inspectionPdf, invoicePdf, rentReceiptPdf } from "@/lib/maker-pdf";
import { appUrl } from "@/lib/mail";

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

const slugify = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** Makes a rent receipt, invoice or inspection report PDF. Public: no account needed. */
export const POST = route<P>(async (req, { params }) => {
  const kind = (await params).kind as MakerKind;
  const maker = MAKER_BY_KIND.get(kind);
  if (!maker) throw notFound("Unknown document type.");
  rateLimit(`maker:${clientIp(req)}`, 120, 3600_000);
  const footer = `Made free with pdftek: ${appUrl(`/${maker.slug}`).replace(/^https?:\/\//, "")}`;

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
    const { user, workspaceId } = await currentOrGuest(req);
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
