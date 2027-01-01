import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { loadFont } from "./fonts";
import { subsetFont } from "./font-subset";
import { invoiceTotals, nextNumber } from "./makers";

/**
 * The PDFs behind the free makers (rent receipts, invoices, inspection reports). Text is drawn with
 * Noto Sans (Latin, Greek, Cyrillic and most currency signs); if the font can't be loaded, Helvetica
 * is used and characters it can't draw are dropped.
 */

const SIZES = { letter: [612, 792], a4: [595.28, 841.89] } as const;
export type PageSize = keyof typeof SIZES;

const INK = rgb(0.07, 0.07, 0.08);
const MUTE = rgb(0.42, 0.41, 0.38);
const LINE = rgb(0.86, 0.84, 0.8);
const SOFT = rgb(0.965, 0.955, 0.93);
const EMBER = rgb(0.85, 0.29, 0.04);
const GOOD = rgb(0.16, 0.55, 0.33);
const WARN = rgb(0.78, 0.5, 0.06);
const BAD = rgb(0.78, 0.2, 0.18);

const winAnsi = (s: string) => s.replace(/[→]/g, "->").replace(/[^\x20-\x7E -ÿ‘’“”–—•…€]/g, "");

export class Doc {
  pdf!: PDFDocument;
  page!: PDFPage;
  reg!: PDFFont;
  bold!: PDFFont;
  unicode = false;
  y = 0;
  readonly w: number;
  readonly h: number;
  readonly m = 50;
  footer: string;
  /** The top bar's colour: the visitor's brand colour, or pdftek orange. */
  accent: RGB = EMBER;

  constructor(size: PageSize, footer: string) {
    [this.w, this.h] = SIZES[size];
    this.footer = footer;
  }

  /** `sample` is all the text the document may show, so the font keeps just those letters. */
  static async create(size: PageSize, footer: string, title: string, sample = "", opts: { accent?: RGB } = {}) {
    const d = new Doc(size, footer);
    if (opts.accent) d.accent = opts.accent;
    d.pdf = await PDFDocument.create();
    d.pdf.setTitle(title);
    d.pdf.setProducer("pdftek");
    d.pdf.setCreator("pdftek.com");
    const [r, b] = await Promise.all([loadFont("Noto Sans").catch(() => null), loadFont("Noto Sans", { bold: true }).catch(() => null)]);
    // pdf-lib's own subsetter drops glyphs from Noto Sans, so HarfBuzz subsets it and the result is embedded whole.
    const cps = new Set<number>();
    const add = (from: number, to: number) => {
      for (let c = from; c <= to; c++) cps.add(c);
    };
    add(0x20, 0x7e); // ASCII
    add(0xa0, 0x24f); // Latin-1 and Latin Extended (month names in dates are formatted later)
    add(0x370, 0x3ff); // Greek
    add(0x400, 0x4ff); // Cyrillic
    add(0x1e00, 0x1eff); // Vietnamese
    add(0x2000, 0x206f); // punctuation and the spaces Intl uses in numbers
    add(0x20a0, 0x20c0); // currency signs
    for (const ch of sample + footer + title) cps.add(ch.codePointAt(0)!);
    const [rs, bs] = r && b ? await Promise.all([subsetFont(r, cps), subsetFont(b, cps)]) : [null, null];
    if (rs && bs) {
      d.pdf.registerFontkit(fontkit);
      // No ligatures: pdf-lib would measure "fi" as one glyph and leave a gap in the drawn text.
      d.reg = await d.pdf.embedFont(rs, { subset: false, features: { liga: false, clig: false } });
      d.bold = await d.pdf.embedFont(bs, { subset: false, features: { liga: false, clig: false } });
      d.unicode = true;
    } else {
      d.reg = await d.pdf.embedFont(StandardFonts.Helvetica);
      d.bold = await d.pdf.embedFont(StandardFonts.HelveticaBold);
    }
    d.addPage();
    return d;
  }

  get inner() {
    return this.w - this.m * 2;
  }

  /** Text the font can draw. Line breaks are kept (wrap() splits on them); other control characters go. */
  s(text: string) {
    const t = String(text ?? "").replace(/\r\n?/g, "\n").replace(/\t/g, " ");
    return t
      .split("\n")
      .map((line) => (this.unicode ? line.replace(/[\u0000-\u001F]/g, "") : winAnsi(line)))
      .join("\n");
  }

