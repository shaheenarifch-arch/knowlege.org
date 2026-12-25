import { notFound } from "next/navigation";
import { I18nProvider } from "../../components/I18n";
import { INTL, isIntl } from "../../lib/i18n";
import { messages } from "../../lib/i18n-server";

/** Urdu (/ur) and Arabic (/ar) versions of the pages listed in lib/i18n.ts. */
export function generateStaticParams() { return INTL.map(locale => ({ locale })); }
export const dynamicParams = false;
// These pages are already in the visitor's language: stop browsers from machine-translating them back.
export const metadata = { other: { google: "notranslate" } };

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isIntl(locale)) notFound();
  return <div lang={locale} dir="rtl" translate="no" className="intl"><I18nProvider locale={locale} messages={messages(locale)}>{children}</I18nProvider></div>;
}
