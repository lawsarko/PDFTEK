import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_HEADER, isLocale, isSitePath } from "./lib/i18n/locales";

const YEAR = 60 * 60 * 24 * 365;

/**
 * 1. Keeps people on one address. When APP_URL is a custom domain (e.g. https://pdftek.com), visits to
 *    the Render address (*.onrender.com) are sent there, so sign-ins and purchases live under a single
 *    domain's cookies. API calls are left alone: Stripe webhooks must not be redirected.
 * 2. Languages. English is the default: pdftek.com/pricing is always English, and /es/pricing is
 *    the Spanish page. The app (/app/…) has one address and shows the language of the website
 *    page the visitor came from.
 */
export function middleware(req: NextRequest) {
  return rememberInvite(req, handle(req));
}

/**
 * Invite links (pdftek.com/?ref=code, and "Sent with pdftek" on signing and upload pages): remember
 * the first invite for 30 days so the account made later is credited to that person.
 */
function rememberInvite(req: NextRequest, res: NextResponse) {
  const code = req.nextUrl.searchParams.get("ref")?.toLowerCase();
  if (!code || !/^[a-z0-9]{6,12}$/.test(code) || req.cookies.get("pdftek_ref")) return res;
  const source = (req.nextUrl.searchParams.get("utm_source") ?? "link").replace(/[^a-z_]/g, "").slice(0, 20) || "link";
  res.cookies.set("pdftek_ref", `${code}.${source}`, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
  return res;
}

function handle(req: NextRequest): NextResponse {
  const canonical = canonicalRedirect(req);
  if (canonical) return canonical;

  const { pathname, search } = req.nextUrl;
  const seg = pathname.split("/")[1]?.toLowerCase() ?? "";
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;

  // A firm's own address (sark.pdftek.com) is that firm's client portal. Signing and upload links
  // keep working there too.
  const firm = firmFromHost(req);
  if (firm && !/^\/(sign|request|s)\//.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/portal/${firm}${pathname === "/" ? "" : pathname}`;
    const headers = new Headers(req.headers);
    headers.set(LOCALE_HEADER, isLocale(saved) ? saved : (fromBrowser(req.headers.get("accept-language")) ?? DEFAULT_LOCALE));
    return NextResponse.rewrite(url, { request: { headers } });
  }
  const remember = (res: NextResponse, code: string) => {
    if (saved !== code) res.cookies.set(LOCALE_COOKIE, code, { path: "/", maxAge: YEAR, sameSite: "lax" });
    return res;
  };

  // An address with a language prefix.
  if (isLocale(seg)) {
    const rest = pathname.slice(seg.length + 1) || "/";
    if (seg === DEFAULT_LOCALE || !isSitePath(rest)) {
      // /en/… is just the root address; the app and links have no language prefix.
      return remember(NextResponse.redirect(new URL(rest + search, req.url), 308), seg);
    }
    const url = req.nextUrl.clone();
    url.pathname = rest;
    const headers = new Headers(req.headers);
    headers.set(LOCALE_HEADER, seg);
    return remember(NextResponse.rewrite(url, { request: { headers } }), seg);
  }

  // A website address without a prefix is always English (pdftek.com's default language). Opening
  // it also makes English the language the app follows, so the site and app stay consistent.
  const headers = new Headers(req.headers);
  if (isSitePath(pathname)) {
    headers.set(LOCALE_HEADER, DEFAULT_LOCALE);
    const res = NextResponse.next({ request: { headers } });
    // Background link prefetches aren't visits, so they leave the choice alone.
    const prefetch = req.headers.has("next-router-prefetch") || req.headers.get("purpose") === "prefetch";
    return req.method === "GET" && !prefetch && saved && saved !== DEFAULT_LOCALE ? remember(res, DEFAULT_LOCALE) : res;
  }
  // People opening a request or signing link (clients, tenants…) have usually never been to pdftek:
  // without a saved choice, show those pages in their browser's language.
  const visitor = !isLocale(saved) && /^\/(request|sign|portal)\//.test(pathname) ? fromBrowser(req.headers.get("accept-language")) : null;
  headers.set(LOCALE_HEADER, isLocale(saved) ? saved : (visitor ?? DEFAULT_LOCALE));
  // The full address (with ?doc=…), for app pages that need to send someone on to the same place.
  headers.set("x-pdftek-path", pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

/** First supported language in an Accept-Language header ("pt-BR,pt;q=0.9,en;q=0.8" → "pt"). */
function fromBrowser(header: string | null): string | null {
  for (const part of (header ?? "").split(",")) {
    const tag = part.split(";")[0].trim().toLowerCase();
    if (!tag) continue;
    if (tag.startsWith("zh")) return /tw|hk|mo|hant/.test(tag) ? "zh-tw" : "zh-cn";
    const base = tag.split("-")[0];
    if (base === "en") return null;
    if (isLocale(base)) return base;
  }
  return null;
}

/** Names under pdftek's domain that aren't firms. */
const NOT_FIRMS = new Set(["www", "app", "api", "admin", "mail", "status", "docs", "blog", "help"]);

/** "sark" for sark.pdftek.com (or sark.localhost in development), else null. */
function firmFromHost(req: NextRequest): string | null {
  let base: string;
  try {
    base = new URL(process.env.APP_URL || "").hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
  if (!base) return null;
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  if (!host.endsWith(`.${base}`)) return null;
  const sub = host.slice(0, -(base.length + 1));
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(sub) || NOT_FIRMS.has(sub)) return null;
  return sub;
}

function canonicalRedirect(req: NextRequest) {
  const appUrl = process.env.APP_URL;
  if (!appUrl) return null;
  let canonical: URL;
  try {
    canonical = new URL(appUrl);
  } catch {
    return null;
  }
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim().toLowerCase();
  if (!host.endsWith(".onrender.com") || canonical.hostname.endsWith(".onrender.com") || host === canonical.host) return null;
  return NextResponse.redirect(new URL(req.nextUrl.pathname + req.nextUrl.search, canonical.origin), 308);
}

export const config = {
  matcher: ["/((?!api/|_next/|favicon|icon|apple-touch-icon|manifest|robots.txt|sitemap.xml|llms.txt|llms-full.txt|pdf.worker).*)"],
};
