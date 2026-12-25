import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGuide, getSubs, topics } from "../../lib/library";
import { alternates, isTranslated, type Locale } from "../../lib/i18n";
import { guideIn, translator } from "../../lib/i18n-server";
import { GuideView } from "../GuideView";

/** /knowledge-hub/[topic] in any language. */
export function topicMetadata(locale: Locale, topic: string): Metadata {
  const g = guideIn(locale, topic);
  if (!g) return {};
  const path = `/knowledge-hub/${g.slug}`;
  return {
    title: g.title, description: g.summary, alternates: isTranslated(path) ? alternates(locale, path) : { canonical: path },
    openGraph: { title: g.title, description: g.summary, type: "article", images: [{ url: g.photo.src, width: g.photo.width, height: g.photo.height, alt: g.photo.alt }] },
    twitter: { card: "summary_large_image", title: g.title, description: g.summary, images: [g.photo.src] },
  };
}

export function TopicView({ topic, locale = "en" }: { topic: string; locale?: Locale }) {
  const g = guideIn(locale, topic);
  if (!g) notFound();
  const t = translator(locale);
  const topicTitle = t(topics.find(x => x.slug === g.slug)?.title ?? g.title);
  const related = topics.filter(x => x.slug !== g.slug && getGuide(x.slug))
    .map(x => ({ href: `/knowledge-hub/${x.slug}`, title: x.title, blurb: x.blurb }));
  const subs = getSubs(g.slug).map(s => ({ href: `/knowledge-hub/${g.slug}/${s.slug}`, title: s.title, blurb: s.summary }));
  return <GuideView g={g} path={`/knowledge-hub/${g.slug}`} crumbs={[]} mosqueSlug={g.slug} related={related}
    inTopic={{ title: topicTitle, items: subs }} locale={locale} />;
}
