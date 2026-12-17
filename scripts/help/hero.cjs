// Takes the screenshots shown in the website hero (homepage and /for/<audience>) from the real app,
// with fictional demo data, for each audience:
//   request.png  the owner's view of a document request filling up
//   doc.png      the signed PDF in the library (signed for real on the signing page)
//   ai.png       an Ask AI answer with page citations
//   extra.png    a payment on Home, a statement converted to Excel, or the certificate of completion
//
//   node scripts/help/smtp-sink.cjs 2527 <mail dir> &
//   node scripts/help/mock-ai.cjs 4012 &
//   DATA_DIR=<empty dir> APP_URL=http://localhost:3200 SMTP_URL=smtp://localhost:2527 ANTHROPIC_API_KEY=mock \
//   ANTHROPIC_BASE_URL=http://localhost:4012 STRIPE_SECRET_KEY=sk_test_placeholder PDFTEK_FAKE_PAYMENTS=1 npx next start -p 3200
//   node scripts/help/hero.cjs --base http://localhost:3200 --db <DATA_DIR>/pdftek.db --out <raw dir> \
//        --font <handwriting .woff2> [--only landlords,...]
//   node scripts/help/hero.cjs --finish <raw dir>      (writes public/hero/<audience>/<card>.webp)
//
// The signature pad types names in the script fonts Windows and macOS ship; a Linux capture machine has
// none, so --font loads a handwriting font under the first of those names (e.g. @fontsource/mrs-saint-delafield).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > -1 ? process.argv[i + 1] : d;
};
const BASE = arg("base", "http://localhost:3200");
const DB = arg("db");
const OUT = arg("out");
const FONT = arg("font");
const ONLY = arg("only", "") ? new Set(arg("only").split(",")) : null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const db = () => new DatabaseSync(DB);
const CHROME = fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {};
const H = 3600_000;
/** How the client's and signer's browsers look in audit trails: a phone, from a documentation-range IP. */
const CLIENT = {
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  extraHTTPHeaders: { "x-forwarded-for": "203.0.113.42" },
};

/* ------------------------------------------------------------------ sample documents (fictional) */
const css = `body{font-family:Georgia,serif;color:#222;margin:0}h1{font-family:Helvetica,Arial,sans-serif}
.pg{position:relative;height:1056px;box-sizing:border-box;padding:56px 64px;page-break-after:always}.pg:last-child{page-break-after:auto}
.band{background:#1b3a6b;color:#fff;margin:-56px -64px 28px;padding:36px 64px;font-family:Helvetica,Arial,sans-serif}
.band h1{margin:0;font-size:30px}.band p{margin:6px 0 0;opacity:.85}
h2{font-family:Helvetica,Arial,sans-serif;color:#1b3a6b;font-size:16px;margin:20px 0 6px}
p,li{font-size:12.5px;line-height:1.6}table{width:100%;border-collapse:collapse;font-family:Helvetica,Arial,sans-serif;font-size:12px}
th,td{border:1px solid #c9d1dc;padding:6px 8px;text-align:left}th{background:#e8eef7}td.n{text-align:right}
.sig{display:flex;gap:40px;position:absolute;left:64px;right:64px;top:760px}.sig div{flex:1;border-top:1px solid #333;padding-top:6px;font-size:12px;font-family:Helvetica,Arial,sans-serif}`;

const pg = (title, sub, color, body) => `<div class="pg"><div class="band" style="background:${color}"><h1>${title}</h1><p>${sub}</p></div>${body}</div>`;
/** A one-page document to sign: the signature line sits at 760px of the 1056px page. */
const toSign = (title, sub, color, body, who) => pg(title, sub, color, `${body}<div class="sig"><div>${who}</div><div>Date</div></div>`);
const table = (rows) => `<table>${rows.map((r, i) => `<tr>${r.map((c, j) => (i ? `<td${j ? ' class="n"' : ""}>${c}</td>` : `<th${j ? ' class="n"' : ""}>${c}</th>`)).join("")}</tr>`).join("")}</table>`;
const plain = (title, sub, color, text) => pg(title, sub, color, `<p>${text}</p>`);

