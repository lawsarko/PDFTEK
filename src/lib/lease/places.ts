/**
 * Where a lease is for, and what the lease builder (/lease-agreement-generator) does there.
 *
 * - "build": pdftek writes the lease in its own plain-English wording, with this place's notes,
 *   warnings and required attachments.
 * - "official": the law there prescribes a government form or exact wording, so a lease written by
 *   us would be the wrong document. The builder explains why and links to the official form.
 *
 * The rules are guidance for the landlord, shown next to the form with the law they come from. They
 * never go into the lease as statements of law: the lease only holds the landlord's own terms.
 * Rules change, so every place carries CHECKED and the page tells landlords to verify them.
 */

export const RULES_CHECKED = "2026-12";

export type DisclosureId =
  | "lead" // US federal: homes built before 1978
  | "fl-radon" // Florida: radon statement, in the lease
  | "il-safer-homes" // Illinois: state Summary of Rights for Safer Homes, as the first pages
  | "chicago-rlto" // Chicago: RLTO summary
  | "cook-rtlo" // Cook County (outside Chicago): RTLO summary
  | "nyc-bedbug" // New York City: one-year bed bug history
  | "nj-truth" // New Jersey: Truth in Renting statement
  | "ca-disclosures" // California: several statutory notices
  | "me-disclosures"; // Maine: radon, energy and smoking policy

export type Rules = {
  /** Most a deposit may be, in months of rent, where the law sets one. Used for a warning. */
  depositMonths?: number;
  /** Plain words for the deposit rule, e.g. "1 month's rent". */
  deposit?: string;
  /** How long the landlord has to return the deposit. */
  depositReturn?: string;
  /** How much notice before the landlord enters, if the law says. */
  entry?: string;
  lateFee?: string;
  /** Most rent that may be taken in advance, in months, where the law sets one. */
  advanceMonths?: number;
  notes?: string[];
  /** The law the rules come from. */
  law?: string;
  disclosures?: DisclosureId[];
};

export type Region = {
  code: string;
  name: string;
  route?: "build" | "official";
  rules?: Rules;
  official?: OfficialForm;
  /** Cities with their own rules. */
  cities?: { code: string; name: string; rules: Rules }[];
};

export type OfficialForm = {
  /** Name of the form or wording the law requires. */
  name: string;
  why: string;
  url: string;
  host: string;
};

export type Country = {
  code: string;
  name: string;
  currency: string;
  page: "letter" | "a4";
  route: "build" | "official";
  /** "State", "Province", "County"… */
  regionLabel?: string;
  regions?: Region[];
  rules?: Rules;
  official?: OfficialForm;
  /** Words used in the lease: "landlord/tenant", "lessor/lessee"… */
  rentWord?: "rent";
};

// ---------- United States ----------

const S = (code: string, name: string, rules: Rules, cities?: Region["cities"]): Region => ({ code, name, rules, cities });

