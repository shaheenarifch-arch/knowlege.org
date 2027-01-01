import { RAMADAN_START } from "./ramadan";

/** My Ramadan tracker: everything is kept in the visitor's own browser. Nothing is sent to Knowlege.org. */
export const TRACKER_YEAR = 1448;
export const TRACKER_KEY = `knowlege.ramadan.${TRACKER_YEAR}`;
export const PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Tarawih"] as const;
export const DEEDS = ["Gave charity, even a little", "Read my morning and evening du'as", "Called or visited family"] as const;
/** Where each of the 30 juz begins, [surah, verse] (Tanzil metadata, as used by AlQuran Cloud). */
export const JUZ: Array<[number, number]> = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];

/** fast: true = fasted, false = not fasted (to make up later), null = not marked. p: prayers, d: good deeds. */
export type Day = { fast: boolean | null; p: boolean[]; d: boolean[] };
export type Tracker = { days: Record<number, Day>; juz: boolean[]; madeUp: number; shift: -1 | 0 | 1; length: 29 | 30 };
export const emptyDay = (): Day => ({ fast: null, p: PRAYERS.map(() => false), d: DEEDS.map(() => false) });
export const emptyTracker = (): Tracker => ({ days: {}, juz: JUZ.map(() => false), madeUp: 0, shift: 0, length: 30 });

/** Reads saved or restored data. Anything missing or damaged becomes its empty value, so a bad file can never break the page. */
export function readTracker(raw: unknown): Tracker {
  const t = emptyTracker(), o = (raw ?? {}) as Partial<Record<keyof Tracker, unknown>>;
  if (typeof o !== "object") return t;
  if (o.days && typeof o.days === "object") for (let n = 1; n <= 30; n++) {
    const d = (o.days as Record<number, Partial<Day> | undefined>)[n];
    if (d && typeof d === "object") t.days[n] = { fast: d.fast === true || d.fast === false ? d.fast : null, p: PRAYERS.map((_, i) => d.p?.[i] === true), d: DEEDS.map((_, i) => d.d?.[i] === true) };
  }
  if (Array.isArray(o.juz)) t.juz = JUZ.map((_, i) => (o.juz as unknown[])[i] === true);
  if (o.shift === -1 || o.shift === 1) t.shift = o.shift;
  if (o.length === 29) t.length = 29;
  if (Number.isInteger(o.madeUp)) t.madeUp = Math.max(0, Math.min(owed(t), o.madeUp as number));
  return t;
}
/** Fasts to make up, before counting those already made up. */
export const owed = (t: Tracker) => Object.entries(t.days).filter(([n, d]) => Number(n) <= t.length && d.fast === false).length;
export const fasted = (t: Tracker) => Object.entries(t.days).filter(([n, d]) => Number(n) <= t.length && d.fast === true).length;

/** Date of day n (1 to 30) where the visitor lives. */
export function dateOf(n: number, shift: number) { const [y, m, d] = RAMADAN_START.split("-").map(Number); return new Date(y, m - 1, d + shift + n - 1); }
/** Today's day of Ramadan: 0 or less before it starts, above 30 after. */
export function dayOf(now: Date, shift: number) { return Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - dateOf(1, shift).getTime()) / 86400000) + 1; }
