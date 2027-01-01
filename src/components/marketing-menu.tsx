"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { I } from "./icons";
import { useLocalePath, useT } from "./i18n";

type Item = {
  href: string;
  label: string;
  sub?: string;
  icon: React.ReactNode;
  tag?: string;
};
type Group = { title: string; items: Item[] };

const FMT = (t: string, c: string) => (
  <span className="fmt-chip" style={{ background: c }}>
    {t}
  </span>
);

/**
 * "Free PDF Tools": everything here works on the free plan (Edit PDF with a free account, 3 documents
 * a month). Paid tools live under Sign and Use AI so this heading stays true.
 */
const TOOLS: Group[] = [
  {
    title: "Convert to PDF",
    items: [
      { href: "/word-to-pdf", label: "Word to PDF", icon: FMT("DOC", "#2f6fd6") },
      { href: "/excel-to-pdf", label: "Excel to PDF", icon: FMT("XLS", "#2a8a4f") },
      { href: "/powerpoint-to-pdf", label: "PowerPoint to PDF", icon: FMT("PPT", "#d0642b") },
      { href: "/jpg-to-pdf", label: "JPG to PDF", icon: FMT("JPG", "#8a5cd6") },
      { href: "/tiff-to-pdf", label: "TIFF to PDF", icon: FMT("TIF", "#5c7cd6") },
      { href: "/scan-to-pdf", label: "Scan to PDF", sub: "Use your camera", icon: <I.camera size={15} /> },
    ],
  },
  {
    title: "Convert from PDF",
    items: [
      { href: "/pdf-to-word", label: "PDF to Word", icon: FMT("DOC", "#2f6fd6") },
      { href: "/pdf-to-excel", label: "PDF to Excel", icon: FMT("XLS", "#2a8a4f") },
      { href: "/pdf-to-powerpoint", label: "PDF to PowerPoint", icon: FMT("PPT", "#d0642b") },
      { href: "/pdf-to-jpg", label: "PDF to JPG", icon: FMT("JPG", "#8a5cd6") },
      { href: "/ocr-pdf", label: "OCR", sub: "Make scans searchable", icon: <I.scan size={15} /> },
    ],
  },
  {
    title: "Organize",
    items: [
      { href: "/merge-pdf", label: "Merge PDFs", icon: <I.merge size={15} /> },
      { href: "/split-pdf", label: "Split PDF", icon: <I.split size={15} /> },
      { href: "/organize-pdf", label: "Organize pages", sub: "Reorder, rotate, delete", icon: <I.layers size={15} /> },
      { href: "/rotate-pdf", label: "Rotate", icon: <I.rotate size={15} /> },
      { href: "/compress-pdf", label: "Compress", icon: <I.zoomOut size={15} /> },
      { href: "/compare-pdf", label: "Compare", sub: "Redline two versions", icon: <I.compare size={15} /> },
    ],
  },
  {
    title: "Edit and secure",
    items: [
      { href: "/edit-pdf", label: "Edit PDF", sub: "Text and images, 3 free a month", icon: <I.edit size={15} /> },
      { href: "/fill-pdf-form", label: "Fill a form", sub: "Type in it and sign", icon: <I.form size={15} /> },
      { href: "/watermark-pdf", label: "Watermark", icon: <I.drop size={15} /> },
      { href: "/add-page-numbers-to-pdf", label: "Page numbers", icon: <I.hash size={15} /> },
      { href: "/protect-pdf", label: "Protect PDF", sub: "Add a password", icon: <I.lock size={15} /> },
      { href: "/unlock-pdf", label: "Unlock PDF", sub: "Remove a password", icon: <I.unlock size={15} /> },
    ],
  },
];

