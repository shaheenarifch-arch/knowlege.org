import type { Passage } from "./passages";

/** Word search over the passages (BM25). Works without any AI; the AI only picks among its best results. */
const STOP = new Set(("a an and any are as at be been but by can could did do does for from had has have he her him his how i if in is it its just me my of on or our she should so some tell than that the their them there they this to up us was we were what when where which who why will with would you your about after islam islamic muslim muslims say says mean means explain please know give show want need get perform "
  + "کیا ہے ہیں کا کی کے کو میں سے پر اور یہ وہ کہ جو نے تو بھی ہو ہوتا ہوتی کرنا کریں کب کیسے کون مجھے ما هو هي في من على إلى عن هل متى كيف و أن التي الذي هذا هذه").split(" "));
const SAME: Record<string, string> = { sawm: "fast", siyam: "fast", roza: "fast", rozay: "fast", salah: "prayer", salat: "prayer", namaz: "prayer", pray: "prayer", zakat: "zakah", alms: "zakah", wudhu: "wudu", ablution: "wudu", sehri: "suhur", sahur: "suhur", sehr: "suhur", nikah: "marriage", marry: "marriage", married: "marriage", wedding: "marriage", ramadhan: "ramadan", ramzan: "ramadan", quran: "qur'an", koran: "qur'an", qibla: "qiblah", kaaba: "ka'bah", kaba: "ka'bah", mecca: "makkah", medina: "madinah", muhammed: "muhammad", mohammad: "muhammad", mohammed: "muhammad", jumma: "jumuah", jummah: "jumuah", friday: "jumuah", tooth: "teeth", brushing: "teeth", trip: "travel", traveller: "travel", traveler: "travel", journey: "travel", pregnancy: "pregnant", nursing: "breastfeeding", sick: "ill", illness: "ill", sickness: "ill", convert: "shahadah", revert: "shahadah", interest: "riba", pork: "pig", meat: "meat", dowry: "mahr", mehr: "mahr", bath: "ghusl", shower: "ghusl", period: "menstruation", menstruating: "menstruation", mosque: "mosque", masjid: "mosque" };
const stem = (w: string) => /[a-z]/.test(w) ? w.replace(/'s$/, "").replace(/(?<=\w{3})ies$/, "y").replace(/(?<=\w{3}[^s])s$/, "").replace(/(?<=\w{4})(?:ing|ed)$/, "").replace(/(?<=\w{3})e$/, "") : w.replace(/^(?:وال|بال|لل|ال)(?=.{3})/, "");
const plain = (t: string) => t.toLowerCase().replace(/\[[^\]]*\]/g, " ").replace(/[\u2018\u2019ʿʾ`]/g, "'").normalize("NFC").replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ہ");
export function words(t: string): string[] {
  const s = plain(t);
  return (s.match(/[a-z0-9][a-z0-9']*|[\u0620-\u06ff]{2,}/g) ?? []).map(w => w.replace(/'+$/, "")).filter(w => !STOP.has(w)).map(w => stem(SAME[w] ?? SAME[stem(w)] ?? w));
}

export interface Index { list: Passage[]; tf: Array<Map<string, number>>; len: number[]; df: Map<string, number>; avg: number }
export function buildIndex(list: Passage[]): Index {
  const df = new Map<string, number>(), tf: Index["tf"] = [], len: number[] = [];
  for (const p of list) {
    const h = [...words(p.heading), ...words(p.keys ?? "")], w = [...h, ...h, ...h, ...words(p.page), ...words(p.body.join(" ")), ...words((p.points ?? []).join(" "))];
    const m = new Map<string, number>();
    for (const x of w) m.set(x, (m.get(x) ?? 0) + 1);
    for (const x of m.keys()) df.set(x, (df.get(x) ?? 0) + 1);
    tf.push(m); len.push(w.length);
  }
  return { list, tf, len, df, avg: len.reduce((a, b) => a + b, 0) / Math.max(1, len.length) };
}

export interface Hit { p: Passage; score: number; cover: number }
/** cover: how much of the question's meaning (0 to 1) the passage's words account for. */
export function search(ix: Index, question: string, max = 10): Hit[] {
  const q = [...new Set(words(question))], N = ix.list.length;
  if (!q.length) return [];
  const idf = (w: string) => { const d = ix.df.get(w) ?? 0; return Math.log(1 + (N - d + 0.5) / (d + 0.5)); };
  const total = q.reduce((a, w) => a + idf(w), 0);
  return ix.list.map((p, i) => {
    let score = 0, got = 0;
    for (const w of q) { const f = ix.tf[i].get(w); if (f) { got += idf(w); score += idf(w) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * ix.len[i] / ix.avg)); } }
    return { p, score: score * (0.4 + 0.6 * got / total), cover: got / total };
  }).filter(h => h.score > 0).sort((a, b) => b.score - a.score).slice(0, max);
}

/** Very common how-to questions, worded plainly, and the passages that answer them. These skip the AI. */
const pray = ["/new-to-islam/purity-and-prayer"], shahadah = ["/new-to-islam/shahadah"];
const COMMON: Array<{ en?: RegExp; same: string[]; urls: string[] }> = [
  { en: /^(?:how (?:do|can|should) (?:i|we|you|muslims)|how to|teach me (?:how )?to) (?:pray|(?:perform|offer|do|read) (?:salah|salat|namaz|(?:the )?prayers?))(?: in islam)?$/, same: ["نماز کیسے پڑھیں", "نماز کیسے پڑھتے ہیں", "نماز کیسے پڑھوں", "نماز کا طریقہ", "نماز کا طریقہ کیا ہے", "كيف أصلي", "كيف نصلي", "كيف تكون الصلاة", "كيفية الصلاة"], urls: ["/knowledge-hub/salah#s4", ...pray] },
  { same: ["وضو کیسے کریں", "وضو کیسے کرتے ہیں", "وضو کا طریقہ", "وضو کا طریقہ کیا ہے", "كيف أتوضأ", "كيف نتوضأ", "كيفية الوضوء"], urls: pray },
  { en: /^how (?:do|can) (?:i|you|someone|a person) (?:become (?:a )?muslim|convert to islam|accept islam|take (?:the )?shahadah?)$|^how to (?:become (?:a )?muslim|convert to islam)$/, same: ["مسلمان کیسے بنیں", "مسلمان کیسے ہوں", "میں مسلمان کیسے بنوں", "اسلام کیسے قبول کریں", "كيف أصبح مسلما", "كيف أدخل الإسلام", "كيف أدخل في الإسلام", "كيف أسلم"], urls: shahadah },
  { en: /^(?:how (?:do|can|should) (?:i|we|you|muslims)|how to|teach me (?:how )?to|what are the steps (?:of|for|in)|steps (?:of|for)) (?:(?:perform|do|make|complete) )?(?:an? |the )?(?:umrah|umra|umrah pilgrimage)(?: step by step)?$/, same: [], urls: ["/knowledge-hub/hajj-umrah/how-to-perform-umrah#s0"] },
  { en: /^(?:how (?:do|can|should) (?:i|we|you|muslims)|how to|teach me (?:how )?to|what are the steps (?:of|for|in)|steps (?:of|for)) (?:(?:perform|do|make|complete) )?(?:the )?(?:hajj|haj)(?: step by step| day by day)?$/, same: [], urls: ["/knowledge-hub/hajj-umrah/hajj-day-by-day#s0"] },
];
const exact = (t: string) => plain(t).replace(/[^a-z0-9\u0620-\u06d3 ]+/g, " ").replace(/\s+/g, " ").trim();
/** The practical passages (the ones with a list of steps) for a common question, or none. */
export function common(ix: Index, question: string): Hit[] {
  const q = exact(question), c = COMMON.find(x => x.en?.test(q) || x.same.some(s => exact(s) === q));
  return c ? c.urls.flatMap(u => ix.list.filter(p => p.url.replace(/^\/(?:ur|ar)(?=\/)/, "") === u && p.points?.length).slice(0, 1)).map(p => ({ p, score: 1, cover: 1 })) : [];
}
