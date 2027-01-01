"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { dateOf, dayOf, DEEDS, emptyDay, emptyTracker, fasted, JUZ, owed, PRAYERS, readTracker, TRACKER_KEY, TRACKER_YEAR, type Day, type Tracker } from "../lib/tracker";
import { useI18n } from "./I18n";

type Times = { place: string; sehri: string; iftar: string };
const flip = (a: boolean[], i: number) => a.map((v, j) => j === i ? !v : v);

/** Sehri and iftar for one date, from the city already chosen on the prayer times page. */
async function timesFor(date: Date, locale: string): Promise<Times | null> {
  try {
    const s = JSON.parse(localStorage.getItem("knowlege.prayer.v1") ?? "{}");
    if (!s.loc) return null;
    const { Coordinates, CalculationMethod, PrayerTimes, HighLatitudeRule } = await import("adhan");
    const c = new Coordinates(s.loc.lat, s.loc.lon), p = CalculationMethod[s.method as "NorthAmerica"]();
    p.highLatitudeRule = HighLatitudeRule.recommended(c);
    const t = new PrayerTimes(c, date, p), f = (d: Date) => new Intl.DateTimeFormat(locale === "en" ? undefined : `${locale}-u-nu-latn`, { hour: "numeric", minute: "2-digit", timeZone: s.loc.tz }).format(d);
    return { place: String(s.loc.name).split(",")[0], sehri: f(t.fajr), iftar: f(t.maghrib) };
  } catch { return null; }
}