const SIGN: Group[] = [
  {
    title: "E-signatures",
    items: [
      { href: "/sign-pdf", label: "Request signatures", sub: "Send a PDF to be signed", icon: <I.sign size={15} /> },
      { href: "/esignature-templates", label: "Templates & bulk send", sub: "Reuse a document, send to many", icon: <I.copy size={15} />, tag: "New" },
      { href: "/signing-link-with-payment", label: "Signing links", sub: "Anyone can sign, and pay", icon: <I.link size={15} />, tag: "New" },
    ],
  },
  {
    title: "Forms",
    items: [
      { href: "/fill-pdf-form", label: "Fill a form", sub: "AI fills it, you sign", icon: <I.form size={15} /> },
      { href: "/request-documents", label: "Request documents", sub: "Collect files with a protected link", icon: <I.inbox size={15} /> },
    ],
  },
];

const SOLUTIONS: Group[] = [
  {
    title: "Who it's for",
    items: [
      { href: "/for/landlords", label: "Landlords", sub: "Applications, leases and deposits", icon: <span aria-hidden>🏠</span> },
      { href: "/for/freelancers", label: "Freelancers", sub: "Onboarding, contracts and deposits", icon: <span aria-hidden>✏️</span> },
      { href: "/for/accountants", label: "Accountants", sub: "Tax documents and statements to Excel", icon: <span aria-hidden>📊</span> },
      { href: "/for/small-business", label: "Small businesses", sub: "New hires, contracts and invoices", icon: <span aria-hidden>🏢</span> },
    ],
  },
];

const TEMPLATES: Group[] = [
  {
    title: "Free templates",
    items: [
      { href: "/templates", label: "All templates", sub: "Leases, contracts and checklists", icon: <I.list size={15} /> },
      { href: "/templates/residential-lease-agreement", label: "Residential lease", icon: <I.file size={15} />, tag: "New" },
      { href: "/templates/rental-application-checklist", label: "Rental application", icon: <I.file size={15} /> },
      { href: "/templates/1040-tax-documents-checklist", label: "1040 tax documents", icon: <I.file size={15} /> },
      { href: "/templates/new-hire-paperwork-checklist", label: "New hire paperwork", icon: <I.file size={15} /> },
    ],
  },
  {
    title: "Document makers",
    items: [
      { href: "/lease-agreement-generator", label: "Lease builder", sub: "For your state or country", icon: <I.sign size={15} />, tag: "New" },
      { href: "/rent-receipt-generator", label: "Rent receipt maker", sub: "One month or a whole year", icon: <I.file size={15} />, tag: "New" },
      { href: "/invoice-generator", label: "Invoice maker", sub: "Totals and tax worked out", icon: <I.table size={15} />, tag: "New" },
      { href: "/property-inspection-report", label: "Inspection report", sub: "Room by room, with photos", icon: <I.camera size={15} />, tag: "New" },
    ],
  },
];

const AI: Group[] = [
  {
    title: "AI tools",
    items: [
      { href: "/translate-pdf", label: "Translate PDF", sub: "35+ languages, layout kept", icon: <I.globe size={15} />, tag: "New" },
      { href: "/read-pdf-aloud", label: "Read PDF", sub: "Listen in 11 languages", icon: <I.speaker size={15} /> },
      { href: "/chat-with-pdf", label: "Ask AI about a PDF", sub: "Answers cite the page", icon: <I.chat size={15} /> },
      { href: "/fill-pdf-form", label: "Fill forms with AI", sub: "Even scanned forms", icon: <I.form size={15} /> },
      { href: "/compare-pdf", label: "Compare documents", sub: "Redline with an AI summary", icon: <I.compare size={15} /> },
    ],
  },
  {
    title: "Into Excel",
    items: [
      { href: "/bank-statement-to-excel", label: "Bank statement to Excel", sub: "1 free a month", icon: FMT("XLS", "#2a8a4f") },
      { href: "/invoice-to-excel", label: "Invoice to Excel", sub: "Totals and line items", icon: FMT("XLS", "#2a8a4f") },
      { href: "/bulk-pdf-converter", label: "Bulk convert", sub: "Many PDFs at once, Pro", icon: <I.layers size={15} /> },
    ],
  },
];

