"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { Rich } from "./Rich";

/**
 * Prayer times, Qibla direction and optional Adhan playback.
 * Everything is calculated in the visitor's browser with the open-source `adhan` library;
 * the location is kept only in this browser (localStorage) and never sent to Knowlege.org.
 */

type Method = "MuslimWorldLeague" | "NorthAmerica" | "UmmAlQura" | "Karachi" | "Egyptian" | "Dubai" | "Kuwait" | "Qatar" | "Singapore" | "Turkey" | "Tehran" | "MoonsightingCommittee";
type Madhab = "shafi" | "hanafi";
interface Loc { lat: number; lon: number; name: string; tz: string; cc: string }
interface Settings { loc: Loc | null; method: Method; madhab: Madhab; adhan: boolean; auto: boolean }

const KEY = "knowlege.prayer.v1";
const KAABAH = { lat: 21.4225, lon: 39.8262 };
const AUDIO = {
  src: "https://upload.wikimedia.org/wikipedia/commons/7/7d/The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3",
  credit: "Adhan recording: Aaqib Azeez, uploaded by Atcovi",
  license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  source: "https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3",
};
const METHODS: Array<[Method, string]> = [
  ["MuslimWorldLeague", "Muslim World League"], ["NorthAmerica", "ISNA (North America)"], ["UmmAlQura", "Umm al-Qura (Makkah)"],
  ["Karachi", "University of Islamic Sciences, Karachi"], ["Egyptian", "Egyptian General Authority"], ["Dubai", "Dubai"], ["Kuwait", "Kuwait"],
  ["Qatar", "Qatar"], ["Singapore", "Singapore / Malaysia / Indonesia"], ["Turkey", "Diyanet (Turkey)"], ["Tehran", "Tehran"], ["MoonsightingCommittee", "Moonsighting Committee"],
];
const NAMES = [["fajr", "Fajr", "الفجر"], ["sunrise", "Sunrise", "الشروق"], ["dhuhr", "Dhuhr", "الظهر"], ["asr", "Asr", "العصر"], ["maghrib", "Maghrib", "المغرب"], ["isha", "Isha", "العشاء"]] as const;
const ADHAN_PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

function methodFor(cc: string): Method {
  const c = cc.toUpperCase();
  if (["US", "CA"].includes(c)) return "NorthAmerica";
  if (c === "SA") return "UmmAlQura";
  if (["PK", "IN", "BD", "AF"].includes(c)) return "Karachi";
  if (["EG", "SD", "LY", "SY", "LB", "JO", "IQ", "PS"].includes(c)) return "Egyptian";
  if (c === "AE") return "Dubai";
  if (c === "KW") return "Kuwait";
  if (c === "QA") return "Qatar";
  if (["SG", "MY", "ID", "BN"].includes(c)) return "Singapore";
  if (c === "TR") return "Turkey";
  if (c === "IR") return "Tehran";
  if (c === "GB") return "MoonsightingCommittee";
  return "MuslimWorldLeague";
}
const madhabFor = (cc: string): Madhab => ["PK", "IN", "BD", "AF", "TR"].includes(cc.toUpperCase()) ? "hanafi" : "shafi";

function load(): Settings {
  const d: Settings = { loc: null, method: "MuslimWorldLeague", madhab: "shafi", adhan: false, auto: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return d; }
}
function store(s: Settings) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } }

const rad = (d: number) => d * Math.PI / 180;
function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
/** Calendar date of "now" in a time zone, as a local Date at midnight (what adhan expects). */
function dateIn(tz: string, offsetDays = 0) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2] + offsetDays);
}

type Times = Record<(typeof NAMES)[number][0], Date>;
type AdhanLib = typeof import("adhan");