const US_STATES: Region[] = [
  S("AL", "Alabama", { depositMonths: 1, deposit: "1 month's rent (pet, alteration and liability deposits aside)", depositReturn: "60 days after the tenancy ends", entry: "2 days' notice", law: "Ala. Code § 35-9A-201, -303" }),
  S("AK", "Alaska", { depositMonths: 2, deposit: "2 months' rent (no limit if rent is over $2,000 a month)", depositReturn: "14 days, or 30 days if the tenant didn't give proper notice", entry: "24 hours' notice", law: "Alaska Stat. § 34.03.070, .140" }),
  S("AZ", "Arizona", { depositMonths: 1.5, deposit: "1.5 months' rent", depositReturn: "14 business days, with an itemized list", entry: "2 days' notice", law: "A.R.S. § 33-1321, -1343" }),
  S("AR", "Arkansas", { depositMonths: 2, deposit: "2 months' rent (landlords with 5 units or fewer are exempt)", depositReturn: "60 days", law: "Ark. Code § 18-16-304, -305" }),
  S("CA", "California", { depositMonths: 1, deposit: "1 month's rent for most landlords (some small landlords may take 2)", depositReturn: "21 days, with an itemized statement", entry: "24 hours' written notice", lateFee: "Must be a reasonable estimate of the landlord's actual cost.", law: "Cal. Civ. Code § 1950.5, 1954", notes: ["California requires several notices in or with the lease, such as the Megan's Law database notice, known mold, pest control, flood hazard, and the tenant protection notice for covered units. Check the current list before signing.", "Many cities, such as Los Angeles, San Francisco and Oakland, have rent control and just-cause rules."], disclosures: ["ca-disclosures"] }),
  S("CO", "Colorado", { depositMonths: 2, deposit: "2 months' rent", depositReturn: "1 month, or up to 60 days if the lease says so", lateFee: "No more than the greater of $50 or 5% of the overdue rent, and only after 7 days.", law: "C.R.S. § 38-12-102, -103, -105", notes: ["Colorado requires a radon disclosure and the state's radon brochure before the lease is signed."] }),
  S("CT", "Connecticut", { depositMonths: 2, deposit: "2 months' rent (1 month if the tenant is 62 or older)", depositReturn: "21 days", entry: "Reasonable notice", lateFee: "Only after a 9-day grace period, and capped by statute.", law: "Conn. Gen. Stat. § 47a-21, 47a-15a, 47a-16" }),
  S("DE", "Delaware", { depositMonths: 1, deposit: "1 month's rent for leases of a year or more", depositReturn: "20 days", entry: "48 hours' notice", lateFee: "Up to 5% of the monthly rent, after 5 days.", law: "25 Del. C. § 5514, 5501, 5509" }),
  S("DC", "District of Columbia", { depositMonths: 1, deposit: "1 month's rent", depositReturn: "45 days", lateFee: "Up to 5% of the monthly rent, after 5 days.", law: "D.C. Code § 42-3502.17; 14 DCMR § 308", notes: ["DC requires several notices with the lease, and most rental units must be licensed."] }),
  S("FL", "Florida", { deposit: "No limit", depositReturn: "15 days if nothing is deducted, or 30 days to send a written claim", entry: "24 hours' notice for repairs", law: "Fla. Stat. § 83.49, 83.53, 404.056", notes: ["Florida requires a radon statement in every lease. pdftek adds it for you.", "The lease must say where the deposit is held and include the statutory deposit notice."], disclosures: ["fl-radon"] }),
  S("GA", "Georgia", { deposit: "No limit", depositReturn: "30 days", law: "O.C.G.A. § 44-7-30 to -37", notes: ["Landlords must disclose if the home has flooded 3 or more times in the last 5 years, and give a move-in inspection list before taking a deposit."] }),
  S("HI", "Hawaii", { depositMonths: 1, deposit: "1 month's rent (plus a pet deposit of up to 1 month)", depositReturn: "14 days", entry: "2 days' notice", lateFee: "Up to 8% of the rent.", law: "Haw. Rev. Stat. § 521-44, -53" }),
  S("ID", "Idaho", { deposit: "No limit", depositReturn: "21 days, or up to 30 days if the lease says so", law: "Idaho Code § 6-321" }),
  S(
    "IL",
    "Illinois",
    { deposit: "No statewide limit", depositReturn: "45 days (30 days to send an itemized list of damage)", law: "765 ILCS 710; 765 ILCS 750", notes: ["Every new or renewed lease must start with the state's Summary of Rights for Safer Homes as its first pages. Download it from the Illinois Department of Human Rights and attach it.", "Landlords with 25 or more units must pay interest on deposits held over 6 months."], disclosures: ["il-safer-homes"] },
    [
      { code: "chicago", name: "Chicago", rules: { deposit: "Must be held in a federally insured account in Illinois, and the bank named in the lease", depositReturn: "45 days", entry: "2 days' notice", lateFee: "$10 for the first $500 of rent plus 5% of the rest.", law: "Chicago RLTO, Mun. Code ch. 5-12", notes: ["Attach the city's RLTO summary to every lease.", "Deposits earn interest at the city's yearly rate."], disclosures: ["chicago-rlto"] } },
      { code: "cook", name: "Cook County (outside Chicago)", rules: { depositReturn: "30 days", entry: "2 days' notice", lateFee: "$10 for the first $1,000 of rent plus 5% of the rest.", law: "Cook County RTLO, ch. 42 art. IV", notes: ["Attach the county's RTLO summary to every lease."], disclosures: ["cook-rtlo"] } },
    ],
  ),
  S("IN", "Indiana", { deposit: "No limit", depositReturn: "45 days", entry: "Reasonable notice", law: "Ind. Code § 32-31-3" }),
  S("IA", "Iowa", { depositMonths: 2, deposit: "2 months' rent", depositReturn: "30 days", entry: "24 hours' notice", lateFee: "$12 a day up to $60 a month if rent is $700 or less; $20 a day up to $100 if more.", law: "Iowa Code § 562A.9, .12, .19" }),
  S("KS", "Kansas", { depositMonths: 1, deposit: "1 month's rent unfurnished, 1.5 furnished (more for pets)", depositReturn: "30 days", entry: "Reasonable notice", law: "K.S.A. § 58-2550, -2557" }),
  S("KY", "Kentucky", { deposit: "No limit", depositReturn: "30 to 60 days", entry: "2 days' notice where the uniform act applies", law: "KRS § 383.580, .615" }),
  S("LA", "Louisiana", { deposit: "No limit", depositReturn: "1 month", law: "La. R.S. 9:3251" }),
  S("ME", "Maine", { depositMonths: 2, deposit: "2 months' rent", depositReturn: "30 days (21 days for a tenancy at will)", entry: "24 hours' notice", lateFee: "Up to 4% of the monthly rent, after 15 days.", law: "14 M.R.S. § 6025, 6028, 6032", notes: ["Maine requires disclosures on radon, energy efficiency, bed bugs and the smoking policy."], disclosures: ["me-disclosures"] }),
  S("MD", "Maryland", { deposit: "Capped by statute (1 month's rent for most leases)", depositReturn: "45 days", lateFee: "Up to 5% of the monthly rent.", law: "Md. Code, Real Prop. § 8-203, 8-208", notes: ["The lease must include a receipt for the deposit and the tenant's rights, and offer a move-in inspection."] }),
  S("MA", "Massachusetts", { depositMonths: 1, deposit: "1 month's rent. Landlords may also take first and last month's rent and a lock fee, but nothing else", depositReturn: "30 days", lateFee: "Only after rent is 30 days late.", law: "M.G.L. c. 186, § 15B", notes: ["Deposits must be held in a separate Massachusetts bank account, with a receipt and a statement of condition within 10 days.", "Massachusetts has its own lead paint law for homes with children under 6."] }),
  S("MI", "Michigan", { depositMonths: 1.5, deposit: "1.5 months' rent", depositReturn: "30 days", law: "MCL § 554.602, .609", notes: ["The lease must name where the deposit is held and include the state's required notice about the forwarding address."] }),
  S("MN", "Minnesota", { deposit: "No limit", depositReturn: "21 days", entry: "24 hours' notice", lateFee: "Up to 8% of the overdue rent.", law: "Minn. Stat. § 504B.178, .211, .177" }),
  S("MS", "Mississippi", { deposit: "No limit", depositReturn: "45 days", law: "Miss. Code § 89-8-21" }),
  S("MO", "Missouri", { depositMonths: 2, deposit: "2 months' rent", depositReturn: "30 days", law: "Mo. Rev. Stat. § 535.300" }),
  S("MT", "Montana", { deposit: "No limit", depositReturn: "10 days if nothing is deducted, 30 days if it is", entry: "24 hours' notice", law: "Mont. Code § 70-25-202, 70-24-312" }),
  S("NE", "Nebraska", { depositMonths: 1, deposit: "1 month's rent (plus a pet deposit of up to 1/4 month)", depositReturn: "14 days", entry: "1 day's notice", law: "Neb. Rev. Stat. § 76-1416, -1423" }),
  S("NV", "Nevada", { depositMonths: 3, deposit: "3 months' rent", depositReturn: "30 days", entry: "24 hours' notice", lateFee: "Up to 5% of the periodic rent.", law: "NRS § 118A.242, .330, .210" }),
  S("NH", "New Hampshire", { depositMonths: 1, deposit: "1 month's rent or $100, whichever is more", depositReturn: "30 days", entry: "Reasonable notice", law: "RSA 540-A:6, 540-A:3" }),
  S("NJ", "New Jersey", { depositMonths: 1.5, deposit: "1.5 months' rent", depositReturn: "30 days", lateFee: "Only after 5 business days for tenants on Social Security or certain benefits.", law: "N.J.S.A. 46:8-21.2, 46:8-19; 2A:42-6.1", notes: ["Give tenants the state's Truth in Renting statement.", "The lease must say whether the home is in a flood zone."], disclosures: ["nj-truth"] }),
  S("NM", "New Mexico", { depositMonths: 1, deposit: "1 month's rent for leases under a year", depositReturn: "30 days", entry: "24 hours' notice", law: "N.M. Stat. § 47-8-18, -24" }),
  S(
    "NY",
    "New York",
    { depositMonths: 1, deposit: "1 month's rent", depositReturn: "14 days, with an itemized statement", lateFee: "$50 or 5% of the rent, whichever is less, and only after 5 days.", law: "N.Y. Gen. Oblig. Law § 7-108; Real Prop. Law § 238-a" },
    [{ code: "nyc", name: "New York City", rules: { notes: ["Give the one-year bed bug history form, the window guard notice and the lead paint notice with every lease.", "Many apartments are rent stabilized, which needs a different lease and rider."], disclosures: ["nyc-bedbug"] } }],
  ),
  S("NC", "North Carolina", { deposit: "2 weeks' rent for weekly tenancies, 1.5 months for month-to-month, 2 months for longer", depositReturn: "30 days", lateFee: "$15 or 5% of the monthly rent, whichever is more, after 5 days.", law: "N.C. Gen. Stat. § 42-51, -52, -46" }),
  S("ND", "North Dakota", { depositMonths: 1, deposit: "1 month's rent (more for pets)", depositReturn: "30 days", entry: "Reasonable notice", law: "N.D.C.C. § 47-16-07.1, -07.3" }),
  S("OH", "Ohio", { deposit: "No limit", depositReturn: "30 days", entry: "24 hours' notice", law: "Ohio Rev. Code § 5321.16, .04" }),
  S("OK", "Oklahoma", { deposit: "No limit", depositReturn: "45 days after a written request", entry: "1 day's notice", law: "41 Okl. St. § 115, 128" }),
  S("OR", "Oregon", { deposit: "No limit", depositReturn: "31 days", entry: "24 hours' notice", lateFee: "Only after 4 days, and limited by statute.", law: "ORS 90.300, 90.322, 90.260", notes: ["Oregon limits rent increases and requires a cause to end most tenancies after the first year."] }),
  S("PA", "Pennsylvania", { depositMonths: 2, deposit: "2 months' rent in the first year, 1 month after that", depositReturn: "30 days", law: "68 P.S. § 250.511a, .512" }),
  S("RI", "Rhode Island", { depositMonths: 1, deposit: "1 month's rent", depositReturn: "20 days", entry: "2 days' notice", lateFee: "Only after 15 days.", law: "R.I. Gen. Laws § 34-18-19, -26" }),
  S("SC", "South Carolina", { deposit: "No limit", depositReturn: "30 days", entry: "24 hours' notice", law: "S.C. Code § 27-40-410, -530" }),
  S("SD", "South Dakota", { depositMonths: 1, deposit: "1 month's rent unless special conditions apply", depositReturn: "2 weeks, with an itemized list within 45 days", law: "SDCL § 43-32-6.1, -24" }),
  S("TN", "Tennessee", { deposit: "No limit", depositReturn: "30 days in counties under the uniform act", lateFee: "Up to 10% of the overdue rent, after 5 days.", law: "Tenn. Code § 66-28-301, -201" }),
  S("TX", "Texas", { deposit: "No limit", depositReturn: "30 days", lateFee: "Only after rent is 2 full days late. Up to 12% of the rent for 4 units or fewer, 10% for more.", law: "Tex. Prop. Code § 92.103, 92.019", notes: ["The lease must say whether the home is in a flood plain and whether it has flooded in the last 5 years.", "The lease must name who manages the property and who to contact for repairs."] }),
  S("UT", "Utah", { deposit: "No limit", depositReturn: "30 days", entry: "24 hours' notice", law: "Utah Code § 57-17-3, 57-22-5" }),
  S("VT", "Vermont", { deposit: "No limit", depositReturn: "14 days", entry: "48 hours' notice", law: "9 V.S.A. § 4461, 4460" }),
  S("VA", "Virginia", { depositMonths: 2, deposit: "2 months' rent", depositReturn: "45 days", entry: "24 hours' notice for routine repairs", lateFee: "Up to 10% of the rent or the balance due, whichever is less.", law: "Va. Code § 55.1-1226, -1229, -1204", notes: ["Virginia requires a move-in inspection report that says whether there is visible mold."] }),
  S("WA", "Washington", { deposit: "No limit", depositReturn: "30 days", entry: "2 days' notice", law: "RCW 59.18.260, .280, .150", notes: ["The lease must say where the deposit is held, with a written checklist of the home's condition. Without the checklist, no deposit may be taken.", "Washington limits late fees and rent increases. Check the current rules."] }),
  S("WV", "West Virginia", { deposit: "No limit", depositReturn: "60 days", law: "W. Va. Code § 37-6A-2" }),
  S("WI", "Wisconsin", { deposit: "No limit", depositReturn: "21 days", entry: "12 hours' notice", law: "Wis. Stat. § 704.28; ATCP 134", notes: ["Give the tenant a check-in sheet and the state's notice of deductions."] }),
  S("WY", "Wyoming", { deposit: "No limit", depositReturn: "30 days", law: "Wyo. Stat. § 1-21-1208" }),
];