type Entry = {
  label: string;
  href?: string;
  groups?: Group[];
  /** Shown in the phone menu; in the top bar only on the accent entry (Ask AI). */
  icon: React.ReactNode;
  accent?: boolean;
  /** Wider menu columns (longer item names). */
  roomy?: boolean;
  /** A link under the columns, e.g. to every tool. */
  more?: { href: string; label: string };
};
const ENTRIES: Entry[] = [
  { label: "Free PDF Tools", href: "/tools", groups: TOOLS, icon: <I.grid size={18} />, more: { href: "/tools", label: "See all PDF tools" } },
  { label: "Sign", href: "/sign-pdf", groups: SIGN, icon: <I.sign size={18} />, roomy: true },
  { label: "Templates", href: "/templates", groups: TEMPLATES, icon: <I.file size={18} />, roomy: true },
  { label: "Solutions", groups: SOLUTIONS, icon: <I.user size={18} />, roomy: true },
  // "Use AI" opens the chat when clicked, and shows every AI tool (Translate PDF, Read PDF…) on hover.
  {
    label: "Use AI",
    href: "/chat-with-pdf",
    groups: AI,
    icon: <I.sparkle size={18} />,
    accent: true,
    roomy: true,
  },
];

/** A label with a "New" marker that stays on the same line as the label's last word. */
function Tagged({ label, tag }: { label: string; tag: string }) {
  const words = label.split(" ");
  const last = words.pop();
  return (
    <>
      {words.length ? `${words.join(" ")} ` : ""}
      <span style={{ whiteSpace: "nowrap" }}>
        {last}
        <span className="mega-tag">{tag}</span>
      </span>
    </>
  );
}

