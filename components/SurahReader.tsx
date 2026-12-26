import { surahText } from "../lib/quran-text";

/** All verses of one surah. Built into the page, so it opens at once and search engines can read it. */
export async function SurahReader({ surah }: { surah: number }) {
  const { ar, en } = await surahText(surah);
  return <ol className="ayahs" aria-label="Verses">
    {ar.map((text, i) => { const n = i + 1; return <li className="row" key={n} id={`a${n}`}>
      <p className="ayahno"><a href={`#a${n}`} aria-label={`Link to verse ${surah}:${n}`}>{surah}:{n}</a></p>
      <p className="ar" lang="ar" dir="rtl">{text}</p>
      <p lang="en">{en[i]}</p>
      <p className="help"><a href={`https://quran.com/${surah}/${n}`} target="_blank" rel="noopener noreferrer">Read on Quran.com</a></p>
    </li>; })}
  </ol>;
}
