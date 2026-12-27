import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMilestone, PATH_REVIEWED } from "../../lib/path";
import { plain } from "../../lib/library";
import { mosques } from "../../lib/mosques";
import { alternates, localHref, type Locale } from "../../lib/i18n";
import { milestonesIn, translator } from "../../lib/i18n-server";
import { Cited } from "../Cited";
import { Photo } from "../Photo";
import { Rich } from "../Rich";
import { AskBox, Checkpoint, FinishFeedback, StepBar, TrailMap } from "../PathClient";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";
const heroPhoto = mosques.find(m => m.name === "Sheikh Zayed Grand Mosque")!.photo;

const HUB_TITLE = "New to Islam? The Path to Success: A Guided Walkthrough";
const HUB_DESC = "A free, step-by-step introduction to Islam in 12 milestones: belief, the Prophet ﷺ, the Qur'an, the Shahadah, prayer, fasting, zakah, Hajj, character and daily life, with history, real examples, quick checkpoints and a place to ask questions.";
const FINISH_TITLE = "Finish Line: Your Questions and Feedback | New to Islam";
const FINISH_DESC = "You reached the end of the Path to Success. Tell us what helped, what is still unclear, and whether you would like help finding a mentor or a local mosque.";

export function pathMetadata(locale: Locale): Metadata {
  const t = translator(locale);
  return { title: t(HUB_TITLE), description: t(HUB_DESC), alternates: alternates(locale, "/new-to-islam") };
}
export function finishMetadata(locale: Locale): Metadata {
  const t = translator(locale);
  return { title: t(FINISH_TITLE), description: t(FINISH_DESC), alternates: alternates(locale, "/new-to-islam/finish") };
}
export function stepMetadata(locale: Locale, step: string): Metadata {
  const t = translator(locale), list = milestonesIn(locale), i = getMilestone(step), m = list[i];
  if (!m) return {};
  const description = `${m.short}. ${t("New to Islam: the Path to Success, milestone {i} of {n}.", { i, n: list.length - 1 })} ${plain(m.falah, locale)}`;
  return {
    title: `${m.title} | ${t("New to Islam")}`, description, alternates: alternates(locale, `/new-to-islam/${m.slug}`),
    openGraph: { url: "./", title: m.title, description, type: "article", images: [{ url: m.photo.src, width: m.photo.width, height: m.photo.height, alt: m.photo.alt }] },
  };
}