function Panel({ groups, onPick, roomy }: { groups: Group[]; onPick: () => void; roomy?: boolean }) {
  const t = useT();
  const lp = useLocalePath();
  return (
    <div className={`mega-cols ${roomy ? "roomy" : ""}`}>
      {groups.map((g) => (
        <div key={g.title} className="mega-col">
          <div className="mega-title">{t(g.title)}</div>
          {g.items.map((it) => (
            <Link prefetch={false} key={it.href + it.label} href={lp(it.href)} className="mega-item" onClick={onPick}>
              <span className="mega-ico">{it.icon}</span>
              <span className="col" style={{ gap: 0 }}>
                <span>{it.tag ? <Tagged label={t(it.label)} tag={t(it.tag)} /> : t(it.label)}</span>
                {it.sub && <span className="mega-sub">{t(it.sub)}</span>}
              </span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Desktop: five entries, each with a hover/click mega-menu. Mobile: one "Tools" sheet with every
 * section. Languages whose labels don't fit in the top bar get the menu button on desktop too.
 */
export function MarketingMenu() {
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const t = useT();
  const lp = useLocalePath();

  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setSheet(false));
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
  }, [sheet]);

  // Long translations (Spanish, German…) can make the full menu wider than the bar. Measure it at
  // full size: if it doesn't fit, tighten the spacing; if that still doesn't fit, use the menu button.
  useEffect(() => {
    const links = ref.current;
    const bar = links?.parentElement;
    if (!links || !bar) return;
    const need = { normal: 0, dense: 0 };
    const measure = () => {
      const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
      const kids = [...bar.children].filter((k) => getComputedStyle(k).display !== "none" && !k.classList.contains("grow"));
      return kids.reduce((w, k) => w + (k === links ? links.scrollWidth : k.getBoundingClientRect().width), 0) + gap * (kids.length - 1);
    };
    const check = () => {
      if (!need.normal) {
        bar.classList.remove("mk-compact", "mk-dense");
        if (getComputedStyle(links).display === "none") return; // phone or tablet layout: nothing to measure yet
        need.normal = measure();
        bar.classList.add("mk-dense");
        need.dense = measure();
        bar.classList.remove("mk-dense");
      }
      const room = bar.clientWidth - parseFloat(getComputedStyle(bar).paddingLeft) - parseFloat(getComputedStyle(bar).paddingRight);
      bar.classList.toggle("mk-dense", need.normal > room && need.dense <= room);
      bar.classList.toggle("mk-compact", need.dense > room);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(bar);
    // Text widths change once the web fonts arrive: measure again then.
    let live = true;
    document.fonts?.ready.then(() => {
      if (!live) return;
      need.normal = 0;
      check();
    });
    return () => {
      live = false;
      ro.disconnect();
    };
  }, []);

  const enter = (label: string) => {
    clearTimeout(timer.current);
    setOpen(label);
  };
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 160);
  };

  return (
    <>
      <div className="mk-links" ref={ref}>
        {ENTRIES.map((e) =>
          e.groups && e.href ? (
            <div key={e.label} className="mk-drop" onMouseEnter={() => enter(e.label)} onMouseLeave={leave} onFocus={() => enter(e.label)} onBlur={leave}>
              <Link prefetch={false} href={lp(e.href)} className={`mk-link ${e.accent ? "accent" : ""} ${open === e.label ? "on" : ""}`} aria-haspopup="true" aria-expanded={open === e.label}>
                {e.accent && e.icon} {t(e.label)} <I.chevron size={13} />
              </Link>
              {open === e.label && (
                <div className="mega" role="menu">
                  <Panel groups={e.groups} roomy={e.roomy} onPick={() => setOpen(null)} />
                  {e.more && (
                    <Link prefetch={false} href={lp(e.more.href)} className="mega-more" onClick={() => setOpen(null)}>
                      {t(e.more.label)} →
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : e.groups ? (
            <div key={e.label} className="mk-drop" onMouseEnter={() => enter(e.label)} onMouseLeave={leave}>
              <button
                className={`mk-link ${open === e.label ? "on" : ""}`}
                aria-expanded={open === e.label}
                // Hovering already opened it: a click keeps it open (Escape or clicking away closes it).
                onClick={() => setOpen(e.label)}
              >
                {t(e.label)} <I.chevron size={13} />
              </button>
              {open === e.label && (
                <div className="mega" role="menu">
                  <Panel groups={e.groups} roomy={e.roomy} onPick={() => setOpen(null)} />
                  {e.more && (
                    <Link prefetch={false} href={lp(e.more.href)} className="mega-more" onClick={() => setOpen(null)}>
                      {t(e.more.label)} →
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Link prefetch={false} key={e.label} href={lp(e.href!)} className={`mk-link ${e.accent ? "accent" : ""}`}>
              {e.accent && e.icon} {t(e.label)}
            </Link>
          ),
        )}
      </div>

      <button className="mk-burger" aria-label={t("Open tools menu")} onClick={() => setSheet(true)}>
        <I.menu size={18} />
      </button>
      {sheet &&
        createPortal(
          <div className="mk-sheet" role="dialog" aria-label={t("Tools")}>
            <div className="row between" style={{ marginBottom: 12 }}>
              <b>{t("Tools")}</b>
              <button className="icon-btn" aria-label={t("Close")} onClick={() => setSheet(false)}>
                <I.x size={18} />
              </button>
            </div>
            <div className="mk-sheet-quick">
              {ENTRIES.filter((e) => e.href).map((e) => (
                <Link prefetch={false} key={e.label} href={lp(e.href!)} className={`mk-quick ${e.accent ? "accent" : ""}`} onClick={() => setSheet(false)}>
                  {e.icon} {t(e.label)}
                </Link>
              ))}
            </div>
            <Panel groups={[...TOOLS, ...SIGN, ...TEMPLATES, ...AI, ...SOLUTIONS]} onPick={() => setSheet(false)} />
            <div className="row gap-16 wrap small" style={{ marginTop: 16 }}>
              <Link href={lp("/pricing")} onClick={() => setSheet(false)}>{t("Pricing")}</Link>
              <Link href={lp("/help")} onClick={() => setSheet(false)}>{t("Help")}</Link>
              <Link href={lp("/login")} onClick={() => setSheet(false)}>{t("Sign in")}</Link>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
