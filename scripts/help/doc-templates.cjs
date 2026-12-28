#!/usr/bin/env node
// Builds the ready-to-use document templates (fillable PDFs) from the designs in ./doc-templates/.
//
//   node scripts/help/doc-templates.cjs [--only rental-application] [--out public/forms] [--png dir]
//
// Each design is HTML on fixed US Letter pages. Elements with data-f become real PDF form fields
// laid exactly over the drawn boxes, named and with a tooltip (TU) so PDFTEK's Fill form asks a
// plain question for each one. data-t picks the kind: text (default), multi, check, radio, sig.
// --png also writes a preview image of every page (for checking the design).
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const { PDFDocument, PDFName, PDFHexString, PDFString, StandardFonts, rgb } = require("pdf-lib");

const args = process.argv.slice(2);
const arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const ROOT = path.join(__dirname, "..", "..");
const OUT = path.resolve(ROOT, arg("--out", "public/forms"));
const PNG = arg("--png", "");
const ONLY = arg("--only", "");

const W = 816, H = 1056; // US Letter at 96 px per inch
const PT = 72 / 96;

// ---------- authoring helpers used by the designs ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const h = {
  esc,
  /** A labelled box. span: columns out of 12. */
  f: (name, label, o = {}) =>
    `<div class="fd${o.t === "multi" ? " multi" : ""}" style="grid-column:span ${o.span ?? 6}"><label>${esc(label)}${o.hint ? ` <em>${esc(o.hint)}</em>` : ""}</label><i data-f="${name}" data-t="${o.t ?? "text"}" data-tip="${esc(o.tip ?? label)}"${o.h ? ` style="height:${o.h}px"` : ""}></i></div>`,
  row: (...cells) => `<div class="grid">${cells.join("")}</div>`,
  sec: (n, title, note, body) =>
    `<section><header><b>${n}</b><h2>${esc(title)}</h2>${note ? `<p>${esc(note)}</p>` : ""}</header>${body}</section>`,
  cb: (name, label, tip) => `<span class="opt"><i class="box" data-f="${name}" data-t="check" data-tip="${esc(tip ?? label)}"></i>${esc(label)}</span>`,
  /** A yes/no question as a radio group. */
  yn: (name, q, tip) =>
    `<div class="yn"><span>${esc(q)}</span><span class="opt"><i class="box round" data-f="${name}" data-t="radio" data-v="Yes" data-tip="${esc(tip ?? q)}"></i>Yes</span><span class="opt"><i class="box round" data-f="${name}" data-t="radio" data-v="No" data-tip="${esc(tip ?? q)}"></i>No</span></div>`,
  sig: (name, label, tip) => `<div class="fd sigfd" style="grid-column:span 6"><i class="sig" data-f="${name}" data-t="sig" data-tip="${esc(tip ?? label)}"></i><label>${esc(label)}</label></div>`,
  /** A table of repeated rows: cols = [[key, header, span]]. */
  table: (prefix, cols, rows, tip) => {
    const head = `<div class="grid th">${cols.map(([, hd, s]) => `<div style="grid-column:span ${s}">${esc(hd)}</div>`).join("")}</div>`;
    let body = "";
    for (let r = 1; r <= rows; r++)
      body += `<div class="grid tr">${cols.map(([k, hd, s]) => `<div style="grid-column:span ${s}"><i data-f="${prefix}${r}_${k}" data-t="text" data-tip="${esc(`${tip} ${r}: ${hd.charAt(0).toLowerCase() + hd.slice(1)}`)}"></i></div>`).join("")}</div>`;
    return `<div class="tbl">${head}${body}</div>`;
  },
};

