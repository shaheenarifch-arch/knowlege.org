import { guides, subguides, split, type Guide, type Ref } from "../library";
import { guideIn, milestonesIn } from "../i18n-server";
import { HUB_TRANSLATED, localHref, type Locale } from "../i18n";
import { posts } from "../posts";
import { themeList, collectionName, gradeLine, verseUrl, hadithUrl } from "../themes";
import { scholars } from "../scholars";
import { sites, ZIYARAT_NOTE } from "../holysites";
import { mosques } from "../mosques";
import { HADITH_CARDS } from "../hadith-cards";
import { surahs } from "../surahs";
import { RESOURCES } from "../help-resources";
import learning from "../../content/library/learning/seeking-knowledge.json";

/** One piece of the website that Abdullah can show. All text is the site's own, word for word. */
export interface Passage { id: number; page: string; url: string; heading: string; body: string[]; points?: string[]; ruling?: boolean; keys?: string /* extra search words, never shown */ }
export type Text = Array<string | Ref>;
export interface Shown { page: string; url: string; heading: string; body: Text[]; points: Text[]; ruling: boolean }

/** Pages without their own text data: the description each page already publishes. Checked by tests/ask.test.ts. */
const PAGES: Array<[string, string, string]> = [
  ["/prayer-times", "Prayer Times Near Me and Qibla Direction", "Today's Fajr, Dhuhr, Asr, Maghrib and Isha times for your location, the Qibla direction with a live phone compass, and an option to hear the Adhan at each prayer time. Free, private and calculated in your browser."],
  ["/islamic-calendar", "Islamic Calendar: Hijri and Gregorian Dates", "Today's Hijri date beside the Gregorian date, a month view in both calendars, and upcoming key days: Ramadan, Eid al-Fitr, Day of Arafah, Eid al-Adha, Islamic New Year and Ashura."],
  ["/research", "Research Desk", "A free research room: search the Qur'an and the six major hadith collections with references, plus prayer times you can download, Qibla direction, a zakah calculator and surah downloads."],
  ["/charity", "Verified Charity Directory", "How Knowlege.org will list charities: each one is checked before it appears here. Also read about our planned non-profit foundation."],
  ["/help", "Help Resource Directory", "Free food, housing, education, healthcare, counseling and community services in Massachusetts and across the US, checked against official sources, with urgent crisis numbers."],
  ["/contact", "Contact", "Contact Knowlege.org about source corrections, charity or help listings, the newsletter or privacy requests."],
  ["/write-for-us", "Write for Us: Guest Posts", "Share beneficial knowledge on Knowlege.org. Read the guest post guidelines, submit your article, and track its review status."],
  ["/about", "About", "About Knowlege.org: a free, source-transparent platform for Qur'anic learning, research, ethical reflection, charity and practical service."],
  ["/ramadan", "Ramadan 2027: Sehri and Iftar Times for Your City", "Ramadan 1448 (2027) sehri and iftar timetable for Boston, New York, London, Lahore, Karachi, Makkah and any city, with calendar reminders, printable PDF, du'as and key dates."],
  ["/hadith", "Hadith Library", "Search hadith from verified collections by source, book, chapter and reference number, with grading metadata."],
  ["/quran", "Read the Qur'an", "Read all 114 surahs of the Qur'an free online: Uthmani Arabic text with Marmaduke Pickthall's public-domain English translation, verse by verse."],
  ["/learning", "Start Learning: A Guide to Studying Islam on Knowlege.org", "Where to begin: learning paths through the Qur'an, hadith, sourced guides to Islamic practice, themes, weekly reflections, scholar profiles and the Islamic calendar, plus a beginner's path through the five pillars."],
];
const SCHOOLS = { en: ["Hanafi", "Maliki", "Shafi'i", "Hanbali"], ur: ["حنفی", "مالکی", "شافعی", "حنبلی"], ar: ["الحنفية", "المالكية", "الشافعية", "الحنابلة"] };

