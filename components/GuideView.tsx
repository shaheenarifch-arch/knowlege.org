import Link from "next/link";
import { references, plain, AUTHOR, REVIEWER, reviewedOn, DISCLAIMER, type Guide } from "../lib/library";
import { Cited } from "./Cited";
import { Photo } from "./Photo";
import { Rich } from "./Rich";
import { mosqueFor } from "../lib/mosques";
import { localHref, type Locale } from "../lib/i18n";
import { translator } from "../lib/i18n-server";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";
const SCHOOLS = [["hanafi", "Hanafi"], ["maliki", "Maliki"], ["shafii", "Shafi'i"], ["hanbali", "Hanbali"]] as const;

export interface Crumb { name: string; path: string }
export interface CardLink { href: string; title: string; blurb: string }

/**
 * Shared layout for Knowledge Hub guides: topic pages (/knowledge-hub/[topic])
 * and sub-guides (/knowledge-hub/[topic]/[sub]) render through this component.
 */
export function GuideView({ g, path, crumbs, mosqueSlug, inTopic, parent, siblings, related, locale = "en" }: {
  g: Guide;
  path: string;                                  // e.g. /knowledge-hub/salah/jumuah
  crumbs: Crumb[];                               // between "Knowledge Hub" and this page
  mosqueSlug: string;
  inTopic?: { title: string; items: CardLink[] }; // topic page: its sub-guides
  parent?: { title: string; href: string };      // sub page: parent topic
  siblings?: CardLink[];                         // sub page: other sub-guides of the topic
  related?: CardLink[];
  locale?: Locale;
}) {
  const t = translator(locale), lh = (href: string) => localHref(locale, href);
  const sep = locale === "en" ? "›" : "‹", back = locale === "en" ? "←" : "→";
  const refs = references(g, locale);
  const url = `${SITE}${lh(path)}`;
  const trail = [{ name: t("Home"), item: locale === "en" ? SITE : `${SITE}${lh("/")}` }, { name: t("Knowledge Hub"), item: `${SITE}/knowledge-hub` },
    ...crumbs.map(c => ({ name: c.name, item: `${SITE}${lh(c.path)}` })), { name: g.title, item: url }];
  const schema = [
    { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.summary, image: g.photo.src, url, inLanguage: locale,
      author: { "@type": "Organization", name: AUTHOR, url: `${SITE}/about` }, publisher: { "@type": "Organization", name: "Knowlege.org", url: SITE },
      dateModified: reviewedOn(g.slug), citation: refs.map(r => r.url) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a, locale) } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: t.item })) },
  ];
  const m = mosqueFor(mosqueSlug);
  return <main className="shell page guide">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <nav className="crumbs" aria-label={t("Breadcrumb")}><Link href={lh("/")}>{t("Home")}</Link> {sep} <Link href="/knowledge-hub">{t("Knowledge Hub")}</Link> {sep} {crumbs.map(c => <span key={c.path}><Link href={lh(c.path)}>{c.name}</Link> {sep} </span>)}<span>{g.title}</span></nav>
    <span className="tag">{t("Knowledge Hub guide")}</span>
    <h1>{g.title}</h1>
    <p className="lead">{g.summary}</p>
    {g.cta && <p><Link className="btn primary" href={lh(g.cta.href)}>{g.cta.label} {locale === "en" ? "→" : "←"}</Link></p>}
    {parent && <p className="meta partof"><Rich locale={locale} text={t("Part of the [{title}]({href}) guide.", { title: parent.title, href: parent.href })} /></p>}
    <p className="meta">{t("Written by {author} · Reviewed by {reviewer} · Last reviewed {date}", { author: AUTHOR, reviewer: REVIEWER, date: new Date(reviewedOn(g.slug)).toLocaleDateString(locale === "en" ? "en-GB" : `${locale}-u-ca-gregory-nu-latn`, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) })}</p>
    <Photo photo={g.photo} priority locale={locale} />

    {g.box && <aside className="notice guidebox" id="dates">
      <h2>{g.box.title}</h2>
      {g.box.paragraphs.map((x, i) => <p key={i}>{x}</p>)}
      <p><a href={g.box.link.url} target="_blank" rel="noopener noreferrer">{g.box.link.label} ↗</a></p>
    </aside>}

    <nav className="toc" aria-label={t("On this page")}>
      <strong>{t("On this page")}</strong>
      <ol>
        {g.agreed.map((s, i) => <li key={i}><a href={`#s${i}`}>{s.heading}</a></li>)}
        <li><a href="#questions">{t("Common questions")}</a></li>
        <li><a href="#detail">{t("More detail and references")}</a></li>
        {inTopic && inTopic.items.length > 0 && <li><a href="#in-this-topic">{t("In this topic")}</a></li>}
      </ol>
    </nav>

    <div className="notice agreed-note">{t("The sections below cover what the Hanafi, Maliki, Shafi'i and Hanbali schools")} <strong>{t("agree on")}</strong><Rich locale={locale} text={t(". Where they differ, see [More detail and references](#detail).")} /></div>

    <article>
      {g.agreed.map((s, i) => <section className="section prose" id={`s${i}`} key={i}>
        <h2>{s.heading}</h2>
        {s.paragraphs.map((x, j) => <p key={j}><Cited text={x} locale={locale} /></p>)}
        {s.points && <ul>{s.points.map((x, j) => <li key={j}><Cited text={x} locale={locale} /></li>)}</ul>}
      </section>)}

      <section className="section prose" id="questions">
        <h2>{t("Common questions")}</h2>
        {g.faqs.map((f, i) => <details className="faq" key={i} open={i === 0}>
          <summary>{f.q}</summary>
          <p><Cited text={f.a} locale={locale} /></p>
        </details>)}
      </section>

      <section className="section" id="detail">
        <h2>{t("More detail and references")}</h2>
        <p className="lead">{t("Where the four schools differ. These are the relied-upon positions of each school; scholars within a school sometimes hold other views, so follow your teacher or local scholar.")}</p>
        <div className="tablewrap">
          <table className="schools">
            <thead><tr><th scope="col">{t("Question")}</th>{SCHOOLS.map(([, n]) => <th scope="col" key={n}>{t(n)}</th>)}</tr></thead>
            <tbody>{g.schools.map((s, i) => <tr key={i}><th scope="row">{s.question}</th>{SCHOOLS.map(([k, n]) => <td key={k} data-school={t(n)}><Cited text={s[k]} locale={locale} /></td>)}</tr>)}</tbody>
          </table>
        </div>

        <h3 id="references">{t("References")}</h3>
        <p className="lead">{t("Every verse and hadith cited on this page. Each link opens the source with its Arabic text.")}</p>
        <ol className="refs">{refs.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ol>

        <h3>{t("Further reading")}</h3>
        <ul className="refs">{g.furtherReading.map(f => <li key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer">{f.name}</a></li>)}</ul>
      </section>
    </article>

    <div className="notice">{t(DISCLAIMER)} <Link href="/contact" style={{ textDecoration: "underline" }}>{t("Report an error")}</Link></div>

    {inTopic && inTopic.items.length > 0 && <section className="section" id="in-this-topic">
      <h2>{t("In this topic")}</h2>
      <p className="lead">{t("Detailed guides within {title}.", { title: inTopic.title })}</p>
      <div className="grid">{inTopic.items.map(x => <Link className="card" key={x.href} href={lh(x.href)}><span className="tag">{t("Guide")}</span><h3>{x.title}</h3><p>{x.blurb}</p></Link>)}</div>
    </section>}

    {siblings && siblings.length > 0 && parent && <section className="section">
      <h2>{t("More in {title}", { title: parent.title })}</h2>
      <div className="grid">{siblings.map(x => <Link className="card" key={x.href} href={lh(x.href)}><h3>{x.title}</h3><p>{x.blurb}</p></Link>)}</div>
    </section>}

    {m && <section className="section">
      <h2>{t(m.name)}</h2>
      <p className="lead">{t(m.place)} — {t(m.note.replace(/\s*\[[^\]]+\]/g, ""))} <a href="/knowledge-hub#mosques" style={{ textDecoration: "underline" }}>{t("See more great mosques")}</a></p>
      <Photo locale={locale} photo={{ ...m.photo, alt: t(m.photo.alt) }} />
    </section>}

    {related && related.length > 0 && <section className="section">
      <h2>{t("Related guides")}</h2>
      <div className="grid">{related.map(x => <Link className="card" key={x.href} href={lh(x.href)}><h3>{t(x.title)}</h3><p>{t(x.blurb)}</p></Link>)}</div>
    </section>}
    <p>{parent && <><Link href={lh(parent.href)}>{back} {t("Back to {title}", { title: parent.title })}</Link> · </>}<Link href="/knowledge-hub">{back} {t("All Knowledge Hub topics")}</Link></p>
  </main>;
}
