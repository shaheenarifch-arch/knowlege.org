import { HomeView } from "../../components/views/HomeView";
import { alternates, type Locale } from "../../lib/i18n";
import { translator } from "../../lib/i18n-server";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params, t = translator(locale);
  return { title: { absolute: t("Knowlege.org — Qur'anic Learning, Research and Service") }, description: t("Read the Qur'an and hadith, research with cited sources, and find verified charity and help resources — free and source-transparent."), alternates: alternates(locale, "/") };
}
export default async function Page({ params }: Props) { return <HomeView locale={(await params).locale} />; }
