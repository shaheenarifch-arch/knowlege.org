import { PrayerView, PRAYER_TITLE, PRAYER_DESC } from "../../../components/views/PrayerView";
import { alternates, type Locale } from "../../../lib/i18n";
import { translator } from "../../../lib/i18n-server";

type Props = { params: Promise<{ locale: Locale }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params, t = translator(locale);
  return { title: t(PRAYER_TITLE), description: t(PRAYER_DESC), alternates: alternates(locale, "/prayer-times") };
}
export default async function Page({ params }: Props) { return <PrayerView locale={(await params).locale} />; }
