import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGuide, getSubs, topics } from "../../lib/library";
import { alternates, isTranslated, type Locale } from "../../lib/i18n";
import { guideIn, translator } from "../../lib/i18n-server";
import { GuideView } from "../GuideView";

/** Sub-guides of a topic as cards. In Urdu and Arabic, only the ones that are translated. */
function subCards(locale: Locale, topic: string, skip?: string) {
  return getSubs(topic).filter(s => s.slug !== skip).flatMap(s => {
    const g = guideIn(locale, `${topic}/${s.slug}`);
    return g ? [{ href: `/knowledge-hub/${topic}/${s.slug}`, title: g.title, blurb: g.summary }] : [];
  });
}

/** Metadata for /knowledge-hub/<slug>; slug is "fasting" or "salah/prayer-times". */
export function guideMetadata(locale: Locale, slug: string): Metadata {
  const g = guideIn(locale, slug);
  if (!g) return {};
  const path = `/knowledge-hub/${slug}`;
  return {
    title: g.title, description: g.summary, alternates: isTranslated(path) ? alternates(locale, path) : { canonical: path },
    openGraph: { url: "./", title: g.title, description: g.summary, type: "article", images: [{ url: g.photo.src, width: g.photo.width, height: g.photo.height, alt: g.photo.alt }] },
    twitter: { card: "summary_large_image", title: g.title, description: g.summary, images: [g.photo.src] },
  };
}

/** /knowledge-hub/[topic] in any language. */
export function TopicView({ topic, locale = "en" }: { topic: string; locale?: Locale }) {
  const g = guideIn(locale, topic);
  if (!g) notFound();
  const t = translator(locale);
  const topicTitle = t(topics.find(x => x.slug === g.slug)?.title ?? g.title);
  const related = topics.filter(x => x.slug !== g.slug && getGuide(x.slug))
    .map(x => ({ href: `/knowledge-hub/${x.slug}`, title: x.title, blurb: x.blurb }));
  return <GuideView g={g} path={`/knowledge-hub/${g.slug}`} crumbs={[]} mosqueSlug={g.slug} related={related}
    inTopic={{ title: topicTitle, items: subCards(locale, g.slug) }} locale={locale} />;
}

/** /knowledge-hub/[topic]/[sub] in any language. */
export function SubView({ topic, sub, locale = "en" }: { topic: string; sub: string; locale?: Locale }) {
  const parentGuide = getGuide(topic);
  const g = guideIn(locale, `${topic}/${sub}`);
  if (!parentGuide || !g) notFound();
  const topicTitle = translator(locale)(topics.find(x => x.slug === topic)?.title ?? parentGuide.title);
  const parentHref = `/knowledge-hub/${topic}`;
  return <GuideView g={g} path={`${parentHref}/${g.slug}`} crumbs={[{ name: topicTitle, path: parentHref }]} mosqueSlug={topic}
    parent={{ title: topicTitle, href: parentHref }} siblings={subCards(locale, topic, sub)} locale={locale} />;
}
