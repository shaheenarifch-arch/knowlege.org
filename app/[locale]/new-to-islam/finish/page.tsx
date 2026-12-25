import { PathFinishView, finishMetadata } from "../../../../components/views/PathViews";
import type { Locale } from "../../../../lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) { return finishMetadata((await params).locale); }
export default async function Page({ params }: Props) { return <PathFinishView locale={(await params).locale} />; }