export function buildPassages(locale: Locale): Passage[] {
  const out: Passage[] = [];
  const add = (p: Omit<Passage, "id">) => { if (p.body.length || p.points?.length) out.push({ id: out.length, ...p }); };
  const guide = (g: Guide, path: string) => {
    const url = localHref(locale, path), page = g.title;
    add({ page, url, heading: g.title, body: [g.summary], ruling: true });
    if (g.box) add({ page, url: `${url}#dates`, heading: g.box.title, keys: "when is start begin date dates register registration book booking nusuk", body: g.box.paragraphs, points: [`[[${g.box.link.url}|${g.box.link.label}]]`] });
    g.agreed.forEach((s, i) => add({ page, url: `${url}#s${i}`, heading: s.heading, body: s.paragraphs, points: s.points, ruling: true }));
    g.faqs.forEach(f => add({ page, url: `${url}#questions`, heading: f.q, body: [f.a], ruling: true }));
    g.schools.forEach(s => add({ page, url: `${url}#detail`, heading: s.question, body: [], points: [s.hanafi, s.maliki, s.shafii, s.hanbali].map((t, i) => `${SCHOOLS[locale][i]}: ${t}`), ruling: true }));
  };
  const slugs = locale === "en" ? [...guides.map(g => g.slug), ...Object.entries(subguides).flatMap(([t, l]) => l.map(g => `${t}/${g.slug}`))] : HUB_TRANSLATED;
  for (const s of slugs) { const g = guideIn(locale, s); if (g) guide(g, `/knowledge-hub/${s}`); }
  for (const m of milestonesIn(locale)) {
    const url = localHref(locale, `/new-to-islam/${m.slug}`), page = m.title;
    m.story.forEach((t, i) => add({ page, url, heading: i ? m.short : m.title, body: [t] }));
    add({ page, url, heading: m.short, body: m.practice, points: m.points });
    add({ page, url, heading: m.example.title, body: [m.example.text] });
    if (m.detail) add({ page, url, heading: m.title, body: [m.detail], ruling: true });
  }
  if (locale !== "en") return out;

  for (const [url, page, text] of PAGES) add({ page, url, heading: page, body: [text] });
  for (const p of posts) {
    const url = `/blog/${p.slug}`, page = p.title;
    add({ page, url, heading: p.title, body: [p.summary] });
    for (const s of p.sections) {
      if (s.points?.length) add({ page, url, heading: s.heading ?? p.title, body: s.paragraphs, points: s.points });
      else for (const t of s.paragraphs) add({ page, url, heading: s.heading ?? p.title, body: [t] });
    }
    p.faqs?.forEach(f => add({ page, url: `${url}#questions`, heading: f.q, body: [f.a] }));
  }
  for (const t of themeList) {
    const url = `/themes/${t.slug}`, page = `Theme: ${t.title}`;
    add({ page, url, heading: t.title, body: t.intro });
    for (const v of t.verses) add({ page, url, heading: `Qur'an ${v.ref}`, body: v.lines.map(l => l.text), points: [`[[${verseUrl(v.ref)}|Qur'an ${v.ref}, Pickthall translation]]`] });
    for (const h of t.hadith) add({ page, url, heading: `${collectionName(h.collection)} ${h.number}`, body: [h.text], points: [`[[${hadithUrl(h)}|${gradeLine(h) ?? collectionName(h.collection)}]]`] });
  }
  for (const s of scholars) {
    const url = `/scholars/${s.slug}`, page = s.name;
    add({ page, url, heading: s.name, keys: `who was imam ${s.name} ${s.fullName} imam scholar biography life`, body: [s.summary], points: [`Born: ${s.born}`, `Died: ${s.died}`] });
    for (const t of [...s.contribution, ...s.whyTheyMatter]) add({ page, url, heading: s.name, body: [t] });
    add({ page, url, heading: `${s.name}: works`, body: [], points: s.works });
  }
  for (const s of sites) add({ page: "Holy Sites and Ziyarat", url: "/holy-sites", heading: s.name, body: [s.text] });
  add({ page: "Holy Sites and Ziyarat", url: "/holy-sites", heading: "Holy Sites and Ziyarat", body: [ZIYARAT_NOTE] });
  for (const m of mosques) add({ page: "Great mosques of the world", url: "/knowledge-hub#mosques", heading: `${m.name}, ${m.place}`, body: [m.note] });
  for (const h of HADITH_CARDS) add({ page: h.title, url: `/hadith/${h.slug}`, heading: h.title, body: [h.summary, h.matters], points: [`[[https://sunnah.com/bukhari:${h.n}|Sahih al-Bukhari ${h.n}]]`] });
  for (const s of surahs) add({ page: "Read the Qur'an", url: `/quran/${s.n}`, heading: `Surah ${s.name}`, keys: `${s.name.replace(/[^A-Za-z]/g, "")} ${s.name.replace(/^[A-Z][a-z]+-/, "")}`, body: [s.meaning, `Surah ${s.n} · ${s.verses} verses · ${s.type}`] });
  for (const r of RESOURCES) add({ page: "Help Resource Directory", url: "/help", heading: r.name, body: [r.offers, r.who], points: [`[[${r.url}|${r.name}]]`, ...(r.phone ? [r.phone] : [])] });
  add({ page: learning.title, url: "/learning/seeking-knowledge", heading: learning.title, body: [learning.quickAnswer] });
  for (const s of learning.sections as Array<{ id: string; heading: string; paragraphs: string[]; points?: string[] }>) add({ page: learning.title, url: `/learning/seeking-knowledge#${s.id}`, heading: s.heading, body: s.paragraphs, points: s.points });
  for (const f of learning.faqs) add({ page: learning.title, url: "/learning/seeking-knowledge", heading: f.q, body: [f.a] });
  return out;
}

/** Turns citation tokens into links. Nothing else in the text changes. */
const linked = (t: string, locale: Locale): Text => { const m = t.match(/^\[\[(\S+)\|(.+)\]\]$/); return m ? [{ url: m[1], label: m[2] }] : split(t, locale); };
export const show = (p: Passage, locale: Locale): Shown => ({ page: p.page, url: p.url, heading: p.heading, ruling: !!p.ruling, body: p.body.map(t => linked(t, locale)), points: (p.points ?? []).map(t => linked(t, locale)) });