const payslip = (month) =>
  pg("Payslip", `Harbor Logistics Inc. · Pay period ${month} 2026`, "#0f5132", `<p><b>Employee:</b> Jordan Reyes · Warehouse Supervisor · ID 20417</p>${table([["Earnings", "Amount"], ["Base salary", "5,250.00"], ["Federal and state tax", "-812.40"], ["Benefits", "-257.60"], ["<b>Net pay</b>", "<b>4,180.00</b>"]])}`);
const w2 = (name, employer, wages, fed) =>
  pg("Form W-2 · 2026", `Wage and Tax Statement · ${employer}`, "#3b2f6b", `<p><b>Employee:</b> ${name}</p>${table([["Box", "Amount"], ["1 Wages, tips, other compensation", wages], ["2 Federal income tax withheld", fed], ["3 Social security wages", wages], ["5 Medicare wages and tips", wages]])}`);
const STATEMENT = pg(
  "Cascade Community Bank",
  "Business Checking · Statement period Mar 1 – Mar 31, 2026",
  "#0f5132",
  `<p><b>Morgan &amp; Co. LLC</b><br>Account ending 4821</p>${table([
    ["Date", "Description", "Withdrawals", "Deposits", "Balance"],
    ["03/01", "Opening balance", "", "", "24,310.55"],
    ["03/03", "Client payment – Fernwood Dental", "", "4,800.00", "29,110.55"],
    ["03/05", "Northwind Supplies – INV 2041", "16,750.00", "", "12,360.55"],
    ["03/09", "Payroll – March 1st half", "6,920.40", "", "5,440.15"],
    ["03/14", "Client payment – Harbor Realty", "", "7,250.00", "12,690.15"],
    ["03/18", "Office rent – Elm Street", "3,100.00", "", "9,590.15"],
    ["03/22", "Software subscriptions", "412.99", "", "9,177.16"],
    ["03/25", "Client payment – Lumen Studio", "", "3,600.00", "12,777.16"],
    ["03/31", "Monthly service fee", "15.00", "", "12,762.16"],
  ])}`,
);

