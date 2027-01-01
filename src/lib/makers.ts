/**
 * Document makers: rent receipts, invoices, property inspection reports and leases. Each is a public
 * page (anyone can fill it in; downloading needs the free Pro trial, a Day Pass, Pro or Team) with a form, a live preview and a PDF download; "Open in pdftek" puts the PDF
 * in the visitor's workbench, where it can be signed, sent for signature or sent with a payment link.
 * This file holds the page copy (shared by the pages, sitemap and llms.txt).
 */

export type MakerKind = "rent-receipt" | "invoice" | "inspection" | "lease";

export type Maker = {
  kind: MakerKind;
  slug: string;
  audience: string;
  /** Short name for menus and cards. */
  name: string;
  title: string;
  description: string;
  kicker: string;
  h1: string;
  emphasis: string;
  lead: string;
  steps: { title: string; body: string }[];
  tips: string[];
  faq: { question: string; answer: string }[];
  /** Where "what next" points: an SEO tool page. */
  next: { href: string; label: string; body: string };
};

export const MAKERS: Maker[] = [
  {
    kind: "rent-receipt",
    slug: "rent-receipt-generator",
    audience: "landlords",
    name: "Rent receipt maker",
    title: "Rent receipt generator with your logo (PDF)",
    description:
      "Make rent receipts in seconds: landlord, tenant, property, amount and payment method, with your logo or one you design. One receipt or a full year at once. Download the PDF with the free Pro trial.",
    kicker: "For landlords · one month or a whole year",
    h1: "Rent receipts,",
    emphasis: "in ten seconds.",
    lead: "Fill in the property, tenant and amount once. Download a clean PDF receipt, or a whole year of monthly receipts in one file. Your details are remembered on this device for next month.",
    steps: [
      { title: "Fill in the details", body: "Landlord, tenant, property address, amount, the rent period and how it was paid." },
      { title: "Check the preview", body: "The receipt updates as you type. Add a note, a balance due or a receipt number." },
      { title: "Download or send", body: "Download the PDF, or open it in pdftek to sign it and email it to your tenant." },
    ],
    tips: [
      "Give every receipt a number. pdftek counts up for you when you make several months at once.",
      "Say exactly which period the payment covers, not just the date it was paid. It settles arguments about late months.",
      "Note partial payments and the balance still due on the same receipt.",
      "Tenants often need a year of receipts for tax returns, benefits or a mortgage. Make all 12 at once.",
    ],
    faq: [
      { question: "Do I have to pay to download the receipts?", answer: "Filling in the form and the live preview are free. To download the receipts, or open them in pdftek to sign or send, start the free Pro trial or use a Day Pass, Pro or Team. There's no watermark." },
      {
        question: "What should a rent receipt include?",
        answer: "Usually the date paid, the amount, the period it covers, the property address, the tenant's and landlord's names, how it was paid, and a receipt number. Some places have their own rules, so check what applies where you rent.",
      },
      { question: "Can I make receipts for several months at once?", answer: "Yes. Choose up to 12 months and you get one PDF with a receipt per month, numbered in order." },
      { question: "Is my information stored?", answer: "Your entries are kept in this browser so next month's receipt is quicker. The PDF is made on our server and not kept unless you choose Open in pdftek." },
      { question: "Can my tenant pay online?", answer: "Yes, with pdftek's signing links you can collect a deposit or fee by card when a document is signed. See signing links with payment." },
    ],
    next: { href: "/signing-link-with-payment", label: "Collect rent or deposits online", body: "Send a lease that the tenant signs and pays in one step, by card through Stripe." },
  },
  {
    kind: "invoice",
    slug: "invoice-generator",
    audience: "freelancers",
    name: "Invoice maker",
    title: "Invoice generator with your logo (PDF)",
    description:
      "Create a professional invoice in a minute: upload or design your logo, add your client and line items, and tax, discount and totals are worked out for you. Download the PDF with the free Pro trial.",
    kicker: "For freelancers · totals and tax worked out",
    h1: "Invoices that look",
    emphasis: "like you mean it.",
    lead: "Add your client and line items. Totals, tax and discount are worked out as you type. Download a clean PDF in any currency. Your business details are remembered on this device for the next invoice.",
    steps: [
      { title: "Add you and your client", body: "Your business name and details, who you're billing, the invoice number and dates." },
      { title: "List the work", body: "Line items with quantity and rate. Tax and discount are added up for you." },
      { title: "Download or send", body: "Download the PDF, or open it in pdftek to sign it or send it with a payment link." },
    ],
    tips: [
      "Put a due date on every invoice. \"Net 14\" gets paid faster than \"when you can\".",
      "Number invoices in order, with no gaps. pdftek suggests the next number for you.",
      "Describe the work plainly enough that whoever pays the bill can match it to the job.",
      "Add your payment details (bank or payment link) in the notes, so nobody has to ask.",
    ],
    faq: [
      { question: "Do I have to pay to download the invoice?", answer: "Filling in the form and the live preview are free. To download the invoice, or open it in pdftek to sign or send, start the free Pro trial or use a Day Pass, Pro or Team. There's no watermark." },
      { question: "Which currencies can I use?", answer: "Any of the common currencies, including USD, EUR, GBP, CAD, AUD, NGN, INR, ZAR and more. Amounts are formatted for the currency you pick." },
      { question: "Can I add tax and discounts?", answer: "Yes. Set a tax rate in percent and a discount amount; the subtotal, tax and total are calculated for you." },
      { question: "Is my information stored?", answer: "Your details are kept in this browser so the next invoice is quicker. The PDF is made on our server and not kept unless you choose Open in pdftek." },
      { question: "Can clients pay online?", answer: "With pdftek's signing links you can ask for a signature and a card payment in one step, through Stripe." },
    ],
    next: { href: "/signing-link-with-payment", label: "Get paid when they sign", body: "Send a quote or contract that the client signs and pays in one step, by card through Stripe." },
  },
  {
    kind: "inspection",
    slug: "property-inspection-report",
    audience: "landlords",
    name: "Inspection report maker",
    title: "Property inspection report maker (PDF)",
    description:
      "Make a move-in, move-out or routine property inspection report: room by room condition, notes, photos, meter readings and keys. Download a PDF with signature lines with the free Pro trial.",
    kicker: "Move-in · move-out · routine",
    h1: "Inspection reports",
    emphasis: "with the photos in.",
    lead: "Go room by room on your phone: condition, notes and photos. Add meter readings and keys, then download one tidy PDF with signature lines for you and the tenant.",
    steps: [
      { title: "Walk the property", body: "Pick move-in, move-out or routine. Rate each room and add notes and photos from your phone." },
      { title: "Add the extras", body: "Meter readings, keys handed over and anything else agreed at the inspection." },
      { title: "Download or get it signed", body: "Download the PDF, or open it in pdftek and send it to the tenant to sign." },
    ],
    tips: [
      "Photograph every room from the doorway first, then close-ups of anything worn or damaged.",
      "Write down meter readings on the day the keys change hands.",
      "Use the same room list at move-in and move-out so the two reports compare line by line.",
      "Get the tenant to sign the move-in report. A signed report is much harder to dispute later.",
    ],
    faq: [
      { question: "Do I have to pay to download the report?", answer: "Filling in the form and the live preview are free. To download the report, or open it in pdftek to sign or send, start the free Pro trial or use a Day Pass, Pro or Team. There's no watermark." },
      { question: "Can I add photos?", answer: "Yes, up to 4 per room and 24 in total, straight from your phone's camera. They're resized so the PDF stays small enough to email." },
      { question: "Can the tenant sign it?", answer: "Yes. Choose Open in pdftek, then send it for e-signature. Signing works on any phone and adds a certificate of completion." },
      { question: "Is my information stored?", answer: "The rooms you set up are kept in this browser; photos are not. The PDF is made on our server and not kept unless you choose Open in pdftek." },
    ],
    next: { href: "/sign-pdf", label: "Get the report signed", body: "Send it to your tenant for e-signature. They sign from any phone, and you get a signed PDF with an audit certificate." },
  },
  {
    kind: "lease",
    slug: "lease-agreement-generator",
    audience: "landlords",
    name: "Lease builder",
    title: "Lease agreement generator by state and country (PDF)",
    description:
      "Build a residential lease for your state or country: answer a few questions and get a clear, ready-to-sign PDF with the right local notes, disclosures and addenda. Where the law requires a government form, we point you to it.",
    kicker: "For landlords · every US state and 12 countries",
    h1: "A lease that fits",
    emphasis: "where you rent.",
    lead: "Pick where the home is, answer plain questions about the people, rent and rules, and get a ready-to-sign lease. pdftek shows the local rules as you go, adds the disclosures your state needs, and tells you when the law requires an official form instead.",
    steps: [
      { title: "Choose where the home is", body: "Pick the country, then the state, province or city. You'll see the local rules on deposits, notice and entry as you go." },
      { title: "Answer the questions", body: "The people, the home, rent and deposit, who pays which utility, pets, smoking and the addenda you want." },
      { title: "Download or send to sign", body: "Download the PDF, or open it in pdftek to send it for e-signature, with every tenant signing from their phone." },
    ],
    tips: [
      "Name every adult who will live in the home as a tenant, so each of them is responsible for the whole rent.",
      "Write down who pays each utility. It's the most common argument between landlords and tenants.",
      "Do a move-in check with photos and both signatures. Our inspection report maker does this in minutes.",
      "Local rules change often. Check the rules shown for your area against the official source before you sign.",
    ],
    faq: [
      { question: "Do I have to pay to download the lease?", answer: "Filling in the form and the live preview are free. To download the lease, or open it in pdftek to sign or send, start the free Pro trial or use a Day Pass, Pro or Team. There's no watermark." },
      {
        question: "Does it follow my state's law?",
        answer: "It shows the main rules for your state, such as deposit limits, return deadlines and notice for entry, with the law they come from, and warns you when an answer goes over a limit. It adds the disclosures we know your state requires. Rules change and local cities add their own, so check them before signing, and ask a lawyer about anything important.",
      },
      { question: "Which countries does it cover?", answer: "Every US state and DC, and Canada, the UK, Ireland, Australia, New Zealand, Ghana, Nigeria, Kenya, South Africa, India and the UAE, plus a general lease for anywhere else. Where a government form is required, such as Ontario's standard lease or the standard agreements in Australia, it links you to the official form." },
      { question: "Is this legal advice?", answer: "No. It's a clear, well-organized starting point, not legal advice. Laws differ by place, so check the local rules and have a lawyer review anything important." },
    ],
    next: { href: "/sign-pdf", label: "Get the lease signed", body: "Send it to every tenant for e-signature. They sign from any phone, and you get a signed PDF with an audit certificate." },
  },
];

