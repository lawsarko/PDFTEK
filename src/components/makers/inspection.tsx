"use client";
import { useMemo, useRef, useState } from "react";
import { useT } from "../i18n";
import { I } from "../icons";
import { Field, MakerActions, Section, today, useFormat, useStored } from "./maker-ui";

type Condition = "good" | "fair" | "poor" | "na";
type Room = { id: string; name: string; condition: Condition; notes: string };
const CONDITIONS: { key: Condition; label: string }[] = [
  { key: "good", label: "Good" },
  { key: "fair", label: "Fair" },
  { key: "poor", label: "Needs work" },
  { key: "na", label: "Not inspected" },
];
const KINDS = [
  { key: "move-in", label: "Move-in" },
  { key: "move-out", label: "Move-out" },
  { key: "routine", label: "Routine" },
] as const;
const START_ROOMS = [{ name: "Entrance and hallway" }, { name: "Living room" }, { name: "Kitchen" }, { name: "Bathroom" }, { name: "Bedroom 1" }, { name: "Bedroom 2" }];
const MORE_ROOMS = [{ name: "Bedroom 3" }, { name: "Dining room" }, { name: "Second bathroom" }, { name: "Laundry" }, { name: "Garage" }, { name: "Garden or yard" }, { name: "Balcony" }, { name: "Office" }, { name: "Exterior" }].map((r) => r.name);
const rid = () => Math.random().toString(36).slice(2, 9);
const MAX_PHOTOS = 24;

