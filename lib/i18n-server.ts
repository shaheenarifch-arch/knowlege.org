import ur from "../content/i18n/ui.ur.json";
import ar from "../content/i18n/ui.ar.json";
import pathUr from "../content/i18n/path.ur.json";
import pathAr from "../content/i18n/path.ar.json";
import fastingUr from "../content/i18n/guides/fasting.ur.json";
import fastingAr from "../content/i18n/guides/fasting.ar.json";
import prayerTimesUr from "../content/i18n/guides/salah/prayer-times.ur.json";
import prayerTimesAr from "../content/i18n/guides/salah/prayer-times.ar.json";
import travelUr from "../content/i18n/guides/salah/travel-prayer.ur.json";
import travelAr from "../content/i18n/guides/salah/travel-prayer.ar.json";
import { getGuide, getSub, type Guide } from "./library";
import { milestones, type Milestone } from "./path";
import { fill, type Locale, type Vars } from "./i18n";

type Dict = Record<string, string>;
/** Interface text, keyed by the English sentence. A missing key falls back to English. */
export const messages = (locale: Locale): Dict => locale === "ur" ? ur as Dict : locale === "ar" ? ar as Dict : {};
export const translator = (locale: Locale) => { const m = messages(locale); return (s: string, vars?: Vars) => fill(m[s] ?? s, vars); };

type Text = Omit<Milestone, "slug" | "photo" | "links" | "quiz"> & { alt: string; links: string[]; quiz: Array<{ q: string; options: string[]; why: string }> };
export function milestonesIn(locale: Locale): Milestone[] {
  if (locale === "en") return milestones;
  const d = (locale === "ur" ? pathUr : pathAr) as unknown as Record<string, Text>;
  return milestones.map(m => {
    const { alt, links, quiz, ...text } = d[m.slug];
    return { ...m, ...text, photo: { ...m.photo, alt },
      links: m.links.map((l, i) => ({ ...l, title: links[i] })), quiz: m.quiz.map((q, i) => ({ ...q, ...quiz[i] })) };
  });
}

/** Translated Knowledge Hub guides. Add a guide here and to HUB_TRANSLATED in lib/i18n.ts. */
type GuideText = Pick<Guide, "title" | "summary" | "agreed" | "schools" | "faqs"> & { alt: string; further: string[] };
const GUIDES: Record<string, { ur: GuideText; ar: GuideText }> = {
  fasting: { ur: fastingUr, ar: fastingAr },
  "salah/prayer-times": { ur: prayerTimesUr, ar: prayerTimesAr },
  "salah/travel-prayer": { ur: travelUr, ar: travelAr },
};
/** slug: "fasting", or "salah/prayer-times" for a sub-guide. */
export function guideIn(locale: Locale, slug: string): Guide | undefined {
  const [topic, sub] = slug.split("/");
  const g = sub ? getSub(topic, sub) : getGuide(topic);
  if (!g || locale === "en") return g;
  const d = GUIDES[slug]?.[locale];
  if (!d) return undefined;
  const { alt, further, ...text } = d;
  return { ...g, ...text, photo: { ...g.photo, alt }, furtherReading: g.furtherReading.map((f, i) => ({ ...f, name: further[i] })) };
}
