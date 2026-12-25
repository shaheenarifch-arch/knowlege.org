import { HomeView } from "../components/views/HomeView";
import { alternates } from "../lib/i18n";

export const metadata = {
  title: { absolute: "Knowlege.org — Qur'anic Learning, Research and Service" },
  description: "Read the Qur'an and hadith, research with cited sources, and find verified charity and help resources — free and source-transparent.",
  alternates: alternates("en", "/"),
};

export default function Home() { return <HomeView />; }
