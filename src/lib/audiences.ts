/**
 * The people pdftek is built for. Each one gets a page at /for/<slug> and a button in the homepage's
 * "I'm a…" picker. Everything promised here is a feature that exists today: document requests (with the
 * matching request template), e-signatures, signing links that collect a payment, AI form filling,
 * statements and invoices to Excel, and Ask AI with page citations.
 */

/**
 * The hero's product scene: real screenshots from the app (public/hero/<slug>/*.webp, made by
 * scripts/help/hero.cjs). These strings are their alt text, plus the "signed" chip.
 */
export type Stage = {
  requestAlt: string;
  docAlt: string;
  signedNote: string;
  aiAlt: string;
  extraAlt: string;
};

export type Audience = {
  slug: string;
  icon: string;
  label: string;
  navLabel: string;
  title: string;
  description: string;
  kicker: string;
  h1: string;
  emphasis: string;
  lead: string;
  stage: Stage;
  /** Shown as "before → after" pairs. */
  swaps: { wasText: string; nowText: string }[];
  steps: { title: string; body: string }[];
  /** Existing tool pages (slugs from SEO_TOOLS). */
  tools: string[];
  /** Request templates that ship with pdftek. */
  templates: string[];
  faq: { question: string; answer: string }[];
  /** The hero's buttons on this audience's page: they start the job, not just the app. */
  actions: { primary: { label: string; href: string }; secondary: { label: string; href: string } };
  /** "Start here" cards straight under the hero. */
  start: { label: string; sub: string; href: string; icon: string }[];
};

