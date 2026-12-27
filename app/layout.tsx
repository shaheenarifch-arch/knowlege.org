import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import { LangSync } from "../components/LangSync";
import { Abdullah } from "../components/Abdullah";
import { SHARE_IMAGE } from "../lib/share-image";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";
const DESCRIPTION = "A global learning, Qur'anic research, charity and community platform.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Knowlege.org", template: "%s | Knowlege.org" },
  description: DESCRIPTION,
  // "./" is each page's own address (Next.js resolves it). A page with its own openGraph must repeat it.
  // Help: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#opengraph
  openGraph: { url: "./", siteName: "Knowlege.org", type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image" },
};

// Sets the page language before first paint on /ur and /ar; <LangSync> keeps it right afterwards.
const LANG_SCRIPT = `var m=location.pathname.match(/^\\/(ur|ar)(\\/|$)/);if(m){document.documentElement.lang=m[1];document.documentElement.dir="rtl"}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} /></head>
    <body><LangSync /><Nav />{children}<Footer /><Abdullah /></body>
  </html>;
}
