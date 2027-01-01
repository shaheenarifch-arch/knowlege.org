import { TrackerView, trackerMetadata } from "../../../../components/views/TrackerView";
import type { Locale } from "../../../../lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) { return trackerMetadata((await params).locale); }
export default async function Page({ params }: Props) { return <TrackerView locale={(await params).locale} />; }
