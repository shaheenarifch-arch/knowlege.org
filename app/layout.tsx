import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import { LangSync } from "../components/LangSync";
import { Abdullah } from "../components/Abdullah";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";
const DESCRIPTION = "A global learning, Qur'anic research, charity and community platform.";
// Share image for pages without their own: the home page photo.
const IMAGE = { url: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=1200&h=630&q=80&auto=format&fit=crop", width: 1200, height: 630, alt: "The Holy Qur'an with an ornate gold cover resting on sand in warm sunlight" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Knowlege.org", template: "%s | Knowlege.org" },
  description: DESCRIPTION,
  // "./" is each page's own address (Next.js resolves it). A page with its own openGraph must repeat it.
  // Help: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#opengraph
  openGraph: { url: "./", siteName: "Knowlege.org", type: "website", images: [IMAGE] },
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
