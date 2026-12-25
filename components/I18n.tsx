"use client";
import { createContext, useContext, useMemo } from "react";
import { fill, localHref, type Locale, type Vars } from "../lib/i18n";

const Ctx = createContext<{ locale: Locale; m: Record<string, string> }>({ locale: "en", m: {} });
export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Record<string, string>; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, m: messages }), [locale, messages]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
/** t: text in the page's language (keyed by the English text). lh: link in that language. */
export function useI18n() {
  const { locale, m } = useContext(Ctx);
  return useMemo(() => ({
    locale, rtl: locale !== "en",
    t: (s: string, vars?: Vars) => fill(m[s] ?? s, vars),
    lh: (href: string) => localHref(locale, href),
    fwd: locale === "en" ? "→" : "←", back: locale === "en" ? "←" : "→",
  }), [locale, m]);
}
