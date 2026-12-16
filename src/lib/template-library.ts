import { FIRM_TEMPLATES, REQUEST_TEMPLATES, type RequestTemplate } from "./request-templates";

/**
 * The public template library (/templates): every document-request checklist that ships with
 * pdftek, each with its own page and a free printable PDF. "Use this template" opens the same
 * checklist in the app (`ref` is "r:<key>" for general templates, "f:<key>" for firm templates).
 */
export type LibraryCategory = "property" | "tax" | "clients" | "hr" | "finance";

export const LIBRARY_CATEGORIES: { key: LibraryCategory; label: string }[] = [
  { key: "property", label: "Rentals & property" },
  { key: "tax", label: "Tax & accounting" },
  { key: "clients", label: "Clients & onboarding" },
  { key: "hr", label: "Hiring & HR" },
  { key: "finance", label: "Loans & insurance" },
];

export type LibraryEntry = {
  slug: string;
  ref: string;
  category: LibraryCategory;
  /** Audience page (/for/<slug>) this checklist belongs to. */
  audience: string;
  heading: string;
  title: string;
  description: string;
  lead: string;
  tips: string[];
  faq: { question: string; answer: string }[];
};

export const LIBRARY: LibraryEntry[] = [
  {
    slug: "rental-application-checklist",
    ref: "r:rental",
    category: "property",
    audience: "landlords",
    heading: "Rental application checklist",
    title: "Free rental application checklist (PDF)",
    description: "The documents to collect from a rental applicant: photo ID, proof of income, bank statements and a reference. Free printable PDF, or send it as a secure upload link.",
    lead: "Everything a landlord or property manager needs from an applicant before approving a lease, in one list. Print it, or send it as a secure link and let applicants upload from their phone.",
    tips: [
      "Ask for income that covers about 3× the monthly rent, and check the name on the pay stubs matches the ID.",
      "Ask for bank statements as PDFs downloaded from the bank, not photos. They're harder to alter.",
      "Keep applications for the time your local fair housing rules require, and treat every applicant the same way.",
    ],
    faq: [
      { question: "What documents should a landlord ask for on a rental application?", answer: "Usually a government photo ID, proof of income (recent pay stubs or an offer letter), recent bank statements and optionally a reference from a previous landlord. Some landlords also run a credit and background check with the applicant's consent." },
      { question: "How do I collect rental application documents securely?", answer: "Instead of email, send a secure upload link. With pdftek the applicant confirms a one-time code, uploads each item from their phone, and you get everything in one place with an audit trail." },
    ],
  },
  {
    slug: "rental-property-tax-documents-checklist",
    ref: "f:rental",
    category: "property",
    audience: "landlords",
    heading: "Rental property tax documents checklist (Schedule E)",
    title: "Rental property tax checklist for Schedule E (free PDF)",
    description: "Rent received, expenses, mortgage interest, property tax and insurance for each rental property: the records your accountant needs for Schedule E. Free printable PDF.",
    lead: "The records a landlord gathers for each property at tax time, so Schedule E can be prepared without back-and-forth.",
    tips: [
      "Keep a separate summary per property: rent received and expenses by category.",
      "Large improvements are usually depreciated rather than deducted, so keep closing statements and invoices.",
    ],
    faq: [
      { question: "What do I need to file Schedule E for a rental property?", answer: "Rent received, rental expenses (repairs, management, utilities, HOA, supplies), mortgage interest (Form 1098), property tax bills, insurance and records of purchases or improvements. Your tax professional will tell you what applies to you." },
      { question: "Can my tenants' rent payments be tracked automatically?", answer: "pdftek can turn bank statements into a spreadsheet you can filter by tenant or property, which makes the rent summary quick to build." },
    ],
  },
  {
    slug: "tax-documents-checklist",
    ref: "r:tax",
    category: "tax",
    audience: "accountants",
    heading: "Tax documents checklist",
    title: "Free tax documents checklist (printable PDF)",
    description: "A simple checklist of the tax documents to gather each year: W-2s and 1099s, last year's return, mortgage interest and deduction receipts. Free printable PDF.",
    lead: "A short list of the documents most people need for their yearly tax return. Use it yourself, or send it to clients as a secure upload link.",
    tips: [
      "Wait until all 1099s arrive (often mid-February) before filing.",
      "Last year's return helps catch carry-forwards and changes from year to year.",
    ],
    faq: [
      { question: "What documents do I need to file my taxes?", answer: "Most people need their W-2s or 1099s, last year's return, and records for deductions such as mortgage interest (Form 1098) and charitable, medical or education receipts." },
      { question: "How do accountants collect tax documents from clients?", answer: "Many send a checklist link: the client uploads each item, reminders go out automatically, and the accountant sees what's still missing." },
    ],
  },
  {
    slug: "1040-tax-documents-checklist",
    ref: "f:1040",
    category: "tax",
    audience: "accountants",
    heading: "Individual tax return (1040) documents checklist",
    title: "Form 1040 tax documents checklist for clients (free PDF)",
    description: "The complete 1040 client checklist: W-2s, 1099s, 1098s, property tax, donations, education, marketplace health insurance, estimated payments and ID. Free printable PDF.",
    lead: "The full list tax preparers send individual clients each season. Items that don't apply can be marked that way, so nothing is left unanswered.",
    tips: [
      "Ask clients to mark items that don't apply instead of skipping them. You'll know the list is really complete.",
      "Request photo ID for both spouses on joint returns to help prevent identity fraud.",
    ],
    faq: [
      { question: "What should be on a 1040 tax organizer checklist?", answer: "W-2s, 1099s (interest, dividends, brokerage, freelance and retirement), Form 1098 mortgage interest, property tax bills, donation receipts, 1098-T and 1098-E, 1095-A, estimated tax payments and photo ID." },
      { question: "Can clients upload from their phone?", answer: "Yes. Clients open the link, confirm a code sent to their email, and take photos or pick files for each item. No account is needed." },
    ],
  },
  {
    slug: "self-employed-schedule-c-checklist",
    ref: "f:schedule_c",
    category: "tax",
    audience: "freelancers",
    heading: "Self-employed tax checklist (Schedule C)",
    title: "Self-employed tax checklist for Schedule C (free PDF)",
    description: "1099-NEC and 1099-K, income and expense records, business statements, mileage, home office and health insurance: everything for a Schedule C. Free printable PDF.",
    lead: "For freelancers, contractors and sole proprietors: the business records to pull together for Schedule C.",
    tips: [
      "Platform income (1099-K) can overlap with 1099-NEC, so keep your own income records to reconcile them.",
      "A mileage log written during the year holds up far better than one rebuilt at tax time.",
    ],
    faq: [
      { question: "What records do I need for Schedule C?", answer: "1099-NEC and 1099-K forms, income records, business expense receipts or statements by category, all 12 months of business bank and card statements, and if they apply, a mileage log, home office details and health insurance premiums." },
      { question: "How can I turn a year of statements into an expense list?", answer: "pdftek's bank statement to Excel converts every statement into rows you can sort by category, checked against each statement's balances." },
    ],
  },
  {
    slug: "business-tax-return-documents-checklist",
    ref: "f:business",
    category: "tax",
    audience: "accountants",
    heading: "Business tax return documents checklist (1120-S / 1065)",
    title: "S corp and partnership tax return checklist (free PDF)",
    description: "Year-end P&L and balance sheet, December bank statements, loans, fixed assets, payroll reports and 1099s issued: the records for a 1120-S or 1065. Free printable PDF.",
    lead: "The year-end records an S corporation or partnership sends its accountant for the business return.",
    tips: [
      "Year-end balances on bank and loan statements should match the balance sheet.",
      "New clients should include the prior-year return, so depreciation and carry-overs continue correctly.",
    ],
    faq: [
      { question: "What do I need for an 1120-S or 1065 return?", answer: "A year-end profit and loss statement and balance sheet, December bank statements for every account, year-end loan balances, fixed asset purchases and sales, payroll reports, 1099s issued to contractors and, for new clients, last year's return." },
      { question: "Can I collect these from every business client at once?", answer: "Yes. Save the checklist as a template and send it to each client. Each one gets their own link and reminders." },
    ],
  },
  {
    slug: "tax-client-onboarding-checklist",
    ref: "f:onboarding_tax",
    category: "tax",
    audience: "accountants",
    heading: "Tax client onboarding checklist",
    title: "New tax client onboarding checklist (free PDF)",
    description: "Prior returns, photo ID, a signed engagement letter and any IRS or state notices: what to collect from a new tax client. Free printable PDF.",
    lead: "What a tax practice collects when it takes on a new client, before any work starts.",
    tips: [
      "Get the engagement letter signed before you start work. It sets the scope and fees.",
      "Ask about IRS or state notices up front. They often change what needs doing first.",
    ],
    faq: [
      { question: "What should I collect from a new tax client?", answer: "The last two years of returns, photo ID for the taxpayer and spouse, a signed engagement letter and any notices from the IRS or state." },
      { question: "Can the engagement letter be signed online?", answer: "Yes. Send it for e-signature with pdftek; the signed PDF comes back with a certificate of completion." },
    ],
  },
  {
    slug: "monthly-bookkeeping-checklist",
    ref: "f:bookkeeping",
    category: "tax",
    audience: "accountants",
    heading: "Monthly bookkeeping checklist",
    title: "Monthly bookkeeping documents checklist (free PDF)",
    description: "Bank and credit card statements, receipts, bills and payroll reports: what bookkeepers collect from clients every month. Free printable PDF.",
    lead: "The statements a bookkeeper needs from each client every month to close the books.",
    tips: [
      "Schedule the request to go out on the same day every month, so clients get used to it.",
      "Convert statements to Excel or CSV and import them instead of typing transactions.",
    ],
    faq: [
      { question: "What documents does a bookkeeper need each month?", answer: "Statements for every bank account and credit card, receipts and bills, and payroll reports if the business has employees." },
      { question: "Can monthly requests be sent automatically?", answer: "Yes. pdftek can send a recurring request to each client, with reminders until it's complete." },
    ],
  },
  {
    slug: "client-onboarding-checklist",
    ref: "r:client",
    category: "clients",
    audience: "freelancers",
    heading: "New client onboarding checklist",
    title: "Client onboarding documents checklist (free PDF)",
    description: "A signed engagement letter or contract, a W-9 and a certificate of insurance: what to collect from a new client before work starts. Free printable PDF.",
    lead: "For freelancers, agencies and consultants: the paperwork to have in hand before you start a new client's project.",
    tips: [
      "Collect the W-9 at the start, not in January when you need to send a 1099.",
      "Take a deposit when the contract is signed so the project starts on solid ground.",
    ],
    faq: [
      { question: "What documents do I need from a new client?", answer: "A signed engagement letter or contract, a W-9 (for US clients you'll pay or report), and sometimes a certificate of insurance. Many freelancers also collect a project brief and brand assets." },
      { question: "Can I get the contract signed and the deposit paid together?", answer: "Yes. A pdftek signing link can collect a payment through your Stripe account as the client signs." },
    ],
  },
  {
    slug: "id-verification-checklist",
    ref: "r:kyc",
    category: "clients",
    audience: "small-business",
    heading: "Identity verification checklist",
    title: "Identity verification (KYC) documents checklist (free PDF)",
    description: "A government photo ID (front and back) and recent proof of address: the documents to collect when you need to verify someone's identity. Free printable PDF.",
    lead: "The two documents most businesses ask for to confirm who someone is and where they live.",
    tips: [
      "Proof of address should be recent (usually within 3 months) and show the same name as the ID.",
      "Only keep ID copies as long as you need them, and store them somewhere access is logged.",
    ],
    faq: [
      { question: "What documents are used to verify identity?", answer: "Usually a government-issued photo ID such as a passport or driver's license (front and back), plus proof of address such as a utility bill or bank statement from the last three months." },
      { question: "Is it safe to collect ID by email?", answer: "Email isn't a good place for ID documents. A secure upload link with a one-time code and an audit trail is safer, and you can delete the files when you're done." },
    ],
  },
  {
    slug: "new-hire-paperwork-checklist",
    ref: "r:employee",
    category: "hr",
    audience: "small-business",
    heading: "New hire paperwork checklist",
    title: "New hire paperwork checklist: I-9, W-4 and more (free PDF)",
    description: "Form I-9 identity documents, a signed W-4, direct deposit details and the signed offer letter: what to collect before a new employee's first day. Free printable PDF.",
    lead: "The forms a US employer collects from every new hire, ready before day one.",
    tips: [
      "The employee chooses which I-9 documents to show from the official lists. Don't ask for specific ones.",
      "Complete section 2 of the I-9 within three business days of the start date.",
    ],
    faq: [
      { question: "What paperwork does a new employee need to fill out?", answer: "In the US: Form I-9 with identity and work authorization documents, Form W-4, a direct deposit form or voided check, and the signed offer letter. Your state may have its own withholding form." },
      { question: "Can new hires fill out the W-4 online?", answer: "Yes. With pdftek they can fill the form with AI help and sign it, then upload it to your checklist link." },
    ],
  },
  {
    slug: "mortgage-loan-documents-checklist",
    ref: "r:loan",
    category: "finance",
    audience: "small-business",
    heading: "Loan and mortgage documents checklist",
    title: "Mortgage and loan application documents checklist (free PDF)",
    description: "Photo ID, pay stubs, two years of tax returns, three bank statements and proof of other assets: the documents lenders ask for. Free printable PDF.",
    lead: "The documents a lender or broker usually asks for before reviewing a loan or mortgage application.",
    tips: [
      "Lenders usually want complete statements with every page, even blank ones.",
      "Large deposits on bank statements are often questioned, so have an explanation ready.",
    ],
    faq: [
      { question: "What documents do I need for a mortgage application?", answer: "Typically photo ID, your last two pay stubs, two years of tax returns, three months of bank statements and proof of any other assets. Self-employed borrowers are often asked for more." },
      { question: "How can a broker collect these from applicants?", answer: "Send a checklist link: applicants upload each item, and you get one combined PDF packet when they're done." },
    ],
  },
  {
    slug: "insurance-claim-documents-checklist",
    ref: "r:claim",
    category: "finance",
    audience: "small-business",
    heading: "Insurance claim documents checklist",
    title: "Insurance claim documents checklist (free PDF)",
    description: "Photos of the damage, a police or incident report, and repair estimates or receipts: what to gather for an insurance claim. Free printable PDF.",
    lead: "What to gather when filing a property or vehicle insurance claim, or what to request from a claimant.",
    tips: [
      "Photograph the damage before any repairs, from several angles, with something that shows scale.",
      "Keep receipts for emergency repairs. They're often covered too.",
    ],
    faq: [
      { question: "What documents do I need for an insurance claim?", answer: "Photos of the damage, a police or incident report if there is one, and repair estimates or receipts. Your insurer may ask for more depending on the claim." },
      { question: "Can claimants upload photos from their phone?", answer: "Yes. They open the link and take photos directly; each photo lands in the right item of the checklist." },
    ],
  },
];

export const librarySlug = (slug: string) => LIBRARY.find((e) => e.slug === slug);

/** The checklist behind a library entry or an app link (`r:rental`, `f:1040`). */
export function templateByRef(ref: string): RequestTemplate | undefined {
  const [kind, key] = ref.split(":");
  return (kind === "f" ? FIRM_TEMPLATES : kind === "r" ? REQUEST_TEMPLATES : []).find((t) => t.key === key);
}
