// Real, licensed photos (Wikimedia Commons) of the two holy mosques and other
// great mosques of the world. Each credit is required by its licence.
import type { Photo } from "./library";

const T = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
// Originals, for photos smaller than the 1920px thumbnail.
const O = "https://upload.wikimedia.org/wikipedia/commons/";
const C = "https://commons.wikimedia.org/wiki/File:";
const BYSA4 = "https://creativecommons.org/licenses/by-sa/4.0";

export interface Mosque { name: string; place: string; note: string; photo: Photo }

export const KAABAH: Photo = {
  src: `${T}b/b3/The_Kaaba_during_Hajj_-_edited.jpg/1920px-The_Kaaba_during_Hajj_-_edited.jpg`,
  alt: "The Ka'bah in Masjid al-Haram, Makkah, surrounded by pilgrims performing tawaf during Hajj",
  width: 1920, height: 1346, author: "Adli Wahid (edited by Basile Morin)", license: "CC BY-SA 4.0", licenseUrl: BYSA4,
  sourceUrl: `${C}The_Kaaba_during_Hajj_-_edited.jpg`,
};

export const NABAWI: Photo = {
  src: `${T}4/44/Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_%28Al_Masjid-e-Nabawi%29.jpg/1920px-Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_%28Al_Masjid-e-Nabawi%29.jpg`,
  alt: "The Green Dome and minarets of Masjid an-Nabawi, the Prophet's Mosque in Madinah",
  width: 1920, height: 1280, author: "TheHadiRahim", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  sourceUrl: `${C}Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg`,
};