  addPage() {
    this.page = this.pdf.addPage([this.w, this.h]);
    this.page.drawRectangle({ x: 0, y: this.h - 6, width: this.w, height: 6, color: this.accent });
    this.y = this.h - this.m;
    if (this.footer) {
      this.page.drawText(this.s(this.footer), { x: this.m, y: 26, size: 7.5, font: this.reg, color: MUTE });
    }
  }

  /** Starts a new page when fewer than `need` points are left above the footer. */
  ensure(need: number) {
    if (this.y - need < 56) this.addPage();
  }

  width(text: string, size: number, font = this.reg) {
    return font.widthOfTextAtSize(this.s(text), size);
  }

  text(text: string, x: number, y: number, size: number, opts: { font?: PDFFont; color?: RGB; align?: "left" | "right" | "center"; maxWidth?: number } = {}) {
    const font = opts.font ?? this.reg;
    let t = this.s(text).replace(/\n+/g, " ");
    if (opts.maxWidth) while (t.length > 1 && font.widthOfTextAtSize(t, size) > opts.maxWidth) t = t.slice(0, -2) + "…";
    const w = font.widthOfTextAtSize(t, size);
    const dx = opts.align === "right" ? -w : opts.align === "center" ? -w / 2 : 0;
    this.page.drawText(t, { x: x + dx, y, size, font, color: opts.color ?? INK });
  }

  wrap(text: string, width: number, size: number, font = this.reg): string[] {
    const out: string[] = [];
    for (const para of this.s(text).split("\n")) {
      let line = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const next = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= width) line = next;
        else {
          if (line) out.push(line);
          // A single word longer than the line is cut into pieces.
          let rest = word;
          while (font.widthOfTextAtSize(rest, size) > width && rest.length > 1) {
            let n = rest.length - 1;
            while (n > 1 && font.widthOfTextAtSize(rest.slice(0, n), size) > width) n--;
            out.push(rest.slice(0, n));
            rest = rest.slice(n);
          }
          line = rest;
        }
      }
      out.push(line);
    }
    return out;
  }

  /** Draws wrapped text at the cursor and moves it down. */
  para(text: string, size = 10, opts: { font?: PDFFont; color?: RGB; x?: number; width?: number; gap?: number } = {}) {
    const lh = size * 1.4;
    for (const line of this.wrap(text, opts.width ?? this.inner, size, opts.font)) {
      this.ensure(lh);
      this.page.drawText(line, { x: opts.x ?? this.m, y: this.y - size, size, font: opts.font ?? this.reg, color: opts.color ?? INK });
      this.y -= lh;
    }
    this.y -= opts.gap ?? 0;
  }

  rule(y = this.y, color = LINE, x1 = this.m, x2 = this.w - this.m, thickness = 0.8) {
    this.page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color });
  }

  async save() {
    return Buffer.from(await this.pdf.save());
  }
}

// ---------- helpers ----------

export function money(n: number, currency: string, locale = "en") {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

function fmtDate(iso: string | undefined | null, locale: string) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso ?? "";
  const [y, m, d] = iso.split("-").map(Number);
  try {
    return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
  } catch {
    return iso;
  }
}

