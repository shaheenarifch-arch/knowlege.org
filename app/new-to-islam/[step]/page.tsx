import { PathStepView, stepMetadata } from "../../../components/views/PathViews";
import { milestones } from "../../../lib/path";

export function generateStaticParams() { return milestones.map(m => ({ step: m.slug })); }
export const dynamicParams = false;

type Props = { params: Promise<{ step: string }> };
export async function generateMetadata({ params }: Props) { return stepMetadata("en", (await params).step); }
export default async function Page({ params }: Props) { return <PathStepView step={(await params).step} />; }
