import { MosquesView, mosquesMetadata } from "../../../components/views/MosquesView";
import type { Locale } from "../../../lib/i18n";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) { return mosquesMetadata((await params).locale); }
export default async function Page({ params }: Props) { return <MosquesView locale={(await params).locale} />; }
