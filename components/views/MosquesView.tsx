import type { Metadata } from "next";
import { alternates, type Locale } from "../../lib/i18n";
import { translator } from "../../lib/i18n-server";
import { MosqueFinder } from "../MosqueFinder";

const TITLE = "Mosque Near Me: Find the Nearest Mosque";
const DESC = "Find the nearest mosque or Islamic center to you, anywhere in the world, with distance, directions, phone number and website. Free, with no account.";

export function mosquesMetadata(locale: Locale): Metadata {
  const t = translator(locale);
  return { title: t(TITLE), description: t(DESC), alternates: alternates(locale, "/mosques") };
}
/** /mosques in any language. */
export function MosquesView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale);
  return <main className="shell page mfpage">
    <h1>{t("Find a mosque near you")}</h1>
    <p className="lead">{t("See the closest mosques, how far they are, and how to get there.")}</p>
    <MosqueFinder />
  </main>;
}
