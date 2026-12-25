import ur from "../content/i18n/ui.ur.json";
import ar from "../content/i18n/ui.ar.json";
import pathUr from "../content/i18n/path.ur.json";
import pathAr from "../content/i18n/path.ar.json";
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