const AUDIENCES = {
  landlords: {
    user: { name: "Riley Carter", email: "riley@oakstreetrentals.example", workspace: "Oak Street Rentals", work: "landlord" },
    request: {
      title: "Tenant application · 14 Oak St",
      recipient: { name: "Jordan Reyes", email: "jordan.reyes@example.com" },
      message: "Thanks for applying for 14 Oak St! Please upload these so I can review your application.",
      items: [
        { label: "Photo ID", note: "Driver's license or passport", file: ["Jordan Reyes - photo ID.pdf", plain("Photo ID", "Front and back", "#334155", "Driver's license · Jordan Reyes")] },
        { label: "Last 3 payslips", note: "September to November", file: ["Payslips Sep-Nov 2026.pdf", payslip("September") + payslip("October") + payslip("November")] },
        { label: "Rental application form", note: "Signed", file: ["Rental application - Jordan Reyes.pdf", plain("Rental Application", "14 Oak Street, Apt 3B", "#7a2e0e", "Applicant: Jordan Reyes · Employer: Harbor Logistics Inc. · Monthly income: $5,250")] },
        { label: "Landlord reference", note: "From your current landlord" },
      ],
    },
    sign: {
      file: "Residential Lease - 14 Oak St.pdf",
      title: "Residential Lease Agreement",
      signer: { name: "Jordan Reyes", email: "jordan.reyes@example.com" },
      html: toSign(
        "Residential Lease Agreement",
        "14 Oak Street, Apt 3B, Austin, TX 78704",
        "#1b3a6b",
        `<p>This Lease is made on <b>December 1, 2026</b> between <b>Riley Carter</b> ("Landlord") and <b>Jordan Reyes</b> ("Tenant") for the residence at 14 Oak Street, Apt 3B, Austin, Texas.</p>
<h2>1. Term</h2><p>The lease runs for <b>12 months</b>, from January 1, 2027 to December 31, 2027.</p>
<h2>2. Rent</h2><p>Monthly rent is <b>$1,250.00</b>, due on the 1st of each month. A late fee of $50 applies after the 5th.</p>
<h2>3. Security deposit</h2><p>Tenant pays a security deposit of <b>$1,250.00</b> on signing. It is returned within 30 days of move-out, less any lawful deductions.</p>
<h2>4. Repairs</h2><p>Landlord handles structural, plumbing and appliance repairs. Tenant reports problems promptly and keeps the unit clean.</p>
<h2>5. Utilities</h2><p>Tenant pays electricity, internet and gas. Landlord pays water, sewer and trash collection.</p>
<h2>6. Pets and smoking</h2><p>One cat or small dog is allowed with written approval. No smoking anywhere in the unit or on the balcony.</p>`,
        "Tenant",
      ),
    },
    ai: { doc: "Payslips Sep-Nov 2026.pdf", question: "Does the income cover 3× the rent?" },
    extra: { kind: "paid", cents: 125000 },
  },

  freelancers: {
    user: { name: "Alex Rivera", email: "alex@riveradesign.example", workspace: "Rivera Design", work: "freelancer" },
    request: {
      title: "New client onboarding · Brightside Studio",
      recipient: { name: "Maya Chen", email: "maya@brightside.example" },
      message: "Excited to work together! Please send these over so we can kick off.",
      items: [
        { label: "W-9", note: "Signed and dated", file: ["W-9 - Brightside Studio LLC.pdf", plain("Form W-9", "Request for Taxpayer Identification Number", "#334155", "Brightside Studio LLC · EIN on file")] },
        { label: "Project brief", note: "Goals, audience, timeline", file: ["Brightside brand refresh brief.pdf", plain("Brand Refresh Brief", "Brightside Studio · Q1 2027", "#7a2e0e", "A refreshed logo, color system and social templates for the spring launch.")] },
        { label: "Current logo files", note: "Any format", file: ["Brightside logo files.pdf", plain("Logo files", "Brightside Studio", "#0f5132", "Primary and secondary marks, light and dark versions.")] },
        { label: "Brand guidelines", note: "If you have them" },
      ],
    },
    sign: {
      file: "Design Services Agreement - Brightside Studio.pdf",
      title: "Design Services Agreement",
      signer: { name: "Maya Chen", email: "maya@brightside.example" },
      html: toSign(
        "Design Services Agreement",
        "Rivera Design and Brightside Studio LLC",
        "#7a2e0e",
        `<p>This Agreement is made on <b>December 14, 2026</b> between <b>Alex Rivera</b>, trading as Rivera Design ("Designer"), and <b>Brightside Studio LLC</b> ("Client").</p>
<h2>1. Scope</h2><p>Designer will deliver a refreshed logo, a color and type system, and ten social media templates, as described in the project brief.</p>
<h2>2. Fees</h2><p>The total fee is <b>$4,800.00</b>. A deposit of 50% ($2,400) is due on signing. The balance is due 15 days after final delivery.</p>
<h2>3. Revisions</h2><p>Two rounds of revisions are included. Further rounds are billed at $95 an hour.</p>
<h2>4. Timeline</h2><p>First concepts within 10 business days of the deposit. Final files by February 12, 2027.</p>
<h2>5. Ownership</h2><p>Client owns the final approved designs once paid in full. Designer may show the work in a portfolio.</p>`,
        "Client",
      ),
    },
    ai: { doc: "Design Services Agreement - Brightside Studio.pdf", question: "What are the payment terms?" },
    extra: { kind: "paid", cents: 240000 },
  },

  accountants: {
    user: { name: "Morgan Lee", email: "morgan@leecpa.example", workspace: "Lee & Partners CPA", work: "accountant" },
    request: {
      title: "Individual tax return (1040) · The Parks",
      recipient: { name: "Dana Park", email: "dana.park@example.com" },
      message: "Hi Dana and Chris, here's everything we need for your 2026 return.",
      items: [
        { label: "W-2s", note: "From every employer", file: ["W-2s 2026 - Dana and Chris Park.pdf", w2("Dana Park", "Fernwood Dental PC", "86,400.00", "11,220.00") + w2("Chris Park", "Harbor Realty LLC", "62,220.00", "8,654.00")] },
        { label: "1099-INT and 1099-DIV", note: "Bank and brokerage", file: ["1099s 2026 - Park.pdf", plain("Forms 1099-INT and 1099-DIV", "Tax year 2026", "#334155", "Interest income $1,284.16 · Ordinary dividends $2,910.40")] },
        { label: "Mortgage interest (1098)", note: "From your lender", file: ["1098 Mortgage interest 2026.pdf", plain("Form 1098", "Mortgage Interest Statement · 2026", "#0f5132", "Mortgage interest received $14,862.33")] },
        { label: "Last year's return", note: "PDF from your preparer" },
      ],
    },
    sign: {
      file: "Engagement Letter 2026 - Park.pdf",
      title: "Engagement Letter 2026",
      signer: { name: "Dana Park", email: "dana.park@example.com" },
      html: toSign(
        "Engagement Letter",
        "Lee & Partners CPA · 2026 individual tax return",
        "#3b2f6b",
        `<p>Dear Dana and Chris, thank you for choosing <b>Lee &amp; Partners CPA</b>. This letter confirms the terms of our engagement.</p>
<h2>1. Services</h2><p>We will prepare your 2026 federal and Oregon individual income tax returns from the information you provide.</p>
<h2>2. Your responsibilities</h2><p>You are responsible for the accuracy and completeness of the documents you send us and for keeping the records that support them.</p>
<h2>3. Fees</h2><p>Our fee is <b>$650.00</b>, payable when the returns are ready to file.</p>
<h2>4. Deadlines</h2><p>Documents received by March 15, 2027 will be filed by April 15, 2027. Later documents may require an extension.</p>`,
        "Client",
      ),
    },
    ai: { doc: "W-2s 2026 - Dana and Chris Park.pdf", question: "What's the total W-2 income?" },
    extra: { kind: "excel", file: ["Bank statement March 2026 - Morgan & Co.pdf", STATEMENT] },
  },

  "small-business": {
    user: { name: "Priya Shah", email: "priya@cedarpine.example", workspace: "Cedar & Pine Cafe", work: "small-business" },
    request: {
      title: "New hire paperwork · Sam Lee",
      recipient: { name: "Sam Lee", email: "sam.lee@example.com" },
      message: "Welcome to the team, Sam! Please send these before your first shift on Monday.",
      items: [
        { label: "Photo ID for I-9", note: "Passport or driver's license", file: ["Sam Lee - photo ID.pdf", plain("Photo ID", "Front and back", "#334155", "Driver's license · Sam Lee")] },
        { label: "W-4", note: "Filled in and signed", file: ["W-4 - Sam Lee.pdf", plain("Form W-4", "Employee's Withholding Certificate · 2027", "#334155", "Sam Lee · Single · No dependents")] },
        { label: "Direct deposit form", note: "With a voided check", file: ["Direct deposit - Sam Lee.pdf", plain("Direct Deposit Authorization", "Cedar & Pine Cafe", "#0f5132", "Checking account ending 7310")] },
        { label: "Signed handbook acknowledgment", note: "Due Friday" },
      ],
    },
    sign: {
      file: "Offer Letter - Sam Lee.pdf",
      title: "Offer Letter",
      signer: { name: "Sam Lee", email: "sam.lee@example.com" },
      html: toSign(
        "Offer Letter",
        "Cedar & Pine Cafe · 210 Alder Street, Portland, OR",
        "#0f5132",
        `<p>Dear Sam, we're delighted to offer you the position of <b>Shift Lead</b> at Cedar &amp; Pine Cafe.</p>
<h2>Start date</h2><p>Monday, January 4, 2027, at our Alder Street location.</p>
<h2>Pay</h2><p><b>$22.50 an hour</b>, paid every two weeks by direct deposit, plus a share of tips.</p>
<h2>Hours</h2><p>About 32 hours a week, mostly mornings. Your schedule is posted two weeks ahead.</p>
<h2>Benefits</h2><p>Paid time off from day one, a free meal each shift, and health coverage after 60 days.</p>
<p>Please sign below to accept this offer. We can't wait to have you on the team.</p>`,
        "Employee",
      ),
    },
    library: [
      [
        "Invoice INV-7731 - Cedar Office Supply.pdf",
        pg(
          "Invoice INV-7731",
          "Cedar Office Supply · PO-2291",
          "#7a2e0e",
          `<p><b>Bill to:</b> Cedar &amp; Pine Cafe · <b>Terms:</b> Net 30 · Due January 16, 2027</p>${table([["Description", "Amount"], ["Paper cups and lids (12 cases)", "1,284.00"], ["Compostable cutlery", "612.40"], ["Napkins and sleeves", "1,016.00"], ["Cleaning supplies", "1,000.00"], ["<b>Total due</b>", "<b>$3,912.40</b>"]])}`,
        ),
      ],
    ],
    ai: { doc: "Invoice INV-7731 - Cedar Office Supply.pdf", question: "Does the invoice match the PO?" },
    extra: { kind: "certificate" },
  },
};

