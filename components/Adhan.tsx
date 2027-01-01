import Link from "next/link";
import { localHref, type Locale } from "../lib/i18n";
import { translator } from "../lib/i18n-server";
import { PlayAdhan } from "./PlayAdhan";
import { Rich } from "./Rich";

/** The complete call to prayer (adhan), with transliteration and meaning, for the home page. Opens with a tap. */
const LINES: Array<{ ar: string; tr: string; en: string; times: number; note?: string; falah?: boolean }> = [
  { ar: "اللَّهُ أَكْبَرُ", tr: "Allāhu akbar", en: "God is the Greatest", times: 4 },
  { ar: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ", tr: "Ashhadu an lā ilāha illā-llāh", en: "I bear witness that there is no god but God", times: 2 },
  { ar: "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ", tr: "Ashhadu anna Muḥammadan rasūlu-llāh", en: "I bear witness that Muhammad is the Messenger of God", times: 2 },
  { ar: "حَيَّ عَلَى الصَّلَاةِ", tr: "Ḥayya ʿala-ṣ-ṣalāh", en: "Come to prayer", times: 2 },
  { ar: "حَيَّ عَلَى الْفَلَاحِ", tr: "Ḥayya ʿala-l-falāḥ", en: "Come to success", times: 2, falah: true },
  { ar: "الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ", tr: "Aṣ-ṣalātu khayrun mina-n-nawm", en: "Prayer is better than sleep", times: 2, note: "Dawn (Fajr) prayer only" },
  { ar: "اللَّهُ أَكْبَرُ", tr: "Allāhu akbar", en: "God is the Greatest", times: 2 },
  { ar: "لَا إِلَٰهَ إِلَّا اللَّهُ", tr: "Lā ilāha illā-llāh", en: "There is no god but God", times: 1 },
];

export function Adhan({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale);
  const lh = (href: string) => localHref(locale, href);
  return <section className="adhan" aria-labelledby="adhan-h">
    <div className="adhanbox"><PlayAdhan />
    <details>
      <summary><h2 id="adhan-h">{t("The Adhan and its meaning")}</h2></summary>
      <div className="adhanhead">
        <p><Rich locale={locale} text={t("Called five times a day from mosques around the world since the time of the Prophet ﷺ, when Bilal ibn Rabah first called it in Madinah ([Sunan Abi Dawud 499](https://sunnah.com/abudawud:499)).")} /></p>
      </div>
      <ol className="adhanlines">
        {LINES.map((l, i) => <li key={i} className={l.falah ? "falah" : ""}>
          <span className="times" title={l.times === 1 ? t("Said once") : t("Said {n} times", { n: l.times })}>×{l.times}</span>
          <p className="ar" lang="ar" dir="rtl">{l.ar}</p>
          {locale === "en" && <p className="tr" lang="ar-Latn">{l.tr}</p>}
          {locale !== "ar" ? <p className="en">{t(l.en)}{l.note && <small> · {t(l.note)}</small>}</p> : l.note && <p className="en"><small>{t(l.note)}</small></p>}
          {l.falah && <Link className="falahlink" href={lh("/new-to-islam")}>{t("New to Islam? Walk the Path to Success")} {locale === "en" ? "→" : "←"}</Link>}
        </li>)}
      </ol>
      <p className="hint adhannote"><Rich locale={locale} text={t("The wording varies slightly between schools; see our [prayer guide](/knowledge-hub/salah).")} /></p>
    </details></div>
  </section>;
}
