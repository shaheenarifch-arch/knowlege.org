import Link from "next/link";
import { localHref, type Locale } from "../lib/i18n";

/** Text with [label](href) links. Keeps a translated sentence in one piece. */
export function Rich({ text, locale = "en" }: { text: string; locale?: Locale }) {
  return <>{text.split(/(\[[^\]]+\]\([^)\s]+\))/).map((x, i) => {
    const m = x.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (!m) return x;
    if (m[2].startsWith("#")) return <a key={i} href={m[2]}>{m[1]}</a>;
    return /^https?:/.test(m[2])
      ? <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>
      : <Link key={i} href={localHref(locale, m[2])}>{m[1]}</Link>;
  })}</>;
}