// ---------- the rest of the world ----------

const off = (name: string, why: string, url: string): OfficialForm => ({ name, why, url, host: new URL(url).hostname.replace(/^www\./, "") });

export const COUNTRIES: Country[] = [
  {
    code: "US",
    name: "United States",
    currency: "USD",
    page: "letter",
    route: "build",
    regionLabel: "State",
    regions: US_STATES,
    rules: { notes: ["Homes built before 1978 need the federal lead-based paint disclosure and the EPA pamphlet. pdftek adds the disclosure form when you say the home is that old."], law: "42 U.S.C. § 4852d; 24 CFR 35; 40 CFR 745" },
  },
  {
    code: "CA",
    name: "Canada",
    currency: "CAD",
    page: "letter",
    route: "build",
    regionLabel: "Province or territory",
    regions: [
      { code: "AB", name: "Alberta", rules: { depositMonths: 1, deposit: "1 month's rent, kept in a trust account", depositReturn: "10 days", entry: "24 hours' written notice", law: "Residential Tenancies Act (Alberta), s. 43–47", notes: ["A move-in and a move-out inspection report are required. Without them, the landlord can't deduct for damage."] } },
      { code: "BC", name: "British Columbia", route: "official", official: off("Residential Tenancy Agreement (RTB-1)", "Every tenancy agreement in British Columbia must include the standard terms set by the Residential Tenancy Branch. Use the government's RTB-1 form, then add your own terms in its additional terms section.", "https://www2.gov.bc.ca/gov/content/housing-tenancy/residential-tenancies") },
      { code: "MB", name: "Manitoba", rules: { deposit: "Half a month's rent (a pet deposit may be extra)", depositReturn: "14 days", law: "Residential Tenancies Act (Manitoba)", notes: ["Check the Residential Tenancies Branch for required forms and the yearly rent increase guideline."] } },
      { code: "NB", name: "New Brunswick", route: "official", official: off("Residential Lease – Standard Form of Lease (Form 6)", "New Brunswick prescribes a standard form of lease. Changes to it are void, so use the official form and attach any extra terms.", "https://www2.gnb.ca/content/gnb/en/corporate/promo/renting-in-new-brunswick/lease-information/standard-lease.html") },
      { code: "NL", name: "Newfoundland and Labrador", rules: { depositMonths: 0.75, deposit: "Three quarters of a month's rent", depositReturn: "10 days", entry: "24 hours' notice", law: "Residential Tenancies Act, 2018 (NL)" } },
      { code: "NS", name: "Nova Scotia", rules: { depositMonths: 0.5, deposit: "Half a month's rent", depositReturn: "10 days", entry: "24 hours' written notice", law: "Residential Tenancies Act (Nova Scotia); Standard Form of Lease Regulations", notes: ["The statutory conditions in the Standard Form of Lease (Form P) apply to every lease in Nova Scotia, whatever form you use. Give the tenant a copy of Form P with this lease: novascotia.ca/standard-form-lease-form-p"] } },
      { code: "ON", name: "Ontario", route: "official", official: off("Residential Tenancy Agreement (Standard Form of Lease, 2229E)", "Ontario requires its standard lease for most residential tenancies, and its sections can't be changed. Add your own terms only in its additional terms section.", "https://www.ontario.ca/standardlease") },
      { code: "PE", name: "Prince Edward Island", rules: { depositMonths: 1, deposit: "1 month's rent (1 week for weekly rentals)", law: "Residential Rental Property Act (PEI)", notes: ["Check the Island Regulatory and Appeals Commission for the current standard form."] } },
      { code: "QC", name: "Québec", route: "official", official: off("Mandatory lease form (Tribunal administratif du logement)", "In Québec, landlords must use the mandatory lease form made by the Tribunal administratif du logement, and deposits aren't allowed.", "https://www.tal.gouv.qc.ca/en/electronic-lease") },
      { code: "SK", name: "Saskatchewan", rules: { depositMonths: 1, deposit: "1 month's rent (a pet deposit may be extra)", depositReturn: "7 business days", entry: "24 hours' written notice", law: "The Residential Tenancies Act, 2006 (SK)", notes: ["The province's standard conditions are part of every tenancy and override anything that conflicts with them."] } },
      { code: "NT", name: "Northwest Territories", rules: { depositMonths: 1, deposit: "1 month's rent", law: "Residential Tenancies Act (NWT)" } },
      { code: "NU", name: "Nunavut", rules: { depositMonths: 1, deposit: "1 month's rent", law: "Residential Tenancies Act (Nunavut)" } },
      { code: "YT", name: "Yukon", rules: { depositMonths: 1, deposit: "1 month's rent", law: "Residential Landlord and Tenant Act (Yukon)" } },
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    page: "a4",
    route: "build",
    regionLabel: "Nation",
    regions: [
      { code: "ENG", name: "England", route: "official", official: off("Written statement of terms (Renters' Rights Act)", "Since 1 May 2026, landlords in England must give tenants a written statement with the terms and information the regulations list, before the tenancy starts. Fixed terms and assured shorthold tenancies are gone. Use a statement that follows the government's list.", "https://www.gov.uk/guidance/renting-out-your-property-guidance-for-landlords-and-letting-agents/tenancy-agreements-overview") },
      { code: "SCT", name: "Scotland", route: "official", official: off("Model Private Residential Tenancy Agreement", "Private tenancies in Scotland must include the statutory terms of a private residential tenancy. The Scottish Government's model agreement includes them and lets you add your own.", "https://www.gov.scot/publications/private-residential-tenancy-model-agreement/") },
      { code: "WLS", name: "Wales", route: "official", official: off("Written statement of a standard occupation contract", "In Wales, landlords must give a written statement of the occupation contract with its fundamental and supplementary terms. The Welsh Government publishes model statements.", "https://www.gov.wales/standard-occupation-contracts-guidance-html") },
      { code: "NIR", name: "Northern Ireland", rules: { depositMonths: 1, deposit: "1 month's rent", depositReturn: "Through the approved deposit scheme", law: "Private Tenancies (NI) Order 2006; Private Tenancies Act (NI) 2022", notes: ["Give the tenant a notice of the tenancy terms within 28 days of the start.", "Protect the deposit in an approved scheme within 28 days and give the tenant the scheme details.", "The home must be registered on the landlord register."] } },
    ],
  },
  {
    code: "IE",
    name: "Ireland",
    currency: "EUR",
    page: "a4",
    route: "build",
    rules: { depositMonths: 1, deposit: "1 month's rent", advanceMonths: 1, depositReturn: "Promptly when the tenancy ends", law: "Residential Tenancies Acts 2004–2025", notes: ["Advance rent is also limited to 1 month.", "Register the tenancy with the Residential Tenancies Board (RTB) within 1 month of the start.", "Notice periods to end a tenancy are set by law and depend on how long it has lasted."] },
  },
  {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    page: "a4",
    route: "official",
    regionLabel: "State or territory",
    regions: [
      { code: "NSW", name: "New South Wales", official: off("Standard form residential tenancy agreement", "NSW law sets the standard form of residential tenancy agreement. Use the form from NSW Fair Trading and add terms only where it allows.", "https://www.nsw.gov.au/housing-and-construction/rental-forms-surveys-and-data/resources/standard-residential-tenancy-agreement") },
      { code: "VIC", name: "Victoria", official: off("Residential rental agreement (Form 1)", "Victoria prescribes the residential rental agreement form. Use Consumer Affairs Victoria's form.", "https://www.consumer.vic.gov.au/housing/renting") },
      { code: "QLD", name: "Queensland", official: off("General tenancy agreement (Form 18a)", "Queensland uses the RTA's general tenancy agreement. Use the form from the Residential Tenancies Authority.", "https://www.rta.qld.gov.au") },
      { code: "WA", name: "Western Australia", official: off("Residential tenancy agreement (Form 1AA)", "Western Australia prescribes the residential tenancy agreement. Use the form from Consumer Protection WA.", "https://www.commerce.wa.gov.au/consumer-protection/renting-home") },
      { code: "SA", name: "South Australia", official: off("Residential tenancy agreement", "Use the residential tenancy agreement from Consumer and Business Services, which includes the terms the law requires.", "https://www.sa.gov.au/topics/housing/renting-and-letting") },
      { code: "TAS", name: "Tasmania", official: off("Residential tenancy agreement", "Use the residential tenancy agreement from Consumer, Building and Occupational Services.", "https://www.cbos.tas.gov.au/topics/housing/renting") },
      { code: "ACT", name: "Australian Capital Territory", official: off("Standard residential tenancy terms", "In the ACT, the standard residential tenancy terms apply to every tenancy. Use the official agreement.", "https://www.act.gov.au/housing-planning-and-property/renting/starting-a-tenancy") },
      { code: "NT", name: "Northern Territory", official: off("Residential tenancy agreement", "Use the residential tenancy agreement from NT Consumer Affairs, which includes the terms the law requires.", "https://nt.gov.au/property/renters") },
    ],
  },
  {
    code: "NZ",
    name: "New Zealand",
    currency: "NZD",
    page: "a4",
    route: "official",
    official: off("Tenancy agreement (Tenancy Services)", "New Zealand tenancy agreements must include set information and statements, such as insulation and healthy homes statements. Tenancy Services publishes an agreement that covers them.", "https://www.tenancy.govt.nz"),
  },
  {
    code: "GH",
    name: "Ghana",
    currency: "GHS",
    page: "a4",
    route: "build",
    rules: { advanceMonths: 6, law: "Rent Act, 1963 (Act 220), as amended", notes: ["The Rent Act limits rent taken in advance to 6 months. The Rent Control Department says it is enforcing this.", "Keep a written agreement and receipts. The Rent Control Department can settle disputes and may ask for them.", "The government has said it plans to replace the Rent Act, so check for changes before signing."] },
  },
  {
    code: "NG",
    name: "Nigeria",
    currency: "NGN",
    page: "a4",
    route: "build",
    regionLabel: "State",
    regions: [
      { code: "LA", name: "Lagos", rules: { law: "Tenancy Law of Lagos State, 2011", notes: ["The Tenancy Law limits how much rent a landlord may demand in advance (section 4). Check the limits before taking more than 1 year's rent.", "Notice to end a tenancy depends on its type: for example 1 month for a monthly tenancy and 6 months for a yearly one, unless the agreement says otherwise.", "Give a receipt for every payment."] } },
      { code: "FC", name: "Abuja (FCT)", rules: { law: "Recovery of Premises Act (FCT)", notes: ["Notice periods to end a tenancy depend on its type. Check the Recovery of Premises Act.", "Stamp the agreement to use it in court."] } },
      { code: "OT", name: "Another state", rules: { notes: ["Tenancy rules differ by state. Check your state's tenancy or recovery of premises law.", "Stamp the agreement to use it in court."] } },
    ],
  },
  {
    code: "KE",
    name: "Kenya",
    currency: "KES",
    page: "a4",
    route: "build",
    rules: { law: "Landlord and Tenant laws of Kenya; Stamp Duty Act", notes: ["Tenancy agreements are subject to stamp duty and should be stamped within 30 days of signing. Check the current rate with KRA.", "There is no national deposit limit. Say in the agreement when the deposit comes back."] },
  },
  {
    code: "ZA",
    name: "South Africa",
    currency: "ZAR",
    page: "a4",
    route: "build",
    rules: { depositReturn: "7 days if nothing is owed, 14 days after repairs, or 21 days if the tenant missed the final inspection", law: "Rental Housing Act 50 of 1999; Consumer Protection Act 68 of 2008", notes: ["Keep the deposit in an interest-bearing account. The tenant gets the interest and may ask for proof of it.", "Landlord and tenant must inspect the home together before move-in and within 3 days before the tenant leaves.", "For a fixed term, a tenant may usually cancel with 20 business days' notice, subject to a reasonable cancellation penalty."] },
  },
  {
    code: "IN",
    name: "India",
    currency: "INR",
    page: "a4",
    route: "build",
    rules: { law: "Registration Act, 1908; state stamp and rent laws; Model Tenancy Act, 2021 where adopted", notes: ["A lease of more than 11 months generally has to be registered, and every agreement needs stamp duty at your state's rate.", "Where a state has adopted the Model Tenancy Act, the deposit is limited to 2 months' rent and the agreement must be reported to the Rent Authority.", "Many cities require police verification of tenants."] },
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    currency: "AED",
    page: "a4",
    route: "official",
    official: off("Unified tenancy contract (Ejari in Dubai)", "In Dubai, tenancies use the unified tenancy contract and must be registered with Ejari. Abu Dhabi registers through Tawtheeq. Use the official contract and register it.", "https://dubailand.gov.ae"),
  },
  {
    code: "XX",
    name: "Another country",
    currency: "USD",
    page: "a4",
    route: "build",
    rules: { notes: ["pdftek writes a general lease. Check your local rules on deposits, advance rent, notice to end the tenancy, registration and stamp duty before signing."] },
  },
];

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code);

