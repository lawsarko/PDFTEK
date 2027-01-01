"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useT } from "../i18n";
import { COUNTRIES, RULES_CHECKED, resolvePlace, rule, type Place } from "@/lib/lease/places";
import { buildLease, leaseWarnings, type LeaseInput, type Payer } from "@/lib/lease/lease";
import { CurrencySelect, Field, MakerActions, Section, today, useFormat, useStored } from "./maker-ui";

const UTILITIES = ["Electricity", "Gas", "Water and sewer", "Trash and recycling", "Internet", "Heating", "Lawn and snow care"];

const initial = {
  country: "US",
  region: "",
  city: "",
  landlord: { name: "", address: "", contact: "" },
  manager: "",
  tenants: [""],
  occupants: "",
  property: { address: "", type: "apartment", furnished: "no", includes: "", parking: "" },
  term: { kind: "fixed", start: "", end: "", after: "periodic", period: "month" },
  rent: { amount: "", currency: "USD", per: "month", due: "On the 1st day of each month", pay: "", advance: "", firstAmount: "" },
  late: { grace: "5", fee: "", feeKind: "flat", returned: "" },
  deposit: { amount: "", held: "", returnDays: "" },
  utilities: UTILITIES.slice(0, 5).map((name) => ({ name, payer: "tenant" as Payer })),
  rules: { pets: "no", smoking: "no", sublet: "no", guests: "14", insurance: "recommended", entryHours: "24", noticeDays: "30" },
  addenda: { pet: false, petList: "", petDeposit: "", petRent: "", smoke: false, bedbugs: false, mold: false, parking: false, shortTerm: true },
  lead: "na",
  leadKnown: "",
  extra: "",
  date: "",
};
type Form = typeof initial;

const num = (s: string) => {
  const n = Number(String(s).replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const cleanNum = (s: string) => s.replace(/[^\d.,]/g, "").replace(",", ".");

function toInput(v: Form): LeaseInput {
  return {
    ...v,
    property: v.property as LeaseInput["property"],
    term: v.term as LeaseInput["term"],
    rent: { ...(v.rent as unknown as LeaseInput["rent"]), amount: num(v.rent.amount), advance: Math.round(num(v.rent.advance)), firstAmount: num(v.rent.firstAmount) || null },
    late: { grace: Math.round(num(v.late.grace)), fee: num(v.late.fee), feeKind: v.late.feeKind as "flat" | "percent", returned: num(v.late.returned) },
    deposit: { amount: num(v.deposit.amount), held: v.deposit.held, returnDays: Math.round(num(v.deposit.returnDays)) },
    rules: { ...(v.rules as unknown as LeaseInput["rules"]), guests: Math.round(num(v.rules.guests)), entryHours: Math.round(num(v.rules.entryHours)), noticeDays: Math.round(num(v.rules.noticeDays)) },
    addenda: { ...v.addenda, petDeposit: num(v.addenda.petDeposit), petRent: num(v.addenda.petRent) },
    lead: v.lead as LeaseInput["lead"],
    date: v.date || today(),
  };
}

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="mkr-seg" role="group" aria-label={label}>
      {options.map(([k, l]) => (
        <button key={k} type="button" className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => onChange(k)}>
          {l}
        </button>
      ))}
    </div>
  );
}

/** Like Field, but not a <label>: a label would treat the first button inside it as its control. */
function Group({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`mkr-field ${wide ? "wide" : ""}`} role="group" aria-label={label}>
      <span className="mkr-label">{label}</span>
      {children}
      {hint && <span className="mkr-hint">{hint}</span>}
    </div>
  );
}

