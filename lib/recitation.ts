/**
 * Verse-by-verse recitation, streamed from Al Quran Cloud's free CDN (Islamic Network).
 * Terms: streaming and embedding for personal and educational use; reciters keep their rights. https://alquran.cloud/terms-and-conditions
 * To remove a reciter, delete his line here. Nothing else needs to change.
 */
export type Reciter = { id: string; name: string; ar: string; path: string;
  /** Word-by-word timing files exist in public/quran-timing/<id>/. Without them the whole verse is highlighted. */
  words?: boolean };
export const RECITERS: Reciter[] = [
  { id: "husary", name: "Mahmoud Khalil al-Husary", ar: "محمود خليل الحصري", path: "64/ar.husary", words: true },
  { id: "alafasy", name: "Mishary Rashid Alafasy", ar: "مشاري راشد العفاسي", path: "64/ar.alafasy", words: true },
  { id: "minshawi", name: "Muhammad Siddiq al-Minshawi", ar: "محمد صديق المنشاوي", path: "128/ar.minshawi", words: true },
  { id: "sudais", name: "Abdurrahman as-Sudais", ar: "عبد الرحمن السديس", path: "64/ar.abdurrahmaansudais", words: true },
  { id: "abdulbasit", name: "Abdul Basit Abdus-Samad", ar: "عبد الباسط عبد الصمد", path: "64/ar.abdulbasitmurattal", words: true },
];
/** verse: 1 to 6236, counted from the start of the Qur'an. Verse 1 is the Basmalah. */
export const verseAudio = (r: Reciter, verse: number) => `https://cdn.islamic.network/quran/audio/${r.path}/${verse}.mp3`;

/** One verse's timing: [first word, word after the last, start ms, end ms], words counted from 0 after any opening Basmalah. */
export type Span = [number, number, number, number];
/** The word being recited at `ms`: the last span that has started. -1 before the first one. */
export function spanAt(spans: Span[], ms: number): number {
  let lo = 0, hi = spans.length - 1, at = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (spans[mid][2] <= ms) { at = mid; lo = mid + 1; } else hi = mid - 1; }
  return at;
}

/** False when the recording's length (seconds) cannot belong to this timing; the whole verse is then highlighted instead. */
export const fits = (spans: Span[], length: number) => { const end = spans[spans.length - 1][3] / 1000; return !(length > 0) || (length > end - 0.3 && length < end + 5); };

export const LISTEN_KEY = "knowlege.listen.v1";
export type Listen = { reciter: string; speed: number; repeat: number; last?: { surah: number; n: number } };
export function loadListen(): Listen {
  const d: Listen = { reciter: RECITERS[0].id, speed: 1, repeat: 1 };
  try {
    const s = { ...d, ...JSON.parse(localStorage.getItem(LISTEN_KEY) ?? "{}") } as Listen;
    return RECITERS.some(r => r.id === s.reciter) ? s : { ...s, reciter: d.reciter };
  } catch { return d; }
}
export function saveListen(s: Listen) { try { localStorage.setItem(LISTEN_KEY, JSON.stringify(s)); } catch { /* storage blocked: choices just aren't kept */ } }
