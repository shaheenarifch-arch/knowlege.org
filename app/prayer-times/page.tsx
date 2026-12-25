import { PrayerView, PRAYER_TITLE, PRAYER_DESC } from "../../components/views/PrayerView";
import { alternates } from "../../lib/i18n";

export const metadata = { title: PRAYER_TITLE, description: PRAYER_DESC, alternates: alternates("en", "/prayer-times") };

export default function Page() { return <PrayerView />; }