async function makeSamples(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(CHROME);
  const p = await b.newPage();
  for (const a of Object.values(AUDIENCES)) {
    const files = [[a.sign.file, a.sign.html], ...a.request.items.filter((i) => i.file).map((i) => i.file), ...(a.library ?? []), ...(a.extra.file ? [a.extra.file] : [])];
    for (const [name, html] of files) {
      await p.setContent(`<html><head><style>${css}</style></head><body>${html}</body></html>`);
      await p.pdf({ path: path.join(dir, name), format: "Letter", printBackground: true });
    }
  }
  await b.close();
}

/* ------------------------------------------------------------------ capture */
async function account(browser, a) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("pdftek-tour", "done");
      localStorage.setItem("pdftek-invite-hide", "1");
    } catch {}
  });
  const p = await ctx.newPage();
  const r = await p.request.post(`${BASE}/api/auth/signup`, { data: { name: a.user.name, email: a.user.email, password: "hero-demo-2026" } });
  if (!r.ok()) throw new Error(`signup ${r.status()} ${await r.text()}`);
  await p.goto(`${BASE}/app`, { waitUntil: "networkidle" });
  const wid = p.url().split("/app/")[1].split(/[/?]/)[0];
  const d = db();
  d.prepare("UPDATE workspaces SET plan='pro', name=?, credits=550 WHERE id=?").run(a.user.workspace, wid);
  d.prepare("UPDATE users SET email_verified_at=created_at WHERE email=?").run(a.user.email);
  await p.request.patch(`${BASE}/api/me`, { data: { work: a.user.work } });
  return { ctx, p, wid };
}

