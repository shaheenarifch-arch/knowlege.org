import type { Metadata } from "next";
import { alternates, type Locale } from "../../lib/i18n";
import { translator } from "../../lib/i18n-server";
import { RamadanTracker } from "../RamadanTracker";
import { Rich } from "../Rich";

const TITLE = "Ramadan Tracker 2027: Fasts, Prayers and Qur'an";
const DESC = "A free, private Ramadan tracker. Mark your fasts, prayers, good deeds and juz with one tap, see sehri and iftar for your city, and keep count of fasts to make up. No account needed.";

export function trackerMetadata(locale: Locale): Metadata {
  const t = translator(locale);
  return { title: t(TITLE), description: t(DESC), alternates: alternates(locale, "/ramadan/tracker") };
}
/** /ramadan/tracker in any language. */
export function TrackerView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale);
  return <main className="shell page rtpage">
    <h1>{t("My Ramadan tracker")}</h1>
    <RamadanTracker />
    <p className="hint"><Rich locale={locale} text={t("This is a personal notebook, not a religious ruling. For who fasts and how to make up days, see the [fasting guide](/knowledge-hub/fasting) or ask your local imam. Something not right? [Contact us](/contact).")} /></p>
  </main>;
}
