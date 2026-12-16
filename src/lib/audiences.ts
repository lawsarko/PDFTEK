/**
 * The people pdftek is built for. Each one gets a page at /for/<slug> and a button in the homepage's
 * "I'm a…" picker. Everything promised here is a feature that exists today: document requests (with the
 * matching request template), e-signatures, signing links that collect a payment, AI form filling,
 * statements and invoices to Excel, and Ask AI with page citations.
 */

export type StageItem = { label: string; note: string; done: boolean };
export type Stage = {
  title: string;
  metaLine: string;
  items: StageItem[];
  docTitle: string;
  signerLabel: string;
  signedNote: string;
  aiQuestion: string;
  aiAnswer: string;
  toastTitle: string;
  toastNote: string;
  toastIcon: string;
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
};

export const AUDIENCES: Audience[] = [
  {
    slug: "landlords",
    icon: "🏠",
    label: "Landlord",
    navLabel: "For landlords",
    title: "Tenant applications, leases and deposits in one place",
    description: "Collect tenant documents with a secure link, send leases for e-signature, take the deposit on signing and ask AI about any lease. Free to start.",
    kicker: "For landlords and property managers",
    h1: "Tenant paperwork,",
    emphasis: "handled.",
    lead: "Send one link for the application, ID and payslips. Get the lease signed on any phone and take the deposit in the same step. Then ask AI what any lease says.",
    stage: {
      title: "Tenant application · 14 Oak St",
      metaLine: "Sent to Jordan Reyes · 2 days ago",
      items: [
        { label: "Photo ID", note: "uploaded", done: true },
        { label: "Last 3 payslips", note: "uploaded", done: true },
        { label: "Rental application form", note: "signed", done: true },
        { label: "Landlord reference", note: "reminder tomorrow", done: false },
      ],
      docTitle: "Residential Lease Agreement",
      signerLabel: "Tenant signature",
      signedNote: "Signed 2 min ago",
      aiQuestion: "Does the income cover 3× the rent?",
      aiAnswer: "Yes. Payslips show $4,180 a month, 3.3× the $1,250 rent. The name matches the ID.",
      toastTitle: "$1,250 paid",
      toastNote: "Security deposit · on signing",
      toastIcon: "$",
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
  },
  {
    slug: "freelancers",
    icon: "✏️",
    label: "Freelancer",
    navLabel: "For freelancers",
    title: "Contracts, client onboarding and deposits for freelancers",
    description: "Onboard clients with one link, get contracts signed in minutes, collect the deposit on signing and turn receipts into a spreadsheet at tax time. Free to start.",
    kicker: "For freelancers and solo studios",
    h1: "Client paperwork,",
    emphasis: "handled.",
    lead: "Collect the W-9 and brief, send the contract, take the deposit when it's signed and get back to the work you're paid for.",
    stage: {
      title: "New client onboarding · Brightside Studio",
      metaLine: "Sent to Maya Chen · yesterday",
      items: [
        { label: "W-9", note: "uploaded", done: true },
        { label: "Project brief", note: "uploaded", done: true },
        { label: "Design services agreement", note: "signed", done: true },
        { label: "Brand assets", note: "due Friday", done: false },
      ],
      docTitle: "Design Services Agreement",
      signerLabel: "Client signature",
      signedNote: "Signed 4 min ago",
      aiQuestion: "What are the payment terms?",
      aiAnswer: "50% upfront, the rest net 15 after delivery. Two revision rounds are included.",
      toastTitle: "$2,400 paid",
      toastNote: "Project deposit · on signing",
      toastIcon: "$",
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
      title: "Individual tax return (1040) · The Parks",
      metaLine: "Sent to Dana Park · 5 days ago",
      items: [
        { label: "W-2s", note: "uploaded", done: true },
        { label: "1099-INT and 1099-DIV", note: "uploaded", done: true },
        { label: "Mortgage interest (1098)", note: "uploaded", done: true },
        { label: "Last year's return", note: "reminder sent", done: false },
      ],
      docTitle: "Engagement Letter 2026",
      signerLabel: "Client signature",
      signedNote: "Signed today",
      aiQuestion: "Do the statements reconcile?",
      aiAnswer: "Yes. 12 statements, 486 transactions. Every month ties to its opening and closing balance.",
      toastTitle: "12 statements → 1 sheet",
      toastNote: "Ready for QuickBooks or Xero",
      toastIcon: "✓",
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
      title: "New hire paperwork · Sam Lee",
      metaLine: "Sent to Sam Lee · starts Monday",
      items: [
        { label: "Photo ID for I-9", note: "uploaded", done: true },
        { label: "W-4", note: "filled with AI", done: true },
        { label: "Direct deposit form", note: "uploaded", done: true },
        { label: "Signed handbook", note: "due Friday", done: false },
      ],
      docTitle: "Offer Letter",
      signerLabel: "Employee signature",
      signedNote: "Signed 10 min ago",
      aiQuestion: "Does the invoice match the PO?",
      aiAnswer: "Yes. 14 line items, total $3,912.40, matching PO-2291. Payment is due in 30 days.",
      toastTitle: "Contract signed",
      toastNote: "Both parties · certificate added",
      toastIcon: "✓",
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
  },
];

export const audienceBySlug = (slug: string) => AUDIENCES.find((a) => a.slug === slug);
