import { disclosures, rule, type Place } from "./places";

/**
 * The lease builder's wording: plain English written for pdftek, assembled from the landlord's
 * answers and the place. Nothing here states what the law is; local rules are referred to as "the
 * law where the home is". Shared by the PDF and the on-page outline.
 */

export type Payer = "landlord" | "tenant" | "split";
export type LeaseInput = {
  country: string;
  region: string;
  city: string;
  landlord: { name: string; address: string; contact: string };
  manager: string;
  tenants: string[];
  occupants: string;
  property: { address: string; type: "apartment" | "house" | "room" | "other"; furnished: "no" | "partly" | "yes"; includes: string; parking: string };
  term: { kind: "fixed" | "periodic"; start: string; end: string; after: "periodic" | "end"; period: "month" | "week" | "year" };
  rent: { amount: number; currency: string; per: "month" | "week" | "year"; due: string; pay: string; advance: number; firstAmount: number | null };
  late: { grace: number; fee: number; feeKind: "flat" | "percent"; returned: number };
  deposit: { amount: number; held: string; returnDays: number };
  utilities: { name: string; payer: Payer }[];
  rules: { pets: "no" | "addendum" | "ask"; smoking: "no" | "outside" | "yes"; sublet: "no" | "consent"; guests: number; insurance: "required" | "recommended" | "none"; entryHours: number; noticeDays: number };
  addenda: { pet: boolean; petList: string; petDeposit: number; petRent: number; smoke: boolean; bedbugs: boolean; mold: boolean; parking: boolean; shortTerm: boolean };
  lead: "na" | "after" | "before";
  leadKnown: string;
  extra: string;
  date: string;
};

export type Block = { p: string } | { list: string[] } | { kv: [string, string][] } | { box: string } | { sign: string[] };
export type Part = { title: string; blocks: Block[]; newPage?: boolean };
export type Lease = { title: string; subtitle: string; parts: Part[]; attachments: string[]; signers: string[] };

const BLANK = "__________";
const v = (s: string | undefined | null) => (s && s.trim() ? s.trim() : BLANK);

export function money(n: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: currency === "USD" ? "symbol" : "code" }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

export function longDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return BLANK;
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
}

const per = { month: "month", week: "week", year: "year" } as const;
const join = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export const FL_RADON =
  "RADON GAS: Radon is a naturally occurring radioactive gas that, when it has accumulated in a building in sufficient quantities, may present health risks to persons who are exposed to it over time. Levels of radon that exceed federal and state guidelines have been found in buildings in Florida. Additional information regarding radon and radon testing may be obtained from your county health department.";

export const LEAD_WARNING =
  "Housing built before 1978 may contain lead-based paint. Lead from paint, paint chips, and dust can pose health hazards if not managed properly. Lead exposure is especially harmful to young children and pregnant women. Before renting pre-1978 housing, lessors must disclose the presence of known lead-based paint and/or lead-based paint hazards in the dwelling. Lessees must also receive a federally approved pamphlet on lead poisoning prevention.";

const ATTACH: Record<string, string> = {
  lead: "Disclosure of Information on Lead-Based Paint and/or Lead-Based Paint Hazards (included), with the EPA pamphlet \"Protect Your Family From Lead in Your Home\"",
  "il-safer-homes": "Summary of Rights for Safer Homes from the Illinois Department of Human Rights, attached as the first pages of this lease",
  "chicago-rlto": "City of Chicago Residential Landlord and Tenant Ordinance Summary",
  "cook-rtlo": "Cook County Residential Tenant Landlord Ordinance Summary",
  "nyc-bedbug": "Bed bug infestation history (one year), window guard notice and lead paint notice",
  "nj-truth": "New Jersey Truth in Renting statement",
  "ca-disclosures": "California notices that apply to this home (for example Megan's Law, mold, pest control and flood hazard)",
  "me-disclosures": "Maine radon, energy efficiency, bed bug and smoking policy disclosures",
};

