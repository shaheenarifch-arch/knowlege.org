import type { Locale } from "./i18n";

/** Header and footer text (small, so it can ship with every page). Page text is in content/i18n/ui.*.json. */
const ur: Record<string, string> = {
  "Mosques near me": "قریبی مساجد",
  "Ramadan tracker": "رمضان ٹریکر",
  "Peace be upon you, and welcome": "خوش آمدید", "Qur'an & Hadith": "قرآن و حدیث", "Learn": "سیکھیں", "Prayer & Ramadan": "نماز و رمضان", "Community": "کمیونٹی", "Scholars": "علماء", "Prayer times": "نماز کے اوقات", "Holy sites": "مقدس مقامات",
  "Choose language": "زبان منتخب کریں", "Menu": "مینو", "Open site menu": "سائٹ مینو کھولیں",
  "Qur'an": "قرآن", "Hadith": "حدیث", "Knowledge Hub": "نالج ہب", "Calendar": "کیلنڈر", "Ramadan": "رمضان", "Reflections": "مضامین", "Research": "تحقیق", "Themes": "موضوعات", "Media": "میڈیا", "Charity": "صدقہ", "Help": "مدد", "Newsletter": "نیوز لیٹر",
  "Site information": "سائٹ کی معلومات", "About": "تعارف", "Contact": "رابطہ", "Write for us": "ہمارے لیے لکھیں", "Privacy": "رازداری", "Terms": "شرائط",
};
const ar: Record<string, string> = {
  "Mosques near me": "مساجد قريبة",
  "Ramadan tracker": "متابع رمضان",
  "Peace be upon you, and welcome": "أهلًا وسهلًا بكم", "Qur'an & Hadith": "القرآن والحديث", "Learn": "تعلّم", "Prayer & Ramadan": "الصلاة ورمضان", "Community": "المجتمع", "Scholars": "العلماء", "Prayer times": "أوقات الصلاة", "Holy sites": "الأماكن المقدسة",
  "Choose language": "اختر اللغة", "Menu": "القائمة", "Open site menu": "افتح قائمة الموقع",
  "Qur'an": "القرآن", "Hadith": "الحديث", "Knowledge Hub": "مركز المعرفة", "Calendar": "التقويم", "Ramadan": "رمضان", "Reflections": "تأملات", "Research": "البحث", "Themes": "الموضوعات", "Media": "المرئيات", "Charity": "الصدقة", "Help": "المساعدة", "Newsletter": "النشرة",
  "Site information": "معلومات الموقع", "About": "من نحن", "Contact": "اتصل بنا", "Write for us": "اكتب معنا", "Privacy": "الخصوصية", "Terms": "الشروط",
};
export const CHROME: Record<Locale, { dir: "ltr" | "rtl"; t: (s: string) => string }> = {
  en: { dir: "ltr", t: s => s }, ur: { dir: "rtl", t: s => ur[s] ?? s }, ar: { dir: "rtl", t: s => ar[s] ?? s },
};