const Tick = ({ size = 16 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function RamadanTracker() {
  const { t, lh, locale, rtl } = useI18n();
  const [saved, setSaved] = useState<Tracker | null>(null);
  const [trial, setTrial] = useState<Tracker | null>(null); // "Try it now" before Ramadan: never saved
  const [now, setNow] = useState<Date | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [times, setTimes] = useState<Times | null>(null);
  const [note, setNote] = useState("");
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const read = () => { try { setSaved(readTracker(JSON.parse(localStorage.getItem(TRACKER_KEY) ?? "null"))); } catch { setSaved(emptyTracker()); } };
    read(); setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60000);
    const other = (e: StorageEvent) => { if (e.key === TRACKER_KEY) read(); }; // open in two tabs
    addEventListener("storage", other);
    return () => { clearInterval(id); removeEventListener("storage", other); };
  }, []);

  const data = trial ?? saved;
  const today = now && data ? (trial ? 3 : dayOf(now, data.shift)) : 0;
  const phase = !data ? "loading" : today < 1 ? "before" : today > data.length ? "after" : "during";
  const last = data ? Math.max(1, Math.min(data.length, today)) : 1; // newest day that can be marked
  const sel = Math.min(picked ?? last, last);
  const shift = data?.shift ?? 0;
  useEffect(() => { let on = true; timesFor(dateOf(sel, shift), locale).then(x => { if (on) setTimes(x); }); return () => { on = false; }; }, [sel, shift, locale]);
  const fmt = useMemo(() => new Intl.DateTimeFormat(locale === "en" ? "en-GB" : `${locale}-u-nu-latn-ca-gregory`, { weekday: "long", day: "numeric", month: "long" }), [locale]);

  function save(next: Tracker) {
    const clean = { ...next, madeUp: Math.min(next.madeUp, owed(next)) };
    if (trial) { setTrial(clean); return; }
    setSaved(clean);
    try { localStorage.setItem(TRACKER_KEY, JSON.stringify(clean)); } catch { setNote(t("This browser is not letting us save. Private browsing can cause this.")); }
  }
  if (!data || !now) return <div className="rt" aria-busy="true"><p className="hint">{t("Opening your tracker…")}</p></div>;

  const day: Day = data.days[sel] ?? emptyDay();
  const mark = (patch: Partial<Day>) => save({ ...data, days: { ...data.days, [sel]: { ...day, ...patch } } });
  const done = data.juz.filter(Boolean).length, nextJuz = data.juz.indexOf(false); // -1 when all are finished
  const left = owed(data) - data.madeUp, prayed = day.p.slice(0, 5).filter(Boolean).length;
  const daysToGo = 1 - today;

  function backup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "knowlege-ramadan", year: TRACKER_YEAR, data: saved })], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `my-ramadan-${TRACKER_YEAR}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote(t("Backup saved to your downloads. Use \"Open a backup\" on another phone or computer to bring it there."));
  }
  async function restore(f: File | undefined) {
    if (!f) return;
    try {
      const j = f.size < 200000 ? JSON.parse(await f.text()) : null;
      if (j?.app !== "knowlege-ramadan" || j.year !== TRACKER_YEAR) throw new Error();
      if (Object.keys(saved?.days ?? {}).length && !confirm(t("Replace what is on this device with the backup?"))) return;
      save(readTracker(j.data)); setPicked(null); setNote(t("Your backup is open."));
    } catch { setNote(t("That file is not a Ramadan tracker backup.")); }
    if (file.current) file.current.value = "";
  }

  const quran = <section className="rtquran">
    <div>
      <h2>{t("Finish the Qur'an this month")}</h2>
      <p>{nextJuz < 0 ? t("All 30 juz finished. May it be accepted from you.") : t("Next: Juz {n}. {done} of 30 finished.", { n: nextJuz + 1, done })}</p>
      <div className="rtbar" role="img" aria-label={t("{done} of 30 juz finished", { done })}><i style={{ width: `${done / 30 * 100}%` }} /></div>
    </div>
    <div className="rtbtns">
      {nextJuz >= 0 && <><Link className="hl" href={`/quran/${JUZ[nextJuz][0]}#a${JUZ[nextJuz][1]}`}>{t("Read and listen")}</Link>
        <button type="button" onClick={() => save({ ...data, juz: data.juz.map((v, i) => i === nextJuz || v) })}>{t("Mark Juz {n} finished", { n: nextJuz + 1 })}</button></>}
      {done > 0 && <button type="button" className="plain" onClick={() => save({ ...data, juz: data.juz.map((v, i) => i === data.juz.lastIndexOf(true) ? false : v) })}>{t("Undo")}</button>}
    </div>
  </section>;

  const cell = (n: number) => {
    const f = data.days[n]?.fast ?? null, state = n > last || phase === "before" ? "coming" : f === true ? "yes" : f === false ? "no" : "open";
    const words = { coming: t("Coming"), yes: t("Fasted"), no: t("To make up"), open: t("Not marked") }[state];
    return <button type="button" key={n} className={`${state}${n === sel && phase !== "before" ? " sel" : ""}`} disabled={state === "coming"} aria-pressed={n === sel && phase !== "before"}
      aria-label={`${t("Day {n}", { n })}, ${fmt.format(dateOf(n, shift))}: ${words}`} onClick={() => setPicked(n)}>{n}</button>;
  };
  const month = <section className="rtcard">
    <div className="rthead"><h2>{t("My 30 days")}</h2>{phase !== "before" && <span>{t("{n} fasted", { n: fasted(data) })} · {t("{n} to make up", { n: left })}</span>}</div>
    <div className="rtdays">{Array.from({ length: data.length }, (_, i) => cell(i + 1))}</div>
    <p className="rtkey"><span><i className="yes" />{t("Fasted")}</span><span><i className="no" />{t("To make up")}</span><span><i className="coming" />{t("Coming")}</span></p>
    {owed(data) > 0 && <div className="rtowe">
      <span>{left > 0 ? t("Made up {a} of {b}", { a: data.madeUp, b: owed(data) }) : t("All your fasts are made up, praise be to God.")}</span>
      <span className="rtbtns">{data.madeUp > 0 && <button type="button" className="rtbtn" onClick={() => save({ ...data, madeUp: data.madeUp - 1 })}>{t("Undo")}</button>}
        {left > 0 && <button type="button" className="rtbtn" onClick={() => save({ ...data, madeUp: data.madeUp + 1 })}>{t("I made up one")}</button>}</span>
    </div>}
  </section>;

  return <div className="rt">
    <div className="rttop">
      <div>
        <p className="rtdate">{phase === "before" ? t("Ramadan {y}", { y: TRACKER_YEAR }) : fmt.format(dateOf(sel, shift))}</p>
        <p className="rtbig">{phase === "before" ? daysToGo === 1 ? t("Ramadan begins tomorrow") : t("{n} days to go", { n: daysToGo }) : phase === "after" && picked === null ? t("Ramadan is complete") : t("Day {n} of Ramadan", { n: sel })}</p>
        <p>{phase === "before" ? daysToGo === 1 ? t("The first Tarawih is tonight.") : t("Expected to begin on Monday 8 February 2027, depending on the moon.")
          : phase === "after" && picked === null ? t("Tap any day to look back or correct it.") : t("{n} of 5 prayers marked.", { n: prayed })}</p>
      </div>
      {times ? <dl className="rttimes"><div><dt>{t("Sehri ends")}{phase === "before" && <> · {t("Day {n}", { n: 1 })}</>}</dt><dd>{times.sehri}</dd></div><div className="iftar"><dt>{t("Iftar")} · <bdi>{times.place}</bdi></dt><dd>{times.iftar}</dd></div></dl>
        : <Link className="rtcity" href={lh("/prayer-times")}>{t("Choose your city for sehri and iftar times")}</Link>}
    </div>

    {trial && <p className="rttrial" role="status">{t("You are trying the tracker. Nothing here is saved.")} <button type="button" onClick={() => { setTrial(null); setPicked(null); }}>{t("Stop trying")}</button></p>}

    {phase === "before" ? <div className="rttwo">
      <section className="rtcard">
        <h2>{t("Get ready")}</h2>
        <p>{t("From the first day, mark your fasts, prayers and good deeds here with one tap each.")}</p>
        <ul className="rtready">
          <li><Link href={lh("/prayer-times")}>{t("Choose your city for sehri and iftar times")}</Link></li>
          <li><Link href={lh("/knowledge-hub/fasting")}>{t("Read who fasts, and what breaks a fast")}</Link></li>
          <li><Link href="/ramadan">{t("See the full month's timetable")}</Link></li>
        </ul>
        <button type="button" className="rtgo" onClick={() => { const x = emptyTracker(); x.days = { 1: { fast: true, p: [true, true, true, true, true, true], d: [true, true, false] }, 2: { fast: true, p: [true, true, false, true, true, true], d: [false, true, true] } }; x.juz[0] = x.juz[1] = true; setTrial(x); setPicked(null); }}>{t("Try it now")}</button>
      </section>
      {month}
    </div> : <div className="rttwo">
      <section className="rtcard" aria-labelledby="rt-day">
        <h2 id="rt-day">{sel === today ? t("Today") : t("Day {n}", { n: sel })}</h2>
        <div className="rtfast">
          <button type="button" className="yes" aria-pressed={day.fast === true} onClick={() => mark({ fast: day.fast === true ? null : true })}>{sel === today ? t("I am fasting") : t("I fasted")}</button>
          <button type="button" className="no" aria-pressed={day.fast === false} onClick={() => mark({ fast: day.fast === false ? null : false })}>{sel === today ? t("Not fasting today") : t("I did not fast")}</button>
        </div>
        {day.fast === false && <p className="rtkind">{t("Saved as a day to make up later. We never ask why.")} <Link href={lh("/knowledge-hub/fasting")}>{t("About making up fasts")}</Link></p>}
        <h3>{t("Prayers")}</h3>
        <div className="rtprayers">{PRAYERS.map((p, i) => <button type="button" key={p} aria-pressed={day.p[i]} onClick={() => mark({ p: flip(day.p, i) })}><i>{day.p[i] && <Tick size={14} />}</i>{t(p)}</button>)}</div>
        <h3>{t("Small good deeds")}</h3>
        <div className="rtdeeds">{DEEDS.map((d, i) => <button type="button" key={d} aria-pressed={day.d[i]} onClick={() => mark({ d: flip(day.d, i) })}><i>{day.d[i] && <Tick />}</i>{t(d)}</button>)}</div>
      </section>
      {month}
    </div>}

    {quran}

    <details className="rtset"><summary>{t("My dates, backup and printing")}</summary>
      <div className="rtform">
        <label>{t("My Ramadan began on")}<select value={data.shift} onChange={e => { save({ ...data, shift: Number(e.target.value) as Tracker["shift"] }); setPicked(null); }}>{([-1, 0, 1] as const).map(s => <option key={s} value={s}>{fmt.format(dateOf(1, s))}</option>)}</select></label>
        <label>{t("Length of my Ramadan")}<select value={data.length} onChange={e => { save({ ...data, length: Number(e.target.value) as Tracker["length"] }); setPicked(null); }}><option value={30}>{t("{n} days", { n: 30 })}</option><option value={29}>{t("{n} days", { n: 29 })}</option></select></label>
      </div>
      <p className="hint">{t("Mosques can differ by a day. Follow your own mosque, and set it here.")}</p>
      {!trial && <div className="rtbtns">
        <button type="button" className="rtbtn" onClick={backup}>{t("Save a backup")}</button>
        <button type="button" className="rtbtn" onClick={() => file.current?.click()}>{t("Open a backup")}</button>
        <button type="button" className="rtbtn" onClick={() => print()}>{t("Print my month")}</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => restore(e.target.files?.[0])} />
      </div>}
    </details>
    {note && <p className="rtnote" role="status">{note}</p>}
    <p className="rtprivate">{t("Private: your tracker stays on this phone or computer. No account, and we cannot see it. Clearing your browser's data also clears it, so save a backup.")}</p>

    <div className="printable printonly" dir={rtl ? "rtl" : "ltr"}>
      <h1>{t("My Ramadan {y}", { y: TRACKER_YEAR })}</h1>
      <p>{t("{n} fasted", { n: fasted(data) })} · {t("{n} to make up", { n: left })} · {t("{done} of 30 juz finished", { done })}</p>
      <table className="ptable"><thead><tr><th>{t("Day")}</th><th>{t("Date")}</th><th>{t("Fasted")}</th><th>{t("Prayers")}</th><th>{t("Tarawih")}</th><th>{t("Small good deeds")}</th></tr></thead>
        <tbody>{Array.from({ length: data.length }, (_, i) => { const d = data.days[i + 1]; return <tr key={i}><td>{i + 1}</td><td>{fmt.format(dateOf(i + 1, shift))}</td><td>{d?.fast === true ? "✓" : d?.fast === false ? t("To make up") : ""}</td><td>{d ? `${d.p.slice(0, 5).filter(Boolean).length}/5` : ""}</td><td>{d?.p[5] ? "✓" : ""}</td><td>{d ? `${d.d.filter(Boolean).length}/3` : ""}</td></tr>; })}</tbody></table>
    </div>
  </div>;
}
