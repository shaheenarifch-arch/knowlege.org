"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LISTEN_KEY, loadListen, RECITERS, saveListen, fits, spanAt, verseAudio, type Listen, type Reciter, type Span } from "../lib/recitation";

/**
 * Listen to a surah verse by verse. The verses themselves are plain server HTML (components/SurahReader.tsx);
 * this finds them by id (a1, a2, …), so the text stays exactly as published and the page stays light.
 * Two audio elements take turns: while one verse plays, the next is already loading, so there is no gap.
 * They live outside React so that going on to the next surah keeps the phone's permission to play sound.
 */
let pair: [HTMLAudioElement, HTMLAudioElement] | null = null;
let carryOn = false; // set just before moving to the next surah
const players = () => (pair ??= [new Audio(), new Audio()]);

const SPEEDS = [1, 1.25, 0.75], REPEATS = [1, 3, 5, 10];
const PLAY = "M6 3l15 9-15 9z", PAUSE = "M5 4h5v16H5zM14 4h5v16h-5z";
const after = <T,>(list: T[], x: T) => list[(list.indexOf(x) + 1) % list.length];
const row = (n: number) => document.getElementById(`a${n}`);

type Props = { surah: number; name: string; verses: number; first: number; next?: { n: number; name: string } };

export function SurahPlayer({ surah, name, verses, first, next }: Props) {
  const router = useRouter();
  const [set, setSet] = useState<Listen | null>(null);
  const [at, setAt] = useState(0);          // verse now playing or paused; 0 = the opening Basmalah
  const [open, setOpen] = useState(false);  // is the bar showing
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");
  const live = useRef({ at: 0, done: 0, use: 0, playing: false, moved: 0, url: ["", ""] });
  const opts = useRef<Listen | null>(null);
  const timing = useRef<{ id: string; data: Record<string, Span[]> } | null>(null);
  const words = useRef<{ n: number; els: HTMLElement[]; on: HTMLElement[] } | null>(null);
  const basmalah = surah !== 1 && surah !== 9; // recited before verse 1, and part of verse 1's text
  const reciter = useCallback((): Reciter => RECITERS.find(r => r.id === opts.current?.reciter) ?? RECITERS[0], []);
  const urlOf = useCallback((n: number) => verseAudio(reciter(), n === 0 ? 1 : first + n - 1), [reciter, first]);

  const update = useCallback((patch: Partial<Listen>) => {
    opts.current = { ...(opts.current ?? loadListen()), ...patch };
    saveListen(opts.current); setSet(opts.current);
  }, []);

  /* ---- what is lit on the page ---- */
  const unlight = useCallback(() => {
    const w = words.current;
    if (w) { const p = row(w.n)?.querySelector(".ar"); if (p) p.textContent = p.textContent; words.current = null; }
    document.querySelectorAll(".ayahs .reading").forEach(e => e.classList.remove("reading"));
  }, []);
  const light = useCallback((n: number) => {
    unlight();
    const el = row(n || 1);
    if (!el) return;
    el.classList.add("reading");
    const p = el.querySelector<HTMLElement>(".ar");
    if (p && (n === 0 || timing.current?.data[n])) {
      // Wrap each word. The spaces stay as they were, so copying the verse still gives the exact text.
      const text = p.textContent ?? "", els: HTMLElement[] = [];
      p.textContent = "";
      text.split(/( +)/).forEach(t => {
        if (!t) return;
        if (/^ +$/.test(t)) { p.append(t); return; }
        const s = document.createElement("span"); s.className = "w"; s.textContent = t; p.append(s); els.push(s);
      });
      words.current = { n: n || 1, els, on: [] };
    }
    if (Date.now() - live.current.moved > 4000) { // don't fight someone who is scrolling
      const r = el.getBoundingClientRect(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (r.top < 110 || r.bottom > innerHeight - 150) el.scrollIntoView({ block: r.height > innerHeight * 0.6 ? "start" : "center", behavior: calm ? "auto" : "smooth" });
    }
  }, [unlight]);

  /* ---- playing ---- */
  const load = useCallback((slot: number, n: number) => {
    const a = players()[slot], u = urlOf(n);
    if (live.current.url[slot] !== u || a.error) { a.src = u; live.current.url[slot] = u; }
    a.preload = "auto";
  }, [urlOf]);

  const play = useCallback((n: number, restart = true) => {
    const l = live.current, two = players();
    const want = urlOf(n), ready = l.url.indexOf(want);
    two[l.use].pause();
    if (ready >= 0 && !two[ready].error) l.use = ready; else { l.use = 1 - l.use; load(l.use, n); }
    const a = two[l.use];
    if (restart) a.currentTime = 0;
    a.playbackRate = opts.current?.speed ?? 1;
    l.at = n; l.playing = true; l.moved = 0;
    setAt(n); setOpen(true); setPlaying(true); setMessage("");
    light(n);
    if (n > 0) update({ last: { surah, n } });
    a.play().then(() => { if (n < verses) load(1 - l.use, n + 1); }).catch((e: Error) => {
      if (e.name === "AbortError") return;
      l.playing = false; setPlaying(false);
      setMessage(e.name === "NotAllowedError" ? "Tap play to carry on." : "This verse could not load. Check your connection, then tap play, or choose another reciter.");
    });
  }, [urlOf, load, light, update, surah, verses]);

  const pause = useCallback(() => { const l = live.current; l.playing = false; players()[l.use].pause(); setPlaying(false); }, []);
  const resume = useCallback(() => play(live.current.at, false), [play]);
  const start = useCallback((n: number) => { live.current.done = 0; play(n === 1 && basmalah ? 0 : n); }, [play, basmalah]);
  const step = useCallback((d: number) => { const n = Math.max(1, Math.min(verses, (live.current.at || 1) + d)); live.current.done = 0; play(n); }, [play, verses]);

  // Choices, and where to begin: /quran/2#a142 starts at verse 142.
  useEffect(() => {
    opts.current = loadListen(); setSet(opts.current);
    const n = Number(location.hash.match(/^#a(\d+)$/)?.[1]);
    live.current.at = n >= 1 && n <= verses ? n : 1; setAt(live.current.at);
    if (carryOn) { carryOn = false; start(1); }
    return () => { if (!carryOn) { const two = pair; two?.forEach(a => a.pause()); } };
  }, [start, verses]);

  // Word timing for this surah, when the reciter has it.
  const who = set?.reciter;
  useEffect(() => {
    timing.current = null;
    const r = RECITERS.find(x => x.id === who);
    if (!r?.words) return;
    let gone = false;
    fetch(`/quran-timing/${r.id}/${surah}.json`).then(x => x.ok ? x.json() : null).then(data => {
      if (gone || !data) return;
      timing.current = { id: r.id, data };
      if (live.current.playing) light(live.current.at);
    }).catch(() => { /* the whole verse is highlighted instead */ });
    return () => { gone = true; };
  }, [who, surah, light]);

  // What happens when a verse ends, and when the sound stops by itself (a call, headphones out).
  useEffect(() => {
    const two = players();
    const ended = (e: Event) => {
      const l = live.current;
      if (e.target !== two[l.use] || !l.playing) return;
      if (l.at > 0 && l.done + 1 < (opts.current?.repeat ?? 1)) { l.done++; play(l.at); return; }
      l.done = 0;
      if (l.at < verses) { play(l.at + 1); return; }
      l.playing = false; setPlaying(false);
      if (next) { carryOn = true; router.push(`/quran/${next.n}`); } else { unlight(); setMessage("You have reached the end of the Qur'an. May it be accepted from you."); }
    };
    const paused = (e: Event) => { const l = live.current, a = e.target as HTMLAudioElement; if (a === two[l.use] && l.playing && !a.ended) { l.playing = false; setPlaying(false); } };
    const scrolled = () => { live.current.moved = Date.now(); };
    two.forEach(a => { a.addEventListener("ended", ended); a.addEventListener("pause", paused); });
    addEventListener("wheel", scrolled, { passive: true }); addEventListener("touchmove", scrolled, { passive: true });
    return () => { two.forEach(a => { a.removeEventListener("ended", ended); a.removeEventListener("pause", paused); }); removeEventListener("wheel", scrolled); removeEventListener("touchmove", scrolled); };
  }, [play, next, router, unlight, verses]);

  // Light each word as it is recited.
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const draw = () => {
      const l = live.current, w = words.current, spans = l.at > 0 ? timing.current?.data[l.at] : undefined;
      if (w && spans) {
        const a = players()[l.use], i = fits(spans, a.duration) ? spanAt(spans, a.currentTime * 1000) : -1, skip = l.at === 1 && basmalah ? 4 : 0;
        const on = i < 0 ? [] : w.els.slice(skip + spans[i][0], skip + spans[i][1]);
        if (on[0] !== w.on[0] || on.length !== w.on.length) { w.on.forEach(e => e.classList.remove("on")); on.forEach(e => e.classList.add("on")); w.on = on; }
      } else if (w && l.at === 0 && !w.on.length) { w.on = w.els.slice(0, 4); w.on.forEach(e => e.classList.add("on")); }
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [playing, basmalah]);

  // The play button beside each verse.
  useEffect(() => {
    const list = document.querySelector(".ayahs");
    const tap = (e: Event) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button.vplay");
      if (!b) return;
      const n = Number(b.dataset.verse), l = live.current;
      if (l.playing && (l.at || 1) === n) pause(); else if (!l.playing && (l.at || 1) === n && players()[l.use].currentTime > 0 && l.url[l.use] === urlOf(l.at)) resume(); else start(n);
    };
    list?.addEventListener("click", tap);
    return () => list?.removeEventListener("click", tap);
  }, [pause, resume, start, urlOf]);
  useEffect(() => {
    document.querySelectorAll<HTMLButtonElement>(".ayahs button.vplay").forEach(b => {
      const on = playing && Number(b.dataset.verse) === (at || 1);
      b.classList.toggle("on", on);
      b.setAttribute("aria-label", `${on ? "Pause" : "Listen from"} verse ${surah}:${b.dataset.verse}`);
    });
  }, [at, playing, surah]);

  // Lock screen and headphone buttons.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !open) return;
    const m = navigator.mediaSession;
    m.metadata = new MediaMetadata({ title: `${name} ${surah}:${at || 1}`, artist: reciter().name, album: "The Qur'an · Knowlege.org", artwork: [{ src: "/icon.svg", type: "image/svg+xml" }] });
    m.playbackState = playing ? "playing" : "paused";
    const acts: Array<[MediaSessionAction, () => void]> = [["play", resume], ["pause", pause], ["previoustrack", () => step(-1)], ["nexttrack", () => step(1)]];
    acts.forEach(([a, f]) => { try { m.setActionHandler(a, f); } catch { /* not offered by this browser */ } });
    return () => acts.forEach(([a]) => { try { m.setActionHandler(a, null); } catch { /* same */ } });
  }, [open, at, playing, name, surah, who, reciter, resume, pause, step]);

  function changeReciter(id: string) {
    const was = live.current.playing;
    players().forEach(a => a.pause()); live.current.url = ["", ""]; live.current.done = 0;
    update({ reciter: id });
    if (was) play(live.current.at); else setMessage("");
  }

  const last = set?.last, mine = last?.surah === surah && last.n > 1 && !open ? last.n : 0;
  const toggle = () => playing ? pause() : open && players()[live.current.use].currentTime > 0 ? resume() : start(live.current.at || 1);
  return <>
    <div className="qstart">
      <button type="button" className="btn primary" onClick={toggle}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? PAUSE : PLAY} fill="currentColor" /></svg>{playing ? "Pause" : "Listen"}</button>
      {mine > 0 && <button type="button" className="btn" onClick={() => start(mine)}>Continue from verse {surah}:{mine}</button>}
      <p className="help">Tap the button beside any verse to start there. Recitation is streamed free from <a href="https://alquran.cloud/credits" target="_blank" rel="noopener noreferrer">Al Quran Cloud</a>; the reciters keep their rights. <Link href="/terms#recitation">About the recitations</Link></p>
    </div>
    {open && set && <div className="qbar" role="region" aria-label="Qur'an player"><div className="shell">
      <div className="qmain">
        <button type="button" onClick={() => step(-1)} disabled={at <= 1} aria-label="Previous verse"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3v16H5zM20 4v16L9 12z" fill="currentColor" /></svg></button>
        <button type="button" className="big" onClick={toggle} aria-label={playing ? "Pause" : "Play"}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? PAUSE : PLAY} fill="currentColor" /></svg></button>
        <button type="button" onClick={() => step(1)} disabled={at >= verses} aria-label="Next verse"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4h3v16h-3zM4 4l11 8L4 20z" fill="currentColor" /></svg></button>
        <span className="qwhere"><b>{name}</b> {at === 0 ? "Bismillah" : `${surah}:${at}`}</span>
      </div>
      <div className="qopts">
        <label><span className="sr">Reciter</span><select value={set.reciter} onChange={e => changeReciter(e.target.value)}>{RECITERS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <button type="button" className={set.repeat > 1 ? "on" : ""} onClick={() => { live.current.done = 0; update({ repeat: after(REPEATS, set.repeat) }); }} title="Repeat each verse, to memorise it">{set.repeat > 1 ? `Repeat ${set.repeat}×` : "Repeat off"}</button>
        <button type="button" onClick={() => { const speed = after(SPEEDS, set.speed); update({ speed }); players().forEach(a => { a.playbackRate = speed; }); }}>Speed {set.speed}×</button>
      </div>
      {message && <p className="qmsg" role="status">{message}</p>}
    </div></div>}
  </>;
}

/** /quran: a way back to the verse last heard. */
export function ContinueListening({ names }: { names: string[] }) {
  const [last, setLast] = useState<Listen["last"]>();
  useEffect(() => { try { if (localStorage.getItem(LISTEN_KEY)) setLast(loadListen().last); } catch { /* storage blocked */ } }, []);
  if (!last || !names[last.surah - 1]) return null;
  return <p className="qcontinue"><Link className="btn primary" href={`/quran/${last.surah}#a${last.n}`}>Continue: {names[last.surah - 1]} {last.surah}:{last.n}</Link></p>;
}