async function upload(p, wid, file) {
  const res = await p.request.post(`${BASE}/api/workspaces/${wid}/documents`, { multipart: { files: { name: path.basename(file), mimeType: "application/pdf", buffer: fs.readFileSync(file) } } });
  if (!res.ok()) throw new Error("upload " + (await res.text()));
  return (await res.json()).documents[0].id;
}

/** Opens a document and waits until its pages have finished their sharp re-render. */
async function openDoc(p, wid, docId, tall = false) {
  await p.setViewportSize({ width: 1440, height: tall ? 1600 : 900 });
  await p.goto(`${BASE}/app/${wid}?doc=${docId}`, { waitUntil: "networkidle" });
  await sleep(6000);
  await p.addStyleTag({ content: ".viewer-float{display:none!important}" });
}

/** 1. The client uploads from their own browser; the owner's request view, as it looks two days in. */
async function captureRequest(browser, { p, wid }, a, samples, out) {
  const r = a.request;
  const cr = await p.request.post(`${BASE}/api/workspaces/${wid}/requests`, {
    data: { title: r.title, message: r.message, recipientName: r.recipient.name, recipientEmail: r.recipient.email, items: r.items.map((i) => ({ label: i.label, note: i.note })), verify: "none", autoRemind: true },
  });
  const created = await cr.json();
  if (!cr.ok()) throw new Error("request " + JSON.stringify(created));
  const rc = await browser.newContext(CLIENT);
  const token = created.link.split("/request/")[1];
  const view = await (await rc.request.get(`${BASE}/api/public/requests/${token}`)).json();
  for (const it of r.items) {
    if (!it.file) continue;
    const item = view.items.find((x) => x.label === it.label);
    const up = await rc.request.post(`${BASE}/api/public/requests/${token}`, { multipart: { itemId: item.id, files: { name: it.file[0], mimeType: "application/pdf", buffer: fs.readFileSync(path.join(samples, it.file[0])) } } });
    if (!up.ok()) throw new Error("upload " + (await up.text()));
    await sleep(400);
  }
  await rc.close();
  // Spread the timeline out: sent two days ago, files arriving since.
  const d = db();
  const t0 = Date.now() - 50 * H;
  d.prepare("UPDATE doc_requests SET created_at = ?, viewed_at = ? WHERE id = ?").run(t0, t0 + 3 * H, created.id);
  const ups = [t0 + 4 * H, t0 + 27 * H, t0 + 46 * H];
  d.prepare("SELECT id FROM doc_request_items WHERE request_id = ? AND uploaded_at IS NOT NULL ORDER BY uploaded_at").all(created.id).forEach((row, i) => d.prepare("UPDATE doc_request_items SET uploaded_at = ? WHERE id = ?").run(ups[i] ?? ups[2], row.id));
  const evs = d.prepare("SELECT rowid AS rid, kind FROM doc_request_events WHERE request_id = ? ORDER BY created_at, rowid").all(created.id);
  let u = 0;
  for (const e of evs) d.prepare("UPDATE doc_request_events SET created_at = ? WHERE rowid = ?").run(e.kind === "created" ? t0 : /upload/.test(e.kind) ? ups[Math.min(u++, 2)] : t0 + 60_000, e.rid);
  // As if the client had confirmed an emailed code (the demo skips the inbox).
  d.prepare("UPDATE doc_requests SET verify = 'email' WHERE id = ?").run(created.id);
  d.prepare("UPDATE doc_request_events SET detail = replace(detail, 'link only', 'email code required'), ip = CASE WHEN ip IS NULL THEN NULL ELSE '203.0.113.42' END WHERE request_id = ?").run(created.id);
  await p.goto(`${BASE}/app/${wid}/requests`, { waitUntil: "networkidle" });
  await sleep(1200);
  await p.locator(".rq-li").first().click();
  await sleep(1500);
  // Keep the checklist in focus: a narrower panel, without the action buttons.
  await p.addStyleTag({ content: ".rq-list{display:none!important}.rq-page{display:block!important}.rq-detail{width:540px!important;max-width:540px!important;margin:0!important}.rq-item .btn-ghost{display:none!important}" });
  await p.evaluate(() => {
    const b = [...document.querySelectorAll(".rq-detail button")].find((x) => /Copy link/.test(x.textContent));
    if (b) b.parentElement.style.display = "none";
  });
  await sleep(400);
  const box = await p.locator(".rq-detail").boundingBox();
  const last = await p.locator(".rq-item").last().boundingBox();
  await p.screenshot({ path: path.join(out, "request.png"), clip: { x: box.x, y: box.y, width: box.width, height: last.y + last.height + 22 - box.y } });
}