export function PrayerTimes({ compact = false }: { compact?: boolean }) {
  const { t, lh, locale } = useI18n();
  const [s, setS] = useState<Settings | null>(null);
  const [lib, setLib] = useState<AdhanLib | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Array<Loc & { label: string }>>([]);
  const [playing, setPlaying] = useState(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [picking, setPicking] = useState(false); // home page: is "Change city" open
  const audio = useRef<HTMLAudioElement | null>(null);
  const played = useRef<Set<string>>(new Set());

  const update = useCallback((patch: Partial<Settings>) => setS(prev => { const n = { ...(prev ?? load()), ...patch }; store(n); return n; }), []);

  useEffect(() => { setS(load()); import("adhan").then(setLib); }, []);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(id); }, []);

  const setLocation = useCallback((loc: Loc) => {
    setS(prev => { const n = { ...(prev ?? load()), loc, ...((prev?.auto ?? true) ? { method: methodFor(loc.cc), madhab: madhabFor(loc.cc) } : {}) }; store(n); return n; });
    setResults([]); setQuery(""); setStatus(""); setPicking(false);
  }, []);

  const locate = useCallback(() => {
    if (!navigator.geolocation) { setStatus(t("Your browser cannot share location. Search for your city instead.")); return; }
    setStatus(t("Finding your location…"));
    navigator.geolocation.getCurrentPosition(async pos => {
      const lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      let name = t("Your location"), cc = "";
      try {
        const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${locale === "ar" ? "ar" : "en"}`);
        const j = await r.json();
        name = [j.city || j.locality, j.principalSubdivision, j.countryName].filter(Boolean).join(", ") || name;
        cc = j.countryCode ?? "";
      } catch { /* name lookup is optional */ }
      setLocation({ lat, lon, name, tz, cc });
    }, () => setStatus(t("Location was not shared. Search for your city instead.")), { enableHighAccuracy: false, timeout: 15000, maximumAge: 3600000 });
  }, [setLocation, t, locale]);

  // Auto-fill: if location permission was granted before and nothing is saved, locate silently.
  useEffect(() => {
    if (!s || s.loc || !navigator.permissions) return;
    navigator.permissions.query({ name: "geolocation" as PermissionName }).then(p => { if (p.state === "granted") locate(); }).catch(() => undefined);
  }, [s, locate]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setStatus(t("Searching…"));
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=${locale === "ar" ? "ar" : "en"}&format=json`);
      const j = await r.json();
      const list = (j.results ?? []).map((x: { latitude: number; longitude: number; name: string; admin1?: string; country?: string; timezone: string; country_code?: string }) => ({
        lat: x.latitude, lon: x.longitude, tz: x.timezone, cc: x.country_code ?? "",
        name: [x.name, x.admin1, x.country].filter(Boolean).join(", "), label: [x.name, x.admin1, x.country].filter(Boolean).join(", "),
      }));
      setResults(list); setStatus(list.length ? "" : t("No place found. Try another spelling, or add the country."));
    } catch { setStatus(t("Search is unavailable right now. Please try again.")); }
  }

  const calc = useMemo(() => {
    if (!lib || !s?.loc) return null;
    const { Coordinates, CalculationMethod, PrayerTimes: PT, HighLatitudeRule, Qibla } = lib;
    const c = new Coordinates(s.loc.lat, s.loc.lon);
    const p = CalculationMethod[s.method]();
    p.madhab = s.madhab;
    p.highLatitudeRule = HighLatitudeRule.recommended(c);
    const day = (o: number) => { const d = new PT(c, dateIn(s.loc!.tz, o), p); return { fajr: d.fajr, sunrise: d.sunrise, dhuhr: d.dhuhr, asr: d.asr, maghrib: d.maghrib, isha: d.isha } as Times; };
    return { today: day(0), tomorrow: day(1), qibla: Qibla(c), km: distanceKm(s.loc, KAABAH) };
    // `now` keeps the day rolling over after midnight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, s?.loc, s?.method, s?.madhab, Math.floor(now / 3600000)]);

  const next = useMemo(() => {
    if (!calc) return null;
    for (const k of ADHAN_PRAYERS) if (calc.today[k].getTime() > now) return { key: k, at: calc.today[k] };
    return { key: "fajr" as const, at: calc.tomorrow.fajr };
  }, [calc, now]);

  // Play the Adhan when a prayer time arrives (while this page is open).
  useEffect(() => {
    if (!s?.adhan || !calc) return;
    for (const k of ADHAN_PRAYERS) {
      const at = calc.today[k].getTime();
      const id = `${calc.today[k].toDateString()}-${k}`;
      if (now >= at && now - at < 90000 && !played.current.has(id)) {
        played.current.add(id);
        audio.current?.play().then(() => setPlaying(true)).catch(() => setStatus(t("Your browser blocked the sound. Tap \"Test the Adhan\" once to allow it.")));
        try { if ("Notification" in window && Notification.permission === "granted") new Notification(t("Time for {prayer}", { prayer: t(NAMES.find(n => n[0] === k)![1]) }), { body: t("Hayya 'ala as-salah: come to prayer."), icon: "/icon.svg" }); } catch { /* optional */ }
      }
    }
  }, [now, s?.adhan, calc, t]);

  async function toggleAdhan(on: boolean) {
    update({ adhan: on });
    if (on && audio.current) {
      // A tap is needed before browsers allow sound later: unlock the audio element silently.
      audio.current.muted = true;
      await audio.current.play().catch(() => undefined);
      audio.current.pause(); audio.current.currentTime = 0; audio.current.muted = false;
      if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => undefined);
    }
  }
  function test() { if (!audio.current) return; if (playing) { audio.current.pause(); audio.current.currentTime = 0; setPlaying(false); } else audio.current.play().then(() => setPlaying(true)).catch(() => undefined); }

  async function compass() {
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (DOE?.requestPermission) { try { if (await DOE.requestPermission() !== "granted") return setStatus(t("Compass permission was not given.")); } catch { return; } }
    const on = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => {
      const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null);
      if (h !== null && h !== undefined) setHeading(h);
    };
    window.addEventListener("deviceorientationabsolute" as "deviceorientation", on as EventListener, true);
    window.addEventListener("deviceorientation", on as EventListener, true);
    setStatus(t("Hold your phone flat, away from metal and magnets."));
  }

  if (!s) return <div className={`pt ${compact ? "compact" : ""}`} aria-busy="true"><p className="hint">{t("Loading prayer times…")}</p></div>;

  const tz = s.loc?.tz;
  const fmt = (d: Date) => new Intl.DateTimeFormat(locale === "en" ? undefined : `${locale}-u-nu-latn`, { hour: "numeric", minute: "2-digit", timeZone: tz }).format(d);
  // Time zone of the chosen place, e.g. "Eastern Time" (localised by the browser).
  const zone = new Intl.DateTimeFormat(locale === "en" ? "en-US" : locale, { timeZone: tz, timeZoneName: "longGeneric" }).formatToParts(now).find(x => x.type === "timeZoneName")?.value;
  const left = next ? Math.max(0, next.at.getTime() - now) : 0;
  const hh = Math.floor(left / 3600000), mm = Math.floor((left % 3600000) / 60000);
  const arrow = calc ? (heading === null ? calc.qibla : calc.qibla - heading) : 0;

  return <div className={`pt ${compact ? "compact" : ""}`}>
    {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
    <audio ref={audio} src={AUDIO.src} preload="none" onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} />

    <div className="pthead">
      <div>
        <h2>{!compact ? t("Prayer times") : next ? t("Next prayer: {prayer} at {time}", { prayer: t(NAMES.find(n => n[0] === next.key)![1]), time: fmt(next.at) }) : t("Today's prayer times")}</h2>
        <p className="ptloc">{s.loc ? <>{!compact && "📍 "}<bdi>{s.loc.name}</bdi>{compact && next && <> · {hh > 0 ? t("in {hh} h {mm} min", { hh, mm }) : t("in {mm} min", { mm })}</>}</> : t("Set your location to see today's times.")}</p>
      </div>
      <div className="ptlocate">
        {compact && s.loc && <button type="button" className="btn" aria-expanded={picking} onClick={() => setPicking(!picking)}>{t("Change city")}</button>}
        {(!compact || !s.loc || picking) && <button type="button" className="btn primary" onClick={locate}>{s.loc ? t("Update my location") : t("Use my location")}</button>}
        {compact && <Link className="btn" href={lh("/prayer-times")}>{t("Qibla and Adhan sound")}</Link>}
      </div>
    </div>

    {(!compact || !s.loc || picking) && <form className="ptsearch" onSubmit={search} role="search">
      <label className="sr" htmlFor={compact ? "pt-q-c" : "pt-q"}>{t("Search for a city")}</label>
      <input id={compact ? "pt-q-c" : "pt-q"} value={query} onChange={e => setQuery(e.target.value)} placeholder={t("…or search a city (e.g. Boston, Lahore, London)")} maxLength={80} />
      <button className="btn" type="submit">{t("Search")}</button>
    </form>}
    {results.length > 0 && <ul className="ptresults">{results.map((r, i) => <li key={i}><button type="button" onClick={() => setLocation(r)}>{r.label}</button></li>)}</ul>}
    {status && <p className="hint ptstatus" role="status">{status}</p>}

    {calc && next && <>
      {!compact && <>{zone && <p className="ptzone">🕒 {zone}</p>}
      <div className="ptnext" aria-live="polite">
        <span>{t("Next:")} <b>{t(NAMES.find(n => n[0] === next.key)![1])}</b> {t("at")} {fmt(next.at)}</span>
        <span className="ptcount">{hh > 0 ? t("in {hh} h {mm} min", { hh, mm }) : t("in {mm} min", { mm })}</span>
      </div></>}
      <ol className="ptlist">
        {NAMES.map(([k, en, ar]) => <li key={k} className={`${next.key === k && next.at === calc.today[k] ? "next" : ""} ${k === "sunrise" ? "sun" : ""}`}>
          <span className="ar" lang="ar" dir="rtl">{ar}</span>
          {locale !== "ar" && <b>{t(en)}</b>}
          <time dateTime={calc.today[k].toISOString()}>{fmt(calc.today[k])}</time>
        </li>)}
      </ol>
      {!compact && <p className="hint">{t("Sunrise is shown so you know when the time for Fajr ends; it is not a prayer.")}</p>}

      {!compact && <><div className="ptrow">
        <div className="qibla">
          <h3>{t("Qibla direction")}</h3>
          <div className="dial" aria-hidden>
            <span className="n">N</span><span className="e">E</span><span className="s">S</span><span className="w">W</span>
            <div className="needle" style={{ transform: `rotate(${arrow}deg)` }}><span>🕋</span></div>
          </div>
          <p><b>{Math.round(calc.qibla)}°</b> {t("from true north")}{heading !== null ? ` ${t("(live compass)")}` : ""}. {t("Makkah is about {km} km away.", { km: Math.round(calc.km).toLocaleString(locale === "en" ? undefined : "en-US") })}</p>
          <button type="button" className="btn" onClick={compass}>{t("Use my phone's compass")}</button>
          <small className="hint">{t("Without the compass, face {deg}° clockwise from north.", { deg: Math.round(calc.qibla) })} <Link href={lh("/holy-sites")}>{t("About the Ka'bah")}</Link></small>
        </div>

        <div className="adhanopt">
          <h3>{t("Hear the Adhan")}</h3>
          <label className="switch">
            <input type="checkbox" checked={s.adhan} onChange={e => toggleAdhan(e.target.checked)} />
            <span>{t("Play the Adhan at each prayer time")}</span>
          </label>
          <button type="button" className="btn" onClick={test}>{playing ? t("■ Stop") : t("▶ Test the Adhan")}</button>
          <small className="hint">{t("Works while Knowlege.org is open in a browser tab (it can be in the background). Browsers do not allow websites to play sound once they are closed.")} {t(AUDIO.credit)}, <a href={AUDIO.licenseUrl} target="_blank" rel="noopener noreferrer">{AUDIO.license}</a>{t(", via")} <a href={AUDIO.source} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>.</small>
        </div>
      </div>

      <details className="ptsettings" open>
        <summary>{t("Calculation settings")}</summary>
        <label>{t("Method")}
          <select value={s.method} onChange={e => update({ method: e.target.value as Method, auto: false })}>
            {METHODS.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
          </select>
        </label>
        <label>{t("Asr time")}
          <select value={s.madhab} onChange={e => update({ madhab: e.target.value as Madhab, auto: false })}>
            <option value="shafi">{t("Standard (Shafi'i, Maliki, Hanbali)")}</option>
            <option value="hanafi">{t("Hanafi (later Asr)")}</option>
          </select>
        </label>
        <small className="hint"><Rich locale={locale} text={t("We pick the method most used in your country; your local mosque's timetable is the final word. [How times are calculated](/prayer-times#methods)")} /></small>
      </details></>}
    </>}

    {compact ? (!s.loc || picking) && <small className="hint"><Link href={lh("/prayer-times")}>{t("How your location is used")}</Link></small> : <small className="hint"><Rich locale={locale} text={t("Your location stays in this browser and is never sent to Knowlege.org. City search and place names are looked up with [Open-Meteo](https://open-meteo.com/) and [BigDataCloud](https://www.bigdatacloud.com/). [Privacy](/privacy)")} /></small>}
  </div>;
}
