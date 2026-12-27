import Link from "next/link";
import data from "../../../content/library/learning/seeking-knowledge.json";
import { REF, ref, plain, AUTHOR, REVIEWER, DISCLAIMER, type Photo as PhotoT, type Ref } from "../../../lib/library";
import { Cited } from "../../../components/Cited";
import { Photo } from "../../../components/Photo";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://knowlege.org";
const PATH = "/learning/seeking-knowledge";
const PUBLISHED = "2026-12-20";

interface Section { id: string; heading: string; paragraphs: string[]; points?: string[] }
interface Doc {
  slug: string; title: string; summary: string; photo: PhotoT; quickAnswer: string;
  sections: Section[]; faqs: Array<{ q: string; a: string }>; furtherReading: Array<{ name: string; url: string }>;
}
const doc = data as Doc;

export const metadata = {
  title: "How to Seek Knowledge Well: A Muslim's Guide to Learning",
  description: doc.summary,
  alternates: { canonical: PATH },
  openGraph: { url: "./", title: doc.title, description: doc.summary, type: "article", images: [{ url: doc.photo.src, width: doc.photo.width, height: doc.photo.height, alt: doc.photo.alt }] },
  twitter: { card: "summary_large_image", title: doc.title, description: doc.summary, images: [doc.photo.src] },
};

/** Every Qur'an and hadith reference cited on the page, in first-use order. */
function allRefs(): Ref[] {
  const texts = [doc.quickAnswer, ...doc.sections.flatMap(s => [...s.paragraphs, ...(s.points ?? [])]), ...doc.faqs.map(f => f.a)];
  const seen = new Map<string, Ref>();
  for (const t of texts) for (const m of t.matchAll(REF)) { const r = ref(m[1]); seen.set(r.url, r); }
  return [...seen.values()];
}

const related = [
  { href: "/research", title: "Research Desk", text: "Search the Qur'an and the six major hadith collections, with the exact reference for every result." },
  { href: "/hadith", title: "Hadith Library", text: "Look up a hadith by collection, book and number." },
  { href: "/quran", title: "Read the Qur'an", text: "The full text with translation, surah by surah." },
  { href: "/knowledge-hub", title: "Knowledge Hub", text: "Sourced guides to worship that show where the four schools agree and differ." },
  { href: "/prayer-times", title: "Prayer times", text: "Today's prayer times for your location, to plan study sessions around." },
  { href: "/themes/knowledge", title: "Theme: Knowledge", text: "Follow the theme of knowledge through the Qur'an and Sunnah."},
  { href: "/scholars", title: "Scholars", text: "Profiles of the four imams and the great hadith compilers." },
];

export default function Page() {
  const url = `${SITE}${PATH}`;
  const refs = allRefs();
  const schema = [
    { "@context": "https://schema.org", "@type": "Article", headline: doc.title, description: doc.summary, image: doc.photo.src, url,
      datePublished: PUBLISHED, dateModified: PUBLISHED, author: { "@type": "Organization", name: AUTHOR },
      publisher: { "@type": "Organization", name: "Knowlege.org", url: SITE }, mainEntityOfPage: url },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Start learning", item: `${SITE}/learning` },
      { "@type": "ListItem", position: 3, name: "How to seek knowledge well", item: url }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: doc.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })) },
  ];
  return <main className="shell page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/learning">Start learning</Link> › <span>How to seek knowledge well</span></nav>
    <span className="tag">Learning guide</span>
    <h1>{doc.title}</h1>
    <p className="lead">{doc.summary}</p>
    <p className="meta">Written by {AUTHOR} · Reviewed by {REVIEWER} · Last reviewed {new Date(PUBLISHED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
    <Photo photo={doc.photo} priority />

    <div className="notice"><strong>In short:</strong> <Cited text={doc.quickAnswer} /></div>

    <nav className="toc" aria-label="On this page">
      <strong>On this page</strong>
      <ol>
        {doc.sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}
        <li><a href="#questions">Common questions</a></li>
        <li><a href="#references">References and further reading</a></li>
      </ol>
    </nav>

    <article>
      {doc.sections.map(s => <section className="section prose" id={s.id} key={s.id}>
        <h2>{s.heading}</h2>
        {s.paragraphs.map((t, j) => <p key={j}><Cited text={t} /></p>)}
        {s.points && <ul>{s.points.map((t, j) => <li key={j}><Cited text={t} /></li>)}</ul>}
        {s.id === "viral" && <p className="help">Try it now: <Link href="/research">open the Research Desk</Link> or <Link href="/hadith">browse the Hadith Library</Link>.</p>}
        {s.id === "routine" && <p className="help">Not sure of today's times? <Link href="/prayer-times">See prayer times for your location</Link>.</p>}
        {s.id === "teachers" && <p className="help">Looking for a teacher near you? A local mosque is a good first step; see <Link href="/help">how to find local help</Link>.</p>}
      </section>)}

      <section className="section prose" id="questions">
        <h2>Common questions</h2>
        {doc.faqs.map((f, i) => <details className="faq" key={i} open={i === 0}>
          <summary>{f.q}</summary>
          <p><Cited text={f.a} /></p>
        </details>)}
      </section>

      <section className="section prose" id="references">
        <h2>References and further reading</h2>
        <p>Every verse and hadith cited on this page, in the order it first appears. Each link opens the source so you can read it in full and in context.</p>
        <ul>{refs.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ul>
        <ul>{doc.furtherReading.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a></li>)}</ul>
      </section>
    </article>

    <section className="section" id="related">
      <h2>Keep learning on Knowlege.org</h2>
      <div className="grid">{related.map(r => <Link className="card" key={r.href} href={r.href}><h3>{r.title}</h3><p>{r.text}</p></Link>)}</div>
    </section>

    <div className="notice">{DISCLAIMER} <Link href="/contact" style={{ textDecoration: "underline" }}>Report an error</Link></div>
  </main>;
}
