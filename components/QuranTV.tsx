"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Home-page "Knowlege TV": official Saudi Broadcasting Authority YouTube channels.
 * It starts playing on its own, muted, when the visitor scrolls to it (browsers only allow sound after a tap);
 * a "Tap for sound" button turns the sound on. Help: https://developer.chrome.com/blog/autoplay
 * During Ramadan it opens on Makkah live, where Isha and Taraweeh are shown live every night.
 * Help: https://developers.google.com/youtube/player_parameters
 */

/** First day of Ramadan 1448 AH (expected). Change this one line if the moon sighting moves it. */
const RAMADAN_START = "2027-02-08";
const RAMADAN_DAYS = 30;

const QURAN_TV = { name: "KSA Qur'an TV", url: "https://www.youtube.com/channel/UCos52azQNBgW63_9uDJoPDA" };
const SUNNAH_TV = { name: "KSA Sunnah TV", url: "https://www.youtube.com/channel/UCROKYPep-UuODNwyipe6JMw" };

type Channel = {
  key: string;
  label: string;
  ar: string;
  live: boolean;
  /** For live: the YouTube channel id. For recordings: a playlist id. */
  id: string;
  /** A real still from the channel, shown before play. */
  thumb: string;
  /** Live only: the stream's current video id, tried if the channel's live link fails. Streams restart now and then; update it from the channel's Live tab. */
  liveVideo?: string;
  source: { name: string; url: string };
  about: string;
};

const TILAWAT: Channel = { key: "tilawat", label: "Tilawat", ar: "تلاوات", live: false, id: "PL2L3fSFvuWBXgwl9lcFqHwchccHYQC06x", thumb: "cS2WkR17z7g", source: QURAN_TV, about: "The best-known recitations by the Imams of Masjid al-Haram, Makkah (299 videos)." };
const MAKKAH: Channel = { key: "makkah", label: "Makkah live", ar: "مكة مباشر", live: true, id: "UCos52azQNBgW63_9uDJoPDA", thumb: "IsJTAdC3-Jw", liveVideo: "IsJTAdC3-Jw", source: QURAN_TV, about: "Live from Masjid al-Haram, 24 hours a day, with Qur'an recitation between the prayers." };
const MADINAH: Channel = { key: "madinah", label: "Madinah live", ar: "المدينة مباشر", live: true, id: "UCROKYPep-UuODNwyipe6JMw", thumb: "-mr6TD6YxR8", liveVideo: "-mr6TD6YxR8", source: SUNNAH_TV, about: "Live from Masjid an-Nabawi, the Prophet's Mosque in Madinah." };
const DUAS: Channel = { key: "duas", label: "Duas", ar: "دعاء", live: false, id: "PL2L3fSFvuWBXnaEjS0OdkMVAwZ-XQu02O", thumb: "O3jgNgMnBIk", source: QURAN_TV, about: "Supplications (duas) recorded at Masjid al-Haram (94 videos)." };
const TARAWEEH_REPLAY: Channel = { key: "taraweeh", label: "Taraweeh replay", ar: "التراويح", live: false, id: "PL2L3fSFvuWBU2XahLtNiYxgOST3YM_lA6", thumb: "8xhPODGSpQQ", source: QURAN_TV, about: "Isha and Taraweeh prayers from Masjid al-Haram, recorded last Ramadan (1447 AH)." };

function inRamadan(now: Date) {
  const [y, m, d] = RAMADAN_START.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + RAMADAN_DAYS);
  return now >= start && now < end;
}

/** attempt 0: the channel's live link (always the current stream); attempt 1: the stream's known video id. */
function embedUrl(c: Channel, origin: string, attempt: number, muted: boolean) {
  const path = !c.live ? `https://www.youtube-nocookie.com/embed/videoseries?list=${c.id}&`
    : attempt === 0 ? `https://www.youtube.com/embed/live_stream?channel=${c.id}&`
    : `https://www.youtube-nocookie.com/embed/${c.liveVideo}?`;
  return `${path}autoplay=1&mute=${muted ? 1 : 0}&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`;
}

