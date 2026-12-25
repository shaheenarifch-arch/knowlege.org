import { SubView, guideMetadata } from "../../../../components/views/TopicView";
import { getGuide, subguides } from "../../../../lib/library";

export function generateStaticParams() {
  return Object.entries(subguides).filter(([topic]) => getGuide(topic))
    .flatMap(([topic, list]) => list.map(s => ({ topic, sub: s.slug })));
}

type Props = { params: Promise<{ topic: string; sub: string }> };
export async function generateMetadata({ params }: Props) { const { topic, sub } = await params; return guideMetadata("en", `${topic}/${sub}`); }
export default async function Page({ params }: Props) { const { topic, sub } = await params; return <SubView topic={topic} sub={sub} />; }
