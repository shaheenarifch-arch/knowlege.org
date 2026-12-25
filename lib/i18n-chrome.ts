import type { Locale } from "./i18n";

/** Header and footer text (small, so it can ship with every page). Page text is in content/i18n/ui.*.json. */
const ur: Record<string, string> = {
  "Choose language": "زبان منتخب کریں", "Menu": "مینو", "Open site menu": "سائٹ مینو کھولیں",
  "Assalamu Alaikum — peace be upon you, and welcome to Knowlege.org": "Knowlege.org پر خوش آمدید",
  "Qur'an": "قرآن", "Hadith": "حدیث", "Knowledge Hub": "نالج ہب", "Calendar": "کیلنڈر", "Reflections": "مضامین", "Research": "تحقیق", "Themes": "موضوعات", "Media": "میڈیا", "Charity": "صدقہ", "Help": "مدد", "Newsletter": "نیوز لیٹر",
  "Knowledge for Mankind.": "علم سب انسانوں کے لیے۔", "Read. Learn. Research. Serve. Source-attributed, rights-aware and checked against the sources.": "پڑھیں۔ سیکھیں۔ تحقیق کریں۔ خدمت کریں۔ ہر بات حوالے کے ساتھ اور اصل ماخذ سے جانچی ہوئی۔",
  "Read in the name of your Lord who created": "پڑھو اپنے رب کے نام سے جس نے پیدا کیا", "The first verse revealed to the Prophet Muhammad ﷺ, brought by the angel Jibril (Gabriel)": "پہلی آیت جو جبریل علیہ السلام نبی کریم حضرت محمد ﷺ پر لے کر آئے", "Qur'an 96:1": "قرآن 96:1", "Sahih al-Bukhari 3": "صحیح بخاری 3",
  "Site information": "سائٹ کی معلومات", "About": "تعارف", "Contact": "رابطہ", "Write for us": "ہمارے لیے لکھیں", "Privacy": "رازداری", "Terms": "شرائط",
};
const ar: Record<string, string> = {
  "Choose language": "اختر اللغة", "Menu": "القائمة", "Open site menu": "افتح قائمة الموقع",
  "Assalamu Alaikum — peace be upon you, and welcome to Knowlege.org": "أهلًا بك في Knowlege.org",
  "Qur'an": "القرآن", "Hadith": "الحديث", "Knowledge Hub": "مركز المعرفة", "Calendar": "التقويم", "Reflections": "تأملات", "Research": "البحث", "Themes": "الموضوعات", "Media": "المرئيات", "Charity": "الصدقة", "Help": "المساعدة", "Newsletter": "النشرة",
  "Knowledge for Mankind.": "العلم للناس جميعًا.", "Read. Learn. Research. Serve. Source-attributed, rights-aware and checked against the sources.": "اقرأ. تعلّم. ابحث. اخدم. كل معلومة منسوبة إلى مصدرها ومراجَعة عليه.",
  "The first verse revealed to the Prophet Muhammad ﷺ, brought by the angel Jibril (Gabriel)": "أول آية نزل بها جبريل عليه السلام على النبي محمد ﷺ", "Qur'an 96:1": "القرآن 96:1", "Sahih al-Bukhari 3": "صحيح البخاري 3",
  "Site information": "معلومات الموقع", "About": "من نحن", "Contact": "اتصل بنا", "Write for us": "اكتب معنا", "Privacy": "الخصوصية", "Terms": "الشروط",
};
export const CHROME: Record<Locale, { dir: "ltr" | "rtl"; t: (s: string) => string }> = {
  en: { dir: "ltr", t: s => s }, ur: { dir: "rtl", t: s => ur[s] ?? s }, ar: { dir: "rtl", t: s => ar[s] ?? s },
};
