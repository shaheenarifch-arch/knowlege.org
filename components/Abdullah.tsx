"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { parsePath, type Locale } from "../lib/i18n";
import { ASK } from "../lib/ask/ui";
import { CRISIS, crisisKind, type Crisis } from "../lib/ask/crisis";
import type { Shown, Text } from "../lib/ask/passages";

type Reply = { type: "answer"; locale: Locale; items: Shown[]; also: Array<{ title: string; url: string }> } | { type: "verse"; surah: number; ayah: number; name: string; ar: string; en: string }
  | { type: "crisis"; kind: Crisis } | { type: "none"; locale: Locale } | { type: "busy" } | { type: "error" };
type Turn = { q: string; r: Reply | null };

const Rich = ({ t }: { t: Text }) => <>{t.map((x, i) => typeof x === "string" ? x : <a key={i} href={x.url} target="_blank" rel="noopener noreferrer">({x.label})</a>)}</>;

/** Verses come straight from our own surah page, so they are always the same text. */
async function verse(r: { surah: number; ayah: number; name: string }): Promise<Reply> {
  const d = new DOMParser().parseFromString(await (await fetch(`/quran/${r.surah}`)).text(), "text/html");
  const el = d.getElementById(`a${r.ayah}`), ar = el?.querySelector(".ar")?.textContent, en = el?.querySelector('p[lang="en"]')?.textContent;
  return ar && en ? { type: "verse", ...r, ar, en } : { type: "error" };
}

function Answer({ r, locale }: { r: Reply; locale: Locale }) {
  if (r.type === "crisis") { const c = CRISIS[r.kind]; return <div className="ab-crisis" role="alert" dir="ltr" lang="en"><strong>{c.title}</strong>{c.lines.map((l, i) => <p key={i}>{l.text}{l.href && <> <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.link}</a></>}</p>)}</div>; }
  const L = "locale" in r ? r.locale : locale, t = ASK[L], dir = L === "en" ? "ltr" : "rtl";
  if (r.type === "busy" || r.type === "error") return <div className="ab-a"><p>{r.type === "busy" ? t.busy : t.error}</p></div>;
  if (r.type === "none") return <div className="ab-a" dir={dir} lang={L}><p>{t.none}</p><ul><li><Link href="/knowledge-hub">{t.hub}</Link></li><li><Link href="/research">{t.research}</Link></li><li><Link href="/contact">{t.contact}</Link></li></ul></div>;
  if (r.type === "verse") return <div className="ab-a"><h3>Qur&apos;an {r.surah}:{r.ayah} · {r.name}</h3><p className="ab-ar" lang="ar" dir="rtl">{r.ar}</p><p lang="en">{r.en}</p><p className="ab-src">{t.from}: Pickthall translation · <a href={`/quran/${r.surah}#a${r.ayah}`}>{t.full}</a></p></div>;
  return <>{r.items.map((p, i) => <div className="ab-a" key={i} dir={dir} lang={L}>
    <h3>{p.heading}</h3>
    {p.body.map((x, j) => <p key={j}><Rich t={x} /></p>)}
    {p.points.length > 0 && <ul>{p.points.map((x, j) => <li key={j}><Rich t={x} /></li>)}</ul>}
    <p className="ab-src">{t.from}: {p.page} · <a href={p.url}>{t.full}</a></p>
    {p.ruling && i === r.items.length - 1 && <p className="ab-note">{t.scholar}</p>}
  </div>)}
  {r.also.length > 0 && <div className="ab-also" dir={dir} lang={L}><p>{t.also}:</p><ul>{r.also.map(a => <li key={a.url}><a href={a.url}>{a.title}</a></li>)}</ul></div>}</>;
}

/** Abdullah: the AI website guide. Shows passages from our pages, word for word. */
export function Abdullah({ startOpen = false }: { startOpen?: boolean }) {
  const path = usePathname() ?? "/", { locale } = parsePath(path), t = ASK[locale], dir = locale === "en" ? "ltr" : "rtl";
  const [open, setOpen] = useState(startOpen), [q, setQ] = useState(""), [turns, setTurns] = useState<Turn[]>([]), [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), opener = useRef<HTMLButtonElement>(null);
  useEffect(() => { log.current?.lastElementChild?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [turns]);
  useEffect(() => { if (open && !startOpen) input.current?.focus(); }, [open, startOpen]);
  const close = () => { setOpen(false); setTimeout(() => opener.current?.focus(), 0); };

  async function ask(text: string) {
    const s = text.trim();
    if (s.length < 2 || busy) return;
    setQ(""); setBusy(true); setTurns(x => [...x, { q: s, r: null }]);
    let r: Reply;
    const kind = crisisKind(s);
    if (kind) r = { type: "crisis", kind };
    else try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: s, locale }) });
      r = await res.json();
      if (r.type === "verse") r = await verse(r);
    } catch { r = { type: "error" }; }
    setTurns(x => x.map((y, i) => i === x.length - 1 ? { ...y, r } : y)); setBusy(false);
  }

  if (!startOpen && /^\/(admin|abdullah-test)(\/|$)/.test(path)) return null; // not on the admin pages; the test page has its own
  if (!open) return <button ref={opener} className="ab-open" dir={dir} lang={locale} onClick={() => setOpen(true)}>{t.open}</button>;
  return <section className="ab-box" role="dialog" aria-label={t.title} dir={dir} lang={locale} onKeyDown={e => { if (e.key === "Escape") close(); }}>
    <header><div><strong>{t.title}</strong><span>{t.sub}</span></div><button onClick={close}>{t.close}</button></header>
    <div className="ab-log" ref={log} aria-live="polite">
      <div className="ab-a"><p>{t.hello}</p><div className="ab-tips">{t.tips.map(x => <button key={x} onClick={() => ask(x)} disabled={busy}>{x}</button>)}</div></div>
      {turns.map((x, i) => <div className="ab-turn" key={i}><p className="ab-q" dir="auto">{x.q}</p>{x.r ? <Answer r={x.r} locale={locale} /> : <p className="ab-wait">{t.looking}</p>}</div>)}
    </div>
    <form onSubmit={e => { e.preventDefault(); ask(q); }}>
      <div><input ref={input} value={q} onChange={e => setQ(e.target.value)} maxLength={300} placeholder={t.ph} aria-label={t.ph} dir="auto" enterKeyHint="send" /><button disabled={busy || q.trim().length < 2}>{t.send}</button></div>
      <small>{t.note}</small>
    </form>
  </section>;
}