const CSS = `
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
body { font: 400 9.5px/1.45 "DocInter", sans-serif; color: #1b1f27; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position: relative; width: ${W}px; height: ${H}px; padding: 46px 54px 58px; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; gap: 14px; }
.page:last-child { page-break-after: auto; }
.top { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; padding-bottom: 14px; border-bottom: 2px solid var(--ink); }
.top .kicker { font: 600 9px/1 "DocInter"; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); margin-bottom: 8px; }
.top h1 { font: 700 30px/1 "DocInter"; letter-spacing: -.02em; color: var(--ink); }
.top .sub { margin-top: 6px; color: #5b6170; font-size: 10px; max-width: 360px; }
.top .from { width: 250px; }
.mini { display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px; border-bottom: 1px solid #e3e5ea; font: 600 9px/1 "DocInter"; letter-spacing: .12em; text-transform: uppercase; color: #8a8f9c; }
.mini b { color: var(--ink); letter-spacing: .02em; text-transform: none; font-size: 11px; }
section { display: flex; flex-direction: column; gap: 7px; }
section header { display: flex; align-items: baseline; gap: 9px; margin-bottom: 1px; }
section header b { font: 700 9px/1 "DocInter"; color: #fff; background: var(--accent); border-radius: 4px; padding: 3px 5px; min-width: 18px; text-align: center; }
section header h2 { font: 700 12.5px/1 "DocInter"; letter-spacing: -.005em; color: var(--ink); }
section header p { color: #6b7180; font-size: 9px; margin-left: auto; text-align: right; }
.grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 7px 10px; }
.fd { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.fd label { font: 500 7.6px/1.2 "DocInter"; letter-spacing: .05em; text-transform: uppercase; color: #6b7180; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fd label em { font-style: normal; text-transform: none; letter-spacing: 0; color: #9aa0ad; }
.fd i, .tbl i { display: block; height: 21px; background: var(--fill); border-bottom: 1.2px solid #b9bec8; border-radius: 3px 3px 0 0; }
.fd.multi i { height: 40px; }
.tbl { border: 1px solid #e3e5ea; border-radius: 6px; overflow: hidden; }
.tbl .grid { gap: 0; }
.tbl .th { background: var(--soft); font: 600 7.6px/1 "DocInter"; letter-spacing: .05em; text-transform: uppercase; color: #5b6170; }
.tbl .th > div { padding: 6px 8px; }
.tbl .tr { border-top: 1px solid #e9ebef; }
.tbl .tr > div + div, .tbl .th > div + div { border-left: 1px solid #e9ebef; }
.tbl i { background: transparent; border: 0; height: 20px; border-radius: 0; }
.opts { display: flex; flex-wrap: wrap; gap: 6px 16px; align-items: center; }
.opt { display: inline-flex; align-items: center; gap: 6px; font-size: 9.5px; color: #2b303a; }
.box { display: inline-block; width: 11px; height: 11px; border: 1.2px solid #8d93a0; border-radius: 2.5px; background: #fff; flex: none; }
.box.round { border-radius: 50%; }
.yn { display: flex; align-items: center; gap: 14px; padding: 5px 0; border-bottom: 1px dashed #e3e5ea; }
.yn > span:first-child { flex: 1; }
.note { color: #5b6170; font-size: 8.8px; line-height: 1.5; }
.card { border: 1px solid #e3e5ea; background: var(--soft); border-radius: 8px; padding: 11px 13px; }
.legal { font-size: 8.8px; line-height: 1.55; color: #3a3f4b; }
.legal p + p { margin-top: 5px; }
.sigfd { justify-content: flex-end; }
.sigfd i.sig { height: 34px; background: transparent; border-bottom: 1.2px solid #1b1f27; border-radius: 0; }
.sigfd label { margin-top: 3px; }
.spacer { flex: 1; }
.page::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 6px; background: linear-gradient(90deg, var(--ink) 0 62%, var(--accent) 62% 100%); }
.grid:has(.sigfd) { align-items: end; }
.pair { display: grid; grid-template-columns: 1.15fr 1fr; gap: 12px; }
.cardh { font: 700 8px/1 "DocInter"; letter-spacing: .14em; text-transform: uppercase; color: var(--ink); margin-bottom: 9px; }
.list { display: flex; flex-direction: column; gap: 7px; }
.list .opt { align-items: flex-start; line-height: 1.35; }
.list .box { margin-top: 1px; }
.office { background: #fff; border-style: dashed; }
.office .fd i { background: var(--soft); }
.foot { position: absolute; left: 54px; right: 54px; bottom: 26px; display: flex; justify-content: space-between; font-size: 7.8px; color: #9aa0ad; border-top: 1px solid #eceef2; padding-top: 7px; }
`;