export function buildLease(x: LeaseInput, place: Place): Lease {
  const tenants = x.tenants.map((t) => t.trim()).filter(Boolean);
  const tenantWord = tenants.length > 1 ? "Tenants" : "Tenant";
  const cur = x.rent.currency;
  const m = (n: number) => money(n, cur);
  const parts: Part[] = [];
  const dis = disclosures(place);
  if (place.country.code === "US" && x.lead === "before") dis.unshift("lead");

  // 1. Parties
  parts.push({
    title: "The people in this lease",
    blocks: [
      { p: `This lease is made on ${longDate(x.date)} between the landlord and the ${tenantWord.toLowerCase()} named below. "We" and "us" mean the landlord. "You" means each tenant, together and separately.` },
      {
        kv: [
          ["Landlord", v(x.landlord.name)],
          ["Landlord's address for notices", v(x.landlord.address)],
          ["Landlord's phone and email", v(x.landlord.contact)],
          ...(x.manager.trim() ? ([["Property manager or agent", x.manager.trim()]] as [string, string][]) : []),
          [tenantWord, tenants.length ? tenants.join("; ") : BLANK],
          ["Other people who will live there", x.occupants.trim() || "None"],
        ],
      },
      { p: `Each tenant is fully responsible for everything this lease asks of the tenants, including all of the rent, not just a share of it. Only the people named above may live in the home. Guests may stay up to ${x.rules.guests || 14} nights in any 6-month period unless we agree in writing.` },
    ],
  });

  // 2. Home
  const type = { apartment: "an apartment", house: "a house", room: "a room in a shared home", other: "a home" }[x.property.type];
  const furn = { no: "unfurnished", partly: "partly furnished", yes: "furnished" }[x.property.furnished];
  parts.push({
    title: "The home",
    blocks: [
      { p: `We rent to you ${type}, ${furn}, at:` },
      { box: v(x.property.address) },
      ...(x.property.includes.trim() ? [{ p: `Included with the home: ${x.property.includes.trim()}.` }] : []),
      ...(x.property.parking.trim() ? [{ p: `Parking and storage: ${x.property.parking.trim()}.` }] : []),
      { p: "You may use the home only as a private residence. Running a business that brings customers, deliveries or employees to the home needs our written consent." },
    ],
  });

  // 3. Term
  const term: Block[] = [];
  if (x.term.kind === "fixed") {
    term.push({ p: `This lease starts on ${longDate(x.term.start)} and ends on ${longDate(x.term.end)}.` });
    term.push({
      p:
        x.term.after === "periodic"
          ? `If neither of us gives notice to end it, the lease continues after that date from ${per[x.term.period]} to ${per[x.term.period]} on the same terms, until one of us ends it with notice.`
          : "At the end of the term, you must move out unless we have both signed a renewal or a new lease.",
    });
  } else {
    term.push({ p: `This lease starts on ${longDate(x.term.start)} and continues from ${per[x.term.period]} to ${per[x.term.period]} until one of us ends it with notice.` });
  }
  term.push({ p: `To end the lease, you must give us at least ${x.rules.noticeDays || 30} days' written notice, or any longer notice the law where the home is requires. We will give you the notice the law requires, and end the lease only for a reason the law allows where it requires one.` });
  parts.push({ title: "How long the lease lasts", blocks: term });

  // 4. Rent
  const rent: Block[] = [
    {
      kv: [
        ["Rent", `${m(x.rent.amount)} per ${per[x.rent.per]}`],
        ["Due", v(x.rent.due)],
        ["How to pay", v(x.rent.pay)],
        ...(x.rent.firstAmount != null && x.rent.firstAmount > 0 ? ([["First payment (before move-in)", m(x.rent.firstAmount)]] as [string, string][]) : []),
        ...(x.rent.advance > 0 ? ([["Rent paid in advance", `${x.rent.advance} ${x.rent.per}${x.rent.advance === 1 ? "" : "s"} (${m(x.rent.advance * x.rent.amount)})`]] as [string, string][]) : []),
      ],
    },
    { p: "We will give you a receipt for every payment made in cash, and a receipt for any other payment if you ask. Rent may only change as this lease and the law allow, with written notice." },
  ];
  if (x.late.fee > 0) {
    const fee = x.late.feeKind === "percent" ? `${x.late.fee}% of the rent that is late` : m(x.late.fee);
    rent.push({ p: `If rent isn't paid within ${x.late.grace} day${x.late.grace === 1 ? "" : "s"} after it is due, a late fee of ${fee} is due once for that payment, as far as the law where the home is allows.` });
  }
  if (x.late.returned > 0) rent.push({ p: `If a payment is returned or reversed, you will pay a fee of ${m(x.late.returned)} and we may ask for future payments by another method.` });
  parts.push({ title: "Rent", blocks: rent });

  // 5. Deposit
  if (x.deposit.amount > 0) {
    const days = x.deposit.returnDays > 0 ? `within ${x.deposit.returnDays} days after you move out and return the keys` : "within the time the law requires after you move out and return the keys";
    parts.push({
      title: "Security deposit",
      blocks: [
        { p: `You will pay a security deposit of ${m(x.deposit.amount)} before you move in.${x.deposit.held.trim() ? ` It will be held at: ${x.deposit.held.trim()}.` : ""}` },
        { p: `The deposit isn't rent and can't be used as the last payment of rent without our written agreement. When the lease ends, we may deduct only unpaid rent and charges, and the cost of repairing damage beyond normal wear and tear. We will return the rest, with a written list of any deductions, ${days}, to the forwarding address you give us.` },
      ],
    });
  }

  // 6. Utilities
  if (x.utilities.length) {
    const by = (p: Payer) => x.utilities.filter((u) => u.payer === p).map((u) => u.name);
    const blocks: Block[] = [{ kv: x.utilities.map((u) => [u.name, u.payer === "landlord" ? "Landlord pays" : u.payer === "tenant" ? "Tenant pays" : "Shared, as agreed in writing"]) }];
    if (by("tenant").length) blocks.push({ p: `You will set up ${join(by("tenant").map((n) => n.toLowerCase()))} in your name from the start date, where that's possible, and keep them connected until you move out.` });
    parts.push({ title: "Utilities and services", blocks });
  }

  // 7. Living there
  const living: string[] = [];
  living.push(
    x.rules.pets === "no"
      ? "No pets or other animals, without our written consent. This doesn't apply to service or assistance animals, which we will accommodate as the law requires."
      : x.rules.pets === "addendum"
        ? "Pets are allowed only as set out in the Pet Addendum. Service and assistance animals aren't pets."
        : "Ask us in writing before getting any pet. Service and assistance animals aren't pets.",
  );
  living.push(x.rules.smoking === "no" ? "No smoking or vaping anywhere in the home or on the property." : x.rules.smoking === "outside" ? "No smoking or vaping inside the home. Smoking is allowed only in outdoor areas we allow." : "Smoking is allowed only where the law and any building rules allow.");
  living.push(x.rules.sublet === "no" ? "You may not sublet the home, assign this lease, or rent any part of it to anyone, including as a short-term or holiday rental." : "You may sublet or assign this lease only with our written consent, which we won't refuse unreasonably. Short-term and holiday rentals are not allowed.");
  living.push("Keep the home clean and safe, and don't disturb neighbours. Follow the building's or association's rules that we give you in writing.");
  living.push("Don't change or add locks, paint, or make alterations without our written consent. Return all keys, cards and remotes when you move out.");
  living.push(
    x.rules.insurance === "required"
      ? "You must keep renter's (contents and liability) insurance for the whole lease and show us proof when we ask. Our insurance doesn't cover your belongings."
      : x.rules.insurance === "recommended"
        ? "We strongly recommend renter's insurance. Our insurance doesn't cover your belongings."
        : "Our insurance doesn't cover your belongings.",
  );
  parts.push({ title: "Living in the home", blocks: [{ list: living }] });

  // 8. Repairs & entry
  parts.push({
    title: "Repairs and access",
    blocks: [
      { p: "We will keep the home safe and fit to live in, and keep its structure, plumbing, heating, electrics and the appliances we provide in good working order. Tell us promptly, in writing, about anything that needs repair. In an emergency, such as a leak, fire or gas smell, call us straight away." },
      { p: "You will pay for damage caused by you, the people living with you or your guests, beyond normal wear and tear. Test smoke and carbon monoxide alarms monthly and tell us if one doesn't work." },
      { p: `We may enter the home at reasonable times to inspect, repair or show it, after giving you at least ${x.rules.entryHours || 24} hours' notice, or more if the law requires. We may enter without notice only in an emergency.` },
    ],
  });

  // 9. Moving out & other terms
  parts.push({
    title: "Moving out",
    blocks: [
      { p: "Leave the home clean and in the condition it was in when you moved in, apart from normal wear and tear. Remove all your belongings and return all keys. Give us your forwarding address in writing." },
      { p: "We will do a move-out check and invite you to be there. Anything left behind after you move out will be dealt with as the law where the home is allows." },
    ],
  });
  parts.push({
    title: "Other terms",
    blocks: [
      {
        list: [
          "Notices must be in writing and delivered by hand, by post to the addresses in this lease, or by email to the addresses we each give, as the law allows.",
          `This lease is governed by the law of ${place.lawName}. If any part of it can't be enforced, the rest still applies. Where the law gives you more rights than this lease, the law applies.`,
          "If we don't enforce a term once, we can still enforce it later.",
          "This lease, its addenda and the attachments listed below are our whole agreement. Changes must be in writing and signed by all of us.",
        ],
      },
    ],
  });

  if (dis.includes("fl-radon")) parts.push({ title: "Radon gas", blocks: [{ box: FL_RADON }] });

  if (x.extra.trim()) parts.push({ title: "Additional terms", blocks: [{ p: x.extra.trim() }] });

  // Addenda
  const addenda: Part[] = [];
  if (x.addenda.pet || x.rules.pets === "addendum")
    addenda.push({
      title: "Pet addendum",
      blocks: [
        { p: "This addendum is part of the lease. You may keep only the pets listed here." },
        { box: v(x.addenda.petList) },
        {
          kv: [
            ["Pet deposit", x.addenda.petDeposit > 0 ? m(x.addenda.petDeposit) : "None"],
            ["Monthly pet rent", x.addenda.petRent > 0 ? m(x.addenda.petRent) : "None"],
          ],
        },
        {
          list: [
            "Keep pets licensed and vaccinated as local law requires, and show proof when we ask.",
            "Keep pets under control, on a leash in shared areas, and clean up after them straight away.",
            "Pets must not disturb neighbours or damage the home. You pay for any damage, cleaning or pest treatment they cause.",
            "Don't leave pets alone for long periods. Ask us in writing before getting another pet.",
            "If a pet causes a danger or a repeated problem, we may ask in writing for it to be removed.",
            "Service and assistance animals aren't pets, and no pet fees apply to them.",
          ],
        },
      ],
    });
  if (x.addenda.smoke)
    addenda.push({
      title: "No-smoking addendum",
      blocks: [
        { p: "This addendum is part of the lease. Smoking includes cigarettes, cigars, pipes, vaping devices and cannabis, lit or heated." },
        { list: ["No one may smoke inside the home, on balconies or patios, or in shared areas.", "You are responsible for smoking by people living with you and guests.", "You will pay the cost of cleaning, repainting and replacing items damaged by smoke, beyond normal wear and tear.", "Repeated smoking is a serious breach of the lease."] },
      ],
    });
  if (x.addenda.bedbugs)
    addenda.push({
      title: "Bed bug addendum",
      blocks: [
        { p: "This addendum is part of the lease. We are not aware of a bed bug problem in the home at the start of the lease." },
        { list: ["Check second-hand furniture, luggage and clothing before bringing it in.", "Tell us in writing straight away if you see signs of bed bugs. Don't try to treat them yourself.", "Allow access for inspection and treatment, and follow the pest controller's instructions.", "If bed bugs were brought in by you, people living with you or your guests, you pay for the treatment, as far as the law allows."] },
      ],
    });
  if (x.addenda.mold)
    addenda.push({
      title: "Mold and moisture addendum",
      blocks: [
        { p: "This addendum is part of the lease. Mold grows where moisture stays. Helping it stay dry protects your health and the home." },
        { list: ["Use extractor fans or open windows when cooking, showering and drying clothes.", "Wipe up spills and condensation, and keep the home heated and aired.", "Tell us in writing straight away about leaks, damp patches or mold you can't wipe away.", "We will fix the cause of leaks and moisture we are responsible for, and treat mold that comes from them."] },
      ],
    });
  if (x.addenda.parking)
    addenda.push({
      title: "Parking and storage addendum",
      blocks: [
        { p: `This addendum is part of the lease. Your space: ${v(x.property.parking)}.` },
        { list: ["Use the space only for parking a working, registered vehicle, or for storing your belongings.", "Don't store anything flammable, dangerous or illegal.", "We aren't responsible for loss or damage to vehicles or stored items, except as the law requires.", "Vehicles parked in the wrong place, or left unused, may be towed at the owner's cost as local law allows."] },
      ],
    });
  if (x.addenda.shortTerm)
    addenda.push({
      title: "No short-term rentals addendum",
      blocks: [{ p: "This addendum is part of the lease. You may not rent or offer any part of the home for short stays, including through Airbnb, Vrbo or any similar service, or take payment from anyone to stay there. Doing so is a serious breach of the lease, and you are responsible for any fines, damage and costs that result." }],
    });

  const attachments = [...dis.map((d) => ATTACH[d]).filter(Boolean), ...addenda.map((a) => a.title.replace(/^./, (c) => c.toUpperCase()))];
  parts.push({ title: "Addenda and attachments", blocks: [attachments.length ? { list: attachments } : { p: "None." }] });

  const signers = [`Landlord: ${v(x.landlord.name)}`, ...(tenants.length ? tenants.map((t) => `Tenant: ${t}`) : [`Tenant: ${BLANK}`])];
  parts.push({ title: "Signatures", blocks: [{ p: "By signing, each of us agrees to this lease, its addenda and attachments, and confirms receiving a copy." }, { sign: signers }] });

  // Addenda follow the signatures, which cover them ("this lease, its addenda and attachments").
  addenda.forEach((a, i) => parts.push({ ...a, newPage: i === 0, blocks: [...a.blocks, ...(i === addenda.length - 1 ? [{ p: "Each addendum above is part of the lease and is signed with it." } as Block] : [])] }));

  if (dis.includes("lead")) {
    parts.push({
      title: "Disclosure of Information on Lead-Based Paint and/or Lead-Based Paint Hazards",
      newPage: true,
      blocks: [
        { box: `Lead Warning Statement\n${LEAD_WARNING}` },
        { p: "Lessor's disclosure" },
        {
          list: [
            x.leadKnown.trim() ? `Known lead-based paint and/or lead-based paint hazards are present in the housing: ${x.leadKnown.trim()}` : "Lessor has no knowledge of lead-based paint and/or lead-based paint hazards in the housing.",
            "Records and reports available to the lessor: lessor has provided the lessee with all available records and reports, or has no reports or records pertaining to lead-based paint and/or lead-based paint hazards in the housing. (Circle one and initial: Provided / None) ______",
          ],
        },
        { p: "Lessee's acknowledgment (initial)" },
        { list: ["______ Lessee has received copies of all information listed above.", "______ Lessee has received the pamphlet Protect Your Family From Lead in Your Home."] },
        { p: "Agent's acknowledgment (initial, if an agent is involved)" },
        { list: ["______ Agent has informed the lessor of the lessor's obligations under 42 U.S.C. 4852d and is aware of their responsibility to ensure compliance."] },
        { p: "Certification of accuracy. The following parties have reviewed the information above and certify, to the best of their knowledge, that the information they have provided is true and accurate." },
        { sign: [...signers, "Agent (if any)"] },
      ],
    });
  }

  const where = place.label;
  return {
    title: x.property.type === "room" ? "Room Rental Agreement" : "Residential Lease Agreement",
    subtitle: where ? `For a home in ${where}` : "",
    parts,
    attachments,
    signers,
  };
}