/** /new-to-islam */
export function PathHubView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale), milestones = milestonesIn(locale);
  const base = `${SITE}${localHref(locale, "/new-to-islam")}`;
  const items = milestones.map(m => ({ slug: m.slug, title: m.title, short: m.short }));
  const schema = {
    "@context": "https://schema.org", "@type": "Course", name: t("The Path to Success: New to Islam"),
    description: t(HUB_DESC), url: base, inLanguage: locale, isAccessibleForFree: true,
    provider: { "@type": "Organization", name: "Knowlege.org", url: SITE }, dateModified: PATH_REVIEWED,
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "PT3H" },
    syllabusSections: milestones.map((m, i) => ({ "@type": "Syllabus", name: `${i}. ${m.title}`, description: m.short, url: `${base}/${m.slug}` })),
  };
  return <main className="shell page pathhub">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <span className="tag">{t("New to Islam")}</span>
    <h1 className="pathtitle">{t("The Path to Success")}</h1>
    <p className="lead">{t("A guided walkthrough of Islam in twelve milestones. Each one tells a piece of history, shows a practice, names a value and gives a real example, then ends with a short checkpoint. Go at your own pace.")}</p>

    <section className="falahcall" aria-labelledby="falah">
      <p className="ar" lang="ar" dir="rtl">حَيَّ عَلَى الْفَلَاحِ</p>
      <h2 id="falah">{t("\"Hayya 'ala al-falah\": Come to success")}</h2>
      <p><Rich locale={locale} text={t("Five times a day, from mosques all over the world, the call to prayer (adhan) says these words. In Islam, success (falah) means a good life now and a good ending with God. The Qur'an begins one of its chapters with it: \"Successful indeed are the believers\" ([Qur'an 23:1](https://quran.com/23/1)). This path is built around that call.")} /></p>
    </section>

    <TrailMap items={items} />

    <section className="howitworks" aria-labelledby="how">
      <h2 id="how">{t("How each milestone works")}</h2>
      <ol className="five">
        <li><b>{t("The Story")}</b>{t("A short piece of history.")}</li>
        <li><b>{t("The Practice")}</b>{t("What Muslims actually do.")}</li>
        <li><b>{t("The Value")}</b>{t("What it builds in a person.")}</li>
        <li><b>{t("Real Example")}</b>{t("From the Prophet ﷺ, his companions or everyday life.")}</li>
        <li><b>{t("Checkpoint")}</b>{t("Two or three quick questions, then on to the next milestone.")}</li>
      </ol>
      <p className="hint">{t("Every milestone has a box for your questions and comments, and the Finish Line asks for your feedback. Sources are linked so you can check them: Qur'an references open on Quran.com and hadith on Sunnah.com.")}</p>
    </section>

    <Photo locale={locale} photo={{ ...heroPhoto, alt: t(heroPhoto.alt) }} />

    <div className="notice" style={{ marginTop: 28 }}>
      <Rich locale={locale} text={t("This path is for learning and is written by Knowlege.org Editorial. Where the four Sunni schools agree, we say so first; differences are under \"More detail\". It is not a personal religious ruling (fatwa). For your own situation, speak to a local imam or see the [Help Center](/help). Questions about this page: [Contact us](/contact).")} />
    </div>
  </main>;
}