// Inter (SIL OFL, see fonts/OFL-LICENSE.txt) as webfonts: Chromium embeds these as normal
// TrueType fonts, where the system's OpenType copies come out as Type 3.
const FONTS = [400, 500, 600, 700]
  .map((w) => `@font-face{font-family:"DocInter";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, "doc-templates", "fonts", `inter-latin-${w}-normal.woff2`)).toString("base64")}) format("woff2")}`)
  .join("");

function htmlFor(t) {
  const pages = t.pages(h);
  const n = pages.length;
  const body = pages
    .map((p, i) => `<div class="page">${p}<div class="foot"><span>${esc(t.footer)} · Page ${i + 1} of ${n}</span><span>Free template · pdftek.com</span></div></div>`)
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}:root{--ink:${t.ink};--accent:${t.accent};--fill:${t.fill};--soft:${t.soft}}${CSS}</style></head><body>${body}</body></html>`;
}

async function build(browser, t) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(htmlFor(t), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // Nothing may spill off a page.
  const over = await page.$$eval(".page", (ps) => ps.map((p, i) => [i + 1, Math.max(...[...p.children].filter((c) => !c.classList.contains("foot")).map((c) => c.getBoundingClientRect().bottom - p.getBoundingClientRect().top))]).filter(([, b]) => b > 1056 - 50));
  if (over.length) throw new Error(`${t.slug}: content runs past the footer on page(s) ${over.map((o) => `${o[0]} (${Math.round(o[1])}px)`).join(", ")}`);
  const fields = await page.$$eval("[data-f]", (els) => {
    const pages = [...document.querySelectorAll(".page")];
    return els.map((e) => {
      const pg = e.closest(".page");
      const pr = pg.getBoundingClientRect(), r = e.getBoundingClientRect();
      return { name: e.dataset.f, t: e.dataset.t, v: e.dataset.v, tip: e.dataset.tip, page: pages.indexOf(pg), x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height };
    });
  });
  const pdf = await page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true });
  if (PNG) {
    fs.mkdirSync(PNG, { recursive: true });
    const ps = await page.$$(".page");
    for (let i = 0; i < ps.length; i++) await ps[i].screenshot({ path: path.join(PNG, `${t.slug}-p${i + 1}.png`) });
  }
  await page.close();
  return addFields(pdf, t, fields);
}

const tipOf = (f, tip) => f.acroField.dict.set(PDFName.of("TU"), PDFHexString.fromText(tip));

async function addFields(bytes, t, fields) {
  const doc = await PDFDocument.load(bytes);
  doc.setTitle(t.title);
  doc.setSubject(t.subject);
  doc.setCreator("pdftek.com");
  doc.setProducer("pdftek.com");
  doc.setKeywords(t.keywords ?? []);
  const helv = await doc.embedFont(StandardFonts.Helvetica);
  const form = doc.getForm();
  const pages = doc.getPages();
  const seen = new Set();
  const radios = new Map();
  const box = (f, pad = 0) => {
    const pg = pages[f.page];
    const ph = pg.getHeight();
    return { pg, rect: { x: (f.x + pad) * PT, y: ph - (f.y + f.h - pad) * PT, width: (f.w - 2 * pad) * PT, height: (f.h - 2 * pad) * PT } };
  };
  const clear = { borderWidth: 0, borderColor: undefined, backgroundColor: undefined };
  for (const f of fields) {
    // A name used twice is one field shown in two places (e.g. the applicant's name on every page).
    const again = seen.has(f.name);
    if (again && f.t !== "radio" && f.t !== "text") throw new Error(`${t.slug}: duplicate field ${f.name}`);
    seen.add(f.name);
    if (again && f.t === "text") {
      const { pg, rect } = box(f);
      form.getTextField(f.name).addToPage(pg, { ...rect, x: rect.x + 2, width: rect.width - 4, ...clear, textColor: rgb(0.07, 0.09, 0.13), font: helv });
    } else if (f.t === "text" || f.t === "multi") {
      const { pg, rect } = box(f);
      const tf = form.createTextField(f.name);
      if (f.t === "multi") tf.enableMultiline();
      tf.addToPage(pg, { ...rect, x: rect.x + 2, width: rect.width - 4, ...clear, textColor: rgb(0.07, 0.09, 0.13), font: helv });
      tf.setFontSize(f.t === "multi" ? 9 : 10);
      tipOf(tf, f.tip);
    } else if (f.t === "check") {
      const { pg, rect } = box(f);
      const cb = form.createCheckBox(f.name);
      cb.addToPage(pg, { ...rect, ...clear, textColor: rgb(0.07, 0.09, 0.13) });
      tipOf(cb, f.tip);
    } else if (f.t === "radio") {
      // pdf-lib always paints a white disc behind radio buttons, so keep it inside the drawn ring.
      const { pg, rect } = box(f, 1.6);
      let rg = radios.get(f.name);
      if (!rg) { rg = form.createRadioGroup(f.name); tipOf(rg, f.tip); radios.set(f.name, rg); }
      rg.addOptionToPage(f.v, pg, { ...rect, ...clear, textColor: rgb(0.07, 0.09, 0.13) });
    } else if (f.t === "sig") {
      addSignature(doc, form, pages[f.page], box(f).rect, f.name, f.tip);
    }
  }
  form.updateFieldAppearances(helv);
  // pdf-lib names radio states 0, 1, 2… and keeps the labels in /Opt, which many readers
  // (PDFTEK's Fill form included) show as numbers. Name each state after its option instead.
  for (const rg of radios.values()) {
    const opts = rg.getOptions();
    rg.acroField.getWidgets().forEach((w, i) => {
      for (const kind of ["N", "D"]) {
        const ap = w.dict.lookup(PDFName.of("AP"))?.lookup(PDFName.of(kind));
        const v = ap?.get(PDFName.of(String(i)));
        if (!v) continue;
        ap.delete(PDFName.of(String(i)));
        ap.set(PDFName.of(opts[i]), v);
      }
    });
    rg.acroField.dict.delete(PDFName.of("Opt"));
  }
  return Buffer.from(await doc.save());
}

/** pdf-lib can't create signature fields, so build the /Sig widget by hand. */
function addSignature(doc, form, page, r, name, tip) {
  const ctx = doc.context;
  const widget = ctx.obj({
    Type: "Annot",
    Subtype: "Widget",
    FT: "Sig",
    T: PDFString.of(name),
    TU: PDFHexString.fromText(tip),
    Rect: [r.x, r.y, r.x + r.width, r.y + r.height],
    F: 4,
    P: page.ref,
  });
  const ref = ctx.register(widget);
  page.node.addAnnot(ref);
  form.acroForm.addField(ref);
  form.acroForm.dict.set(PDFName.of("SigFlags"), ctx.obj(1));
}

(async () => {
  const dir = path.join(__dirname, "doc-templates");
  const all = fs.readdirSync(dir).filter((f) => f.endsWith(".cjs")).map((f) => require(path.join(dir, f)));
  const list = ONLY ? all.filter((t) => ONLY.split(",").includes(t.slug)) : all;
  if (!list.length) throw new Error("no templates matched");
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const t of list) {
    const pdf = await build(browser, t);
    fs.writeFileSync(path.join(OUT, `${t.slug}.pdf`), pdf);
    console.log(`${t.slug}.pdf  ${(pdf.length / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
