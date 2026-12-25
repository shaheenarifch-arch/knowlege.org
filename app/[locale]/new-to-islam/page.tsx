import { PathHubView, pathMetadata } from "../../../components/views/PathViews";
import type { Locale } from "../../../lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) { return pathMetadata((await params).locale); }
export default async function Page({ params }: Props) { return <PathHubView locale={(await params).locale} />; }