/** Warnings shown next to the form, from the place's rules and the answers. */
export function leaseWarnings(x: LeaseInput, place: Place): string[] {
  const out: string[] = [];
  const cap = rule(place, "depositMonths");
  const monthly = x.rent.per === "month" ? x.rent.amount : x.rent.per === "week" ? (x.rent.amount * 52) / 12 : x.rent.amount / 12;
  if (cap != null && monthly > 0 && x.deposit.amount > monthly * cap + 0.005)
    out.push(`The deposit is more than ${cap} month${cap === 1 ? "" : "s"}' rent. The limit in ${place.layers[place.layers.length - 1].name} is ${rule(place, "deposit") ?? `${cap} months' rent`}.`);
  const adv = rule(place, "advanceMonths");
  const advMonths = x.rent.per === "year" ? x.rent.advance * 12 : x.rent.per === "week" ? (x.rent.advance * 12) / 52 : x.rent.advance;
  if (adv != null && advMonths > adv) out.push(`Rent in advance is more than ${adv} month${adv === 1 ? "" : "s"}. The law in ${place.country.name} limits advance rent to ${adv} month${adv === 1 ? "" : "s"}.`);
  if (x.term.kind === "fixed" && x.term.start && x.term.end && x.term.end <= x.term.start) out.push("The lease ends before it starts.");
  if (place.country.code === "US" && x.lead === "na") out.push("Say whether the home was built before 1978. If it was, the federal lead paint disclosure is required.");
  return out;
}
