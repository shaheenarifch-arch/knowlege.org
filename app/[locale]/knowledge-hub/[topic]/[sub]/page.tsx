import { SubView, guideMetadata } from "../../../../../components/views/TopicView";
import { HUB_TRANSLATED, type Locale } from "../../../../../lib/i18n";

export function generateStaticParams() {
  return HUB_TRANSLATED.filter(x => x.includes("/")).map(x => { const [topic, sub] = x.split("/"); return { topic, sub }; });
}
export const dynamicParams = false;

type Props = { params: Promise<{ locale: Locale; topic: string; sub: string }> };
export async function generateMetadata({ params }: Props) { const { locale, topic, sub } = await params; return guideMetadata(locale, `${topic}/${sub}`); }
export default async function Page({ params }: Props) { const { locale, topic, sub } = await params; return <SubView topic={topic} sub={sub} locale={locale} />; }
