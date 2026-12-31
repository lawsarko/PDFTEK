/**
 * Ready-made e-signature templates, built from pdftek's own document templates (public/forms).
 * Each PDF already has named boxes for every party's signature, printed name and date, so a
 * template's roles and fields come straight from those boxes: nothing is placed by hand.
 *
 * Only documents that are signed by more than the sender, and whose content the sender fills in
 * (or that work as they are), are here. The rental application and client intake form are left
 * out (the person filling them needs every box, which document requests handle), and so are
 * notices only the sender signs (late rent notice, purchase order).
 *
 * Client-safe: no server imports.
 */

export type StarterAudience = "landlords" | "freelancers" | "accountants" | "small-business";

export type StarterRole = {
  key: string;
  label: string;
  /** The sender: filled in with their own name and email, so they never retype it. */
  me?: boolean;
  /** Left out unless the sender asks for it (a second tenant, a parent or guardian…). */
  optional?: boolean;
  /** PDF form box names: the signature box, plus any printed-name and date boxes. */
  signature: string;
  name?: string[];
  date?: string[];
  /** Boxes the signer types into while signing (for example the other company's name). */
  text?: string[];
};

export type Starter = {
  /** The document template's slug (public/forms/<slug>.pdf, /templates/<slug>). */
  slug: string;
  audience: StarterAudience;
  name: string;
  /** What the signer is asked to do: the envelope title. */
  title: string;
  message: string;
  /** Who signs, in a few words, shown on the card. */
  who: string;
  /** How it's usually sent. */
  best: ("send" | "bulk" | "link")[];
  /** Fill in your part (names, amounts) in Fill form before sending. */
  fillFirst: boolean;
  sequential?: boolean;
  roles: StarterRole[];
};

const r = (key: string, label: string, prefix: string, extra: Partial<StarterRole> = {}): StarterRole => ({
  key,
  label,
  signature: `${prefix}_signature`,
  name: [`${prefix}_printed_name`],
  date: [`${prefix}_date`],
  ...extra,
});

