"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n";
import { I } from "../icons";
import { Section, useStored } from "./maker-ui";

/**
 * The logo and brand colour shared by the invoice and rent receipt makers. A visitor can keep just
 * their name, upload a logo (trimmed of empty borders, its main colour picked up), or design one from
 * their business name. Everything is made in the browser and remembered on this device only.
 */

export type LogoStyle = "circle" | "rounded" | "ring" | "badge" | "wordmark" | "dot";
export type LogoFont = "modern" | "classic" | "mono" | "clean";
type Mode = "name" | "upload" | "design";

export type BrandState = {
  mode: Mode;
  upload: { logo: string; w: number; h: number; color: string | null } | null;
  design: { style: LogoStyle; name: string; initials: string; tagline: string; font: LogoFont };
  /** null: the logo's own colour (uploads) or pdftek orange. */
  color: string | null;
};

/** What the PDF and the preview get: a PNG or JPEG data URL with its size, and a colour. */
export type BrandOut = { logo: string | null; w: number; h: number; color: string | null };

const INITIAL: BrandState = {
  mode: "name",
  upload: null,
  design: { style: "rounded", name: "", initials: "", tagline: "", font: "modern" },
  color: null,
};

const SWATCHES = ["#e8590c", "#d9480f", "#c2255c", "#7048e8", "#1c7ed6", "#0c8599", "#2b8a3e", "#212529"];
const STYLES: LogoStyle[] = ["rounded", "circle", "ring", "badge", "wordmark", "dot"];
const DEFAULT_COLOR = "#e8590c";

export const initialsOf = (name: string) => {
  const words = name.replace(/[^\p{L}\p{N}\s&-]/gu, " ").split(/[\s-]+/).filter((w) => w && !/^(and|&|of|the|llc|ltd|inc|co)$/i.test(w));
  if (!words.length) return "";
  return (words.length === 1 ? words[0].slice(0, 1) : words[0][0] + words[1][0]).toUpperCase();
};

// ---------- drawing ----------

