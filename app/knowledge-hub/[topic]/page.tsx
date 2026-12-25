import { TopicView, topicMetadata } from "../../../components/views/TopicView";
import { guides } from "../../../lib/library";

export function generateStaticParams() { return guides.map(g => ({ topic: g.slug })); }

type Props = { params: Promise<{ topic: string }> };
export async function generateMetadata({ params }: Props) { return topicMetadata("en", (await params).topic); }
export default async function Page({ params }: Props) { return <TopicView topic={(await params).topic} />; }
