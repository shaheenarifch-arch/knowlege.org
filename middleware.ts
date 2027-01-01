import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, isIntl, isTranslated, localHref, parsePath } from "./lib/i18n";

/**
 * Automatic language on the translated pages.
 * 1. The language picked in the menu (cookie) always wins.
 * 2. Otherwise: an Urdu or Arabic browser gets that language; then the visitor's country decides.
 * Search engines are never redirected: they read every language at its own address (hreflang).
 * Help: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites
 */
const REGION: Record<string, "ur" | "ar"> = { PK: "ur" };
for (const c of ["SA", "AE", "QA", "KW", "BH", "OM", "YE", "IQ", "JO", "LB", "SY", "PS", "EG", "SD", "LY", "TN", "DZ", "MA", "MR"]) REGION[c] = "ar";
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|facebookexternalhit|whatsapp|telegram|inspectiontool|google-|bingpreview|embedly|curl|wget/i;

export function middleware(req: NextRequest) {
  const { locale, path } = parsePath(req.nextUrl.pathname);
  if (locale !== "en" || !isTranslated(path)) return NextResponse.next();

  const chosen = req.cookies.get(LANG_COOKIE)?.value;
  let to = isIntl(chosen) ? chosen : null;
  let country = "";
  if (!chosen) {
    const browser = req.headers.get("accept-language")?.trim().slice(0, 2).toLowerCase();
    if (!browser || BOT.test(req.headers.get("user-agent") ?? "")) return NextResponse.next();
    // Someone who just chose English on a translated page, with cookies blocked, stays in English.
    try { const from = new URL(req.headers.get("referer") ?? ""); if (from.host === req.nextUrl.host && parsePath(from.pathname).locale !== "en") return NextResponse.next(); } catch { /* no referer */ }
    // Cloudflare's country: its own header when switched on for the zone, else the one OpenNext fills from request.cf.
    country = (req.headers.get("cf-ipcountry") ?? req.headers.get("x-open-next-country") ?? req.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
    to = isIntl(browser) ? browser : browser === "en" ? REGION[country] ?? null : null;
  }
  if (!to) {
    const res = NextResponse.next();
    if (country) res.headers.set("x-region", country); // to check in the browser that region detection works
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = localHref(to, path);
  const res = NextResponse.redirect(url, 307);
  res.headers.set("cache-control", "private, no-store");
  return res;
}

export const config = { matcher: ["/", "/prayer-times", "/ramadan/tracker", "/mosques", "/new-to-islam", "/new-to-islam/:path*", "/knowledge-hub/:path*"] };
