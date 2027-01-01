"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../i18n";
import { I } from "../icons";
import { MAKER_CURRENCIES, PDF_LABEL_LOCALES, type MakerKind } from "@/lib/makers";
import { PRODUCTS, TRIAL_DAYS, usd } from "@/lib/plans";
import { notifyPaywall } from "../paywall";

/** Form state remembered in this browser (next month's receipt, the next invoice…). */
export function useStored<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue({ ...initial, ...JSON.parse(raw) });
    } catch {}
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const save = (next: T, keep?: (v: T) => Partial<T>) => {
    setValue(next);
    if (!loaded.current) return;
    try {
      localStorage.setItem(key, JSON.stringify(keep ? keep(next) : next));
    } catch {}
  };
  return [value, save] as const;
}

export const today = () => new Date().toISOString().slice(0, 10);
export function shiftDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function useFormat() {
  const locale = useLocale();
  const money = (n: number, currency: string) => {
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency }).format(Number(n) || 0);
    } catch {
      return `${currency} ${(Number(n) || 0).toFixed(2)}`;
    }
  };
  const date = (iso: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return "";
    const [y, m, d] = iso.split("-").map(Number);
    try {
      return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
    } catch {
      return iso;
    }
  };
  return { money, date, locale };
}

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`mkr-field ${wide ? "wide" : ""}`}>
      <span className="mkr-label">{label}</span>
      {children}
      {hint && <span className="mkr-hint">{hint}</span>}
    </label>
  );
}

export function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="mkr-sec">
      <legend>
        <span className="mkr-n">{n}</span> {title}
      </legend>
      <div className="mkr-grid">{children}</div>
    </fieldset>
  );
}

export function CurrencySelect({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <select className="mkr-in" value={value} onChange={(e) => onChange(e.target.value)}>
      {MAKER_CURRENCIES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}

/** Download the PDF, or put it in the visitor's pdftek workbench to sign or send. */
export function MakerActions({
  kind,
  payload,
  filename,
  labels,
  onDone,
  disabled,
}: {
  kind: MakerKind;
  payload: () => Record<string, unknown>;
  filename: string;
  labels: Record<string, string>;
  onDone?: () => void;
  disabled?: string | null;
}) {
  const t = useT();
  const locale = useLocale();
  const [page, setPage] = useState<"letter" | "a4">("letter");
  const [busy, setBusy] = useState<"pdf" | "open" | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    try {
      const p = localStorage.getItem("pdftek-maker-page");
      if (p === "a4" || p === "letter") setPage(p);
      else if (!/^en(-US)?$/i.test(navigator.language) && !/US|CA|MX|PH/.test(navigator.language)) setPage("a4");
    } catch {}
  }, []);
  const pick = (p: "letter" | "a4") => {
    setPage(p);
    try {
      localStorage.setItem("pdftek-maker-page", p);
    } catch {}
  };

  const go = async (save: boolean) => {
    if (disabled) return setError(disabled);
    setBusy(save ? "open" : "pdf");
    setError(null);
    try {
      const res = await fetch(`/api/makers/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload(), page, save, locale: locale === "zh-cn" ? "zh-CN" : locale === "zh-tw" ? "zh-TW" : locale, labels: PDF_LABEL_LOCALES.has(locale) ? labels : {} }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        if (res.status === 402 && j?.code === "membership_required") {
          // Downloading needs the free Pro trial (or a Day Pass, Pro or Team): what's typed in stays saved here.
          notifyPaywall({
            code: "membership_required",
            message: t("Download it with the free Pro trial: {days} days free, then {price}/month, cancel anytime. A Day Pass, Pro or Team works too.", { days: TRIAL_DAYS, price: usd(PRODUCTS.pro_trial.cents) }),
          });
          return;
        }
        throw new Error(j?.error || t("Something went wrong. Please try again."));
      }
      if (save) {
        const { url } = await res.json();
        onDone?.();
        window.location.href = url;
        return;
      }
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename.replace(/[\\/:*?"<>|]+/g, " ").trim() + ".pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      onDone?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mkr-actions">
      <div className="mkr-page" role="group" aria-label={t("Paper size")}>
        <button type="button" className={page === "letter" ? "on" : ""} aria-pressed={page === "letter"} onClick={() => pick("letter")}>
          {t("Letter")}
        </button>
        <button type="button" className={page === "a4" ? "on" : ""} aria-pressed={page === "a4"} onClick={() => pick("a4")}>
          A4
        </button>
      </div>
      <button type="button" className="nx-btn primary mkr-dl" disabled={!!busy} onClick={() => void go(false)}>
        {busy === "pdf" ? <span className="spinner" /> : <I.download size={16} />} {t("Download PDF")}
      </button>
      <button type="button" className="nx-btn mkr-open" disabled={!!busy} onClick={() => void go(true)}>
        {busy === "open" ? <span className="spinner" /> : <I.sign size={16} />} {t("Open in pdftek to sign or send")}
      </button>
      {error && (
        <p className="mkr-err" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
