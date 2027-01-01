"use client";
import { useRef, useState } from "react";
import { ADHAN_AUDIO } from "../lib/adhan-audio";
import { useI18n } from "./I18n";

/** Plays or stops the full Adhan. The sound file is fetched only after the tap. */
export function PlayAdhan() {
  const { t } = useI18n();
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (playing) { a.pause(); a.currentTime = 0; setPlaying(false); return; }
    setFailed(false); setPlaying(true);
    a.play().catch(e => { setPlaying(false); if (e?.name !== "AbortError") setFailed(true); });
  }

  return <>
    {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
    <audio ref={audio} src={ADHAN_AUDIO.src} preload="none" onEnded={() => setPlaying(false)} />
    <button type="button" className="playadhan" onClick={toggle} aria-pressed={playing}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? "M5 5h14v14H5z" : "M6 3l15 9-15 9z"} fill="currentColor" /></svg>
      {playing ? t("Stop") : t("Play Adhan")}
    </button>
    {failed && <p className="playfail" role="status">{t("The Adhan could not play. Please try again.")}</p>}
  </>;
}
