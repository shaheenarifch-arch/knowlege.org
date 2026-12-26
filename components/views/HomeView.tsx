import Link from "next/link";
import { modules } from "../../lib/catalog";
import { localHref, type Locale } from "../../lib/i18n";
import { translator } from "../../lib/i18n-server";
import { Adhan } from "../Adhan";
import { PrayerTimes } from "../PrayerTimes";
import { QuranTV } from "../QuranTV";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";

/** Home page in any language (app/page.tsx and app/[locale]/page.tsx). */
export function HomeView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale);
  const lh = (href: string) => localHref(locale, href);
  const arrow = locale === "en" ? "→" : "←";
  const schema = [
    { "@context": "https://schema.org", "@type": "WebSite", name: "Knowlege.org", url: `${SITE}${localHref(locale, "/")}`, inLanguage: locale, description: t("Read the Qur'an and hadith, research with cited sources, and find verified charity and help resources — free and source-transparent.") },
    { "@context": "https://schema.org", "@type": "Organization", name: "Knowlege.org", url: SITE, logo: `${SITE}/icon.svg` },
  ];
  return <main className="home">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <section className="hero"><div className="shell">
      <div className="eyebrow">{t("Knowledge for Mankind")}</div>
      <h1>{t("Serving the Humanity")}</h1>
      <p>{t("Qur'anic learning, research, ethical reflection, charity and practical service in one source-transparent platform.")}</p>
      <div className="actions"><Link className="btn primary" href={lh("/research")}>{t("Open Research Desk")}</Link><Link className="btn" href={lh("/charity")}>{t("Serve Communities")}</Link></div>
      <div className="heroverse">
        <p className="iqra" lang="ar" dir="rtl">اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ</p>
        {locale === "en" && <p><em>Iqra bismi rabbika alladhi khalaq</em></p>}
        {locale !== "ar" && <p className="iqrameaning">{t("Read in the name of your Lord who created")}</p>}
        <p>{t("The first verse revealed to the Prophet Muhammad ﷺ, brought by the angel Jibril (Gabriel)")} · <a href="https://quran.com/96/1" target="_blank" rel="noopener noreferrer">{t("Qur'an 96:1")}</a> · <a href="https://sunnah.com/bukhari:3" target="_blank" rel="noopener noreferrer">{t("Sahih al-Bukhari 3")}</a></p>
      </div>
      <figure className="heroimg"><img src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=1600&q=80&auto=format&fit=crop" alt={t("The Holy Qur'an with an ornate gold cover resting on sand in warm sunlight")} width="1600" height="1067" /></figure>
    </div></section>
    <section className="guidance"><div className="shell">
      <div className="gstats"><Link href="/quran" className="gstat"><strong>114</strong><span>{t("Surahs")}</span></Link><Link href="/quran" className="gstat"><strong>6,236</strong><span>{t("Verses")}</span></Link></div>
      <h2>{t("From these 114 surahs, we seek guidance")}</h2>
      <blockquote><p>{t("“Lo! this Qur'an guideth unto that which is straightest…”")}</p><cite><a href="https://quran.com/17/9" target="_blank" rel="noopener noreferrer">{t("Qur'an 17:9")}</a>{t(", Pickthall translation")}</cite></blockquote>
      <div className="actions"><Link className="btn primary" href="/quran">{t("Read the Qur'an")}</Link><Link className="btn" href="/research">{t("Search a word")}</Link></div>
    </div></section>
    <section className="newcta"><div className="shell newctain">
      <div><span className="tag">{t("Ramadan 2027")}</span><h2>{t("Sehri and iftar times for your city")}</h2><p>{t("Expected to begin on Monday 8 February 2027, depending on the moon.")}</p></div>
      <Link className="btn primary" href="/ramadan">{t("See the Ramadan timetable")} {arrow}</Link>
    </div></section>
    <QuranTV />
    <section className="newcta"><div className="shell newctain">
      <div><span className="tag">{t("New to Islam?")}</span><h2>{t("Start the Path to Success")}</h2><p>{t("A guided walkthrough in 12 milestones: history, practice, values and real examples, with a progress bar and a place to ask your questions.")}</p></div>
      <Link className="btn primary" href={lh("/new-to-islam")}>{t("Begin the walkthrough")} {arrow}</Link>
    </div></section>
    <Adhan locale={locale} />
    <section className="ptsec" id="prayer-times"><div className="shell"><PrayerTimes compact /></div></section>
    <section className="section"><div className="shell">
      <h2><span className="c1">{t("Read.")}</span> <span className="c2">{t("Learn.")}</span> <span className="c3">{t("Research.")}</span> <span className="c4">{t("Serve.")}</span></h2>
      <p className="lead">{t("Core scripture, source search and learning remain free.")}</p>
      <div className="grid">{modules.map(m => <Link href={lh(`/${m.slug}`)} className="card" key={m.slug}><h3>{t(m.title)}</h3><p>{t(m.description)}</p></Link>)}</div>
    </div></section>
  </main>;
}
