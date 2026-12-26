"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CHROME } from "../lib/i18n-chrome";
import { isTranslated, LANG_COOKIE, LANGS, localHref, parsePath, type Locale } from "../lib/i18n";
import { Logo } from "./Logo";
import { MenuAutoClose } from "./MenuAutoClose";

const ITEMS = [
  ["/quran", "Qur'an"], ["/hadith", "Hadith"], ["/knowledge-hub", "Knowledge Hub"], ["/islamic-calendar", "Calendar"], ["/ramadan", "Ramadan"], ["/blog", "Reflections"],
  ["/research", "Research"], ["/themes", "Themes"], ["/videos", "Media"], ["/charity", "Charity"], ["/help", "Help"], ["/newsletter", "Newsletter"],
] as const;

function remember(locale: Locale) {
  document.cookie = `${LANG_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

/** Language selector. Plain links, so it also works for search engines; the choice is kept in a cookie (see middleware.ts). */
function LangSelect({ locale, path }: { locale: Locale; path: string }) {
  const target = isTranslated(path) ? path : "/";
  const c = CHROME[locale];
  return <details className="langsel">
    <summary aria-label={`${c.t("Choose language")}: ${LANGS.find(l => l.code === locale)!.label}`} title={c.t("Choose language")}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
      <span>{LANGS.find(l => l.code === locale)!.label}</span>
    </summary>
    <div className="menulinks" translate="no">
      {LANGS.map(l => <a key={l.code} href={localHref(l.code, l.code === "en" ? path : target)} hrefLang={l.code} lang={l.code} dir={l.code === "en" ? "ltr" : "rtl"}
        aria-current={l.code === locale ? "true" : undefined} onClick={() => remember(l.code)}>{l.label}</a>)}
    </div>
  </details>;
}

export function Nav() {
  const { locale, path } = parsePath(usePathname() ?? "/");
  const c = CHROME[locale];
  const links = ITEMS.map(([href, label]) => <Link key={href} href={localHref(locale, href)}>{c.t(label)}</Link>);
  return <div lang={locale} dir={c.dir} translate={locale === "en" ? undefined : "no"}>
    <div className="salaam" role="note"><span className="ar" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ</span> {c.t("Assalamu Alaikum — peace be upon you, and welcome to Knowlege.org")}</div>
    <nav className="nav"><div className="shell navin">
      <Link className="brand" href={localHref(locale, "/")} dir="ltr" translate="no"><Logo /><span>Knowlege<span className="tld">.org</span></span></Link>
      <div className="links">{links}</div>
      <div className="navend">
        <LangSelect locale={locale} path={path} />
        <details className="menu"><summary aria-label={c.t("Open site menu")}>{c.t("Menu")}</summary><div className="menulinks">{links}</div></details>
      </div>
      <MenuAutoClose />
    </div></nav>
  </div>;
}