/** Shrinks a phone photo so a report with many of them stays small enough to email. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = bad;
      i.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function InspectionMaker() {
  const t = useT();
  const f = useFormat();
  const [v, set] = useStored("pdftek-maker-inspection", {
    kind: "move-in" as "move-in" | "move-out" | "routine",
    property: "",
    date: today(),
    landlord: "",
    tenant: "",
    rooms: START_ROOMS.map(({ name }) => ({ id: rid(), name: t(name), condition: "good" as Condition, notes: "" })) as Room[],
    meters: [
      { name: "Electricity", reading: "" },
      { name: "Gas", reading: "" },
      { name: "Water", reading: "" },
    ],
    keys: "",
    notes: "",
  });
  // Photos stay in memory only (too big for browser storage).
  const [photos, setPhotos] = useState<Record<string, string[]>>({});
  const [busyRoom, setBusyRoom] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);
  const fileFor = useRef<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const up = (patch: Partial<typeof v>) => set({ ...v, ...patch });
  const setRoom = (id: string, patch: Partial<Room>) => up({ rooms: v.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const total = Object.values(photos).reduce((n, p) => n + p.length, 0);
  const unused = MORE_ROOMS.filter((n) => !v.rooms.some((r) => r.name === n));

  const addPhotos = async (files: FileList | null) => {
    const id = fileFor.current;
    if (!files || !id) return;
    setWarn(null);
    setBusyRoom(id);
    try {
      const have = photos[id] ?? [];
      const room = Math.max(0, Math.min(4 - have.length, MAX_PHOTOS - total));
      const list = [...files].filter((x) => x.type.startsWith("image/")).slice(0, room);
      if (files.length > list.length) setWarn(t("Up to 4 photos per room and {n} per report.", { n: MAX_PHOTOS }));
      const shrunk: string[] = [];
      for (const file of list) shrunk.push(await shrink(file).catch(() => ""));
      setPhotos((p) => ({ ...p, [id]: [...(p[id] ?? []), ...shrunk.filter(Boolean)] }));
    } finally {
      setBusyRoom(null);
      if (input.current) input.current.value = "";
    }
  };

  const labels = useMemo(
    () => ({
      moveIn: t("Move-in inspection report"),
      moveOut: t("Move-out inspection report"),
      routine: t("Property inspection report"),
      property: t("Property"),
      date: t("Inspection date"),
      landlord: t("Landlord or agent"),
      tenant: t("Tenant"),
      summary: t("Summary"),
      good: t("Good"),
      fair: t("Fair"),
      poor: t("Needs work"),
      na: t("Not inspected"),
      handover: t("Meters, keys and notes"),
      keys: t("Keys handed over"),
      agree: t("We agree this report is an accurate record of the property's condition on the date above."),
      dateSigned: t("Date"),
    }),
    [t],
  );
  const title = v.kind === "move-in" ? labels.moveIn : v.kind === "move-out" ? labels.moveOut : labels.routine;
  const missing = !v.property.trim() ? t("Add the property address.") : !v.rooms.some((r) => r.name.trim()) ? t("Add at least one room.") : null;

  return (
    <div className="mkr">
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => void addPhotos(e.target.files)} />
      <form className="mkr-form" onSubmit={(e) => e.preventDefault()}>
        <Section n={1} title={t("The inspection")}>
          <Field label={t("Type")} wide>
            <div className="mkr-seg" role="group">
              {KINDS.map(({ key: k, label: l }) => (
                <button key={k} type="button" className={v.kind === k ? "on" : ""} aria-pressed={v.kind === k} onClick={() => up({ kind: k })}>
                  {t(l)}
                </button>
              ))}
            </div>
          </Field>
          <Field label={t("Property address")}>
            <input className="mkr-in" value={v.property} maxLength={300} onChange={(e) => up({ property: e.target.value })} />
          </Field>
          <Field label={t("Inspection date")}>
            <input className="mkr-in" type="date" value={v.date} onChange={(e) => up({ date: e.target.value })} />
          </Field>
          <Field label={t("Landlord or agent")}>
            <input className="mkr-in" value={v.landlord} maxLength={120} onChange={(e) => up({ landlord: e.target.value })} />
          </Field>
          <Field label={t("Tenant")}>
            <input className="mkr-in" value={v.tenant} maxLength={120} onChange={(e) => up({ tenant: e.target.value })} />
          </Field>
        </Section>

        <Section n={2} title={t("Room by room")}>
          <div className="mkr-rooms wide">
            {v.rooms.map((r) => (
              <div key={r.id} className={`mkr-room c-${r.condition}`}>
                <div className="mkr-room-head">
                  <input className="mkr-in mkr-room-name" aria-label={t("Room name")} value={r.name} maxLength={80} onChange={(e) => setRoom(r.id, { name: e.target.value })} />
                  <button type="button" className="mkr-x" aria-label={t("Remove room")} disabled={v.rooms.length === 1} onClick={() => up({ rooms: v.rooms.filter((x) => x.id !== r.id) })}>
                    <I.trash size={14} />
                  </button>
                </div>
                <div className="mkr-conds" role="group" aria-label={t("Condition")}>
                  {CONDITIONS.map(({ key: k, label: l }) => (
                    <button key={k} type="button" className={`c-${k} ${r.condition === k ? "on" : ""}`} aria-pressed={r.condition === k} onClick={() => setRoom(r.id, { condition: k })}>
                      {t(l)}
                    </button>
                  ))}
                </div>
                <textarea className="mkr-in" rows={2} placeholder={t("Walls, floors, fixtures, appliances, damage…")} aria-label={t("Notes")} value={r.notes} maxLength={1500} onChange={(e) => setRoom(r.id, { notes: e.target.value })} />
                <div className="mkr-photos">
                  {(photos[r.id] ?? []).map((src, i) => (
                    <span key={i} className="mkr-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" />
                      <button type="button" aria-label={t("Remove photo")} onClick={() => setPhotos((p) => ({ ...p, [r.id]: p[r.id].filter((_, j) => j !== i) }))}>
                        <I.x size={12} />
                      </button>
                    </span>
                  ))}
                  {(photos[r.id]?.length ?? 0) < 4 && total < MAX_PHOTOS && (
                    <button
                      type="button"
                      className="mkr-addphoto"
                      disabled={busyRoom === r.id}
                      onClick={() => {
                        fileFor.current = r.id;
                        input.current?.click();
                      }}
                    >
                      {busyRoom === r.id ? <span className="spinner" /> : <I.camera size={16} />} {t("Add photos")}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {warn && <p className="mkr-hint">{warn}</p>}
            <div className="mkr-more">
              <span className="mkr-hint">{t("Add a room:")}</span>
              {unused.slice(0, 6).map((n) => (
                <button key={n} type="button" className="mkr-chip" onClick={() => up({ rooms: [...v.rooms, { id: rid(), name: t(n), condition: "good", notes: "" }] })}>
                  <I.plus size={12} /> {t(n)}
                </button>
              ))}
              <button type="button" className="mkr-chip" disabled={v.rooms.length >= 40} onClick={() => up({ rooms: [...v.rooms, { id: rid(), name: t("New room"), condition: "good", notes: "" }] })}>
                <I.plus size={12} /> {t("Other")}
              </button>
            </div>
          </div>
        </Section>

        <Section n={3} title={t("Meters, keys and notes")}>
          {v.meters.map((m, i) => (
            <Field key={i} label={t(m.name)}>
              <input
                className="mkr-in"
                placeholder={t("Reading")}
                value={m.reading}
                maxLength={60}
                onChange={(e) => up({ meters: v.meters.map((x, j) => (j === i ? { ...x, reading: e.target.value } : x)) })}
              />
            </Field>
          ))}
          <Field label={t("Keys handed over")}>
            <input className="mkr-in" placeholder={t("e.g. 2 front door, 1 mailbox")} value={v.keys} maxLength={300} onChange={(e) => up({ keys: e.target.value })} />
          </Field>
          <Field label={t("Other notes (optional)")} wide>
            <textarea className="mkr-in" rows={2} value={v.notes} maxLength={2000} onChange={(e) => up({ notes: e.target.value })} />
          </Field>
        </Section>
      </form>

      <aside className="mkr-side">
        <div className="mkr-paper" aria-label={t("Preview")}>
          <div className="mkr-band" />
          <b className="mkr-pt">{title}</b>
          <div className="mkr-parties">
            <div>
              <small>{labels.property}</small>
              <b>{v.property || "—"}</b>
            </div>
            <div>
              <small>{labels.date}</small>
              <b>{f.date(v.date)}</b>
            </div>
          </div>
          <div className="mkr-rooms-sum">
            {v.rooms.map((r) => (
              <div key={r.id}>
                <span>{r.name}</span>
                <em className={`c-${r.condition}`}>{labels[r.condition]}</em>
                {(photos[r.id]?.length ?? 0) > 0 && (
                  <i>
                    <I.camera size={11} /> {photos[r.id].length}
                  </i>
                )}
              </div>
            ))}
          </div>
          <div className="mkr-sign two">
            <div className="line">
              <small>
                {labels.landlord}
                {v.landlord ? `: ${v.landlord}` : ""}
              </small>
            </div>
            <div className="line">
              <small>
                {labels.tenant}
                {v.tenant ? `: ${v.tenant}` : ""}
              </small>
            </div>
          </div>
        </div>
        <MakerActions
          kind="inspection"
          labels={labels}
          disabled={missing}
          filename={`${title} ${v.property}`}
          payload={() => ({
            kind: v.kind,
            property: v.property,
            date: v.date,
            landlord: v.landlord,
            tenant: v.tenant,
            rooms: v.rooms.filter((r) => r.name.trim()).map((r) => ({ name: r.name, condition: r.condition, notes: r.notes, photos: photos[r.id] ?? [] })),
            meters: v.meters.filter((m) => m.reading.trim()).map((m) => ({ name: t(m.name), reading: m.reading })),
            keys: v.keys,
            notes: v.notes,
          })}
        />
        <p className="mkr-hint mkr-photo-note">{t("Photos aren't saved in your browser. Download or open the report before you leave this page.")}</p>
      </aside>
    </div>
  );
}