/* Minimal typing for the YouTube IFrame API, loaded only after a tap. */
type YTPlayer = { destroy(): void; unMute(): void; setVolume(v: number): void; playVideo(): void };
type YTNamespace = { Player: new (el: HTMLIFrameElement, opts: { events: { onError: () => void } }) => YTPlayer };
declare global { interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void } }

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) apiPromise = new Promise(resolve => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

export function QuranTV() {
  const [ramadan, setRamadan] = useState(false);
  const [current, setCurrent] = useState<Channel>(TILAWAT);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [muted, setMuted] = useState(true);      // is the sound button showing
  const [loadMuted, setLoadMuted] = useState(true); // does the player load muted
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const player = useRef<YTPlayer | null>(null);

  useEffect(() => {
    if (inRamadan(new Date())) { setRamadan(true); setCurrent(MAKKAH); }
  }, []);

  // Autoplay (muted) once the TV is on screen, so the page itself still loads fast.
  useEffect(() => {
    const el = section.current;
    if (!el || !("IntersectionObserver" in window)) { setPlaying(true); return; }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setPlaying(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function soundOn() {
    const p = player.current;
    if (p) { try { p.unMute(); p.setVolume(100); p.playVideo(); setMuted(false); return; } catch { /* fall through */ } }
    setMuted(false); setLoadMuted(false); // reloads the player with sound, after this tap
  }

  const channels = ramadan ? [MAKKAH, TARAWEEH_REPLAY, TILAWAT, MADINAH, DUAS] : [TILAWAT, MAKKAH, MADINAH, DUAS];

  // When a live stream is off air or won't load, fall back to recitations.
  useEffect(() => {
    if (!playing || !frame.current) return;
    let cancelled = false;
    const el = frame.current;
    const showing = current;
    const tried = attempt;
    loadApi().then(YT => {
      if (cancelled) return;
      player.current = new YT.Player(el, { events: { onError: () => {
        if (showing.key === TILAWAT.key) return;
        if (showing.live && showing.liveVideo && tried === 0) { setAttempt(1); return; }
        setAttempt(0);
        setNotice(`${showing.label} isn't available right now${showing.live ? ", the live stream may be off air" : ""}, so recitations are playing instead.`);
        setCurrent(TILAWAT);
      } } });
    }).catch(() => {});
    return () => { cancelled = true; player.current = null; };
  }, [playing, current, attempt]);

  function pick(c: Channel) {
    setNotice("");
    setAttempt(0);
    setMuted(false); setLoadMuted(false); // a tap on a channel counts as asking for sound
    setCurrent(c);
    setPlaying(true);
  }

  const label = ramadan && current.key === MAKKAH.key ? "Live Taraweeh from Makkah" : current.label;
  const origin = typeof window === "undefined" ? "https://knowlege.org" : window.location.origin;

  return <section className="qtv" aria-labelledby="qtv-h" ref={section}>
    <div className="shell">
      <div className="qtvhead">
        <span className="tag">{ramadan ? "Ramadan Mubarak" : "Knowlege TV"}</span>
        <h2 id="qtv-h">{ramadan ? "Live Taraweeh from Makkah" : "Tilawat-e-Qur'an and live from the Haramain"}</h2>
        <p>{ramadan
          ? "Watch Isha and Taraweeh live from Masjid al-Haram every night of Ramadan, or replay last year's prayers."
          : "Listen to the Imams of Masjid al-Haram recite the Qur'an, or watch live from Makkah and Madinah."}</p>
      </div>

      <div className="qtvscreen">
        {playing
          ? <iframe ref={frame} key={`${current.key}-${attempt}`} src={embedUrl(current, origin, attempt, loadMuted)} title={`${label} — ${current.source.name}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
          : <button type="button" className="qtvplay" onClick={() => setPlaying(true)} aria-label={`Play ${label}`}>
              <img src={`https://i.ytimg.com/vi/${current.thumb}/hqdefault.jpg`} alt={`${label}: a still from ${current.source.name}`} width="480" height="360" loading="lazy"/>
              <span className="qtvbig" aria-hidden="true">▶</span>
              <span className="qtvnow">{current.live && <span className="qtvlive">LIVE</span>}{label}</span>
            </button>}
        {playing && muted && <button type="button" className="qtvsound" onClick={soundOn}>🔊 Tap for sound</button>}
      </div>

      {notice && <p className="qtvnotice" role="status">{notice}</p>}

      <div className="qtvtabs" role="group" aria-label="Choose what to watch">
        {channels.map(c => <button type="button" key={c.key} className={c.key === current.key ? "on" : ""} aria-pressed={c.key === current.key} onClick={() => pick(c)}>
          {c.live && <span className="qtvdot" aria-hidden="true"/>}
          {ramadan && c.key === MAKKAH.key ? "Taraweeh live" : c.label}
          <span className="ar" lang="ar">{c.ar}</span>
        </button>)}
      </div>

      <p className="qtvabout">{current.about} Source: <a href={current.source.url} target="_blank" rel="noopener noreferrer">{current.source.name}</a>, an official channel of the Saudi Broadcasting Authority.</p>
      <p className="help">The TV starts on its own without sound when you reach it; tap "Tap for sound" to hear it (browsers don't allow sound until you tap). Live streams come straight from the Haramain, so you hear the live prayer at prayer times, and the clock on screen is Makkah time (GMT+3). If a stream stays blank, it may be off air for a while: pick Tilawat or <a href={current.source.url} target="_blank" rel="noopener noreferrer">watch on YouTube</a>. Find your own <a href="#prayer-times">prayer times</a> below.</p>
    </div>
  </section>;
}
