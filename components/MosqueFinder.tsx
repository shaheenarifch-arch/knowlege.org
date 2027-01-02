"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { Rich } from "./Rich";

/**
 * A Google map of mosques is always shown (free embed, no key); before a place is chosen, Google centres it by itself.
 * Below it, a list with distances from OpenStreetMap (free, no key) through the Overpass service.
 * Help: https://wiki.openstreetmap.org/wiki/Overpass_API · Data licence: https://www.openstreetmap.org/copyright
 * The place is rounded to about 100 m before it is looked up, and never sent to Knowlege.org.
 */
type Place = { lat: number; lon: number; name: string; cc: string };
type Mosque = { id: string; name: string; address: string; phone: string; web: string; lat: number; lon: number; km: number };
type Found = Place & { label: string };

const API = "https://overpass-api.de/api/interpreter";
const rad = (d: number) => d * Math.PI / 180;
function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const webOf = (u?: string) => { if (!u) return ""; try { const x = new URL(/^https?:/i.test(u) ? u : `https://${u}`); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };

async function near(p: Place, locale: string, signal: AbortSignal): Promise<Mosque[]> {
  const lat = p.lat.toFixed(3), lon = p.lon.toFixed(3), key = `knowlege.mosques.${locale}.${lat},${lon}`;
  let els: Array<{ type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }> = [];
  try { const c = sessionStorage.getItem(key); if (c) return (JSON.parse(c) as Mosque[]).map(m => ({ ...m, km: distance(p, m) })); } catch { /* no cache */ }
  for (const metres of [25000, 100000]) { // look close by first, wider only when there are few
    const q = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${metres},${lat},${lon});out center tags 400;`;
    const r = await fetch(API, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: `data=${encodeURIComponent(q)}`, signal });
    if (!r.ok) throw new Error(String(r.status));
    els = (await r.json()).elements ?? [];
    if (els.length >= 5) break;
  }
  const all = els.flatMap(e => {
    const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, t = e.tags ?? {};
    if (la === undefined || lo === undefined) return [];
    return [{ id: `${e.type}${e.id}`, name: t[`name:${locale}`] || t.name || t["name:en"] || "", lat: la, lon: lo, km: distance(p, { lat: la, lon: lo }),
      address: [[t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "), t["addr:city"], t["addr:state"]].filter(Boolean).join(", "),
      phone: t.phone || t["contact:phone"] || "", web: webOf(t.website || t["contact:website"]) }];
  }).sort((a, b) => a.km - b.km);
  // The same mosque is sometimes mapped twice (the building and a point inside it).
  const list = all.filter((m, i) => !all.slice(0, i).some(x => distance(x, m) < 0.15 && (!m.name || !x.name || x.name === m.name))).slice(0, 20);
  try { sessionStorage.setItem(key, JSON.stringify(list)); } catch { /* storage blocked */ }
  return list;
}

export function MosqueFinder() {
  const { t, locale } = useI18n();
  const [place, setPlace] = useState<Place | null>(null);
  const [list, setList] = useState<Mosque[] | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<Found[]>([]);
  const job = useRef<AbortController | null>(null);

  const show = useCallback(async (p: Place) => {
    job.current?.abort();
    const c = job.current = new AbortController(), timer = setTimeout(() => c.abort(), 25000);
    setPlace(p); setList(null); setOptions([]); setQuery(""); setStatus(""); setState("busy");
    try { const found = await near(p, locale, c.signal); if (job.current === c) { setList(found); setState("idle"); } }
    catch { if (job.current === c) setState("failed"); }
    finally { clearTimeout(timer); }
  }, [locale]);

  const locate = useCallback(() => {
    if (!navigator.geolocation) { setStatus(t("Your browser cannot share location. Search for your city instead.")); return; }
    setStatus(t("Finding your location…"));
    navigator.geolocation.getCurrentPosition(
      x => show({ lat: x.coords.latitude, lon: x.coords.longitude, name: "", cc: navigator.language.split("-")[1] ?? "" }),
      () => setStatus(t("Location was not shared. Search for your city instead.")), { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }, [show, t]);

  // Start at once: where you are, if you allowed it before; otherwise the city chosen for prayer times.
  const begun = useRef(false);
  useEffect(() => {
    if (begun.current) return;
    begun.current = true;
    const saved = () => { try { const l = JSON.parse(localStorage.getItem("knowlege.prayer.v1") ?? "{}").loc; if (l) show({ lat: l.lat, lon: l.lon, name: String(l.name), cc: String(l.cc ?? "") }); } catch { /* nothing saved */ } };
    if (navigator.permissions) navigator.permissions.query({ name: "geolocation" as PermissionName }).then(p => p.state === "granted" ? locate() : saved()).catch(saved); else saved();
  }, [locate, show]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setStatus(t("Searching…"));
    try {
      const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=${locale === "ar" ? "ar" : "en"}&format=json`)).json();
      const found = ((j.results ?? []) as Array<{ latitude: number; longitude: number; name: string; admin1?: string; country?: string; country_code?: string }>).map(x => { const label = [x.name, x.admin1, x.country].filter(Boolean).join(", "); return { lat: x.latitude, lon: x.longitude, cc: x.country_code ?? "", name: label, label }; });
      setOptions(found); setStatus(found.length ? "" : t("No place found. Try another spelling, or add the country."));
    } catch { setStatus(t("Search is unavailable right now. Please try again.")); }
  }

  const miles = ["US", "GB", "LR"].includes((place?.cc ?? "").toUpperCase());
  const far = (km: number) => { const v = miles ? km / 1.609344 : km, n = v < 10 ? v.toFixed(1) : String(Math.round(v)); return miles ? t("{n} miles", { n }) : t("{n} km", { n }); };
  const google = place ? `https://www.google.com/maps/search/mosque/@${place.lat.toFixed(3)},${place.lon.toFixed(3)},12z` : "https://www.google.com/maps/search/mosques+near+me";
  const map = `https://maps.google.com/maps?${place ? `q=mosque&ll=${place.lat.toFixed(3)},${place.lon.toFixed(3)}&z=11` : "q=mosques+near+me"}&hl=${locale}&output=embed`;

  return <div className="mf">
    <div className="mfask">
      <button type="button" className="mfgo" onClick={locate}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.2" fill="currentColor" /><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5" /></svg>{t("Use my location")}</button>
      <form onSubmit={search} role="search"><label className="sr" htmlFor="mf-q">{t("Search for a city")}</label>
        <input id="mf-q" value={query} onChange={e => setQuery(e.target.value)} maxLength={80} placeholder={t("…or search a city (e.g. Boston, Lahore, London)")} /><button type="submit">{t("Search")}</button></form>
    </div>
    {options.length > 0 && <ul className="mfopts">{options.map((o, i) => <li key={i}><button type="button" onClick={() => show(o)}>{o.label}</button></li>)}</ul>}
    {status && <p className="mfstatus" role="status">{status}</p>}

    <section>
      <div className="mfhead"><h2>{place?.name ? <>{t("Mosques near")} <bdi>{place.name.split(",").slice(0, 2).join(",")}</bdi></> : t("Mosques near you")}</h2>
        <a href={google} target="_blank" rel="noopener noreferrer">{t("See them on Google Maps")}</a></div>
      {/* The key makes a new frame for each place, so the browser's Back button still leaves the page. */}
      <iframe key={map} className="mfmap" src={map} title={t("Google map of mosques")} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </section>

    {place && <section aria-live="polite" aria-busy={state === "busy"}>
      <h2 className="mflist">{t("Mosques by distance")}</h2>
      <p className="mfstatus">{t("This list can miss some mosques. The Google map above may show one closer to you.")}</p>
      {state === "busy" && <p className="mfstatus">{t("Looking for mosques…")}</p>}
      {state === "failed" && <p className="mfstatus">{t("The mosque list could not load right now. Use the Google Maps link above, or try again in a minute.")} <button type="button" className="mfagain" onClick={() => show(place)}>{t("Try again")}</button></p>}
      {list?.length === 0 && <p className="mfstatus">{t("No mosque is listed within 100 km. Google Maps may know more.")}</p>}
      {list && list.length > 0 && <ol>{list.map(m => <li key={m.id}>
        <div><h3>{m.name || t("Mosque (name not listed)")}</h3>{m.address && <p><bdi>{m.address}</bdi></p>}
          {(m.phone || m.web) && <p className="mfmore">{m.phone && <a href={`tel:${m.phone.split(";")[0].replace(/[^\d+]/g, "")}`} dir="ltr">{m.phone.split(";")[0]}</a>}{m.web && <a href={m.web} target="_blank" rel="noopener noreferrer">{t("Website")}</a>}</p>}</div>
        <div className="mfend"><b>{far(m.km)}</b><a className="mfdir" href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}`} target="_blank" rel="noopener noreferrer" aria-label={`${t("Directions")}: ${m.name || t("Mosque (name not listed)")}`}>{t("Directions")}</a></div>
      </li>)}</ol>}
    </section>}

    <p className="hint"><Rich locale={locale} text={t("The map is from Google Maps. The list comes from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, with distances in a straight line, and some mosques may be missing: [add your mosque](https://www.openstreetmap.org/fixthemap). Please check prayer times with the mosque before you travel. Your location is rounded and sent only to these two services for this search, never to Knowlege.org. [Privacy](/privacy)")} /></p>
  </div>;
}
