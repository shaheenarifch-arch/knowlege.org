/**
 * Languages. English lives at the plain address; Urdu and Arabic under /ur and /ar.
 * To translate another page: build its view with a `locale` prop, add it under app/[locale], and list its path in TRANSLATED.
 */
export type Locale = "en" | "ur" | "ar";
export const INTL = ["ur", "ar"] as const;
export const LANGS: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "English" }, { code: "ur", label: "اردو" }, { code: "ar", label: "العربية" },
];
export const LANG_COOKIE = "lang";
export const isIntl = (x: string | undefined): x is "ur" | "ar" => x === "ur" || x === "ar";

/** "/ur/prayer-times" -> { locale: "ur", path: "/prayer-times" } */
export function parsePath(pathname: string): { locale: Locale; path: string } {
  const seg = pathname.split("/")[1];
  return isIntl(seg) ? { locale: seg, path: pathname.slice(3) || "/" } : { locale: "en", path: pathname };
}

const TRANSLATED = /^\/($|prayer-times$|ramadan\/tracker$|mosques$|new-to-islam($|\/))/;
/** Knowledge Hub guides with Urdu and Arabic text in content/i18n/guides. */
export const HUB_TRANSLATED = ["fasting", "salah/prayer-times", "salah/travel-prayer"];
export const isTranslated = (path: string) => TRANSLATED.test(path) || HUB_TRANSLATED.some(g => path === `/knowledge-hub/${g}`);

/** Link for a language: translated pages keep the visitor's language, the rest open in English. */
export function localHref(locale: Locale, href: string): string {
  if (locale === "en" || !href.startsWith("/")) return href;
  const [, path, rest] = href.match(/^([^?#]*)(.*)$/)!;
  return isTranslated(path) ? `/${locale}${path === "/" ? "" : path}${rest}` : href;
}

/** canonical + hreflang for a translated page. */
export function alternates(locale: Locale, path: string) {
  return { canonical: localHref(locale, path), languages: { en: path, ur: localHref("ur", path), ar: localHref("ar", path), "x-default": path } };
}

export type Vars = Record<string, string | number>;
export const fill = (s: string, vars?: Vars) => vars ? s.replace(/\{(\w+)\}/g, (m, k) => k in vars ? String(vars[k]) : m) : s;