/** /new-to-islam/[step] */
export function PathStepView({ step, locale = "en" }: { step: string; locale?: Locale }) {
  const t = translator(locale), milestones = milestonesIn(locale);
  const lh = (href: string) => localHref(locale, href);
  const fwd = locale === "en" ? "→" : "←", back = locale === "en" ? "←" : "→", sep = locale === "en" ? "›" : "‹";
  const i = getMilestone(step);
  if (i < 0) notFound();
  const m = milestones[i], prev = milestones[i - 1], next = milestones[i + 1];
  const items = milestones.map(x => ({ slug: x.slug, title: x.title, short: x.short }));
  const base = `${SITE}${lh("/new-to-islam")}`, url = `${base}/${m.slug}`;
  const c = (text: string) => <Cited text={text} locale={locale} />;
  const schema = [
    { "@context": "https://schema.org", "@type": "LearningResource", name: m.title, description: m.short, url, image: m.photo.src,
      learningResourceType: "lesson", isAccessibleForFree: true, dateModified: PATH_REVIEWED, inLanguage: locale,
      isPartOf: { "@type": "Course", name: t("The Path to Success: New to Islam"), url: base },
      author: { "@type": "Organization", name: "Knowlege.org Editorial", url: `${SITE}/about` } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: t("Home"), item: `${SITE}${locale === "en" ? "" : lh("/")}` },
      { "@type": "ListItem", position: 2, name: t("New to Islam"), item: base },
      { "@type": "ListItem", position: 3, name: m.title, item: url }] },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: locale, mainEntity: m.quiz.map(q => ({ "@type": "Question", name: q.q,
      acceptedAnswer: { "@type": "Answer", text: `${q.options[q.answer]}. ${plain(q.why, locale)}` } })) },
  ];
  return <>
    <StepBar items={items} current={i} />
    <main className="shell page pathstep">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="crumbs"><Link href={lh("/")}>{t("Home")}</Link> {sep} <Link href={lh("/new-to-islam")}>{t("New to Islam")}</Link> {sep} {t("Milestone {i}", { i })}</div>
      <span className="tag">{t("Milestone {i} of {n}", { i, n: milestones.length - 1 })}</span>
      <h1>{m.title}</h1>
      <p className="falahline"><span aria-hidden>✦</span> {c(m.falah)}</p>
      <Photo photo={m.photo} priority locale={locale} />

      <section className="block b1"><h2><span>1</span> {t("The Story")}</h2>{m.story.map((p, k) => <p key={k}>{c(p)}</p>)}</section>

      <section className="block b2"><h2><span>2</span> {t("The Practice")}</h2>
        {m.practice.map((p, k) => <p key={k}>{c(p)}</p>)}
        {m.points && <ul>{m.points.map((p, k) => <li key={k}>{c(p)}</li>)}</ul>}
      </section>

      <section className="block b3"><h2><span>3</span> {t("The Value")}</h2><p>{c(m.value)}</p></section>

      <section className="block b4"><h2><span>4</span> {t("Real Example")}: {m.example.title}</h2><p>{c(m.example.text)}</p></section>

      <blockquote className="keyverse">{c(m.key)}</blockquote>

      {m.detail && <details className="more"><summary>{t("More detail: what the four schools say")}</summary><p>{c(m.detail)}</p></details>}

      <section className="golinks" aria-labelledby="go">
        <h2 id="go">{t("Go deeper")}</h2>
        <ul>{m.links.map(l => <li key={l.href}><Link href={lh(l.href)}>{l.title} {fwd}</Link></li>)}</ul>
      </section>

      <Checkpoint slug={m.slug} quiz={m.quiz}
        nextHref={lh(next ? `/new-to-islam/${next.slug}` : "/new-to-islam/finish")}
        nextLabel={next ? `${t("Milestone {i}", { i: i + 1 })}: ${next.title}` : t("Finish Line")} />

      <AskBox step={m.slug} title={m.title} />

      <nav className="pager" aria-label={t("Milestone navigation")}>
        {prev ? <Link className="btn" href={lh(`/new-to-islam/${prev.slug}`)}>{back} {prev.title}</Link> : <Link className="btn" href={lh("/new-to-islam")}>{back} {t("Path overview")}</Link>}
        {next ? <Link className="btn" href={lh(`/new-to-islam/${next.slug}`)}>{next.title} {fwd}</Link> : <Link className="btn" href={lh("/new-to-islam/finish")}>{t("Finish Line")} {fwd}</Link>}
      </nav>

      <p className="hint small"><Rich locale={locale} text={t("Sources open on Quran.com and Sunnah.com. Written by Knowlege.org Editorial, last reviewed {date}. This is learning material, not a fatwa. [Report a correction](/contact).", { date: PATH_REVIEWED })} /></p>
    </main>
  </>;
}

/** /new-to-islam/finish */
export function PathFinishView({ locale = "en" }: { locale?: Locale }) {
  const t = translator(locale), sep = locale === "en" ? "›" : "‹";
  return <main className="shell page pathstep finish">
    <div className="crumbs"><Link href={localHref(locale, "/")}>{t("Home")}</Link> {sep} <Link href={localHref(locale, "/new-to-islam")}>{t("New to Islam")}</Link> {sep} {t("Finish Line")}</div>
    <span className="tag">{t("Finish Line")}</span>
    <h1>{t("You walked the Path to Success")}</h1>
    <p className="bigthanks"><span aria-hidden="true">🤲</span> {t("Thank you so much for taking this journey")}</p>
    <p className="lead">{t("Whether you are a new Muslim, thinking about Islam, or simply curious, your answers help us make the path clearer for the next person.")}</p>
    <FinishFeedback />
    <div className="notice" style={{ marginTop: 28 }}>
      <Rich locale={locale} text={t("Need to talk to someone now? The [Help Center](/help) lists support services, and most local mosques welcome visitors and have new-Muslim classes. You can also [contact us](/contact) directly. [Back to the path overview](/new-to-islam).")} />
    </div>
  </main>;
}