/** 2. Sent for signature, signed on the real signing page, then the signed PDF in the library. */
async function captureSign(browser, { p, wid }, a, samples, out) {
  const docId = await upload(p, wid, path.join(samples, a.sign.file));
  const res = await p.request.post(`${BASE}/api/workspaces/${wid}/signatures`, {
    data: {
      documentId: docId,
      title: a.sign.title,
      signers: [{ key: "s1", ...a.sign.signer }],
      fields: [
        { signerKey: "s1", page: 1, x: 0.09, y: 0.655, w: 0.3, h: 0.058, kind: "signature" },
        { signerKey: "s1", page: 1, x: 0.56, y: 0.674, w: 0.24, h: 0.04, kind: "date" },
      ],
    },
  });
  const j = await res.json();
  if (!res.ok()) throw new Error("sign " + JSON.stringify(j));
  const sc = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...CLIENT });
  const sp = await sc.newPage();
  await sp.goto(j.links[0].link.replace(/^https?:\/\/[^/]+/, BASE), { waitUntil: "networkidle" });
  await sleep(2500);
  if (FONT) {
    const b64 = fs.readFileSync(FONT).toString("base64");
    await sp.addStyleTag({ content: `@font-face{font-family:'Brush Script MT';src:url(data:font/woff2;base64,${b64}) format('woff2')}` });
    await sp.evaluate(() => document.fonts.load("48px 'Brush Script MT'"));
  }
  await sp.click("button:has-text('Adopt your signature')");
  await sleep(500);
  await sp.click(".modal .chip:has-text('Type')");
  await sleep(700);
  await sp.click("button:has-text('Adopt and continue')");
  await sleep(800);
  await sp.check(".sign-panel input[type=checkbox]");
  await sp.click("button:has-text('Finish & sign')");
  await sleep(2500);
  if (!(await sp.isVisible("text=Download signed PDF"))) throw new Error("signing did not complete");
  await sc.close();
  // Signed a few minutes ago.
  const d = db();
  const t = Date.now() - 4 * 60_000;
  d.prepare("UPDATE signers SET signed_at = ? WHERE request_id = ?").run(t, j.id);
  if (a.extra.kind === "paid") d.prepare("UPDATE signers SET payment_cents = ?, payment_currency = 'usd', paid_at = ? WHERE request_id = ?").run(a.extra.cents, t, j.id);
  await openDoc(p, wid, docId, true);
  const pg1 = p.locator(".pdf-page").first();
  const b = await pg1.boundingBox();
  // From the top of the page to just under the signature line.
  await p.screenshot({ path: path.join(out, "doc.png"), clip: { x: b.x, y: b.y, width: b.width, height: Math.round(b.height * 0.77) } });
  return docId;
}

