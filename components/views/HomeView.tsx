import Link from "next/link";
import "../../app/home.css";
import { NABAWI } from "../../lib/mosques";
import { localHref, type Locale } from "../../lib/i18n";
import { milestonesIn, translator } from "../../lib/i18n-server";
import { Adhan } from "../Adhan";
import { PrayerTimes } from "../PrayerTimes";
import { QuranTV } from "../QuranTV";
import { RamadanCounter } from "../RamadanCounter";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";

const LEARN = [
  ["/quran", "The Qur'an", "All 114 surahs, with translation"],
  ["/hadith", "Hadith", "Each one linked to its source"],
  ["/research", "Research Desk", "Search a word across the sources"],
  ["/blog", "Reflections", "Short reads for daily life"],
] as const;
/** Finished Knowledge Hub topics only. Add a topic here when its guide is published. */
const GUIDES = [
  ["/knowledge-hub/salah", "Prayer"], ["/knowledge-hub/purity", "Purity"], ["/knowledge-hub/fasting", "Fasting"], ["/knowledge-hub/zakah", "Zakah"],
  ["/knowledge-hub/hajj-umrah", "Hajj and Umrah"], ["/knowledge-hub/marriage", "Marriage"], ["/knowledge-hub/halal-haram", "Halal and Haram"], ["/knowledge-hub", "All topics"],
] as const;

/** Home page in any language (app/page.tsx and app/[locale]/page.tsx). Styles: app/home.css */
export function HomeView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale);
  const lh = (href: string) => localHref(locale, href);
  // Steps 1 to 10 of the Path to Success (0 is the welcome, 11 the finish), with the short part of each title.
  const steps = milestonesIn(locale).slice(1, 11).map(m => ({ slug: m.slug, name: m.title.split(/[:(]/)[0].trim() }));
  const schema = [
    { "@context": "https://schema.org", "@type": "WebSite", name: "Knowlege.org", url: `${SITE}${localHref(locale, "/")}`, inLanguage: locale, description: t("Read the Qur'an and hadith, research with cited sources, and find verified charity and help resources — free and source-transparent.") },
    { "@context": "https://schema.org", "@type": "Organization", name: "Knowlege.org", url: SITE, logo: `${SITE}/icon.svg` },
  ];
  return <main className="home">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <section className="hm-hero"><div className="hm-shell hm-two">
      <div>
        <p className="hm-tagline">{t("Knowledge for Mankind")}</p>
        <h1>{t("Serving the Humanity")}</h1>
        <p className="hm-intro">{t("Read the Qur'an, learn your prayer and check every answer at its source.")}</p>
        <div className="hm-btns">
          <Link className="hm-btn mint" href="/quran">{t("Read the Qur'an")}</Link>
          <Link className="hm-btn line" href={lh("/new-to-islam")}>{t("New to Islam? Start here")}</Link>
        </div>
      </div>
      <div className="hm-verse">
        <p className="hm-iqra" lang="ar" dir="rtl">اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ</p>
        <p>{locale !== "ar" && <>{t("Read in the name of your Lord who created")} · </>}<a href="https://quran.com/96/1" target="_blank" rel="noopener noreferrer">{t("Qur'an 96:1")}</a></p>
        <img src="https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=1200&q=80&auto=format&fit=crop" alt={t("The Holy Qur'an with an ornate gold cover resting on sand in warm sunlight")} width="1200" height="800" fetchPriority="high" />
      </div>
    </div></section>

    <section className="hm-shell hm-prayer" id="prayer-times"><PrayerTimes compact /></section>
    <RamadanCounter />

    <section className="hm-shell hm-two hm-gap">
      <div>
        <h2>{t("Read and learn")}</h2>
        {LEARN.map(([href, name, line]) => <Link className="hm-row" href={href} key={href}>
          <span><b>{t(name)}</b><small>{t(line)}</small></span>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </Link>)}
      </div>
      <div>
        <h2>{t("Find a guide")}</h2>
        <div className="hm-guides">{GUIDES.map(([href, name]) => <Link href={lh(href)} key={href}>{t(name)}</Link>)}</div>
      </div>
    </section>

    <QuranTV />

    <section className="hm-shell hm-gap" aria-labelledby="hm-new"><div className="hm-new">
      <div>
        <img src={NABAWI.src} alt={t(NABAWI.alt)} width={NABAWI.width} height={NABAWI.height} loading="lazy" decoding="async" />
        <div className="hm-newtext">
          <h2 id="hm-new">{t("New to Islam?")}</h2>
          <p>{t("Walk through steps 1 to 10, at your own pace.")}</p>
          <Link className="hm-btn mint" href={lh("/new-to-islam")}>{t("Begin the walkthrough")}</Link>
        </div>
      </div>
      <ol>{steps.map((s, i) => <li key={s.slug}><Link href={lh(`/new-to-islam/${s.slug}`)}><span>{i + 1}</span>{s.name}</Link></li>)}</ol>
    </div></section>

    <Adhan locale={locale} />
  </main>;
}
