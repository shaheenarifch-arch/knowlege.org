"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ramadanDates } from "../lib/ramadan";
import { useI18n } from "./I18n";

const two = (n: number) => String(n).padStart(2, "0");

/** Home page: live countdown to Ramadan, then "Ramadan Mubarak" for the month. It hides itself when Ramadan is over. */
export function RamadanCounter() {
  const { t, lh } = useI18n();
  // null until the page is running in the browser, so the server and the visitor's clock never disagree
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const { start, end } = ramadanDates();
  if (now !== null && now >= end.getTime()) return null;
  const begun = now !== null && now >= start.getTime();
  const left = now === null ? null : Math.max(0, Math.floor((start.getTime() - now) / 1000));
  const parts: Array<[string, string]> = left === null
    ? [["–", "Days"], ["–", "Hours"], ["–", "Minutes"], ["–", "Seconds"]]
    : [[String(Math.floor(left / 86400)), "Days"], [two(Math.floor(left / 3600) % 24), "Hours"], [two(Math.floor(left / 60) % 60), "Minutes"], [two(left % 60), "Seconds"]];

  return <section className="hm-shell hm-ramadan"><div>
    <div className="hm-rtext">
      <h2>{begun ? t("Ramadan Mubarak") : t("Ramadan begins in")}</h2>
      <p>{begun ? t("Sehri and iftar times for your city") : t("Expected to begin on Monday 8 February 2027, depending on the moon.")}</p>
    </div>
    {!begun && <div className="hm-count" role="timer" aria-live="off">{parts.map(([n, unit]) => <div key={unit}><b>{n}</b><span>{t(unit)}</span></div>)}</div>}
    <div className="hm-btns">
      <Link className="hm-btn cream" href="/ramadan">{t("Sehri and iftar times")}</Link>
      <Link className="hm-btn line" href={lh("/knowledge-hub/fasting")}>{t("Fasting guide")}</Link>
    </div>
  </div></section>;
}
