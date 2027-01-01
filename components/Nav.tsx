"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CHROME } from "../lib/i18n-chrome";
import { isTranslated, LANG_COOKIE, LANGS, localHref, parsePath, type Locale } from "../lib/i18n";
import { Logo } from "./Logo";
import { MenuAutoClose } from "./MenuAutoClose";

/** The four menu groups. A page added here shows in the computer and the phone menu. */
const GROUPS = [
  ["Qur'an & Hadith", [["/quran", "Qur'an"], ["/hadith", "Hadith"], ["/themes", "Themes"], ["/scholars", "Scholars"]]],
  ["Learn", [["/knowledge-hub", "Knowledge Hub"], ["/research", "Research"], ["/blog", "Reflections"], ["/videos", "Media"]]],
  ["Prayer & Ramadan", [["/prayer-times", "Prayer times"], ["/mosques", "Mosques near me"], ["/ramadan", "Ramadan"], ["/ramadan/tracker", "Ramadan tracker"], ["/islamic-calendar", "Calendar"], ["/holy-sites", "Holy sites"]]],
  ["Community", [["/charity", "Charity"], ["/help", "Help"], ["/newsletter", "Newsletter"], ["/write-for-us", "Write for us"]]],
] as const;

function remember(locale: Locale) {
  document.cookie = `${LANG_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

/** Language links. Plain links, so they also work for search engines; the choice is kept in a cookie (see middleware.ts). */
function Langs({ locale, path }: { locale: Locale; path: string }) {
  const target = isTranslated(path) ? path : "/";
  return <div className="langs" role="group" aria-label={CHROME[locale].t("Choose language")} translate="no">
    {LANGS.map(l => <a key={l.code} href={localHref(l.code, l.code === "en" ? path : target)} hrefLang={l.code} lang={l.code} dir={l.code === "en" ? "ltr" : "rtl"}
      aria-current={l.code === locale ? "true" : undefined} onClick={() => remember(l.code)}>{l.label}</a>)}
  </div>;
}

export function Nav() {
  const { locale, path } = parsePath(usePathname() ?? "/");
  const c = CHROME[locale];
  const links = (items: readonly (readonly [string, string])[]) => items.map(([href, label]) => <Link key={href} href={localHref(locale, href)}>{c.t(label)}</Link>);
  return <div className="sitehead" lang={locale} dir={c.dir} translate={locale === "en" ? undefined : "no"}>
    <div className="salaam" role="note"><span className="ar" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ</span> {c.t("Peace be upon you, and welcome")}</div>
    <nav className="nav"><div className="shell navin">
      <Link className="brand" href={localHref(locale, "/")} dir="ltr" translate="no"><Logo /><span>Knowlege<span className="tld">.org</span></span></Link>
      <div className="navgroups">
        {GROUPS.map(([name, items]) => <details className="navgroup" key={name}>
          <summary>{c.t(name)}<svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></summary>
          <div className="menulinks">{links(items)}</div>
        </details>)}
      </div>
      <Langs locale={locale} path={path} />
      <details className="menu"><summary aria-label={c.t("Open site menu")}>{c.t("Menu")}</summary><div className="menulinks">
        {GROUPS.map(([name, items]) => <div className="mgroup" key={name}><strong>{c.t(name)}</strong><div>{links(items)}</div></div>)}
        <Langs locale={locale} path={path} />
      </div></details>
      <MenuAutoClose />
    </div></nav>
  </div>;
}