export type Place = {
  country: Country;
  region?: Region;
  city?: { code: string; name: string; rules: Rules };
  route: "build" | "official";
  official?: OfficialForm;
  /** Rules from the country, region and city, most specific last. */
  layers: { name: string; rules: Rules }[];
  /** The name the lease uses for the governing law: "the State of Illinois". */
  lawName: string;
  label: string;
};

export function resolvePlace(countryCode: string, regionCode?: string, cityCode?: string): Place | null {
  const country = countryByCode(countryCode);
  if (!country) return null;
  const region = country.regions?.find((r) => r.code === regionCode);
  const city = region?.cities?.find((c) => c.code === cityCode);
  const route = region?.route ?? (region?.official ? "official" : country.route);
  const official = region?.official ?? country.official;
  const layers: Place["layers"] = [];
  if (country.rules) layers.push({ name: country.name, rules: country.rules });
  if (region?.rules) layers.push({ name: region.name, rules: region.rules });
  if (city) layers.push({ name: city.name, rules: city.rules });
  const label = [city?.name, region?.name, country.code === "XX" ? "" : country.name].filter(Boolean).join(", ");
  const lawName =
    country.code === "US" && region ? (region.code === "DC" ? "the District of Columbia" : `the State of ${region.name}`) : country.code === "XX" ? "the place where the home is" : region ? `${region.name}, ${country.name}` : country.name;
  return { country, region, city, route: official && route === "official" ? "official" : "build", official, layers, lawName, label };
}

/** The most specific value of one rule across the layers. */
export function rule<K extends keyof Rules>(p: Place, key: K): Rules[K] | undefined {
  for (let i = p.layers.length - 1; i >= 0; i--) if (p.layers[i].rules[key] !== undefined) return p.layers[i].rules[key];
  return undefined;
}

export function disclosures(p: Place): DisclosureId[] {
  return [...new Set(p.layers.flatMap((l) => l.rules.disclosures ?? []))];
}
