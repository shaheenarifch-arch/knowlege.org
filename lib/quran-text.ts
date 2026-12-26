import { readFile } from "node:fs/promises";
import path from "node:path";

/** Arabic (Uthmani, Tanzil) and English (Pickthall) verses of one surah, verse 1 first.
 *  Copied verbatim from AlQuran Cloud's quran-uthmani and en.pickthall editions and checked against them
 *  surah by surah (Dec 2026). Do not edit content/quran by hand. Read at build time only: the pages are prebuilt. */
export async function surahText(n: number): Promise<{ ar: string[]; en: string[] }> {
  return JSON.parse(await readFile(path.join(process.cwd(), "content", "quran", `${n}.json`), "utf8"));
}
