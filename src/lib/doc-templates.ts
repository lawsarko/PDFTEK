import META from "./doc-templates-meta.json";

/**
 * Ready-to-use document templates: designed, fillable PDFs (built by scripts/help/doc-templates.cjs
 * into public/forms) that open straight in Fill form, then go out for signature. Shown at
 * /templates next to the checklists; each has its own page at /templates/<slug>.
 */
export type DocAudience = "landlords" | "freelancers" | "accountants" | "small-business";

export const DOC_GROUPS: { key: DocAudience; label: string }[] = [
  { key: "landlords", label: "For landlords" },
  { key: "freelancers", label: "For freelancers" },
  { key: "accountants", label: "For accountants" },
  { key: "small-business", label: "For small businesses" },
];

export type DocTemplate = {
  slug: string;
  audience: DocAudience;
  heading: string;
  /** Page title for search. */
  title: string;
  description: string;
  lead: string;
  inside: string[];
  /** Who signs it, shown on the page. */
  signers: string;
  faq: { question: string; answer: string }[];
};

const LEGAL = {
  question: "Is this template legal advice?",
  answer: "No. It's a well-organized starting point written in plain English. Laws differ by state and city, so check the blanks that depend on local rules, and have a lawyer review anything important.",
};

export const DOC_TEMPLATES: DocTemplate[] = [
  // ---------- landlords ----------
  {
    slug: "rental-application",
    audience: "landlords",
    heading: "Rental application",
    title: "Free rental application form (fillable PDF)",
    description: "A modern, fillable rental application: applicant details, rental history, income, references, pets and vehicles, and a signed screening consent. Fill it in online and send it for signature.",
    lead: "Everything a landlord asks before approving a tenant, on two clean pages, with the written consent you need before running a credit or background check.",
    inside: [
      "The rental, filled in by you: address, rent, move-in date, lease term and fee",
      "Applicant details, other occupants, current and previous homes",
      "Work, income, references and an emergency contact",
      "Pets, vehicles and three yes-or-no screening questions",
      "Screening consent and signature, plus a fair housing statement",
      "An 'attach with this application' checklist and an office-use box",
    ],
    signers: "The applicant",
    faq: [
      { question: "What should a rental application include?", answer: "Who the applicant is, where they've lived, where they work and what they earn, references, who else will live there, pets and vehicles, and a signed consent to check credit and background. This form covers all of it." },
      { question: "Can I ask about criminal history or health?", answer: "This form leaves out questions that fair housing guidance warns against, such as health, disability, religion or children's ages. Rules on criminal history questions vary by city and state, so it isn't included." },
      LEGAL,
    ],
  },
  {
    slug: "residential-lease-agreement",
    audience: "landlords",
    heading: "Residential lease agreement",
    title: "Free residential lease agreement (fillable PDF)",
    description: "A plain-English residential lease: parties, term, rent and late fees, deposit, who pays each utility, house rules, entry, moving out and signatures for up to three tenants.",
    lead: "A complete lease on two pages, written so tenants actually read it. Anything your state sets, like deposit limits or notice periods, is a blank you fill in.",
    inside: [
      "Landlord, tenants and the home, with what's included",
      "Fixed term or month-to-month, rent, due date, grace period and fees",
      "Deposit, money due at signing and when the deposit comes back",
      "Who pays each utility, from electricity to lawn care",
      "Clear terms for pets, smoking, repairs, entry, subletting and moving out",
      "Attachments, keys and signatures for the landlord and three tenants",
    ],
    signers: "Landlord and up to three tenants",
    faq: [
      { question: "Does this lease work in every state?", answer: "It's a general US lease. Deposit limits, return deadlines, notice periods and late-fee caps differ by state, so those are blanks for you to fill in according to your local rules. Some states also require extra disclosures." },
      { question: "Do I need a lead paint disclosure?", answer: "Yes, for homes built before 1978. The lease has a box to confirm the federal lead-based paint disclosure and EPA pamphlet are attached." },
      LEGAL,
    ],
  },
  {
    slug: "pet-addendum",
    audience: "landlords",
    heading: "Pet addendum",
    title: "Free pet addendum to a lease (fillable PDF)",
    description: "Add pets to an existing lease: the pets allowed, deposit, fee or pet rent, and clear rules on vaccines, waste, noise and damage. Assistance animals are handled correctly.",
    lead: "One page that adds named pets to a lease and sets the rules, without rewriting the lease.",
    inside: [
      "The lease it belongs to and the date",
      "Up to three pets: name, breed, color, weight and vaccines",
      "Pet deposit, one-time fee and monthly pet rent",
      "Rules on licenses, leashes, waste, noise, damage and new pets",
      "What happens if a rule is broken",
      "A note that assistance animals aren't pets",
    ],
    signers: "Landlord and tenant",
    faq: [
      { question: "Can I charge a pet fee for an assistance animal?", answer: "No. Service and assistance animals aren't pets under fair housing law, so pet fees, deposits and pet rent don't apply to them." },
      LEGAL,
    ],
  },
  {
    slug: "lease-renewal-agreement",
    audience: "landlords",
    heading: "Lease renewal agreement",
    title: "Free lease renewal agreement (fillable PDF)",
    description: "Renew a lease for a new term with a new rent, keep or change the deposit, and list any other changes. Everything else in the original lease carries over.",
    lead: "Renew a good tenant in minutes: one page, a new term and rent, and signatures.",
    inside: [
      "The current lease: address, dates, rent and deposit",
      "The new term: fixed or month-to-month, dates and new rent",
      "Whether the deposit changes, and when any difference is due",
      "Space for any other changes",
      "Signatures for the landlord and two tenants",
    ],
    signers: "Landlord and tenants",
    faq: [
      { question: "Do I need a new lease to renew?", answer: "Not usually. A renewal agreement extends the lease you already have with a new end date and rent, and keeps every other term." },
      LEGAL,
    ],
  },
  {
    slug: "rent-increase-notice",
    audience: "landlords",
    heading: "Notice of rent increase",
    title: "Free rent increase notice letter (fillable PDF)",
    description: "Give tenants written notice of a rent increase: current and new rent, the amount and percent of the increase, when it starts, and an optional receipt signature.",
    lead: "A clear, polite notice that tells tenants exactly what changes and when, with a tear-off receipt line.",
    inside: [
      "Tenants and address",
      "Current rent, new rent and the increase in dollars and percent",
      "When the new rent starts and the notice period you gave",
      "An optional reason",
      "Your signature, how it was delivered, and a tenant receipt",
    ],
    signers: "Landlord, and the tenant to confirm receipt",
    faq: [
      { question: "How much notice do I need to give?", answer: "It depends on your state, your city and the lease: often 30 to 90 days, and some places limit how much rent can rise. Check your local rules and fill in the notice period on the form." },
      LEGAL,
    ],
  },
  {
    slug: "late-rent-notice",
    audience: "landlords",
    heading: "Late rent notice",
    title: "Free late rent notice (fillable PDF)",
    description: "Remind a tenant that rent is late: what's owed, late fees, payments received, the total due, a pay-by date and how to pay. A friendly reminder, not an eviction notice.",
    lead: "A firm but friendly reminder that sets out exactly what's owed and how to pay it.",
    inside: [
      "Which month is late and when it was due",
      "A breakdown of rent, fees and payments received, with the total due",
      "A pay-by date and the ways to pay",
      "A note inviting the tenant to talk if they can't pay in full",
      "Your signature",
    ],
    signers: "Landlord",
    faq: [
      { question: "Is this a pay-or-quit notice?", answer: "No. It's a reminder. A formal notice to pay or leave has wording and deadlines set by each state, so use your state's official form for that step." },
      LEGAL,
    ],
  },
  // ---------- freelancers ----------
  {
    slug: "freelance-service-agreement",
    audience: "freelancers",
    heading: "Freelance service agreement",
    title: "Free freelance contract template (fillable PDF)",
    description: "A freelance contract that protects you: scope and deliverables, revisions, fees, deposit, late fees, a kill fee, ownership on full payment, portfolio rights and liability limits.",
    lead: "The clauses freelancers wish they'd had last time: deposit, kill fee, revision limits and ownership only after you're paid.",
    inside: [
      "Client and freelancer details",
      "Deliverables, what's not included, dates and revision rounds",
      "Fixed, hourly or daily fees, extra-work rate and deposit",
      "Payment schedule, invoice terms and late fee",
      "Kill fee, ownership on full payment, portfolio rights and confidentiality",
      "Contractor status, liability cap, ending early and signatures",
    ],
    signers: "Client and freelancer",
    faq: [
      { question: "What's a kill fee?", answer: "A payment the client owes if they cancel the project partway through. This contract says the client pays for work done plus a percentage of the total you choose." },
      { question: "When does the client own the work?", answer: "Once they've paid in full. You keep your pre-existing tools and templates, and drafts and unused concepts stay yours." },
      LEGAL,
    ],
  },
  {
    slug: "statement-of-work",
    audience: "freelancers",
    heading: "Statement of work",
    title: "Free statement of work (SOW) template (fillable PDF)",
    description: "A statement of work for one project: goals, what's in and out of scope, deliverables with due dates, milestones and payments, assumptions, acceptance and contacts.",
    lead: "Pin down one project under your main agreement, so everyone knows what 'done' means and when you get paid.",
    inside: [
      "SOW number, project and the agreement it falls under",
      "Goals, plus what's included and what isn't",
      "Deliverables with descriptions and due dates",
      "Milestones with dates and payment amounts",
      "Assumptions, acceptance criteria and review time",
      "Contacts on both sides and signatures",
    ],
    signers: "Client and provider",
    faq: [
      { question: "What's the difference between a contract and a statement of work?", answer: "The contract sets the general terms you work under. A statement of work describes one specific project under it: scope, deliverables, dates and payments." },
      LEGAL,
    ],
  },
  {
    slug: "change-order",
    audience: "freelancers",
    heading: "Change order",
    title: "Free change order form (fillable PDF)",
    description: "Record a change to a project before doing the work: what's changing and why, the extra cost, the new total and the new delivery date, approved by both sides.",
    lead: "Stop scope creep politely: get the change, the cost and the new date signed before you start.",
    inside: [
      "Change order number, project and the agreement it changes",
      "Who asked for the change and when",
      "What's changing and why",
      "Cost items, original total, this change and the new total",
      "Whether the delivery date moves",
      "Signatures from both sides",
    ],
    signers: "Client and provider",
    faq: [
      { question: "When should I use a change order?", answer: "Whenever the client asks for something outside the agreed scope, or a change that affects cost or dates. Get it signed before you start the extra work." },
      LEGAL,
    ],
  },
  {
    slug: "project-quote",
    audience: "freelancers",
    heading: "Project quote",
    title: "Free project quote and estimate template (fillable PDF)",
    description: "A clean project quote: your details and the client's, project summary and timeline, up to ten line items, discount, tax and total, payment terms and a signature to accept.",
    lead: "Send a professional quote the client can sign to accept, so you can start sooner.",
    inside: [
      "Quote number, date and expiry date",
      "Your details and the client's",
      "Project, timeline and summary",
      "Up to ten line items with quantity, rate and amount",
      "Subtotal, discount, tax and total, with payment terms and notes",
      "An acceptance signature for the client",
    ],
    signers: "The client, to accept",
    faq: [
      { question: "Is a signed quote a contract?", answer: "A signed quote shows the client agreed to the price and work. For bigger projects, pair it with a freelance service agreement that covers payment terms, ownership and cancellations." },
    ],
  },
  // ---------- accountants ----------
  {
    slug: "tax-engagement-letter",
    audience: "accountants",
    heading: "Tax engagement letter",
    title: "Free tax preparation engagement letter (fillable PDF)",
    description: "An engagement letter for individual tax returns: services, the client's part and yours, limits of the work, fees, deadlines and extensions, e-filing, notices, records and signatures.",
    lead: "Set expectations before tax season: what you'll prepare, what you need and by when, and what's billed separately.",
    inside: [
      "Firm, client, tax year and the returns you'll prepare",
      "The client's responsibilities and a document deadline",
      "What your work covers and doesn't (no audit, no fraud detection)",
      "Fixed or estimated fee, hourly rate for extras and a retainer",
      "Extensions, e-file authorization, tax notices and record keeping",
      "Secure document exchange, ending the engagement and signatures",
    ],
    signers: "The firm and the client (and spouse, if filing jointly)",
    faq: [
      { question: "Why use an engagement letter for tax returns?", answer: "It records what you've agreed to do, what the client must provide and what costs extra, which avoids disputes and helps if a client later questions your work." },
      { question: "Does it replace Form 8879?", answer: "No. The client still signs the e-file authorization (Form 8879 or the state version) for each return. The letter says you won't file without it." },
      LEGAL,
    ],
  },
  {
    slug: "bookkeeping-engagement-letter",
    audience: "accountants",
    heading: "Bookkeeping engagement letter",
    title: "Free bookkeeping engagement letter (fillable PDF)",
    description: "An engagement letter for monthly bookkeeping: services you'll provide, the client's part, what's not included, fees and transaction limits, records, notice period and signatures.",
    lead: "One page that sets the scope, the monthly fee and the client's deadlines, so clean-up work doesn't go unpaid.",
    inside: [
      "Client, start date, software and fiscal year end",
      "Monthly, quarterly or weekly updates and the services included",
      "The client's part, with a monthly document deadline",
      "What the work isn't (no audit, review or compilation)",
      "Fee per period, transactions included and the hourly rate for extras",
      "Records, privacy, ending the engagement and signatures",
    ],
    signers: "The firm and the client",
    faq: [
      { question: "Should I cap the number of transactions?", answer: "It helps. The letter has a blank for transactions included per period, with an hourly rate for work beyond that or for clean-up of past periods." },
      LEGAL,
    ],
  },
  {
    slug: "client-intake-form",
    audience: "accountants",
    heading: "Tax client intake form",
    title: "Free tax client intake form (fillable PDF)",
    description: "A tax intake questionnaire for new individual clients: personal and spouse details, filing status, dependents, income sources, deductions, life changes, refund preferences and a signature.",
    lead: "Know what to expect before the first meeting: who's filing, what income came in and what changed this year.",
    inside: [
      "Taxpayer and spouse details",
      "Filing status and up to five dependents",
      "Income sources, from W-2s to crypto and foreign accounts",
      "Deductions and credits to look for",
      "Seven yes-or-no questions about this year's life changes",
      "Refund method, bank details, last year's preparer and a signature",
    ],
    signers: "The client",
    faq: [
      { question: "How do clients send the documents?", answer: "Pair this form with a secure upload link from PDFTEK: clients fill in the intake form and upload each tax document from their phone, and reminders go out for you." },
    ],
  },
  // ---------- small business ----------
  {
    slug: "independent-contractor-agreement",
    audience: "small-business",
    heading: "Independent contractor agreement",
    title: "Free independent contractor agreement (fillable PDF)",
    description: "Hire a 1099 contractor with a clear agreement: services, pay, independent contractor status, confidentiality, work product, non-solicitation, insurance, ending and signatures.",
    lead: "Bring on a contractor the right way, with the terms that keep the relationship clearly independent.",
    inside: [
      "Company and contractor details",
      "The work, dates and location",
      "Hourly, per-project or retainer pay, invoicing and payment terms",
      "Independent contractor status, taxes and Form 1099",
      "Confidentiality, work product, non-solicitation and insurance",
      "Ending the agreement, return of property and signatures",
    ],
    signers: "The company and the contractor",
    faq: [
      { question: "Does a contract make someone a contractor?", answer: "Not on its own. How the work actually happens matters most: who controls the work, the hours and the tools. The agreement records that the contractor decides how the work gets done." },
      { question: "Why isn't there a non-compete?", answer: "Non-competes are restricted or banned in many states. This agreement uses a narrower non-solicitation clause instead." },
      LEGAL,
    ],
  },
  {
    slug: "mutual-nda",
    audience: "small-business",
    heading: "Mutual NDA",
    title: "Free mutual non-disclosure agreement (fillable PDF)",
    description: "A one-page mutual NDA for two parties sharing confidential information: purpose, what's covered and not, how it's protected, how long, return of information and signatures.",
    lead: "Talk openly with a partner, supplier or investor, with both sides protected on one page.",
    inside: [
      "Both parties and the effective date",
      "The purpose for sharing information",
      "What counts as confidential and the standard exclusions",
      "How information is protected, and disclosures the law requires",
      "How long it lasts, returning information and remedies",
      "The Defend Trade Secrets Act notice and signatures",
    ],
    signers: "Both parties",
    faq: [
      { question: "Mutual or one-way NDA?", answer: "Use a mutual NDA when both sides will share confidential information, such as partners exploring a deal. If only you share, a one-way NDA is enough, but a mutual one works too." },
      LEGAL,
    ],
  },
  {
    slug: "purchase-order",
    audience: "small-business",
    heading: "Purchase order",
    title: "Free purchase order template (fillable PDF)",
    description: "A professional purchase order: buyer, vendor and ship-to details, delivery and payment terms, twelve line items, totals, notes and an authorized signature.",
    lead: "Order from suppliers with a clean, numbered PO that sets the price, delivery date and payment terms up front.",
    inside: [
      "PO number and date",
      "Buyer, vendor and ship-to addresses",
      "Delivery date, shipping method and terms, payment terms",
      "Twelve line items with quantity, unit price and total",
      "Subtotal, tax, shipping and total, with special instructions",
      "An authorized signature",
    ],
    signers: "The buyer",
    faq: [
      { question: "What's the difference between a purchase order and an invoice?", answer: "You send a purchase order to a supplier to place an order. The supplier sends you an invoice to get paid, usually quoting your PO number." },
    ],
  },
  {
    slug: "service-agreement",
    audience: "small-business",
    heading: "Service agreement",
    title: "Free service agreement template (fillable PDF)",
    description: "A customer service agreement for cleaning, repairs, lawn care or consulting: services, schedule, price, payment, cancellations, access, a satisfaction guarantee, liability and signatures.",
    lead: "For businesses that serve customers on a schedule: set the work, the price and the cancellation rules once.",
    inside: [
      "Provider and customer details and the service address",
      "What's included and not included",
      "One-time or recurring schedule",
      "Price per visit, month, total or hour, deposit and late fee",
      "Rescheduling, access, extra work and a satisfaction guarantee",
      "Liability, insurance, ending the agreement and signatures",
    ],
    signers: "Provider and customer",
    faq: [
      { question: "Can customers pay through the agreement?", answer: "Yes. Send it with a PDFTEK signing link and add a payment step, so the customer signs and pays the deposit in one go." },
      LEGAL,
    ],
  },
  {
    slug: "photo-media-release",
    audience: "small-business",
    heading: "Photo and media release",
    title: "Free photo and media release form (fillable PDF)",
    description: "Get permission to use someone's photos, video, voice and name: where it can be used, how their name appears, payment, how long it lasts, and a parent or guardian signature for minors.",
    lead: "Use photos from events, shoots and testimonials with clear, signed permission.",
    inside: [
      "Your business and the event, shoot or project",
      "The permission, in plain words",
      "Where it may be used: website, social, print, ads or internal only",
      "How the person's name appears and whether they're paid",
      "How long it lasts and how to withdraw it",
      "Signatures for the person and a parent or guardian if under 18",
    ],
    signers: "The person, or a parent or guardian",
    faq: [
      { question: "Do I need a release for every photo?", answer: "You need permission to use a recognizable person in marketing or advertising. A signed release is the simplest way to show you have it." },
      LEGAL,
    ],
  },
];

export type DocMeta = { pages: number; fields: number; kb: number };
const META_BY_SLUG = META as Record<string, DocMeta>;

export const docTemplate = (slug: string) => DOC_TEMPLATES.find((d) => d.slug === slug);
export const docMeta = (slug: string): DocMeta => META_BY_SLUG[slug] ?? { pages: 1, fields: 0, kb: 0 };
export const docPdfPath = (slug: string) => `/forms/${slug}.pdf`;
export const docPreview = (slug: string, page = 1) => `/forms/previews/${slug}-${page}.jpg`;
/** The file name a downloaded or opened copy gets. */
export const docFileName = (d: DocTemplate) => `${d.heading.charAt(0).toUpperCase()}${d.heading.slice(1)}.pdf`;