/** 3. Ask AI about a document: the answer panel with its page citations. */
async function captureAi({ p, wid }, a, samples, out, docs) {
  const docId = docs[a.ai.doc] ?? (await upload(p, wid, path.join(samples, a.ai.doc)));
  await openDoc(p, wid, docId);
  await p.click(".wb-dtop .wb-btn:has-text('Ask AI')");
  await sleep(1500);
  const box = p.locator(".wb-ai textarea, .wb-ai input[type=text]").last();
  await box.fill(a.ai.question);
  await box.press("Enter");
  await sleep(4500);
  await p.locator(".wb-ai").screenshot({ path: path.join(out, "ai-full.png") });
  const panel = await p.locator(".wb-ai").boundingBox();
  const q = await p.locator(".wb-ai .msg-user, .wb-ai .msg-me").last().boundingBox().catch(() => null);
  const ans = await p.locator(".wb-ai .msg-ai").last().boundingBox();
  const top = (q ?? ans).y - 14;
  await p.screenshot({ path: path.join(out, "ai.png"), clip: { x: panel.x, y: top, width: panel.width, height: ans.y + ans.height + 16 - top } });
}

/** 4. Payment on Home, a statement converted to Excel, or the certificate of completion. */
async function captureExtra({ p, wid }, a, samples, out, signedDoc) {
  if (a.extra.kind === "paid") {
    await p.goto(`${BASE}/app/${wid}`, { waitUntil: "networkidle" });
    await sleep(2500);
    await p.locator(".wb-tc.ok").screenshot({ path: path.join(out, "extra.png") });
  } else if (a.extra.kind === "excel") {
    const docId = await upload(p, wid, path.join(samples, a.extra.file[0]));
    await p.setViewportSize({ width: 760, height: 1300 });
    await p.goto(`${BASE}/app/${wid}/to-excel?doc=${docId}`, { waitUntil: "networkidle" });
    for (let i = 0; i < 30 && !(await p.isVisible(".fx-row .badge-good")); i++) await sleep(1000);
    await sleep(1500);
    await p.screenshot({ path: path.join(out, "excel-full.png") });
    // The converted file, its checked balances and the first transactions.
    const row = await p.locator(".fx-row").first().boundingBox();
    const tr = await p.locator("table tr").nth(4).boundingBox();
    await p.screenshot({ path: path.join(out, "extra.png"), clip: { x: row.x - 2, y: row.y - 2, width: row.width + 4, height: tr.y + tr.height - row.y + 4 } });
  } else {
    await openDoc(p, wid, signedDoc, true);
    const cert = p.locator(".pdf-page").nth(1);
    await cert.scrollIntoViewIfNeeded();
    await sleep(4000);
    const b = await cert.boundingBox();
    // The title, the envelope facts and the signer's block.
    await p.screenshot({ path: path.join(out, "extra.png"), clip: { x: b.x + b.width * 0.06, y: b.y + b.height * 0.03, width: b.width * 0.88, height: b.height * 0.335 } });
  }
}