/** Audience pages that link to each maker. */
export const MAKER_AUDIENCES: Record<MakerKind, string[]> = {
  "rent-receipt": ["landlords"],
  invoice: ["freelancers", "small-business", "accountants"],
  inspection: ["landlords"],
  lease: ["landlords"],
};

export const MAKER_BY_KIND = new Map(MAKERS.map((m) => [m.kind, m]));
export const MAKER_BY_SLUG = new Map(MAKERS.map((m) => [m.slug, m]));

/** Currencies offered in the makers (most common first). */
export const MAKER_CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "NZD", "NGN", "GHS", "KES", "ZAR", "INR", "PKR", "PHP", "AED", "SAR", "SGD", "MYR", "JPY", "CNY", "CHF", "SEK", "NOK", "DKK", "PLN", "MXN", "BRL", "TRY"] as const;

/** Languages whose letters the PDF font (Noto Sans: Latin, Greek, Cyrillic) can draw; others get English labels. */
export const PDF_LABEL_LOCALES = new Set(["en", "es", "fr", "de", "it", "pt", "ru", "bg", "ca", "nl", "el", "id", "ms", "pl", "sv", "tr", "uk", "vi", "sw"]);

/** "R-0007" → "R-0008"; anything without a number at the end gets "-2", "-3"… */
export function nextNumber(no: string, step: number) {
  if (!step) return no;
  const m = no.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return `${no}-${step + 1}`;
  const n = String(Number(m[2]) + step).padStart(m[2].length, "0");
  return `${m[1]}${n}${m[3]}`;
}

/** Totals for an invoice (shared by the live preview and the PDF). */
export function invoiceTotals(inv: { items: { qty: number; rate: number }[]; taxRate: number; discount: number }) {
  const round = (n: number) => Math.round(n * 100) / 100;
  const subtotal = round(inv.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0));
  const discount = round(Math.min(Math.max(0, Number(inv.discount) || 0), Math.max(0, subtotal)));
  const tax = round(((subtotal - discount) * Math.max(0, Number(inv.taxRate) || 0)) / 100);
  return { subtotal, discount, tax, total: round(subtotal - discount + tax) };
}