export function LeaseMaker() {
  const t = useT();
  const f = useFormat();
  const [v, set] = useStored<Form>("pdftek-maker-lease", initial);
  const up = <K extends keyof Form>(k: K, patch: Partial<Form[K]> | Form[K]) =>
    set({ ...v, [k]: typeof v[k] === "object" && !Array.isArray(v[k]) ? { ...(v[k] as object), ...(patch as object) } : patch });

  const country = COUNTRIES.find((c) => c.code === v.country) ?? COUNTRIES[0];
  const region = country.regions?.find((r) => r.code === v.region);
  const place = resolvePlace(v.country, v.region || undefined, v.city || undefined) as Place;
  const needsRegion = !!country.regions?.length && !region;
  const official = !needsRegion && place.route === "official" ? place.official : null;
  const input = useMemo(() => toInput(v), [v]);
  const lease = useMemo(() => (needsRegion || official ? null : buildLease(input, place)), [input, place, needsRegion, official]);
  const warnings = useMemo(() => (needsRegion || official ? [] : leaseWarnings(input, place)), [input, place, needsRegion, official]);

  const pickCountry = (code: string) => {
    const c = COUNTRIES.find((x) => x.code === code)!;
    set({ ...v, country: code, region: "", city: "", rent: { ...v.rent, currency: c.currency } });
  };

  const tenants = v.tenants.length ? v.tenants : [""];
  const missing = needsRegion
    ? t("Choose the {what}.", { what: t(country.regionLabel ?? "region").toLowerCase() })
    : !v.landlord.name.trim()
      ? t("Add the landlord's name.")
      : !tenants.some((x) => x.trim())
        ? t("Add at least one tenant.")
        : !v.property.address.trim()
          ? t("Add the address of the home.")
          : !v.term.start
            ? t("Pick the start date.")
            : v.term.kind === "fixed" && !v.term.end
              ? t("Pick the end date.")
              : !(num(v.rent.amount) > 0)
                ? t("Add the rent.")
                : null;

  const facts: [string, string | undefined][] = [
    [t("Deposit limit"), rule(place, "deposit")],
    [t("Deposit back within"), rule(place, "depositReturn")],
    [t("Notice before entry"), rule(place, "entry")],
    [t("Late fees"), rule(place, "lateFee")],
    [t("Rent in advance"), rule(place, "advanceMonths") != null ? t("Up to {n} months", { n: rule(place, "advanceMonths")! }) : undefined],
  ];
  const notes = place.layers.flatMap((l) => l.rules.notes ?? []);
  const laws = place.layers.map((l) => l.rules.law).filter(Boolean);
  const showAdvance = ["GH", "NG", "KE", "IN", "ZA", "XX"].includes(v.country) || num(v.rent.advance) > 0;

  return (
    <div className="mkr mkr-lease">
      <form className="mkr-form" onSubmit={(e) => e.preventDefault()}>
        <Section n={1} title={t("Where is the home?")}>
          <Field label={t("Country")}>
            <select className="mkr-in" value={v.country} onChange={(e) => pickCountry(e.target.value)}>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {t(c.name)}
                </option>
              ))}
            </select>
          </Field>
          {country.regions && (
            <Field label={t(country.regionLabel ?? "Region")}>
              <select className="mkr-in" value={v.region} onChange={(e) => set({ ...v, region: e.target.value, city: "" })}>
                <option value="">{t("Choose…")}</option>
                {country.regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {region?.cities && (
            <Field label={t("City or county")} hint={t("Some cities have their own rules.")}>
              <select className="mkr-in" value={v.city} onChange={(e) => up("city", e.target.value)}>
                <option value="">{t("Somewhere else in {place}", { place: region.name })}</option>
                {region.cities.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </Section>

        {official ? (
          <div className="mkr-official" role="status">
            <span className="mkr-official-k">{t("Official form required")}</span>
            <b>{official.name}</b>
            <p>{official.why}</p>
            <div className="mkr-official-go">
              <a className="nx-btn primary" href={official.url} target="_blank" rel="noopener noreferrer">
                {t("Get the official form on {host}", { host: official.host })} <span aria-hidden>↗</span>
              </a>
              <Link prefetch={false} className="nx-btn" href="/go/fill-form">
                {t("Fill and sign it in pdftek")}
              </Link>
            </div>
            <small>{t("Download the official PDF, then open it in pdftek to fill it in, sign it and send it to your tenants.")}</small>
          </div>
        ) : (
          !needsRegion && (
            <>
              <Section n={2} title={t("The people")}>
                <Field label={t("Landlord's name or company")}>
                  <input className="mkr-in" autoComplete="organization" value={v.landlord.name} maxLength={160} onChange={(e) => up("landlord", { name: e.target.value })} />
                </Field>
                <Field label={t("Landlord's phone and email")}>
                  <input className="mkr-in" value={v.landlord.contact} maxLength={200} onChange={(e) => up("landlord", { contact: e.target.value })} />
                </Field>
                <Field label={t("Landlord's address for notices")} wide>
                  <input className="mkr-in" value={v.landlord.address} maxLength={400} onChange={(e) => up("landlord", { address: e.target.value })} />
                </Field>
                <Group label={t("Tenants (every adult who will live there)")} wide>
                  <div className="mkr-items">
                    {tenants.map((name, i) => (
                      <div key={i} className="mkr-tenant">
                        <input className="mkr-in" placeholder={t("Tenant {n} full name", { n: i + 1 })} value={name} maxLength={120} onChange={(e) => up("tenants", tenants.map((x, j) => (j === i ? e.target.value : x)))} />
                        <button type="button" className="mkr-x" aria-label={t("Remove")} disabled={tenants.length === 1} onClick={() => up("tenants", tenants.filter((_, j) => j !== i))}>
                          ×
                        </button>
                      </div>
                    ))}
                    {tenants.length < 6 && (
                      <button type="button" className="mkr-add" onClick={() => up("tenants", [...tenants, ""])}>
                        + {t("Add a tenant")}
                      </button>
                    )}
                  </div>
                </Group>
                <Field label={t("Children or others living there (optional)")}>
                  <input className="mkr-in" value={v.occupants} maxLength={400} onChange={(e) => up("occupants", e.target.value)} />
                </Field>
                <Field label={t("Property manager or agent (optional)")}>
                  <input className="mkr-in" value={v.manager} maxLength={300} onChange={(e) => up("manager", e.target.value)} />
                </Field>
              </Section>

              <Section n={3} title={t("The home")}>
                <Field label={t("Address, with unit number")} wide>
                  <input className="mkr-in" autoComplete="street-address" value={v.property.address} maxLength={400} onChange={(e) => up("property", { address: e.target.value })} />
                </Field>
                <Group label={t("Type")} wide>
                  <Seg label={t("Type")} value={v.property.type} onChange={(type) => up("property", { type })} options={[["apartment", t("Apartment")], ["house", t("House")], ["room", t("Room")], ["other", t("Other")]]} />
                </Group>
                <Group label={t("Furnished")} wide>
                  <Seg label={t("Furnished")} value={v.property.furnished} onChange={(furnished) => up("property", { furnished })} options={[["no", t("Unfurnished")], ["partly", t("Partly")], ["yes", t("Furnished")]]} />
                </Group>
                <Field label={t("Included (appliances, furniture…)")}>
                  <input className="mkr-in" value={v.property.includes} maxLength={600} onChange={(e) => up("property", { includes: e.target.value })} />
                </Field>
                <Field label={t("Parking or storage (optional)")}>
                  <input className="mkr-in" value={v.property.parking} maxLength={300} onChange={(e) => up("property", { parking: e.target.value })} />
                </Field>
                {v.country === "US" && (
                  <Group label={t("Was the home built before 1978?")} wide hint={t("Homes built before 1978 need the federal lead paint disclosure. pdftek adds it.")}>
                    <Seg label={t("Built before 1978")} value={v.lead} onChange={(lead) => up("lead", lead)} options={[["before", t("Yes, or not sure")], ["after", t("No, 1978 or later")]]} />
                  </Group>
                )}
                {v.country === "US" && v.lead === "before" && (
                  <Field label={t("Known lead paint or hazards (leave empty if none known)")} wide>
                    <input className="mkr-in" value={v.leadKnown} maxLength={600} onChange={(e) => up("leadKnown", e.target.value)} />
                  </Field>
                )}
              </Section>

              <Section n={4} title={t("How long")}>
                <Group label={t("Lease type")} wide>
                  <Seg label={t("Lease type")} value={v.term.kind} onChange={(kind) => up("term", { kind })} options={[["fixed", t("Fixed term")], ["periodic", t("Rolling (month to month)")]]} />
                </Group>
                <Field label={t("Starts")}>
                  <input className="mkr-in" type="date" value={v.term.start} onChange={(e) => up("term", { start: e.target.value })} />
                </Field>
                {v.term.kind === "fixed" ? (
                  <Field label={t("Ends")}>
                    <input className="mkr-in" type="date" value={v.term.end} onChange={(e) => up("term", { end: e.target.value })} />
                  </Field>
                ) : (
                  <Field label={t("Rolls over every")}>
                    <select className="mkr-in" value={v.term.period} onChange={(e) => up("term", { period: e.target.value })}>
                      <option value="month">{t("Month")}</option>
                      <option value="week">{t("Week")}</option>
                      <option value="year">{t("Year")}</option>
                    </select>
                  </Field>
                )}
                {v.term.kind === "fixed" && (
                  <Group label={t("When the term ends")} wide>
                    <Seg label={t("When the term ends")} value={v.term.after} onChange={(after) => up("term", { after })} options={[["periodic", t("Continues month to month")], ["end", t("Tenant moves out")]]} />
                  </Group>
                )}
                <Field label={t("Tenant's notice to end (days)")} hint={t("Or more, if the law requires.")}>
                  <input className="mkr-in" inputMode="numeric" value={v.rules.noticeDays} onChange={(e) => up("rules", { noticeDays: e.target.value.replace(/\D/g, "") })} />
                </Field>
              </Section>

              <Section n={5} title={t("Rent")}>
                <Field label={t("Rent")}>
                  <div className="mkr-money">
                    <input className="mkr-in" inputMode="decimal" placeholder="1500" value={v.rent.amount} onChange={(e) => up("rent", { amount: cleanNum(e.target.value) })} />
                    <CurrencySelect value={v.rent.currency} onChange={(currency) => up("rent", { currency })} />
                  </div>
                </Field>
                <Group label={t("Per")}>
                  <Seg label={t("Per")} value={v.rent.per} onChange={(per) => up("rent", { per })} options={[["month", t("Month")], ["week", t("Week")], ["year", t("Year")]]} />
                </Group>
                <Field label={t("When it's due")}>
                  <input className="mkr-in" value={v.rent.due} maxLength={120} onChange={(e) => up("rent", { due: e.target.value })} />
                </Field>
                <Field label={t("How to pay")}>
                  <input className="mkr-in" placeholder={t("Bank transfer, mobile money, online portal…")} value={v.rent.pay} maxLength={300} onChange={(e) => up("rent", { pay: e.target.value })} />
                </Field>
                {showAdvance && (
                  <Field label={t("Rent paid in advance (number of periods)")} hint={t("Leave empty if none.")}>
                    <input className="mkr-in" inputMode="numeric" value={v.rent.advance} onChange={(e) => up("rent", { advance: e.target.value.replace(/\D/g, "") })} />
                  </Field>
                )}
                <Field label={t("First payment before move-in (optional)")}>
                  <input className="mkr-in" inputMode="decimal" value={v.rent.firstAmount} onChange={(e) => up("rent", { firstAmount: cleanNum(e.target.value) })} />
                </Field>
              </Section>

              <Section n={6} title={t("Deposit and fees")}>
                <Field label={t("Security deposit")} hint={rule(place, "deposit") ? t("Limit: {rule}", { rule: rule(place, "deposit")! }) : undefined}>
                  <input className="mkr-in" inputMode="decimal" value={v.deposit.amount} onChange={(e) => up("deposit", { amount: cleanNum(e.target.value) })} />
                </Field>
                <Field label={t("Returned within (days)")} hint={rule(place, "depositReturn") ? t("Law: {rule}", { rule: rule(place, "depositReturn")! }) : t("Leave empty for the time the law requires.")}>
                  <input className="mkr-in" inputMode="numeric" value={v.deposit.returnDays} onChange={(e) => up("deposit", { returnDays: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={t("Where the deposit is held (bank or scheme, optional)")} wide>
                  <input className="mkr-in" value={v.deposit.held} maxLength={300} onChange={(e) => up("deposit", { held: e.target.value })} />
                </Field>
                <Field label={t("Late fee (optional)")} hint={rule(place, "lateFee")}>
                  <div className="mkr-money">
                    <input className="mkr-in" inputMode="decimal" value={v.late.fee} onChange={(e) => up("late", { fee: cleanNum(e.target.value) })} />
                    <select className="mkr-in" value={v.late.feeKind} onChange={(e) => up("late", { feeKind: e.target.value })}>
                      <option value="flat">{v.rent.currency}</option>
                      <option value="percent">%</option>
                    </select>
                  </div>
                </Field>
                <Field label={t("Days late before the fee")}>
                  <input className="mkr-in" inputMode="numeric" value={v.late.grace} onChange={(e) => up("late", { grace: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={t("Returned payment fee (optional)")}>
                  <input className="mkr-in" inputMode="decimal" value={v.late.returned} onChange={(e) => up("late", { returned: cleanNum(e.target.value) })} />
                </Field>
              </Section>

              <Section n={7} title={t("Who pays the utilities")}>
                <div className="mkr-utils wide">
                  {v.utilities.map((u, i) => (
                    <div key={u.name + i} className="mkr-util">
                      <span>{t(u.name)}</span>
                      <Seg
                        label={t(u.name)}
                        value={u.payer}
                        onChange={(payer) => up("utilities", v.utilities.map((x, j) => (j === i ? { ...x, payer } : x)))}
                        options={[["tenant", t("Tenant")], ["landlord", t("Landlord")], ["split", t("Shared")]]}
                      />
                      <button type="button" className="mkr-x" aria-label={t("Remove")} onClick={() => up("utilities", v.utilities.filter((_, j) => j !== i))}>
                        ×
                      </button>
                    </div>
                  ))}
                  <div className="mkr-more">
                    {UTILITIES.filter((n) => !v.utilities.some((u) => u.name === n)).map((n) => (
                      <button key={n} type="button" className="mkr-chip" onClick={() => up("utilities", [...v.utilities, { name: n, payer: "tenant" }])}>
                        + {t(n)}
                      </button>
                    ))}
                  </div>
                </div>
              </Section>

              <Section n={8} title={t("House rules")}>
                <Group label={t("Pets")} wide>
                  <Seg label={t("Pets")} value={v.rules.pets} onChange={(pets) => set({ ...v, rules: { ...v.rules, pets }, addenda: { ...v.addenda, pet: pets === "addendum" } })} options={[["no", t("No pets")], ["addendum", t("Allowed (pet addendum)")], ["ask", t("Ask first")]]} />
                </Group>
                {v.rules.pets === "addendum" && (
                  <>
                    <Field label={t("Pets allowed (type, breed, name)")} wide>
                      <input className="mkr-in" value={v.addenda.petList} maxLength={600} onChange={(e) => up("addenda", { petList: e.target.value })} />
                    </Field>
                    <Field label={t("Pet deposit (optional)")}>
                      <input className="mkr-in" inputMode="decimal" value={v.addenda.petDeposit} onChange={(e) => up("addenda", { petDeposit: cleanNum(e.target.value) })} />
                    </Field>
                    <Field label={t("Monthly pet rent (optional)")}>
                      <input className="mkr-in" inputMode="decimal" value={v.addenda.petRent} onChange={(e) => up("addenda", { petRent: cleanNum(e.target.value) })} />
                    </Field>
                  </>
                )}
                <Group label={t("Smoking")} wide>
                  <Seg label={t("Smoking")} value={v.rules.smoking} onChange={(smoking) => up("rules", { smoking })} options={[["no", t("Not allowed")], ["outside", t("Outside only")], ["yes", t("Allowed")]]} />
                </Group>
                <Group label={t("Subletting")} wide>
                  <Seg label={t("Subletting")} value={v.rules.sublet} onChange={(sublet) => up("rules", { sublet })} options={[["no", t("Not allowed")], ["consent", t("With consent")]]} />
                </Group>
                <Group label={t("Renter's insurance")} wide>
                  <Seg label={t("Renter's insurance")} value={v.rules.insurance} onChange={(insurance) => up("rules", { insurance })} options={[["required", t("Required")], ["recommended", t("Recommended")], ["none", t("Not mentioned")]]} />
                </Group>
                <Field label={t("Notice before you enter (hours)")} hint={rule(place, "entry") ? t("Law: {rule}", { rule: rule(place, "entry")! }) : undefined}>
                  <input className="mkr-in" inputMode="numeric" value={v.rules.entryHours} onChange={(e) => up("rules", { entryHours: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={t("Guest nights per 6 months")}>
                  <input className="mkr-in" inputMode="numeric" value={v.rules.guests} onChange={(e) => up("rules", { guests: e.target.value.replace(/\D/g, "") })} />
                </Field>
              </Section>

              <Section n={9} title={t("Addenda and extra terms")}>
                <div className="mkr-checks wide">
                  {(
                    [
                      ["smoke", t("No-smoking addendum")],
                      ["bedbugs", t("Bed bug addendum")],
                      ["mold", t("Mold and moisture addendum")],
                      ["parking", t("Parking and storage addendum")],
                      ["shortTerm", t("No short-term rentals (Airbnb) addendum")],
                    ] as const
                  ).map(([k, l]) => (
                    <label key={k} className="mkr-check">
                      <input type="checkbox" checked={v.addenda[k]} onChange={(e) => up("addenda", { [k]: e.target.checked })} /> {l}
                    </label>
                  ))}
                </div>
                <Field label={t("Additional terms (optional)")} wide>
                  <textarea className="mkr-in" rows={4} value={v.extra} maxLength={6000} onChange={(e) => up("extra", e.target.value)} />
                </Field>
                <Field label={t("Date of the lease")} hint={t("Leave empty for today.")}>
                  <input className="mkr-in" type="date" value={v.date} onChange={(e) => up("date", e.target.value)} />
                </Field>
              </Section>
            </>
          )
        )}
      </form>

      <aside className="mkr-side">
        <div className="mkr-rules">
          <div className="mkr-rules-head">
            <span>{t("Local rules")}</span>
            <b>{needsRegion ? t(country.name) : place.label || t(country.name)}</b>
          </div>
          {needsRegion ? (
            <p className="mkr-rules-empty">{t("Choose the {what} to see its rules.", { what: t(country.regionLabel ?? "region").toLowerCase() })}</p>
          ) : official ? (
            <p className="mkr-rules-empty">{t("The law here sets the lease form, so use the official one.")}</p>
          ) : (
            <>
              <dl>
                {facts
                  .filter(([, val]) => val)
                  .map(([k, val]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{val}</dd>
                    </div>
                  ))}
              </dl>
              {notes.length > 0 && (
                <ul>
                  {notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
              {laws.length > 0 && <p className="mkr-rules-law">{laws.join(" · ")}</p>}
            </>
          )}
          <p className="mkr-rules-fine">{t("Guidance checked {date}, not legal advice. Laws change: verify with the official source before signing.", { date: f.date(`${RULES_CHECKED}-01`).replace(/ 1,/, ",") })}</p>
        </div>

        {warnings.length > 0 && (
          <div className="mkr-warn" role="alert">
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        )}

        {lease && (
          <>
            <div className="mkr-paper mkr-outline" aria-label={t("Preview")}>
              <div className="mkr-band" />
              <small className="mkr-outline-k">{t("Your lease")}</small>
              <b className="mkr-pt">{lease.title}</b>
              {lease.subtitle && <p className="mkr-outline-sub">{lease.subtitle}</p>}
              <ol>
                {lease.parts
                  .filter((p) => !/addendum|Disclosure of Information/i.test(p.title) || /^Addenda/.test(p.title))
                  .map((p) => (
                    <li key={p.title}>{p.title}</li>
                  ))}
              </ol>
              {lease.attachments.length > 0 && (
                <div className="mkr-outline-att">
                  <small>{t("Attached")}</small>
                  {lease.attachments.map((a) => (
                    <span key={a}>{a}</span>
                  ))}
                </div>
              )}
            </div>
            <MakerActions kind="lease" labels={{}} disabled={missing} filename={`${t("Lease")} ${tenants.find((x) => x.trim()) ?? ""}`} payload={() => ({ ...input })} />
          </>
        )}
      </aside>
    </div>
  );
}