function fontStack(font: LogoFont, el: HTMLElement | null): string {
  const css = (v: string) => (el ? getComputedStyle(el).getPropertyValue(v).trim() : "");
  if (font === "classic") return 'Georgia, "Times New Roman", serif';
  if (font === "mono") return css("--nx-mono") || 'ui-monospace, "SFMono-Regular", Menlo, monospace';
  if (font === "clean") return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  return css("--nx-display") || css("--nx-body") || "system-ui, sans-serif";
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Crops away transparent and near-white borders. */
function trim(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = src.getContext("2d")!;
  const { width: W, height: H } = src;
  const px = c.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (px[i + 3] < 16 || (px[i] > 244 && px[i + 1] > 244 && px[i + 2] > 244)) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  if (x1 < 0) return src;
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(W - 1, x1 + pad);
  y1 = Math.min(H - 1, y1 + pad);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** The logo's most common strong colour, or null for a black, white or grey logo. */
function mainColor(cv: HTMLCanvasElement): string | null {
  const c = cv.getContext("2d")!;
  const px = c.getImageData(0, 0, cv.width, cv.height).data;
  const buckets = new Map<number, [number, number, number, number]>();
  const step = Math.max(1, Math.floor(px.length / 4 / 40000)) * 4;
  for (let i = 0; i < px.length; i += step) {
    const [r, g, b, a] = [px[i], px[i + 1], px[i + 2], px[i + 3]];
    if (a < 128 || Math.max(r, g, b) - Math.min(r, g, b) < 40 || Math.max(r, g, b) < 50) continue;
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const s = buckets.get(k) ?? [0, 0, 0, 0];
    buckets.set(k, [s[0] + r, s[1] + g, s[2] + b, s[3] + 1]);
  }
  let best: [number, number, number, number] | null = null;
  for (const s of buckets.values()) if (!best || s[3] > best[3]) best = s;
  if (!best || best[3] < 20) return null;
  const hex = (n: number) => Math.round(n / best![3]).toString(16).padStart(2, "0");
  return `#${hex(best[0])}${hex(best[1])}${hex(best[2])}`;
}

function toOut(cv: HTMLCanvasElement): { logo: string; w: number; h: number } {
  let logo = cv.toDataURL("image/png");
  if (logo.length > 900_000) {
    // Big photo-like logos: JPEG on white is far smaller.
    const j = document.createElement("canvas");
    j.width = cv.width;
    j.height = cv.height;
    const c = j.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, j.width, j.height);
    c.drawImage(cv, 0, 0);
    logo = j.toDataURL("image/jpeg", 0.88);
  }
  return { logo, w: cv.width, h: cv.height };
}

/** Draws a designed logo at print resolution and returns it trimmed. */
export function drawLogo(d: BrandState["design"], color: string, stack: string): { logo: string; w: number; h: number } | null {
  const name = d.name.trim();
  const ini = (d.initials.trim() || initialsOf(name)).slice(0, 3);
  if (!name && !ini) return null;
  const cv = document.createElement("canvas");
  const S = 360; // mark size
  const wide = d.style === "badge" || d.style === "wordmark" || d.style === "dot";
  cv.width = wide ? 2000 : S + 40;
  cv.height = wide ? 420 : S + 40;
  const c = cv.getContext("2d")!;
  c.textBaseline = "alphabetic";
  const ink = "#16161a";
  const fitText = (text: string, weight: number, size: number, maxW: number) => {
    let s = size;
    c.font = `${weight} ${s}px ${stack}`;
    while (s > 20 && c.measureText(text).width > maxW) c.font = `${weight} ${(s -= 4)}px ${stack}`;
    return s;
  };
  const mark = (x: number, y: number, size: number, kind: "circle" | "rounded" | "ring") => {
    c.fillStyle = color;
    c.strokeStyle = color;
    if (kind === "circle" || kind === "ring") {
      c.beginPath();
      c.arc(x + size / 2, y + size / 2, size / 2 - (kind === "ring" ? size * 0.04 : 0), 0, Math.PI * 2);
      if (kind === "ring") {
        c.lineWidth = size * 0.07;
        c.stroke();
      } else c.fill();
    } else {
      roundRect(c, x, y, size, size, size * 0.24);
      c.fill();
    }
    const fs = fitText(ini, 700, size * (ini.length > 2 ? 0.36 : ini.length > 1 ? 0.44 : 0.56), size * 0.74);
    c.fillStyle = kind === "ring" ? color : "#fff";
    c.textAlign = "center";
    const m = c.measureText(ini);
    const asc = m.actualBoundingBoxAscent || fs * 0.72;
    const desc = m.actualBoundingBoxDescent || 0;
    c.fillText(ini, x + size / 2, y + size / 2 + (asc - desc) / 2);
    c.textAlign = "left";
  };

  if (!wide) mark(20, 20, S, d.style as "circle" | "rounded" | "ring");
  else {
    const tag = d.tagline.trim();
    let x = 20;
    if (d.style === "badge") {
      mark(20, 30, S, "rounded");
      x = 20 + S + 56;
    }
    const nameSize = fitText(name || ini, 700, tag ? 190 : 220, cv.width - x - 80);
    const nameY = tag ? 30 + nameSize * 0.95 : 210 + nameSize * 0.36;
    c.fillStyle = d.style === "wordmark" ? color : ink;
    try {
      (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${-Math.round(nameSize * 0.02)}px`;
    } catch {}
    c.fillText(name || ini, x, nameY);
    const nameW = c.measureText(name || ini).width;
    if (d.style === "dot") {
      const r = nameSize * 0.11;
      c.fillStyle = color;
      c.beginPath();
      c.arc(x + nameW + r * 1.6, nameY - r, r, 0, Math.PI * 2);
      c.fill();
    }
    try {
      (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "0px";
    } catch {}
    if (tag) {
      const ts = fitText(tag.toUpperCase(), 600, Math.min(64, nameSize * 0.34), Math.max(nameW, 600));
      try {
        (c as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(ts * 0.16)}px`;
      } catch {}
      c.fillStyle = d.style === "wordmark" ? ink : "#6b6862";
      c.fillText(tag.toUpperCase(), x + 4, nameY + ts * 1.7);
    }
  }
  return toOut(trim(cv));
}

/** Reads an uploaded image (PNG, JPG, WebP or SVG), trims it and scales it to at most 1200 × 600. */
async function readUpload(file: File): Promise<{ logo: string; w: number; h: number; color: string | null }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((ok, bad) => {
      img.onload = () => ok();
      img.onerror = () => bad(new Error("bad image"));
      img.src = url;
    });
    let w = img.naturalWidth || 600, h = img.naturalHeight || 300;
    // SVGs may report no size: draw them big.
    if (file.type === "image/svg+xml" && Math.max(w, h) < 1000) {
      const k = 1200 / Math.max(w, h);
      w *= k;
      h *= k;
    }
    const k = Math.min(1, 2400 / Math.max(w, h));
    const cv = document.createElement("canvas");
    cv.width = Math.round(w * k);
    cv.height = Math.round(h * k);
    cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
    let t = trim(cv);
    const s = Math.min(1, 1200 / t.width, 600 / t.height);
    if (s < 1) {
      const o = document.createElement("canvas");
      o.width = Math.round(t.width * s);
      o.height = Math.round(t.height * s);
      const oc = o.getContext("2d")!;
      oc.imageSmoothingQuality = "high";
      oc.drawImage(t, 0, 0, o.width, o.height);
      t = o;
    }
    return { ...toOut(t), color: mainColor(t) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- state ----------

/** The brand, remembered in this browser and shared by the invoice and receipt makers. */
export function useBrand(defaultName: string) {
  const [b, setB] = useStored<BrandState>("pdftek-maker-brand", INITIAL);
  const ref = useRef<HTMLDivElement>(null);
  const [designed, setDesigned] = useState<{ logo: string; w: number; h: number } | null>(null);
  const name = b.design.name || defaultName;
  const color = b.color ?? (b.mode === "upload" ? b.upload?.color ?? null : null);
  const designColor = color ?? DEFAULT_COLOR;

  useEffect(() => {
    if (b.mode !== "design") return;
    let gone = false;
    const run = () => !gone && setDesigned(drawLogo({ ...b.design, name }, designColor, fontStack(b.design.font, ref.current)));
    if (document.fonts?.ready) void document.fonts.ready.then(run);
    else run();
    return () => {
      gone = true;
    };
  }, [b.mode, b.design, name, designColor]);

  const out: BrandOut =
    b.mode === "upload" && b.upload
      ? { logo: b.upload.logo, w: b.upload.w, h: b.upload.h, color }
      : b.mode === "design" && designed
        ? { ...designed, color: designColor }
        : { logo: null, w: 0, h: 0, color };
  return { b, set: setB, out, ref, name };
}

/** For the API: the logo and colour, or null when there's nothing to add. */
export function brandPayload(out: BrandOut) {
  if (!out.logo && !out.color) return null;
  return { logo: out.logo, color: out.color };
}

// ---------- UI ----------

export function BrandSection({ n, brand, defaultName }: { n: number; brand: ReturnType<typeof useBrand>; defaultName: string }) {
  const t = useT();
  const { b, set, ref, name } = brand;
  const up = (p: Partial<BrandState>) => set({ ...b, ...p });
  const upD = (p: Partial<BrandState["design"]>) => set({ ...b, design: { ...b.design, ...p } });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const color = b.color ?? (b.mode === "upload" ? b.upload?.color ?? null : null);
  const shown = color ?? DEFAULT_COLOR;

  // Small previews of each style, with the visitor's own name.
  useEffect(() => {
    if (b.mode !== "design") return;
    let gone = false;
    const run = () => {
      if (gone) return;
      const stack = fontStack(b.design.font, ref.current);
      const p: Record<string, string> = {};
      for (const s of STYLES) {
        const r = drawLogo({ ...b.design, name: name || "Your business", style: s }, shown, stack);
        if (r) p[s] = r.logo;
      }
      setPreviews(p);
    };
    const id = setTimeout(() => (document.fonts?.ready ? void document.fonts.ready.then(run) : run()), 150);
    return () => {
      gone = true;
      clearTimeout(id);
    };
  }, [b.mode, b.design, name, shown, ref]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) return setErr(t("Use a PNG, JPG, WebP or SVG image."));
    if (file.size > 8 * 1024 * 1024) return setErr(t("That image is over 8 MB. Use a smaller one."));
    setBusy(true);
    try {
      const u = await readUpload(file);
      set({ ...b, mode: "upload", upload: u, color: null });
    } catch {
      setErr(t("That image couldn't be read. Try a PNG or JPG."));
    } finally {
      setBusy(false);
    }
  };

  const styleName: Record<LogoStyle, string> = {
    rounded: t("Tile"),
    circle: t("Circle"),
    ring: t("Ring"),
    badge: t("Tile and name"),
    wordmark: t("Wordmark"),
    dot: t("Name and dot"),
  };

  return (
    <Section n={n} title={t("Your logo")}>
      <div className="mkr-brand wide" ref={ref}>
        <div className="mkr-seg" role="group" aria-label={t("Logo")}>
          {(
            [
              ["name", t("Name only")],
              ["upload", t("Upload a logo")],
              ["design", t("Design a logo")],
            ] as [Mode, string][]
          ).map(([k, l]) => (
            <button key={k} type="button" className={b.mode === k ? "on" : ""} aria-pressed={b.mode === k} onClick={() => up({ mode: k })}>
              {k === "upload" ? <I.upload size={14} /> : k === "design" ? <I.sparkle size={14} /> : null} {l}
            </button>
          ))}
        </div>

        {b.mode === "name" && <p className="mkr-hint">{t("Your name or business is shown at the top in bold. Add a logo any time.")}</p>}

        {b.mode === "upload" && (
          <div className="mkr-upload">
            {b.upload ? (
              <div className="mkr-logo-now">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.upload.logo} alt={t("Your logo")} />
                <div>
                  <label className="mkr-chip">
                    <I.upload size={13} /> {t("Replace")}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
                  </label>
                  <button type="button" className="mkr-chip" onClick={() => up({ upload: null })}>
                    <I.x size={13} /> {t("Remove")}
                  </button>
                </div>
              </div>
            ) : (
              <label
                className={`mkr-drop ${busy ? "busy" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void onFile(e.dataTransfer.files?.[0]);
                }}
              >
                {busy ? <span className="spinner" /> : <I.upload size={20} />}
                <b>{t("Choose your logo")}</b>
                <small>{t("PNG, JPG, WebP or SVG. Empty borders are trimmed for you.")}</small>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
              </label>
            )}
            {err && (
              <p className="mkr-err" role="alert">
                {err}
              </p>
            )}
          </div>
        )}

        {b.mode === "design" && (
          <div className="mkr-design">
            <div className="mkr-styles" role="group" aria-label={t("Logo style")}>
              {STYLES.map((s) => (
                <button key={s} type="button" className={`mkr-style ${b.design.style === s ? "on" : ""}`} aria-pressed={b.design.style === s} onClick={() => upD({ style: s })}>
                  <span className="pv">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {previews[s] ? <img src={previews[s]} alt="" /> : <span className="spinner" />}
                  </span>
                  <small>{styleName[s]}</small>
                </button>
              ))}
            </div>
            <div className="mkr-grid">
              <label className="mkr-field">
                <span className="mkr-label">{t("Name on the logo")}</span>
                <input className="mkr-in" value={b.design.name} placeholder={defaultName || t("Your business")} maxLength={60} onChange={(e) => upD({ name: e.target.value })} />
              </label>
              <label className="mkr-field">
                <span className="mkr-label">{t("Initials")}</span>
                <input className="mkr-in" value={b.design.initials} placeholder={initialsOf(name) || "AB"} maxLength={3} onChange={(e) => upD({ initials: e.target.value.toUpperCase() })} />
              </label>
              <label className="mkr-field">
                <span className="mkr-label">{t("Tagline (optional)")}</span>
                <input className="mkr-in" value={b.design.tagline} placeholder={t("Property management")} maxLength={40} onChange={(e) => upD({ tagline: e.target.value })} />
              </label>
              <div className="mkr-field" role="group" aria-label={t("Font")}>
                <span className="mkr-label">{t("Font")}</span>
                <div className="mkr-seg">
                  {(
                    [
                      ["modern", t("Modern")],
                      ["classic", t("Classic")],
                      ["clean", t("Clean")],
                      ["mono", t("Mono")],
                    ] as [LogoFont, string][]
                  ).map(([k, l]) => (
                    <button key={k} type="button" className={b.design.font === k ? "on" : ""} aria-pressed={b.design.font === k} onClick={() => upD({ font: k })}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mkr-colors" role="group" aria-label={t("Brand colour")}>
          <span className="mkr-label">{t("Brand colour")}</span>
          <div className="row">
            <button type="button" className={`mkr-sw auto ${b.color === null ? "on" : ""}`} aria-pressed={b.color === null} onClick={() => up({ color: null })} title={b.mode === "upload" ? t("From your logo") : t("pdftek orange")}>
              <span style={{ background: (b.mode === "upload" && b.upload?.color) || DEFAULT_COLOR }} />
              {b.mode === "upload" && b.upload?.color ? t("From logo") : t("Default")}
            </button>
            {SWATCHES.map((c) => (
              <button key={c} type="button" className={`mkr-sw ${b.color === c ? "on" : ""}`} aria-pressed={b.color === c} aria-label={c} onClick={() => up({ color: c })}>
                <span style={{ background: c }} />
              </button>
            ))}
            <label className={`mkr-sw custom ${b.color && !SWATCHES.includes(b.color) ? "on" : ""}`} title={t("Pick any colour")}>
              <span style={{ background: b.color && !SWATCHES.includes(b.color) ? b.color : "conic-gradient(#f03e3e, #fab005, #40c057, #15aabf, #4c6ef5, #be4bdb, #f03e3e)" }} />
              <input type="color" value={shown} aria-label={t("Pick any colour")} onChange={(e) => up({ color: e.target.value })} />
            </label>
          </div>
        </div>
        <p className="mkr-hint">{t("Your logo stays on this device and is reused on your next invoice or receipt.")}</p>
      </div>
    </Section>
  );
}

/**
 * The preview's header, laid out like the PDF: no logo keeps the title on the left; a wide logo
 * goes top left with the title and details on the right; a square logo sits beside your name.
 */
export function PaperHead({ out, title, rows, beside }: { out: BrandOut; title: string; rows: [string, string][]; beside?: { name: string; details: string } }) {
  const dl = (
    <dl>
      {rows.map(([k, v]) => (
        <span key={k} style={{ display: "contents" }}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </span>
      ))}
    </dl>
  );
  if (!out.logo)
    return (
      <div className="mkr-ph">
        <b className="mkr-pt">{title}</b>
        {dl}
      </div>
    );
  const wide = out.w / Math.max(1, out.h) >= 2.2;
  return (
    <div className={`mkr-ph logo ${wide ? "wide" : "square"}`} style={out.color ? { borderBottomColor: out.color } : undefined}>
      <div className="mkr-ph-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={out.logo} alt="" />
        {!wide && beside?.name && (
          <div>
            <b>{beside.name}</b>
            <span>{beside.details}</span>
          </div>
        )}
      </div>
      <div className="mkr-ph-meta">
        <b className="mkr-pt">{title}</b>
        {dl}
      </div>
    </div>
  );
}

/** Whether the PDF puts the name beside the logo (so the "From" block isn't repeated). */
export const nameBesideLogo = (out: BrandOut, name: string) => !!out.logo && out.w / Math.max(1, out.h) < 2.2 && !!name.trim();
