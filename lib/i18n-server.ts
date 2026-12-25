import ur from "../content/i18n/ui.ur.json";
import ar from "../content/i18n/ui.ar.json";
import pathUr from "../content/i18n/path.ur.json";
import pathAr from "../content/i18n/path.ar.json";
import fastingUr from "../content/i18n/guides/fasting.ur.json";
import fastingAr from "../content/i18n/guides/fasting.ar.json";
import { getGuide, type Guide } from "./library";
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
const GUIDES: Record<string, { ur: GuideText; ar: GuideText }> = { fasting: { ur: fastingUr, ar: fastingAr } };
export function guideIn(locale: Locale, slug: string): Guide | undefined {
  const g = getGuide(slug);
  if (!g || locale === "en") return g;
  const d = GUIDES[slug]?.[locale];
  if (!d) return undefined;
  const { alt, further, ...text } = d;
  return { ...g, ...text, photo: { ...g.photo, alt }, furtherReading: g.furtherReading.map((f, i) => ({ ...f, name: further[i] })) };
}