export const STARTERS: Starter[] = [
  // ---------- landlords ----------
  {
    slug: "residential-lease-agreement",
    audience: "landlords",
    name: "Residential lease",
    title: "Please sign your lease",
    message: "Here is your lease. Please review every page and sign where shown. Each of you gets a signed copy.",
    who: "You and up to 3 tenants",
    best: ["send"],
    fillFirst: true,
    roles: [r("landlord", "Landlord", "landlord", { me: true }), r("tenant1", "Tenant", "tenant1"), r("tenant2", "Tenant 2", "tenant2", { optional: true }), r("tenant3", "Tenant 3", "tenant3", { optional: true })],
  },
  {
    slug: "lease-renewal-agreement",
    audience: "landlords",
    name: "Lease renewal",
    title: "Please sign your lease renewal",
    message: "Here is the renewal of your lease, with the new term and rent. Please sign where shown.",
    who: "You and 1 or 2 tenants",
    best: ["send", "bulk"],
    fillFirst: true,
    roles: [r("landlord", "Landlord", "landlord", { me: true }), r("tenant1", "Tenant", "tenant1"), r("tenant2", "Tenant 2", "tenant2", { optional: true })],
  },
  {
    slug: "pet-addendum",
    audience: "landlords",
    name: "Pet addendum",
    title: "Please sign the pet addendum",
    message: "This addendum adds your pet to the lease, with the deposit, rent and rules. Please sign where shown.",
    who: "You and the tenant",
    best: ["send"],
    fillFirst: true,
    roles: [r("landlord", "Landlord", "landlord", { me: true }), r("tenant", "Tenant", "tenant")],
  },
  {
    slug: "rent-increase-notice",
    audience: "landlords",
    name: "Rent increase notice",
    title: "Notice of rent increase",
    message: "Please find your notice of rent increase. Sign to confirm you received it.",
    who: "You, then the tenant confirms receipt",
    best: ["send", "bulk"],
    fillFirst: true,
    sequential: true,
    roles: [
      { key: "landlord", label: "Landlord", me: true, signature: "landlord_signature", date: ["landlord_sign_date"] },
      { key: "tenant", label: "Tenant", signature: "tenant_signature", date: ["tenant_received_date"] },
    ],
  },

  // ---------- freelancers ----------
  {
    slug: "freelance-service-agreement",
    audience: "freelancers",
    name: "Freelance contract",
    title: "Please sign our project agreement",
    message: "Here is our agreement for the project: scope, timeline, fees and deposit. Please review and sign.",
    who: "You and the client",
    best: ["send"],
    fillFirst: true,
    roles: [r("client", "Client", "client"), r("freelancer", "Freelancer", "freelancer", { me: true })],
  },
  {
    slug: "statement-of-work",
    audience: "freelancers",
    name: "Statement of work",
    title: "Please sign the statement of work",
    message: "Here is the statement of work with deliverables, milestones and acceptance. Please review and sign.",
    who: "You and the client",
    best: ["send"],
    fillFirst: true,
    roles: [r("client", "Client", "client"), r("provider", "Provider", "provider", { me: true })],
  },
  {
    slug: "change-order",
    audience: "freelancers",
    name: "Change order",
    title: "Please approve this change order",
    message: "Here is the change to our project, with its effect on cost and timeline. Please sign to approve it.",
    who: "You and the client",
    best: ["send"],
    fillFirst: true,
    roles: [r("client", "Client", "client"), r("provider", "Provider", "provider", { me: true })],
  },
  {
    slug: "project-quote",
    audience: "freelancers",
    name: "Project quote",
    title: "Please review and accept the quote",
    message: "Here is your quote. Sign to accept it and we'll get started.",
    who: "The client signs to accept",
    best: ["send", "link"],
    fillFirst: true,
    roles: [{ key: "client", label: "Client", signature: "client_signature", name: ["client_printed_name"], date: ["accepted_date"] }],
  },

  // ---------- accountants ----------
  {
    slug: "tax-engagement-letter",
    audience: "accountants",
    name: "Tax engagement letter",
    title: "Please sign your engagement letter",
    message: "Here is our engagement letter for this year's tax return: the services, your part and ours, and the fees. Please review and sign.",
    who: "Your firm and 1 or 2 clients",
    best: ["send", "bulk"],
    fillFirst: true,
    roles: [r("firm", "Firm", "firm", { me: true }), r("client1", "Client", "client1"), r("client2", "Spouse", "client2", { optional: true })],
  },
  {
    slug: "bookkeeping-engagement-letter",
    audience: "accountants",
    name: "Bookkeeping engagement letter",
    title: "Please sign your bookkeeping engagement letter",
    message: "Here is our engagement letter for monthly bookkeeping. Please review and sign.",
    who: "Your firm and the client",
    best: ["send", "bulk"],
    fillFirst: true,
    roles: [r("firm", "Firm", "firm", { me: true }), r("client", "Client", "client")],
  },

  // ---------- small business ----------
  {
    slug: "mutual-nda",
    audience: "small-business",
    name: "Mutual NDA",
    title: "Please sign our mutual NDA",
    message: "Here is a short mutual non-disclosure agreement so we can share information safely. Please add your company's name and sign.",
    who: "You and the other party",
    best: ["send", "bulk", "link"],
    fillFirst: true,
    roles: [r("party_a", "Your company", "party_a", { me: true }), r("party_b", "Other party", "party_b", { text: ["party_b_name"] })],
  },
  {
    slug: "independent-contractor-agreement",
    audience: "small-business",
    name: "Contractor agreement",
    title: "Please sign your contractor agreement",
    message: "Here is your independent contractor agreement. Please review and sign.",
    who: "Your company and the contractor",
    best: ["send", "bulk"],
    fillFirst: true,
    roles: [r("company", "Company", "company", { me: true }), r("contractor", "Contractor", "contractor")],
  },
  {
    slug: "service-agreement",
    audience: "small-business",
    name: "Service agreement",
    title: "Please sign our service agreement",
    message: "Here is our service agreement: the services, fees, term and terms. Please review and sign.",
    who: "You and the customer",
    best: ["send"],
    fillFirst: true,
    roles: [r("provider", "Provider", "provider", { me: true }), r("customer", "Customer", "customer")],
  },
  {
    slug: "photo-media-release",
    audience: "small-business",
    name: "Photo and media release",
    title: "Please sign the photo and media release",
    message: "Please read the release and sign to let us use the photos and video described.",
    who: "Each person, plus a guardian for minors",
    best: ["link", "bulk"],
    fillFirst: true,
    roles: [
      { key: "person", label: "Person", signature: "person_signature", name: ["person_name"], date: ["person_date"] },
      { key: "guardian", label: "Parent or guardian", optional: true, signature: "guardian_signature", name: ["guardian_name"], date: ["guardian_date"] },
    ],
  },
];

export const starterBySlug = (slug: string) => STARTERS.find((s) => s.slug === slug);

export const STARTER_AUDIENCES: { key: StarterAudience; label: string }[] = [
  { key: "landlords", label: "Landlords" },
  { key: "freelancers", label: "Freelancers" },
  { key: "accountants", label: "Accountants" },
  { key: "small-business", label: "Small business" },
];
