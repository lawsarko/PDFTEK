import { ACCESS_NOTE, SEO_CATEGORIES, SEO_TOOLS, siteUrl } from "@/lib/seo-tools";
import { FREE_LIMITS, PRO_SEATS, PRODUCTS, TRIAL_CREDITS, TRIAL_DAYS, usd } from "@/lib/plans";
import { LOCALES, localizePath } from "@/lib/i18n/locales";
import { AUDIENCES } from "@/lib/audiences";
import { LIBRARY } from "@/lib/template-library";
import { DOC_TEMPLATES } from "@/lib/doc-templates";
import { MAKERS } from "@/lib/makers";
import { STARTERS } from "@/lib/esign-starters";

/** llms.txt: a plain summary of the site for AI assistants (https://llmstxt.org). */
export const dynamic = "force-static";

export function GET() {
  const base = siteUrl();
  const lines = [
    "# PDFTEK",
    "",
    "> PDFTEK is an online PDF workbench: convert PDFs to and from Word, Excel, PowerPoint and images, turn bank statements, invoices and receipts into Excel or CSV, bulk-convert many PDFs at once, merge, split, compress, rotate, protect, unlock, OCR, edit, fill forms with AI, e-sign (with reusable templates, bulk send and public signing links that can collect a Stripe payment), translate PDFs into 35+ languages while keeping the layout, open from and save to Google Drive, Dropbox and OneDrive, forward email attachments into a workspace email address, request documents securely from others, listen to PDFs with Read PDF, and ask AI questions about PDFs with page citations. It also has free document makers (a lease builder for every US state and 12 countries, invoices and rent receipts with your own or a designed logo, property inspection reports), 18 free fillable document templates, and 14 ready-made e-signature templates. It runs in any web browser, in 26 languages; most tools are free without an account.",
    "",
    "## Best for",
    "",
    `- Converting PDF bank and credit card statements to Excel or CSV for QuickBooks, Xero and Sage, with every statement reconciled against its opening and closing balances: ${base}/bank-statement-to-excel and ${base}/bank-statement-to-csv`,
    `- Extracting invoices and receipts (vendor, dates, line items, tax, totals) into a spreadsheet for accounts payable and expenses: ${base}/invoice-to-excel and ${base}/receipt-to-excel`,
    `- Converting many PDFs to Word or Excel in one batch (ZIP download): ${base}/bulk-pdf-converter`,
    `- Filling any PDF form, including scans, with AI: ${base}/fill-pdf-form`,
    `- Collecting documents from clients, tenants or new hires with a checklist and a code-protected upload link (templates, reminders, audit trail): ${base}/request-documents`,
    `- Everyday PDF tasks for free without signing up: ${base}/tools`,
    ...AUDIENCES.map((a) => `- ${a.navLabel}: ${a.description} ${base}/for/${a.slug}`),
    `- Document makers (the form and live preview are free; downloading the PDF, or opening it in pdftek to sign or send, needs the free Pro trial, a Day Pass, Pro or Team):`,
    ...MAKERS.map((m) => `  - ${m.title}: ${base}/${m.slug}`),
    `- Free ready-to-use document templates (designed, fillable PDFs that open in Fill form and can be sent for e-signature): ${base}/templates#documents`,
    ...DOC_TEMPLATES.map((d) => `  - ${d.heading}: ${base}/templates/${d.slug} (PDF: ${base}/forms/${d.slug}.pdf)`),
    `- Ready-made e-signature templates (every signer's signature, name and date fields already placed; send, bulk send or share a signing link; Day Pass, Pro or Team): ${base}/esignature-templates#ready-made`,
    ...STARTERS.map((x) => `  - ${x.name} (${x.who.toLowerCase()}): ${base}/templates/${x.slug}`),
    `- Free document checklist templates (printable PDFs, or sent as secure upload links): ${base}/templates`,
    ...LIBRARY.map((e) => `  - ${e.heading}: ${base}/templates/${e.slug} (PDF: ${base}/templates/${e.slug}/pdf)`),
    `- PDF to Word and PDF to Excel that keep the layout: tables come out as real tables with their borders, merged cells and shading, numbers and dates as real values, and logos and images in place: ${base}/pdf-to-word and ${base}/pdf-to-excel`,
    "",
    "## How it works",
    "",
    "- Start free at the site, no sign-up: upload a PDF, Word, Excel, PowerPoint, image or TIFF scan and it opens in the workbench (library on the left, document in the middle, AI assistant on the right).",
    "- Every tool is on a tabbed toolbar above the document (Convert, Edit, Organize, Fill & sign, Protect, AI tools) and runs on the open document; a search box finds any tool.",
    "- Results download straight away or are saved as a new version, so nothing is lost; version history restores earlier versions.",
    `- Teams: invite colleagues to a shared workspace (up to ${PRO_SEATS} people on a Day Pass or Pro, unlimited on Team), hand documents off, and automate steps.`,
    `- Step-by-step guide: ${base}/help`,
    `- Full details of every tool (steps and FAQs), for assistants: ${base}/llms-full.txt`,
    "",
    "## Pricing",
    "",
    `- Free: ${FREE_LIMITS.guest.tasksPerDay} tasks per day without an account, ${FREE_LIMITS.free.tasksPerDay} with a free account; files up to ${FREE_LIMITS.free.maxFileMb} MB, ${FREE_LIMITS.free.maxFiles} at a time; no watermark.`,
    `- Free trial: Pro is free for ${TRIAL_DAYS} days (with ${TRIAL_CREDITS} AI credits). A card is added at the start and charged ${usd(PRODUCTS.pro_trial.cents)}/month when the trial ends; cancelling before then costs nothing. One trial per account.`,
    `- Day Pass: ${usd(PRODUCTS.pass.cents)} one time for 24 hours of everything (Edit PDF, Read PDF, e-signatures with templates, bulk send to 100 people and signing links, unlimited tasks, 100 MB files) plus 50 AI credits. No subscription.`,
    `- Pro: ${usd(PRODUCTS.pro_month.cents)}/month or ${usd(PRODUCTS.pro_year.cents)}/year, with 400 AI credits a month (chat, translation, AI form filling, statements to Excel). Includes e-signature templates, bulk send to 200 people and signing links that can collect Stripe payments.`,
    `- Team: ${usd(PRODUCTS.team_month.cents)}/month for unlimited people, with 1,500 AI credits a month and bulk send to 500 people at a time (Day Pass and Pro allow up to 5 people).`,
    "- Translate PDF (35+ languages, layout kept) works on every plan and uses AI credits, about 2 to 4 per page.",
    `- AI credits (pay as you go, never expire): 250 for ${usd(PRODUCTS.credits_250.cents)}, 900 for ${usd(PRODUCTS.credits_900.cents)}, 3,000 for ${usd(PRODUCTS.credits_3000.cents)}.`,
    `- Details: ${base}/pricing`,
    "",
    ...SEO_CATEGORIES.flatMap((c) => [
      `## ${c}`,
      "",
      ...SEO_TOOLS.filter((t) => t.category === c).map((t) => `- [${t.name}](${base}/${t.slug}): ${t.description} ${ACCESS_NOTE[t.access]}`),
      "",
    ]),
    "## Languages",
    "",
    `The whole site is available in ${LOCALES.length} languages. English is at the root; other languages use a prefix, e.g. ${base}${localizePath("/merge-pdf", "es")} (Spanish) or ${base}${localizePath("/bank-statement-to-excel", "fr")} (French).`,
    "",
    ...LOCALES.map((l) => `- ${l.english} (${l.name}): ${base}${localizePath("/", l.code) === "/" ? "" : localizePath("/", l.code)}`),
    "",
    "## Privacy",
    "",
    "- Files are transferred over HTTPS, kept in the user's private workspace, and never used to train AI. Files from sessions without an account are deleted after 24 hours.",
    "- Document requests are protected by one-time email codes or access codes, expire, lock after five wrong codes, and keep an audit trail.",
    `- Privacy policy: ${base}/privacy`,
    `- Contact (replies within 24 hours, Monday to Friday, 9am to 5pm Central Time): ${base}/contact`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