async function finish(raw) {
  const outDir = path.join(__dirname, "..", "..", "public", "hero");
  const b = await chromium.launch(CHROME);
  const p = await b.newPage();
  const sizes = {};
  for (const slug of fs.readdirSync(raw)) {
    const dir = path.join(raw, slug);
    if (!fs.statSync(dir).isDirectory() || slug === "samples") continue;
    fs.mkdirSync(path.join(outDir, slug), { recursive: true });
    for (const card of ["request", "doc", "ai", "extra"]) {
      const src = path.join(dir, `${card}.png`);
      if (!fs.existsSync(src)) continue;
      // Re-encode as WebP in the browser (no image tools needed), at most 1100px wide.
      const data = await p.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const s = Math.min(1, 1100 / img.width);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        return { url: c.toDataURL("image/webp", 0.86), w: c.width, h: c.height };
      }, fs.readFileSync(src).toString("base64"));
      fs.writeFileSync(path.join(outDir, slug, `${card}.webp`), Buffer.from(data.url.split(",")[1], "base64"));
      (sizes[slug] ??= {})[card] = [data.w, data.h];
      console.log(`${slug}/${card}.webp ${data.w}x${data.h}`);
    }
  }
  await b.close();
  // The hero reserves each card's space from these, so nothing jumps while images load.
  fs.writeFileSync(path.join(__dirname, "..", "..", "src", "lib", "hero-shots.json"), JSON.stringify(sizes, null, 2) + "\n");
}

(async () => {
  if (arg("finish")) return finish(arg("finish"));
  const samples = path.join(OUT, "samples");
  if (!fs.existsSync(samples)) await makeSamples(samples);
  const browser = await chromium.launch(CHROME);
  for (const [slug, a] of Object.entries(AUDIENCES)) {
    if (ONLY && !ONLY.has(slug)) continue;
    const out = path.join(OUT, slug);
    fs.mkdirSync(out, { recursive: true });
    const acc = await account(browser, a);
    const docs = {};
    for (const [name] of a.library ?? []) docs[name] = await upload(acc.p, acc.wid, path.join(samples, name));
    await captureRequest(browser, acc, a, samples, out);
    // The uploaded files are in the library too.
    for (const row of db().prepare("SELECT id, name FROM documents WHERE workspace_id = ?").all(acc.wid)) docs[row.name] = row.id;
    const signed = await captureSign(browser, acc, a, samples, out);
    await captureAi(acc, a, samples, out, docs);
    await captureExtra(acc, a, samples, out, signed);
    await acc.ctx.close();
    console.log("done", slug);
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
