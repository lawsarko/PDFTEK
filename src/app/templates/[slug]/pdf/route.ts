import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { librarySlug, templateByRef } from "@/lib/template-library";
import { ACCEPT_LABEL } from "@/lib/request-templates";
import { siteUrl } from "@/lib/seo-tools";

type P = { params: Promise<{ slug: string }> };

// Standard PDF fonts only cover Latin text: swap the few typographic characters they lack.
const clean = (s: string) => s.replace(/[→]/g, "->").replace(/[^\x20-\x7E -ÿ‘’“”–—•…]/g, "");

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = clean(text).split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A free, printable PDF of a template-library checklist. */
export async function GET(_req: Request, { params }: P) {
  const entry = librarySlug((await params).slug);
  const tpl = entry && templateByRef(entry.ref);
  if (!entry || !tpl) return new Response("Not found", { status: 404 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(entry.heading);
  pdf.setAuthor("pdftek");
  pdf.setSubject(entry.description);
  pdf.setCreator("pdftek.com");
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 612, H = 792, M = 54;
  const ink = rgb(0.07, 0.07, 0.07), mute = rgb(0.42, 0.41, 0.39), line = rgb(0.85, 0.83, 0.79), orange = rgb(0.94, 0.34, 0.05);
  const url = `${siteUrl().replace(/^https?:\/\//, "")}/templates/${entry.slug}`;

  let page: PDFPage = pdf.addPage([W, H]);
  let y = H - M;
  const footer = (p: PDFPage) => {
    p.drawLine({ start: { x: M, y: 46 }, end: { x: W - M, y: 46 }, thickness: 0.6, color: line });
    p.drawText(clean("Free checklist from pdftek. Send it as a secure upload link with reminders:"), { x: M, y: 32, size: 8.5, font: reg, color: mute });
    p.drawText(url, { x: M, y: 20, size: 8.5, font: bold, color: orange });
  };

  // Header
  page.drawRectangle({ x: 0, y: H - 8, width: W, height: 8, color: orange });
  page.drawText("PDFTEK", { x: M, y: y - 4, size: 10, font: bold, color: orange });
  page.drawText("CHECKLIST", { x: W - M - bold.widthOfTextAtSize("CHECKLIST", 8.5), y: y - 3, size: 8.5, font: bold, color: mute });
  y -= 34;
  for (const l of wrap(entry.heading, bold, 22, W - 2 * M)) {
    page.drawText(l, { x: M, y, size: 22, font: bold, color: ink });
    y -= 27;
  }
  for (const l of wrap(entry.lead, reg, 10.5, W - 2 * M)) {
    page.drawText(l, { x: M, y, size: 10.5, font: reg, color: mute });
    y -= 15;
  }
  y -= 10;
  // Name / date fields
  for (const [label, x, w] of [["Name", M, 300], ["Date", M + 330, W - 2 * M - 330]] as const) {
    page.drawText(label, { x, y, size: 8.5, font: bold, color: mute });
    page.drawLine({ start: { x, y: y - 16 }, end: { x: x + w, y: y - 16 }, thickness: 0.8, color: line });
  }
  y -= 40;

  tpl.items.forEach((it, i) => {
    const labelLines = wrap(it.label, bold, 12, W - 2 * M - 120);
    const noteLines = it.note ? wrap(it.note, reg, 9.5, W - 2 * M - 120) : [];
    const h = labelLines.length * 16 + noteLines.length * 13 + 22;
    if (y - h < 70) {
      footer(page);
      page = pdf.addPage([W, H]);
      y = H - M;
    }
    page.drawRectangle({ x: M, y: y - 14, width: 14, height: 14, borderColor: ink, borderWidth: 1.2 });
    let ty = y - 11;
    labelLines.forEach((l) => {
      page.drawText(l, { x: M + 26, y: ty, size: 12, font: bold, color: ink });
      ty -= 16;
    });
    noteLines.forEach((l) => {
      page.drawText(l, { x: M + 26, y: ty + 2, size: 9.5, font: reg, color: mute });
      ty -= 13;
    });
    const tag = clean(`${it.required === false ? "Optional · " : ""}${ACCEPT_LABEL[it.accept ?? "any"]}`).replace("·", "-");
    page.drawText(tag, { x: W - M - reg.widthOfTextAtSize(tag, 8.5), y: y - 11, size: 8.5, font: reg, color: mute });
    y -= h;
    if (i < tpl.items.length - 1) page.drawLine({ start: { x: M, y: y + 8 }, end: { x: W - M, y: y + 8 }, thickness: 0.5, color: line });
  });

  // Tips
  if (entry.tips.length && y > 170) {
    y -= 14;
    page.drawText("Tips", { x: M, y, size: 11, font: bold, color: ink });
    y -= 17;
    for (const tip of entry.tips) {
      const ls = wrap(tip, reg, 9.5, W - 2 * M - 14);
      if (y - ls.length * 13 < 70) break;
      page.drawText("•", { x: M, y, size: 9.5, font: reg, color: orange });
      ls.forEach((l) => {
        page.drawText(l, { x: M + 12, y, size: 9.5, font: reg, color: mute });
        y -= 13;
      });
      y -= 4;
    }
  }
  footer(page);

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${entry.slug}.pdf"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