export const mosques: Mosque[] = [
  { name: "Masjid al-Haram", place: "Makkah, Saudi Arabia", note: "Home of the Ka'bah and the qiblah of every prayer; the largest mosque in the world.",
    photo: { src: `${T}5/51/Masjid_al-Haram_2022.jpg/1920px-Masjid_al-Haram_2022.jpg`, alt: "Masjid al-Haram in Makkah with the Ka'bah at its centre", width: 1920, height: 1280,
      author: "مريم محمد الغلبان", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: `${C}Masjid_al-Haram_2022.jpg` } },
  { name: "Masjid an-Nabawi", place: "Madinah, Saudi Arabia", note: "The Prophet's Mosque, built by the Prophet ﷺ himself; the second holiest mosque.", photo: NABAWI },
  { name: "Al-Aqsa Mosque", place: "Jerusalem", note: "The first qiblah and the third holiest mosque in Islam [Q 17:1].",
    photo: { src: `${T}8/87/Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_%28NE_exposure%29.jpg/1920px-Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_%28NE_exposure%29.jpg`, alt: "Al-Aqsa Mosque with its grey dome in the Old City of Jerusalem", width: 1920, height: 1032,
      author: "Godot13", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_(NE_exposure).jpg` } },
  { name: "Djamaa el Djazaïr", place: "Algiers, Algeria", note: "The Great Mosque of Algiers, with the world's tallest minaret.",
    photo: { src: `${T}f/fa/Djama%C3%A2_El_Djaza%C3%AFr_%E2%80%93_The_Great_Mosque_of_Algiers_11.jpg/1920px-Djama%C3%A2_El_Djaza%C3%AFr_%E2%80%93_The_Great_Mosque_of_Algiers_11.jpg`, alt: "The Great Mosque of Algiers and its tall square minaret", width: 1920, height: 1441,
      author: "Rachid Hamatou", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Djama%C3%A2_El_Djaza%C3%AFr_%E2%80%93_The_Great_Mosque_of_Algiers_11.jpg` } },
  { name: "Istiqlal Mosque", place: "Jakarta, Indonesia", note: "The largest mosque in Southeast Asia, in the country with the most Muslims.",
    photo: { src: `${T}b/bd/Masjid_Istiqlal.jpg/1920px-Masjid_Istiqlal.jpg`, alt: "Istiqlal Mosque in Jakarta with its large white dome", width: 1920, height: 1462,
      author: "Michael Coghlan", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Masjid_Istiqlal.jpg` } },
  { name: "Baiturrahman Grand Mosque", place: "Banda Aceh, Indonesia", note: "The landmark of Aceh, which survived the 2004 earthquake and tsunami.",
    photo: { src: `${T}4/47/Meuseujid_Raya_Baiturrahman_.jpg/1920px-Meuseujid_Raya_Baiturrahman_.jpg`, alt: "Baiturrahman Grand Mosque in Banda Aceh with its black domes at dusk", width: 1920, height: 1080,
      author: "Si_Gam", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}Meuseujid_Raya_Baiturrahman_.jpg` } },
  { name: "Great Mosque of Demak", place: "Demak, Central Java, Indonesia", note: "One of Indonesia's oldest mosques, from the 1400s, linked by tradition to the Wali Songo.",
    photo: { src: `${T}c/ce/Masjid_Agung_Demak.jpg/1920px-Masjid_Agung_Demak.jpg`, alt: "The tiered roof of the Great Mosque of Demak seen across its courtyard", width: 1920, height: 1440,
      author: "Hastosuprayogo", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Masjid_Agung_Demak.jpg` } },
  { name: "Great Mosque of Central Java", place: "Semarang, Indonesia", note: "The great mosque of Semarang, capital of Central Java.",
    photo: { src: `${T}7/77/Masjid_Agung_Jawa_Tengah_Indonesia.jpg/1920px-Masjid_Agung_Jawa_Tengah_Indonesia.jpg`, alt: "The Great Mosque of Central Java in Semarang with its dome and minarets", width: 1920, height: 1205,
      author: "PL09Puryono", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}Masjid_Agung_Jawa_Tengah_Indonesia.jpg` } },
  { name: "Al-Akbar National Mosque", place: "Surabaya, Indonesia", note: "Indonesia's second largest mosque by capacity; its 99-metre minaret recalls the 99 names of Allah.",
    photo: { src: `${T}a/a3/Masjid_Nasional_Al-Akbar_Surabaya-3.jpg/1920px-Masjid_Nasional_Al-Akbar_Surabaya-3.jpg`, alt: "Al-Akbar National Mosque in Surabaya with its tall blue dome", width: 1920, height: 1440,
      author: "Indonesiagood", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: `${C}Masjid_Nasional_Al-Akbar_Surabaya-3.jpg` } },
  { name: "Grand Mosque of West Sumatra", place: "Padang, Indonesia", note: "The largest mosque in West Sumatra, with a sweeping roof in place of a dome.",
    photo: { src: `${T}e/ef/Pemandangan_kota_padang_tampak_Masjid_Raya_Syekh_Ahmad_Khatib_Al-Minangkabawi.jpg/1920px-Pemandangan_kota_padang_tampak_Masjid_Raya_Syekh_Ahmad_Khatib_Al-Minangkabawi.jpg`, alt: "View over Padang to the curved roof of the Grand Mosque of West Sumatra, with hills behind", width: 1920, height: 1440,
      author: "Afdhal Sy", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Pemandangan_kota_padang_tampak_Masjid_Raya_Syekh_Ahmad_Khatib_Al-Minangkabawi.jpg` } },
  { name: "National Mosque (Masjid Negara)", place: "Kuala Lumpur, Malaysia", note: "Known for its folded roof shaped like an open umbrella and a 73-metre minaret.",
    photo: { src: `${T}1/1f/National_Mosque_of_Malaysia%2C_Kuala_Lumpur_2026.jpg/1920px-National_Mosque_of_Malaysia%2C_Kuala_Lumpur_2026.jpg`, alt: "The blue-green folded roof of the National Mosque of Malaysia in Kuala Lumpur", width: 1920, height: 1536,
      author: "Santaria Fi", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: `${C}National_Mosque_of_Malaysia%2C_Kuala_Lumpur_2026.jpg` } },
  { name: "Sultan Salahuddin Abdul Aziz Mosque", place: "Shah Alam, Malaysia", note: "Malaysia's largest mosque, with a great blue and silver dome and four minarets.",
    photo: { src: `${T}1/19/Sultan_Salahuddin_Abdul_Aziz_Mosque%2C_Shah_Alam%2C_2.jpg/1920px-Sultan_Salahuddin_Abdul_Aziz_Mosque%2C_Shah_Alam%2C_2.jpg`, alt: "The blue and silver dome and minarets of the Sultan Salahuddin Abdul Aziz Mosque in Shah Alam", width: 1920, height: 1796,
      author: "Leliqi", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Sultan_Salahuddin_Abdul_Aziz_Mosque%2C_Shah_Alam%2C_2.jpg` } },
  { name: "Putra Mosque", place: "Putrajaya, Malaysia", note: "A pink-domed mosque of rose-tinted granite beside Putrajaya Lake, finished in 1999.",
    photo: { src: `${T}7/79/Putrajaya_Malaysia_Putra-Mosque-03.jpg/1920px-Putrajaya_Malaysia_Putra-Mosque-03.jpg`, alt: "The patterned pink dome of the Putra Mosque in Putrajaya", width: 1920, height: 1590,
      author: "CEphoto, Uwe Aranas", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}Putrajaya_Malaysia_Putra-Mosque-03.jpg` } },
  { name: "Kota Kinabalu City Mosque", place: "Sabah, Malaysia", note: "Set beside a lagoon at Likas, where its blue dome and minarets reflect in the water.",
    photo: { src: `${T}9/90/KotaKinabalu_Sabah_CityMosque-08.jpg/1920px-KotaKinabalu_Sabah_CityMosque-08.jpg`, alt: "Kota Kinabalu City Mosque with its blue dome reflected in the surrounding water", width: 1920, height: 1482,
      author: "CEphoto, Uwe Aranas", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}KotaKinabalu_Sabah_CityMosque-08.jpg` } },
  { name: "Ubudiah Mosque", place: "Kuala Kangsar, Malaysia", note: "The golden-domed mosque of Perak's royal town.",
    photo: { src: `${T}8/8b/Ubudiah_Mosque%2C_Kuala_Kangsar%2C_Perak.jpg/1920px-Ubudiah_Mosque%2C_Kuala_Kangsar%2C_Perak.jpg`, alt: "The golden dome and striped minarets of Ubudiah Mosque in Kuala Kangsar", width: 1920, height: 1224,
      author: "Ranjith Mehenderkar", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Ubudiah_Mosque%2C_Kuala_Kangsar%2C_Perak.jpg` } },
  { name: "Mosque of Amr ibn al-As", place: "Cairo, Egypt", note: "Founded about 642 CE and named after the companion 'Amr ibn al-'As; the first mosque built in Egypt.",
    photo: { src: `${T}a/a3/%D8%AC%D8%A7%D9%85%D8%B9_%D8%B9%D9%85%D8%B1%D9%88_%D8%A8%D9%86_%D8%A7%D9%84%D8%B9%D8%A7%D8%B5.jpg/1920px-%D8%AC%D8%A7%D9%85%D8%B9_%D8%B9%D9%85%D8%B1%D9%88_%D8%A8%D9%86_%D8%A7%D9%84%D8%B9%D8%A7%D8%B5.jpg`, alt: "Arches and courtyard of the Mosque of Amr ibn al-As in Old Cairo", width: 1920, height: 1278,
      author: "Yasseralghol", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}%D8%AC%D8%A7%D9%85%D8%B9_%D8%B9%D9%85%D8%B1%D9%88_%D8%A8%D9%86_%D8%A7%D9%84%D8%B9%D8%A7%D8%B5.jpg` } },
  { name: "Al-Azhar Mosque", place: "Cairo, Egypt", note: "Opened in 972 CE and for centuries one of the Muslim world's great centres of learning.",
    photo: { src: `${T}4/47/Mosqu%C3%A9e_Al-Azhar.jpg/1920px-Mosqu%C3%A9e_Al-Azhar.jpg`, alt: "A minaret and the white courtyard arches of Al-Azhar Mosque in Cairo", width: 1920, height: 2560,
      author: "Wildoo78", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Mosqu%C3%A9e_Al-Azhar.jpg` } },
  { name: "Mosque of Ibn Tulun", place: "Cairo, Egypt", note: "Built between 876 and 879 around a vast open courtyard; Egypt's oldest well-preserved mosque.",
    photo: { src: `${T}c/ce/Kairo_Ibn_Tulun_Moschee_BW_4.jpg/1920px-Kairo_Ibn_Tulun_Moschee_BW_4.jpg`, alt: "The open courtyard, domed fountain and minaret of the Mosque of Ibn Tulun in Cairo", width: 1920, height: 1048,
      author: "Berthold Werner", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: `${C}Kairo_Ibn_Tulun_Moschee_BW_4.jpg` } },
  { name: "Mosque-Madrasa of Sultan Hasan", place: "Cairo, Egypt", note: "A monumental Mamluk mosque and school built between 1356 and 1363.",
    photo: { src: `${O}8/84/Flickr_-_archer10_%28Dennis%29_-_Egypt-13A-061_%28cropped%29.jpg`, alt: "The Mosque-Madrasa of Sultan Hasan rising above the city of Cairo", width: 1776, height: 1546,
      author: "Dennis G. Jarvis", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", sourceUrl: `${C}Flickr_-_archer10_%28Dennis%29_-_Egypt-13A-061_%28cropped%29.jpg` } },
  { name: "Muhammad Ali Mosque", place: "Cairo, Egypt", note: "The Ottoman-style \"Alabaster Mosque\" on Cairo's Citadel, built between 1832 and 1857.",
    photo: { src: `${O}4/49/%D8%AC%D8%A7%D9%85%D8%B9_%D9%85%D8%AD%D9%85%D8%AF_%D8%B9%D9%84%D9%8A.JPG`, alt: "The domes and slender minarets of the Muhammad Ali Mosque in the Cairo Citadel", width: 1600, height: 1200,
      author: "Ahmed Ragheb 97", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}%D8%AC%D8%A7%D9%85%D8%B9_%D9%85%D8%AD%D9%85%D8%AF_%D8%B9%D9%84%D9%8A.JPG` } },
  { name: "Abu al-Abbas al-Mursi Mosque", place: "Alexandria, Egypt", note: "A landmark of Alexandria's Anfoushi district, named after a 13th-century scholar.",
    photo: { src: `${T}f/fa/2007-05-043.jpg/1920px-2007-05-043.jpg`, alt: "The pale carved walls, dome and minaret of the Abu al-Abbas al-Mursi Mosque in Alexandria", width: 1920, height: 1280,
      author: "Argenberg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: `${C}2007-05-043.jpg` } },
  { name: "Hassan II Mosque", place: "Casablanca, Morocco", note: "Built partly over the Atlantic Ocean, with one of the tallest minarets in the world.",
    photo: { src: `${T}8/8a/Sunshine_on_mosque_Hassan_II_in_Casablanca%2C_Morocco_-_Flickr_-_Milamber%27s_portfolio.jpg/1920px-Sunshine_on_mosque_Hassan_II_in_Casablanca%2C_Morocco_-_Flickr_-_Milamber%27s_portfolio.jpg`, alt: "Hassan II Mosque in Casablanca silhouetted against a low golden sun over the sea", width: 1920, height: 1277,
      author: "Milamber's portfolio", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: `${C}Sunshine_on_mosque_Hassan_II_in_Casablanca,_Morocco_-_Flickr_-_Milamber%27s_portfolio.jpg` } },
  { name: "Sheikh Zayed Grand Mosque", place: "Abu Dhabi, UAE", note: "Famed for its white marble, 82 domes and one of the world's largest carpets.",
    photo: { src: `${T}b/bc/Sheikh_Zayed_Grand_Mosque_%40_Abu_Dhabi_%2815856602738%29.jpg/1920px-Sheikh_Zayed_Grand_Mosque_%40_Abu_Dhabi_%2815856602738%29.jpg`, alt: "White marble domes and minarets of Sheikh Zayed Grand Mosque in Abu Dhabi", width: 1920, height: 1440,
      author: "Guilhem Vellut", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: `${C}Sheikh_Zayed_Grand_Mosque_@_Abu_Dhabi_(15856602738).jpg` } },
  { name: "Faisal Mosque", place: "Islamabad, Pakistan", note: "A tent-shaped modern design at the foot of the Margalla Hills.",
    photo: { src: `${T}e/e0/Ali_Mujtaba_WLM2017_FAISAL_MOSQUE_019.jpg/1920px-Ali_Mujtaba_WLM2017_FAISAL_MOSQUE_019.jpg`, alt: "Faisal Mosque in Islamabad with its four pencil minarets", width: 1920, height: 1208,
      author: "Ali Mujtaba", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Ali_Mujtaba_WLM2017_FAISAL_MOSQUE_019.jpg` } },
  { name: "Badshahi Mosque", place: "Lahore, Pakistan", note: "A Mughal masterpiece of red sandstone built in 1673.",
    photo: { src: `${T}c/c8/Badshahi_Mosque_front_picture.jpg/1920px-Badshahi_Mosque_front_picture.jpg`, alt: "Front view of the red sandstone Badshahi Mosque in Lahore", width: 1920, height: 1280,
      author: "Romero Maia", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Badshahi_Mosque_front_picture.jpg` } },
  { name: "Jama Masjid", place: "Delhi, India", note: "Built by the Mughal emperor Shah Jahan between 1644 and 1656; one of the largest mosques in India.",
    photo: { src: `${T}a/a4/Jama_Masjid_-_In_the_Noon.jpg/1920px-Jama_Masjid_-_In_the_Noon.jpg`, alt: "Jama Masjid in Delhi with its red sandstone front, white domes and two tall minarets", width: 1920, height: 1285,
      author: "Bikashrd", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Jama_Masjid_-_In_the_Noon.jpg` } },
  { name: "Taj-ul-Masajid", place: "Bhopal, India", note: "Its name means \"Crown of Mosques\"; India's largest mosque by capacity.",
    photo: { src: `${T}2/24/Taj-ul-Masjid%2C_Bhopal%2C_India.jpg/1920px-Taj-ul-Masjid%2C_Bhopal%2C_India.jpg`, alt: "Taj-ul-Masajid in Bhopal with three white domes between two tall minarets", width: 1920, height: 1280,
      author: "Yann", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Taj-ul-Masjid%2C_Bhopal%2C_India.jpg` } },
  { name: "Makkah Masjid", place: "Hyderabad, India", note: "Completed in 1694 near the Charminar, with bricks made from soil brought from Makkah.",
    photo: { src: `${T}b/bb/Mecca_Masjid_Hyderabad.JPG/1920px-Mecca_Masjid_Hyderabad.JPG`, alt: "The arched stone front of Makkah Masjid in Hyderabad", width: 1920, height: 1285,
      author: "Suraj Garg", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: `${C}Mecca_Masjid_Hyderabad.JPG` } },
  { name: "Jama Masjid, Fatehpur Sikri", place: "Uttar Pradesh, India", note: "Built by the Mughal emperor Akbar in the 1500s, now part of a UNESCO World Heritage Site.",
    photo: { src: `${T}4/49/Jama_Masjid_Agra.jpg/1920px-Jama_Masjid_Agra.jpg`, alt: "The wide courtyard and red sandstone prayer hall of the Jama Masjid at Fatehpur Sikri", width: 1920, height: 1242,
      author: "Guilhem Vellut", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", sourceUrl: `${C}Jama_Masjid_Agra.jpg` } },
  { name: "Nakhoda Masjid", place: "Kolkata, India", note: "The principal mosque of Kolkata, completed in 1926.",
    photo: { src: `${T}7/70/Nakhoda_Mosque_Night.JPG/1920px-Nakhoda_Mosque_Night.JPG`, alt: "Nakhoda Masjid in Kolkata lit up at night", width: 1920, height: 1419,
      author: "Sumit Surai", license: "CC BY-SA 4.0", licenseUrl: BYSA4, sourceUrl: `${C}Nakhoda_Mosque_Night.JPG` } },
  { name: "Cheraman Juma Mosque", place: "Kodungallur, Kerala, India", note: "Held by local tradition to be India's first mosque, dated to 629 CE; some historians place the building centuries later.",
    photo: { src: `${O}c/cf/Cheraman_Juma_Palli_%28%E0%B4%9A%E0%B5%87%E0%B4%B0%E0%B4%AE%E0%B4%BE%E0%B5%BB_%E0%B4%9C%E0%B5%81%E0%B4%AE%E0%B4%BE_%E0%B4%AA%E0%B4%B3%E0%B5%8D%E0%B4%B3%E0%B4%BF%29.jpg`, alt: "Cheraman Juma Mosque in Kerala with its white walls and tiled roofs", width: 1080, height: 1080,
      author: "Arjunullas", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: `${C}Cheraman_Juma_Palli_%28%E0%B4%9A%E0%B5%87%E0%B4%B0%E0%B4%AE%E0%B4%BE%E0%B5%BB_%E0%B4%9C%E0%B5%81%E0%B4%AE%E0%B4%BE_%E0%B4%AA%E0%B4%B3%E0%B5%8D%E0%B4%B3%E0%B4%BF%29.jpg` } },
  { name: "Sultan Ahmed (Blue) Mosque", place: "Istanbul, Türkiye", note: "Six minarets and blue Iznik tiles from the early 1600s.",
    photo: { src: `${T}0/03/Istanbul_%2834223582516%29_%28cropped%29.jpg/1920px-Istanbul_%2834223582516%29_%28cropped%29.jpg`, alt: "The Sultan Ahmed Blue Mosque in Istanbul with its cascading domes", width: 1920, height: 1618,
      author: "Pedro Szekely", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", sourceUrl: `${C}Istanbul_(34223582516)_(cropped).jpg` } },
];

/** One great mosque shown on each guide page. */
export const guideMosque: Record<string, string> = {
  salah: "Masjid al-Haram", purity: "Sultan Ahmed (Blue) Mosque", fasting: "Masjid an-Nabawi",
  zakah: "Sheikh Zayed Grand Mosque", marriage: "Badshahi Mosque",
};
export const mosqueFor = (slug: string) => mosques.find(m => m.name === guideMosque[slug]);
