import "server-only";
import { rgb } from "pdf-lib";
import { Doc, type PageSize } from "./maker-pdf";
import type { Lease } from "./lease/lease";

const INK = rgb(0.07, 0.07, 0.09);
const MUTE = rgb(0.4, 0.4, 0.44);
const LINE = rgb(0.84, 0.84, 0.86);
const SOFT = rgb(0.96, 0.96, 0.975);
const ACCENT = rgb(0.76, 0.25, 0.05);

/** Draws a lease from the builder: numbered sections, tidy key-value rows and signature blocks. */
export async function leasePdf(lease: Lease, page: PageSize, footer: string) {
  const sample = JSON.stringify(lease);
  const d = await Doc.create(page, "", lease.title, sample + footer);
  const x0 = d.m;
  const W = d.inner;

  // Title
  d.text("LEASE", x0, d.y - 8, 8, { font: d.bold, color: ACCENT });
  d.text(lease.title, x0, d.y - 34, 22, { font: d.bold });
  d.y -= 44;
  if (lease.subtitle) {
    d.text(lease.subtitle, x0, d.y - 10, 10, { color: MUTE });
    d.y -= 18;
  }
  d.text("Read carefully before signing. Each person signing should keep a copy.", x0, d.y - 9, 8.5, { color: MUTE });
  d.y -= 20;
  d.rule(d.y, INK, x0, x0 + W, 1.2);
  d.y -= 14;

  let n = 0;
  const signers = lease.signers.length;
  for (const part of lease.parts) {
    const isAddendum = /addendum|Disclosure of Information/i.test(part.title) && !/^Addenda and/.test(part.title);
    if (part.newPage) d.addPage();
    else d.ensure(60);
    if (isAddendum) {
      d.text("ADDENDUM", x0, d.y - 8, 7.5, { font: d.bold, color: ACCENT });
      d.y -= 14;
      for (const l of d.wrap(part.title, W, 14, d.bold)) {
        d.ensure(20);
        d.page.drawText(l, { x: x0, y: d.y - 14, size: 14, font: d.bold, color: INK });
        d.y -= 19;
      }
      d.y -= 4;
    } else {
      n++;
      d.page.drawRectangle({ x: x0, y: d.y - 15, width: 17, height: 17, color: ACCENT });
      d.text(String(n), x0 + 8.5, d.y - 11, 9, { font: d.bold, color: rgb(1, 1, 1), align: "center" });
      d.text(part.title, x0 + 25, d.y - 12, 12, { font: d.bold });
      d.y -= 26;
    }

    for (const b of part.blocks) {
      if ("p" in b) {
        d.para(b.p, 9.5, { gap: 5 });
      } else if ("list" in b) {
        for (const item of b.list) {
          const lines = d.wrap(item, W - 14, 9.5);
          lines.forEach((l, i) => {
            d.ensure(14);
            if (i === 0) d.page.drawCircle({ x: x0 + 3, y: d.y - 6.5, size: 1.6, color: ACCENT });
            d.page.drawText(l, { x: x0 + 14, y: d.y - 9.5, size: 9.5, font: d.reg, color: INK });
            d.y -= 13.3;
          });
          d.y -= 2.5;
        }
        d.y -= 3;
      } else if ("kv" in b) {
        const kw = Math.min(190, W * 0.36);
        for (const [k, val] of b.kv) {
          const lines = d.wrap(val, W - kw - 10, 9.5, d.bold);
          const h = Math.max(1, lines.length) * 13 + 8;
          d.ensure(h);
          d.rule(d.y, LINE, x0, x0 + W, 0.6);
          d.page.drawText(d.s(k), { x: x0, y: d.y - 13, size: 8.5, font: d.reg, color: MUTE });
          lines.forEach((l, i) => d.page.drawText(l, { x: x0 + kw, y: d.y - 13 - i * 13, size: 9.5, font: d.bold, color: INK }));
          d.y -= h;
        }
        d.rule(d.y, LINE, x0, x0 + W, 0.6);
        d.y -= 10;
      } else if ("box" in b) {
        const [first, ...rest] = b.box.split("\n");
        const head = rest.length ? first : null;
        const body = rest.length ? rest.join("\n") : first;
        const lines = d.wrap(body, W - 24, 9.5, head ? d.reg : d.bold);
        const h = lines.length * 13.3 + (head ? 18 : 0) + 16;
        d.ensure(Math.min(h, 400));
        d.page.drawRectangle({ x: x0, y: d.y - h, width: W, height: h, color: SOFT });
        d.page.drawRectangle({ x: x0, y: d.y - h, width: 2.5, height: h, color: ACCENT });
        let yy = d.y - 8;
        if (head) {
          d.page.drawText(d.s(head), { x: x0 + 12, y: yy - 10, size: 10, font: d.bold, color: INK });
          yy -= 18;
        }
        for (const l of lines) {
          d.page.drawText(l, { x: x0 + 12, y: yy - 10, size: 9.5, font: head ? d.reg : d.bold, color: INK });
          yy -= 13.3;
        }
        d.y -= h + 10;
      } else if ("sign" in b) {
        const cols = 2;
        const cw = (W - 24) / cols;
        for (let i = 0; i < b.sign.length; i += cols) {
          d.ensure(70);
          const top = d.y - 6;
          b.sign.slice(i, i + cols).forEach((who, j) => {
            const x = x0 + j * (cw + 24);
            d.page.drawLine({ start: { x, y: top - 30 }, end: { x: x + cw * 0.66, y: top - 30 }, thickness: 0.8, color: INK });
            d.page.drawLine({ start: { x: x + cw * 0.72, y: top - 30 }, end: { x: x + cw, y: top - 30 }, thickness: 0.8, color: INK });
            d.text("Signature", x, top - 40, 7.5, { color: MUTE });
            d.text("Date", x + cw * 0.72, top - 40, 7.5, { color: MUTE });
            d.text(who, x, top - 52, 8.5, { font: d.bold, maxWidth: cw });
          });
          d.y = top - 66;
        }
      }
    }
    d.y -= 8;
  }

  // Page numbers, the footer and an initials box on every page but the last.
  const pages = d.pdf.getPages();
  pages.forEach((p, i) => {
    const y = 26;
    p.drawText(d.s(`${lease.title} · Page ${i + 1} of ${pages.length}`), { x: d.m, y, size: 7.5, font: d.reg, color: MUTE });
    const f = d.s(footer);
    p.drawText(f, { x: d.w - d.m - d.reg.widthOfTextAtSize(f, 7), y, size: 7, font: d.reg, color: MUTE });
    if (i < pages.length - 1 && signers > 0) {
      const label = d.s("Initials");
      const boxes = Math.min(signers, 5);
      const bx = d.w - d.m - boxes * 30;
      p.drawText(label, { x: bx - d.reg.widthOfTextAtSize(label, 7) - 6, y: y + 15, size: 7, font: d.reg, color: MUTE });
      for (let k = 0; k < boxes; k++) p.drawRectangle({ x: bx + k * 30, y: y + 10, width: 24, height: 16, borderColor: LINE, borderWidth: 0.8 });
    }
  });
  return d.save();
}
