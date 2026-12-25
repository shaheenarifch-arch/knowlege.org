import { PathStepView, stepMetadata } from "../../../../components/views/PathViews";
import type { Locale } from "../../../../lib/i18n";
import { milestones } from "../../../../lib/path";

export function generateStaticParams() { return milestones.map(m => ({ step: m.slug })); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: Locale; step: string }> };
export async function generateMetadata({ params }: Props) { const { locale, step } = await params; return stepMetadata(locale, step); }
export default async function Page({ params }: Props) { const { locale, step } = await params; return <PathStepView step={step} locale={locale} />; }
