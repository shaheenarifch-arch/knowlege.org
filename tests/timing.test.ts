/** Every word-timing file must match the Qur'an text on the site. Run: npx tsx tests/timing.test.ts */
import { readFileSync } from "node:fs";
import assert from "node:assert";
import { RECITERS, spanAt, type Span } from "../lib/recitation";
const letter = /\p{Lo}/u;
for (const r of RECITERS.filter(r => r.words)) {
  let verses = 0, words = 0;
  for (let s = 1; s <= 114; s++) {
    const text: string[] = JSON.parse(readFileSync(`content/quran/${s}.json`, "utf8")).ar;
    const data: Record<string, Span[]> = JSON.parse(readFileSync(`public/quran-timing/${r.id}/${s}.json`, "utf8"));
    for (const [n, spans] of Object.entries(data)) {
      const where = `${r.id} ${s}:${n}`; let w = text[Number(n) - 1].split(" ");
      if (n === "1" && s !== 1 && s !== 9) { assert.equal(w.slice(0, 4).join(" ").normalize("NFD").replace(/[^\p{Lo} ]/gu, "").replace(/ٱ/g, "ا"), "بسم الله الرحمن الرحيم", where); w = w.slice(4); }
      const lit = spans.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i));
      assert.equal(new Set(lit).size, lit.length, where);
      w.forEach((x, i) => { if (letter.test(x)) assert(lit.includes(i), `${where} word ${i}`); });
      assert(Math.max(...lit) < w.length, where);
      spans.forEach((z, i) => { assert(z[3] > z[2] && letter.test(w.slice(z[0], z[1]).join("")), where); if (i) { assert(z[2] >= spans[i - 1][3] - 1, where); assert(z[2] - spans[i - 1][3] <= (r.id === "husary" ? 2500 : 2000), `${where} repeated phrase`); } assert.equal(spanAt(spans, (z[2] + z[3]) / 2), i, where); });
      verses++; words += lit.length;
    }
  }
  console.log(r.id, verses, "verses", words, "words: all match");
}
