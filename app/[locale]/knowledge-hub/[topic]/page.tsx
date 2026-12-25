import { TopicView, topicMetadata } from "../../../../components/views/TopicView";
import { HUB_TRANSLATED, type Locale } from "../../../../lib/i18n";

export function generateStaticParams() { return HUB_TRANSLATED.map(topic => ({ topic })); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: Locale; topic: string }> };
export async function generateMetadata({ params }: Props) { const { locale, topic } = await params; return topicMetadata(locale, topic); }
export default async function Page({ params }: Props) { const { locale, topic } = await params; return <TopicView topic={topic} locale={locale} />; }