function addMonths(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Money as the PDF's font can draw it: "₦1,000.00", or "NGN 1,000.00" with the fallback font. */
function cash(d: Doc, n: number, currency: string, locale: string) {
  const out = money(n, currency, locale);
  if (d.unicode || winAnsi(out) === out) return out;
  return `${currency} ${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
}

type Labels = Record<string, string>;
const L = (labels: Labels, key: string, fallback: string) => (labels[key] && labels[key].length <= 240 ? labels[key] : fallback);

function header(d: Doc, title: string, right: [string, string][]) {
  d.text(title, d.m, d.y - 26, 24, { font: d.bold });
  let ry = d.y - 2;
  for (const [k, v] of right) {
    if (!v) continue;
    d.text(k, d.w - d.m - 150, ry - 9, 8.5, { color: MUTE });
    d.text(v, d.w - d.m, ry - 9, 9.5, { font: d.bold, align: "right", maxWidth: 140 });
    ry -= 15;
  }
  d.y = Math.min(d.y - 44, ry - 6);
}

// ---------- brand (logo and colour) ----------

/** A logo (PNG or JPEG data URL) and a brand colour, both optional. */
export type Brand = { logo?: string | null; color?: string | null } | null | undefined;

/** The brand colour as a PDF colour; very light colours fall back to pdftek orange so the bar shows. */
export function brandColor(brand: Brand): RGB | undefined {
  const m = brand?.color?.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return undefined;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h, 16) / 255);
  if (0.2126 * r + 0.7152 * g + 0.0722 * b > 0.85) return undefined;
  return rgb(r, g, b);
}

/**
 * The document header with a logo, laid out by the logo's shape:
 * - wide logo (a wordmark): logo top left; title and details on the right;
 * - square or round logo: logo top left with your name and details beside it; title and details on the right.
 * Without a logo it's the plain header. Returns true when your name was drawn beside the logo.
 */
async function brandHeader(d: Doc, brand: Brand, title: string, right: [string, string][], beside?: { name: string; details: string }): Promise<boolean> {
  const img = brand?.logo ? await embedPhoto(d, brand.logo) : null;
  if (!img) {
    header(d, title, right);
    return false;
  }
  const top = d.y + 6;
  const wide = img.width / img.height >= 2.2;
  const metaW = 190; // the right-hand column
  const leftMax = d.inner - metaW - 24;
  const sc = wide ? Math.min(Math.min(230, leftMax) / img.width, 54 / img.height) : Math.min(62 / img.width, 62 / img.height);
  const lw = img.width * sc, lh = img.height * sc;
  d.page.drawImage(img, { x: d.m, y: top - lh, width: lw, height: lh });
  let leftBottom = top - lh;
  let used = false;
  if (!wide && beside?.name.trim()) {
    const bx = d.m + lw + 14, bw = leftMax - lw - 14;
    const nameLines = d.wrap(beside.name, bw, 13, d.bold).slice(0, 2);
    const detail = d.wrap(beside.details, bw, 8.5).slice(0, 4);
    const blockH = nameLines.length * 16 + detail.length * 11.5;
    let yy = top - Math.max(0, (lh - blockH) / 2) - 12;
    for (const l of nameLines) {
      d.page.drawText(l, { x: bx, y: yy, size: 13, font: d.bold, color: INK });
      yy -= 16;
    }
    for (const l of detail) {
      d.page.drawText(l, { x: bx, y: yy + 2, size: 8.5, font: d.reg, color: MUTE });
      yy -= 11.5;
    }
    leftBottom = Math.min(leftBottom, yy + 4);
    used = true;
  }
  // Title and details, right-aligned.
  d.text(title, d.w - d.m, top - 20, 20, { font: d.bold, align: "right", maxWidth: metaW + 40 });
  let ry = top - 32;
  for (const [k, v] of right) {
    if (!v) continue;
    d.text(k, d.w - d.m - metaW, ry - 9, 8.5, { color: MUTE, maxWidth: 72 });
    d.text(v, d.w - d.m, ry - 9, 9.5, { font: d.bold, align: "right", maxWidth: metaW - 80 });
    ry -= 15;
  }
  d.y = Math.min(leftBottom - 22, ry - 12);
  // A thin line under the header, in the brand colour.
  d.rule(d.y + 10, d.accent, d.m, d.w - d.m, 1.2);
  d.y -= 6;
  return used;
}

function block(d: Doc, label: string, lines: string[], x: number, width: number, y: number): number {
  d.text(label.toUpperCase(), x, y - 8, 7.5, { font: d.bold, color: MUTE });
  let yy = y - 22;
  lines.filter(Boolean).forEach((line, i) => {
    for (const l of d.wrap(line, width, i === 0 ? 11 : 9.5, i === 0 ? d.bold : d.reg)) {
      d.page.drawText(l, { x, y: yy, size: i === 0 ? 11 : 9.5, font: i === 0 ? d.bold : d.reg, color: i === 0 ? INK : MUTE });
      yy -= i === 0 ? 15 : 13;
    }
  });
  return yy;
}

// ---------- rent receipts ----------

export type RentReceipt = {
  landlord: string;
  landlordDetails: string;
  tenant: string;
  property: string;
  amount: number;
  currency: string;
  from: string;
  to: string;
  paidOn: string;
  method: string;
  receiptNo: string;
  months: number;
  balance: number | null;
  notes: string;
  page: PageSize;
  locale: string;
  labels: Labels;
  brand?: Brand;
};

export async function rentReceiptPdf(r: RentReceipt, footer: string) {
  const lb = r.labels;
  const { brand, ...text } = r;
  const d = await Doc.create(r.page, footer, L(lb, "title", "Rent receipt"), JSON.stringify(text) + money(r.amount, r.currency, r.locale), { accent: brandColor(brand) });
  for (let i = 0; i < r.months; i++) {
    if (i > 0) d.addPage();
    const from = r.months > 1 ? addMonths(r.from, i) : r.from;
    const to = r.months > 1 ? addDays(addMonths(r.from, i + 1), -1) : r.to;
    const paid = r.paidOn ? (r.months > 1 ? addMonths(r.paidOn, i) : r.paidOn) : "";
    await brandHeader(
      d,
      brand,
      L(lb, "title", "Rent receipt"),
      [
        [L(lb, "receiptNo", "Receipt no."), nextNumber(r.receiptNo, i)],
        [L(lb, "paidOn", "Date paid"), fmtDate(paid, r.locale)],
      ],
      { name: r.landlord, details: r.landlordDetails },
    );

    // The amount, large.
    d.ensure(90);
    const boxY = d.y - 76;
    d.page.drawRectangle({ x: d.m, y: boxY, width: d.inner, height: 70, color: SOFT, borderColor: LINE, borderWidth: 0.8 });
    d.text(L(lb, "amountReceived", "Amount received"), d.m + 18, boxY + 44, 9, { color: MUTE });
    d.text(cash(d, r.amount, r.currency, r.locale), d.m + 18, boxY + 16, 24, { font: d.bold });
    if (r.method) {
      d.text(L(lb, "method", "Paid by"), d.w - d.m - 18, boxY + 44, 9, { color: MUTE, align: "right" });
      d.text(r.method, d.w - d.m - 18, boxY + 20, 13, { font: d.bold, align: "right", maxWidth: 200 });
    }
    d.y = boxY - 22;

    const rows: [string, string][] = [
      [L(lb, "receivedFrom", "Received from"), r.tenant],
      [L(lb, "property", "Property"), r.property],
      [L(lb, "period", "Rent period"), from || to ? `${fmtDate(from, r.locale)} – ${fmtDate(to, r.locale)}` : ""],
      ...(r.balance !== null && r.balance !== undefined && r.balance > 0 ? ([[L(lb, "balance", "Balance due"), cash(d, r.balance, r.currency, r.locale)]] as [string, string][]) : []),
    ];
    for (const [k, v] of rows) {
      if (!v) continue;
      const lines = d.wrap(v, d.inner - 150, 11);
      d.ensure(lines.length * 15 + 14);
      d.text(k, d.m, d.y - 11, 9.5, { color: MUTE });
      lines.forEach((l, j) => d.page.drawText(l, { x: d.m + 150, y: d.y - 11 - j * 15, size: 11, font: d.reg, color: INK }));
      d.y -= lines.length * 15 + 10;
      d.rule(d.y + 2);
      d.y -= 8;
    }
    if (r.notes) {
      d.y -= 6;
      d.text(L(lb, "notes", "Notes"), d.m, d.y - 9, 9.5, { color: MUTE });
      d.y -= 16;
      d.para(r.notes, 10);
    }

    // Landlord and signature.
    d.ensure(110);
    d.y -= 30;
    const sy = d.y;
    block(d, L(lb, "landlord", "Landlord"), [r.landlord, r.landlordDetails], d.m, d.inner / 2 - 20, sy);
    const sx = d.m + d.inner / 2 + 20;
    d.rule(sy - 52, INK, sx, d.w - d.m, 0.8);
    d.text(L(lb, "signature", "Signature"), sx, sy - 64, 8.5, { color: MUTE });
    if (r.landlord) d.text(r.landlord, sx, sy - 44, 12, { font: d.bold, maxWidth: d.inner / 2 - 20 });
    d.y = sy - 90;
  }
  return d.save();
}

// ---------- invoices ----------

export type Invoice = {
  from: string;
  fromDetails: string;
  to: string;
  toDetails: string;
  number: string;
  issued: string;
  due: string;
  currency: string;
  items: { description: string; qty: number; rate: number }[];
  taxRate: number;
  discount: number;
  notes: string;
  page: PageSize;
  locale: string;
  labels: Labels;
  brand?: Brand;
};

export async function invoicePdf(inv: Invoice, footer: string) {
  const lb = inv.labels;
  const { brand, ...text } = inv;
  const d = await Doc.create(inv.page, footer, `${L(lb, "title", "Invoice")} ${inv.number}`, JSON.stringify(text) + money(1234.5, inv.currency, inv.locale), { accent: brandColor(brand) });
  const beside = await brandHeader(
    d,
    brand,
    L(lb, "title", "Invoice"),
    [
      [L(lb, "number", "Invoice no."), inv.number],
      [L(lb, "issued", "Issue date"), fmtDate(inv.issued, inv.locale)],
      [L(lb, "due", "Due date"), fmtDate(inv.due, inv.locale)],
    ],
    { name: inv.from, details: inv.fromDetails },
  );
  const half = d.inner / 2 - 16;
  // With your name already beside the logo, only "Bill to" is needed here.
  const y1 = beside ? d.y : block(d, L(lb, "from", "From"), [inv.from, inv.fromDetails], d.m, half, d.y);
  const y2 = block(d, L(lb, "billTo", "Bill to"), [inv.to, inv.toDetails], beside ? d.m : d.m + d.inner / 2 + 16, half, d.y);
  d.y = Math.min(y1, y2) - 16;

  // Items table.
  const cQty = d.w - d.m - 190, cRate = d.w - d.m - 100, cAmt = d.w - d.m;
  const head = () => {
    d.page.drawRectangle({ x: d.m, y: d.y - 22, width: d.inner, height: 22, color: SOFT });
    d.text(L(lb, "description", "Description"), d.m + 10, d.y - 15, 8.5, { font: d.bold, color: MUTE });
    d.text(L(lb, "qty", "Qty"), cQty, d.y - 15, 8.5, { font: d.bold, color: MUTE, align: "right" });
    d.text(L(lb, "rate", "Rate"), cRate, d.y - 15, 8.5, { font: d.bold, color: MUTE, align: "right" });
    d.text(L(lb, "amount", "Amount"), cAmt - 10, d.y - 15, 8.5, { font: d.bold, color: MUTE, align: "right" });
    d.y -= 30;
  };
  d.ensure(60);
  head();
  for (const it of inv.items) {
    const lines = d.wrap(it.description || "—", cQty - d.m - 60, 10);
    const hgt = lines.length * 14 + 10;
    if (d.y - hgt < 70) {
      d.addPage();
      head();
    }
    lines.forEach((l, j) => d.page.drawText(l, { x: d.m + 10, y: d.y - 10 - j * 14, size: 10, font: d.reg, color: INK }));
    d.text(String(+(it.qty || 0)), cQty, d.y - 10, 10, { align: "right" });
    d.text(cash(d, it.rate || 0, inv.currency, inv.locale), cRate, d.y - 10, 10, { align: "right" });
    d.text(cash(d, (it.qty || 0) * (it.rate || 0), inv.currency, inv.locale), cAmt - 10, d.y - 10, 10, { font: d.bold, align: "right" });
    d.y -= hgt;
    d.rule(d.y + 3);
    d.y -= 4;
  }

  // Totals.
  const tt = invoiceTotals(inv);
  const rows: [string, string, boolean][] = [
    [L(lb, "subtotal", "Subtotal"), cash(d, tt.subtotal, inv.currency, inv.locale), false],
    ...(tt.discount ? ([[L(lb, "discount", "Discount"), `-${cash(d, tt.discount, inv.currency, inv.locale)}`, false]] as [string, string, boolean][]) : []),
    ...(inv.taxRate ? ([[`${L(lb, "tax", "Tax")} (${+inv.taxRate}%)`, cash(d, tt.tax, inv.currency, inv.locale), false]] as [string, string, boolean][]) : []),
  ];
  d.ensure(rows.length * 18 + 60);
  d.y -= 8;
  const tx = d.w - d.m - 230;
  for (const [k, v] of rows) {
    d.text(k, tx, d.y - 10, 10, { color: MUTE });
    d.text(v, cAmt - 10, d.y - 10, 10, { align: "right" });
    d.y -= 18;
  }
  d.page.drawRectangle({ x: tx - 12, y: d.y - 34, width: cAmt - tx + 12, height: 34, color: INK });
  d.text(L(lb, "total", "Total due"), tx, d.y - 22, 11, { font: d.bold, color: rgb(1, 1, 1) });
  d.text(cash(d, tt.total, inv.currency, inv.locale), cAmt - 10, d.y - 23, 14, { font: d.bold, color: rgb(1, 1, 1), align: "right" });
  d.y -= 56;

  if (inv.notes) {
    d.ensure(40);
    d.text(L(lb, "notes", "Notes and payment details").toUpperCase(), d.m, d.y - 8, 7.5, { font: d.bold, color: MUTE });
    d.y -= 20;
    d.para(inv.notes, 10);
  }
  return d.save();
}

// ---------- inspection reports ----------

export type Condition = "good" | "fair" | "poor" | "na";
export type Inspection = {
  kind: "move-in" | "move-out" | "routine";
  property: string;
  date: string;
  landlord: string;
  tenant: string;
  rooms: { name: string; condition: Condition; notes: string; photos: string[] }[];
  meters: { name: string; reading: string }[];
  keys: string;
  notes: string;
  page: PageSize;
  locale: string;
  labels: Labels;
};

const COND_COLOR: Record<Condition, RGB> = { good: GOOD, fair: WARN, poor: BAD, na: MUTE };

async function embedPhoto(d: Doc, dataUrl: string): Promise<PDFImage | null> {
  const m = dataUrl.match(/^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  try {
    const bytes = Buffer.from(m[2], "base64");
    return m[1] === "png" ? await d.pdf.embedPng(bytes) : await d.pdf.embedJpg(bytes);
  } catch {
    return null;
  }
}

export async function inspectionPdf(r: Inspection, footer: string) {
  const lb = r.labels;
  const title = r.kind === "move-in" ? L(lb, "moveIn", "Move-in inspection report") : r.kind === "move-out" ? L(lb, "moveOut", "Move-out inspection report") : L(lb, "routine", "Property inspection report");
  const cond: Record<Condition, string> = {
    good: L(lb, "good", "Good"),
    fair: L(lb, "fair", "Fair"),
    poor: L(lb, "poor", "Needs work"),
    na: L(lb, "na", "Not inspected"),
  };
  const d = await Doc.create(r.page, footer, title, JSON.stringify({ ...r, rooms: r.rooms.map((x) => ({ ...x, photos: [] })) }) + Object.values(cond).join(""));
  d.para(title, 22, { font: d.bold, gap: 6 });

  // Details grid.
  const info: [string, string][] = [
    [L(lb, "property", "Property"), r.property],
    [L(lb, "date", "Inspection date"), fmtDate(r.date, r.locale)],
    [L(lb, "landlord", "Landlord or agent"), r.landlord],
    [L(lb, "tenant", "Tenant"), r.tenant],
  ];
  const colW = d.inner / 2 - 10;
  for (let i = 0; i < info.length; i += 2) {
    const a = info[i], b = info[i + 1];
    const la = d.wrap(a[1] || "—", colW, 10.5), lbb = d.wrap(b?.[1] || "—", colW, 10.5);
    const hgt = Math.max(la.length, lbb.length) * 14 + 22;
    d.ensure(hgt);
    d.text(a[0].toUpperCase(), d.m, d.y - 8, 7.5, { font: d.bold, color: MUTE });
    la.forEach((l, j) => d.page.drawText(l, { x: d.m, y: d.y - 22 - j * 14, size: 10.5, font: d.reg, color: INK }));
    if (b) {
      d.text(b[0].toUpperCase(), d.m + colW + 20, d.y - 8, 7.5, { font: d.bold, color: MUTE });
      lbb.forEach((l, j) => d.page.drawText(l, { x: d.m + colW + 20, y: d.y - 22 - j * 14, size: 10.5, font: d.reg, color: INK }));
    }
    d.y -= hgt;
  }

  // Summary: every room and its condition.
  d.y -= 6;
  d.ensure(40);
  d.text(L(lb, "summary", "Summary").toUpperCase(), d.m, d.y - 8, 7.5, { font: d.bold, color: MUTE });
  d.y -= 18;
  for (const room of r.rooms) {
    d.ensure(18);
    d.text(room.name, d.m, d.y - 10, 10, { maxWidth: d.inner - 140 });
    d.page.drawCircle({ x: d.w - d.m - 118, y: d.y - 7, size: 3.5, color: COND_COLOR[room.condition] });
    d.text(cond[room.condition], d.w - d.m - 108, d.y - 10, 10, { font: d.bold, color: COND_COLOR[room.condition] });
    d.y -= 16;
    d.rule(d.y + 2);
    d.y -= 2;
  }

  // Room by room.
  for (const room of r.rooms) {
    d.y -= 14;
    d.ensure(60);
    d.page.drawRectangle({ x: d.m, y: d.y - 26, width: d.inner, height: 26, color: SOFT });
    d.text(room.name, d.m + 10, d.y - 17, 12, { font: d.bold, maxWidth: d.inner - 150 });
    d.text(cond[room.condition], d.w - d.m - 10, d.y - 17, 10, { font: d.bold, color: COND_COLOR[room.condition], align: "right" });
    d.y -= 36;
    if (room.notes) d.para(room.notes, 10, { gap: 4 });
    const photos = (await Promise.all(room.photos.map((p) => embedPhoto(d, p)))).filter(Boolean) as PDFImage[];
    const gap = 10, pw = (d.inner - gap) / 2;
    for (let i = 0; i < photos.length; i += 2) {
      const row = photos.slice(i, i + 2);
      const hs = row.map((img) => Math.min(220, (pw / img.width) * img.height));
      const rh = Math.max(...hs);
      d.ensure(rh + 10);
      row.forEach((img, j) => {
        const scale = Math.min(pw / img.width, 220 / img.height);
        const w = img.width * scale, h = img.height * scale;
        d.page.drawImage(img, { x: d.m + j * (pw + gap) + (pw - w) / 2, y: d.y - h, width: w, height: h });
      });
      d.y -= rh + gap;
    }
  }

  // Meters, keys, notes.
  const meters = r.meters.filter((m) => m.name || m.reading);
  if (meters.length || r.keys || r.notes) {
    d.y -= 14;
    d.ensure(40);
    d.text(L(lb, "handover", "Meters, keys and notes").toUpperCase(), d.m, d.y - 8, 7.5, { font: d.bold, color: MUTE });
    d.y -= 20;
    for (const m of meters) {
      d.ensure(18);
      d.text(m.name, d.m, d.y - 10, 10, { color: MUTE, maxWidth: 200 });
      d.text(m.reading, d.m + 210, d.y - 10, 10, { font: d.bold, maxWidth: d.inner - 210 });
      d.y -= 18;
    }
    if (r.keys) {
      d.ensure(18);
      d.text(L(lb, "keys", "Keys handed over"), d.m, d.y - 10, 10, { color: MUTE });
      const kl = d.wrap(r.keys, d.inner - 210, 10);
      kl.forEach((l, j) => d.page.drawText(l, { x: d.m + 210, y: d.y - 10 - j * 14, size: 10, font: d.bold, color: INK }));
      d.y -= kl.length * 14 + 6;
    }
    if (r.notes) {
      d.y -= 4;
      d.para(r.notes, 10);
    }
  }

  // Signatures.
  d.y -= 20;
  d.ensure(120);
  d.para(L(lb, "agree", "We agree this report is an accurate record of the property's condition on the date above."), 9, { color: MUTE, gap: 18 });
  const half = d.inner / 2 - 20;
  [
    [L(lb, "landlord", "Landlord or agent"), r.landlord],
    [L(lb, "tenant", "Tenant"), r.tenant],
  ].forEach(([who, name], i) => {
    const x = d.m + i * (half + 40);
    d.rule(d.y - 34, INK, x, x + half);
    d.text(`${who}${name ? `: ${name}` : ""}`, x, d.y - 46, 8.5, { color: MUTE, maxWidth: half });
    d.rule(d.y - 84, INK, x, x + half * 0.55);
    d.text(L(lb, "dateSigned", "Date"), x, d.y - 96, 8.5, { color: MUTE });
  });
  d.y -= 110;
  return d.save();
}