export const AUDIENCES: Audience[] = [
  {
    slug: "landlords",
    icon: "🏠",
    label: "Landlord",
    navLabel: "For landlords",
    title: "Tenant applications, leases and deposits in one place",
    description: "Collect tenant documents with a secure link, build a lease for your state, send it for e-signature, take the deposit on signing and make rent receipts. Free to start.",
    kicker: "For landlords and property managers",
    h1: "Tenant paperwork,",
    emphasis: "handled.",
    lead: "Send one link for the application, ID and payslips. Get the lease signed on any phone and take the deposit in the same step. Then ask AI what any lease says.",
    stage: {
      requestAlt: "Tenant application for 14 Oak St in pdftek: photo ID, payslips and the rental application received, landlord reference waiting",
      docAlt: "Residential lease for 14 Oak St, signed by the tenant",
      signedNote: "Signed 4 min ago",
      aiAlt: "Ask AI answers that net pay of $4,180 a month is 3.3 times the $1,250 rent, citing the payslips",
      extraAlt: "Paid this week: $1,250, the deposit paid through a signing link",
    },
    swaps: [
      { wasText: "Chasing payslips over text and email", nowText: "One upload link with a checklist and automatic reminders" },
      { wasText: "Printing, signing and scanning leases", nowText: "Leases signed on any phone, with a certificate of completion" },
      { wasText: "Waiting days for the deposit", nowText: "The deposit is paid through Stripe when the lease is signed" },
    ],
    steps: [
      { title: "Request", body: "Pick the Rental application template and send the link. Applicants upload ID and payslips from their phone, no account needed." },
      { title: "Sign and get paid", body: "Send the lease for e-signature, or publish a signing link that collects the deposit through Stripe." },
      { title: "Keep it all", body: "Every lease, receipt and application is searchable. Ask AI when a lease ends or who pays for repairs, with the page cited." },
    ],
    tools: ["request-documents", "esignature-templates", "signing-link-with-payment", "sign-pdf", "fill-pdf-form", "chat-with-pdf", "scan-to-pdf", "receipt-to-excel"],
    templates: ["Rental application", "ID verification", "Rental property (Schedule E)"],
    faq: [
      { question: "Do tenants need an account?", answer: "No. Applicants and tenants open your link, enter a one-time code sent to their email and upload or sign. It works on any phone." },
      { question: "Can I collect a security deposit when the lease is signed?", answer: "Yes. A signing link can collect a payment through your own Stripe account, so the tenant signs and pays in one step." },
      { question: "Are e-signed leases legally binding?", answer: "pdftek records consent, the signer's email, IP address and timestamps, and adds a certificate of completion to the signed PDF. That's the standard evidence for simple electronic signatures under ESIGN and eIDAS. Check local rules for your type of lease." },
      { question: "Can I reuse my own lease?", answer: "Yes. Upload your lease once, place the signature and date fields, and save it as a template. Next time, only the tenant's name and email change." },
    ],
    actions: {
      primary: { label: "Send a rental application link", href: "/go/request-documents?template=r:rental" },
      secondary: { label: "Build a lease", href: "/lease-agreement-generator" },
    },
    start: [
      { label: "Rental application", sub: "Fillable form, ready to sign", href: "/templates/rental-application", icon: "📝" },
      { label: "Lease builder", sub: "For your state or country", href: "/lease-agreement-generator", icon: "🔑" },
      { label: "Rent receipts", sub: "One month or a whole year", href: "/rent-receipt-generator", icon: "🧾" },
      { label: "Move-in inspection", sub: "Room by room, with photos", href: "/property-inspection-report", icon: "📷" },
    ],
  },
  {
    slug: "freelancers",
    icon: "✏️",
    label: "Freelancer",
    navLabel: "For freelancers",
    title: "Contracts, client onboarding and deposits for freelancers",
    description: "Onboard clients with one link, get contracts signed in minutes, collect the deposit on signing, send invoices with your logo and turn receipts into a spreadsheet. Free to start.",
    kicker: "For freelancers and solo studios",
    h1: "Client paperwork,",
    emphasis: "handled.",
    lead: "Collect the W-9 and brief, send the contract, take the deposit when it's signed and get back to the work you're paid for.",
    stage: {
      requestAlt: "New client onboarding for Brightside Studio in pdftek: W-9, project brief and logo files received, brand guidelines waiting",
      docAlt: "Design services agreement, signed by the client",
      signedNote: "Signed 4 min ago",
      aiAlt: "Ask AI explains the payment terms: a $2,400 deposit on signing and the balance 15 days after delivery, citing the contract",
      extraAlt: "Paid this week: $2,400, the project deposit paid through a signing link",
    },
    swaps: [
      { wasText: "Email threads full of attachments", nowText: "One onboarding link with a checklist and due dates" },
      { wasText: "Contracts sitting unsigned for a week", nowText: "Signed on the client's phone, with reminders sent for you" },
      { wasText: "A shoebox of receipts every April", nowText: "Receipts and invoices turned into one spreadsheet" },
    ],
    steps: [
      { title: "Onboard", body: "Send the New client onboarding template. The client uploads their W-9, brief and assets, with no account to create." },
      { title: "Sign and get paid", body: "Send your contract for signature or share a signing link that takes the deposit through Stripe." },
      { title: "Stay organized", body: "Turn receipts and invoices into Excel, fill tax forms with AI and ask any contract a question." },
    ],
    tools: ["request-documents", "sign-pdf", "esignature-templates", "signing-link-with-payment", "invoice-to-excel", "receipt-to-excel", "fill-pdf-form", "edit-pdf"],
    templates: ["New client onboarding", "Self-employed (Schedule C)", "ID verification"],
    faq: [
      { question: "Is pdftek priced for one person?", answer: "Yes. The free account covers everyday PDF tasks, and Pro is one simple monthly price with e-signatures, templates and AI credits included. There's a free trial of Pro too." },
      { question: "Can clients sign without an account?", answer: "Yes. They open the link in their email and sign on any device. You get the signed PDF and a certificate of completion." },
      { question: "Can I take a deposit when the contract is signed?", answer: "Yes. Publish a signing link with a payment: the client signs and pays through your Stripe account in one step." },
      { question: "Will it help at tax time?", answer: "Turn receipts, invoices and bank statements into a spreadsheet that's checked against the totals, and fill forms like the W-9 with AI." },
    ],
    actions: {
      primary: { label: "Send a contract to sign", href: "/go/form?t=freelance-service-agreement" },
      secondary: { label: "Make an invoice", href: "/invoice-generator" },
    },
    start: [
      { label: "Freelance contract", sub: "Deposit, kill fee, revisions", href: "/templates/freelance-service-agreement", icon: "✍️" },
      { label: "Project quote", sub: "The client signs to accept", href: "/templates/project-quote", icon: "💬" },
      { label: "Invoice maker", sub: "Totals and tax worked out", href: "/invoice-generator", icon: "🧾" },
      { label: "Client onboarding", sub: "Collect what you need by link", href: "/templates/client-onboarding-checklist", icon: "📥" },
    ],
  },
  {
    slug: "accountants",
    icon: "📊",
    label: "Accountant",
    navLabel: "For accountants",
    title: "Client document collection and statements to Excel for accountants",
    description: "Collect tax documents with checklists and reminders, turn bank statements into reconciled spreadsheets and get engagement letters signed. Free to start.",
    kicker: "For accountants and bookkeepers",
    h1: "Tax season paperwork,",
    emphasis: "handled.",
    lead: "Send each client a checklist, let reminders do the chasing, and turn a year of bank statements into one spreadsheet that reconciles.",
    stage: {
      requestAlt: "Individual tax return request for the Parks in pdftek: W-2s, 1099s and the 1098 received, last year's return waiting",
      docAlt: "2026 engagement letter, signed by the client",
      signedNote: "Signed 4 min ago",
      aiAlt: "Ask AI totals the W-2 income at $148,620 across both employers, citing each W-2",
      extraAlt: "A bank statement converted to Excel: 8 transactions, reconciled against the opening and closing balances",
    },
    swaps: [
      { wasText: "Clients emailing photos of W-2s", nowText: "A checklist link per client, with reminders until it's complete" },
      { wasText: "Re-keying bank statements by hand", nowText: "Statements to Excel or CSV, checked against the balances" },
      { wasText: "Engagement letters lost in the inbox", nowText: "Signed online, with a certificate of completion" },
    ],
    steps: [
      { title: "Collect", body: "Use the 1040, Schedule C, Schedule E or business return templates. Clients upload from any phone, with reminders on autopilot." },
      { title: "Convert", body: "Turn bank statements, invoices and receipts into clean rows for QuickBooks, Xero or Sage, a whole year at a time." },
      { title: "Sign", body: "Send engagement letters and other client documents for e-signature, in signing order, with an audit trail." },
    ],
    tools: ["request-documents", "bank-statement-to-excel", "bank-statement-to-csv", "invoice-to-excel", "receipt-to-excel", "bulk-pdf-converter", "sign-pdf", "fill-pdf-form"],
    templates: ["Individual tax return (1040)", "Self-employed (Schedule C)", "Rental property (Schedule E)", "Business return (1120-S / 1065)", "Tax client onboarding", "Monthly bookkeeping"],
    faq: [
      { question: "Do my clients need an account?", answer: "No. They open your link, confirm a one-time code from their email and upload. Each upload is logged in the request's audit trail." },
      { question: "How accurate is bank statement to Excel?", answer: "Every statement is checked against its opening and closing balances, so you can see at a glance that no transaction was missed." },
      { question: "Can I give clients my firm's own portal?", answer: "Yes. Your firm can have its own portal address where clients see their requests and documents in one place." },
      { question: "Can my team work together?", answer: "Yes. Invite your team to a shared workspace with roles, hand documents off and see who's working on what." },
    ],
    actions: {
      primary: { label: "Request tax documents", href: "/go/request-documents?template=f:1040" },
      secondary: { label: "Bank statement to Excel", href: "/go/bank-statement-to-excel" },
    },
    start: [
      { label: "Tax engagement letter", sub: "Scope, fees and deadlines", href: "/templates/tax-engagement-letter", icon: "✍️" },
      { label: "Client intake form", sub: "Who's filing and what changed", href: "/templates/client-intake-form", icon: "📝" },
      { label: "1040 documents checklist", sub: "Send it as an upload link", href: "/templates/1040-tax-documents-checklist", icon: "📥" },
      { label: "Invoices to Excel", sub: "Every line, in one sheet", href: "/go/invoice-to-excel", icon: "📊" },
    ],
  },
  {
    slug: "small-business",
    icon: "🏢",
    label: "Small business",
    navLabel: "For small businesses",
    title: "Onboarding, contracts and invoices for small businesses",
    description: "Onboard new hires and clients with one link, sign contracts online, turn invoices into spreadsheets and ask AI about any document. Free to start.",
    kicker: "For small businesses and growing teams",
    h1: "Business paperwork,",
    emphasis: "handled.",
    lead: "New hire forms, client contracts and supplier invoices, collected, signed and filed in one place your whole team can use.",
    stage: {
      requestAlt: "New hire paperwork for Sam Lee in pdftek: photo ID, W-4 and direct deposit form received, handbook acknowledgment waiting",
      docAlt: "Offer letter, signed by the new employee",
      signedNote: "Signed 4 min ago",
      aiAlt: "Ask AI confirms the invoice's 14 line items and $3,912.40 total match purchase order PO-2291",
      extraAlt: "Certificate of completion added to the signed offer letter, with the signer's details and audit trail",
    },
    swaps: [
      { wasText: "New hire forms scattered across inboxes", nowText: "One onboarding link with every form in a checklist" },
      { wasText: "Supplier invoices typed into spreadsheets", nowText: "Invoices to Excel with line items and totals checked" },
      { wasText: "“Which version is final?”", nowText: "Version history, check-out locks and a full activity trail" },
    ],
    steps: [
      { title: "Collect", body: "Use the Employee onboarding or New client onboarding templates, with due dates and reminders." },
      { title: "Sign", body: "Send contracts and offer letters for e-signature, or bulk send one document to a whole list." },
      { title: "Automate", body: "Turn invoices into Excel, forward email attachments into your workspace and ask AI about any document." },
    ],
    tools: ["request-documents", "esignature-templates", "sign-pdf", "invoice-to-excel", "email-to-pdf", "fill-pdf-form", "chat-with-pdf", "compare-pdf"],
    templates: ["Employee onboarding", "New client onboarding", "Insurance claim", "Loan or mortgage"],
    faq: [
      { question: "Can my whole team use it?", answer: "Yes. Pro and the Day Pass cover up to 5 people, and the Team plan has unlimited people with a shared library, roles and hand-offs." },
      { question: "Can we send one document to many people?", answer: "Yes. Bulk send a document to a whole list, with each person getting their own copy to sign." },
      { question: "Does it work with our cloud storage?", answer: "Yes. Open files from Google Drive, Dropbox or OneDrive and save results back. Your workspace also gets an email address for forwarded attachments." },
      { question: "Is our data safe?", answer: "Files are encrypted in transit, every request is checked against workspace membership, and every version and action is logged." },
    ],
    actions: {
      primary: { label: "Send new-hire paperwork", href: "/go/request-documents?template=r:employee" },
      secondary: { label: "Make an invoice", href: "/invoice-generator" },
    },
    start: [
      { label: "Contractor agreement", sub: "Hire a 1099 contractor", href: "/templates/independent-contractor-agreement", icon: "🤝" },
      { label: "Mutual NDA", sub: "One page, both sides protected", href: "/templates/mutual-nda", icon: "🔒" },
      { label: "Purchase order", sub: "Numbered, with totals", href: "/templates/purchase-order", icon: "📦" },
      { label: "New hire checklist", sub: "ID, tax forms and bank details", href: "/templates/new-hire-paperwork-checklist", icon: "📥" },
    ],
  },
];

export const audienceBySlug = (slug: string) => AUDIENCES.find((a) => a.slug === slug);
