import { split } from "../lib/library";
import type { Locale } from "../lib/i18n";

const OPEN = { en: "Open", ur: "کھولیں:", ar: "افتح:" };

/** Text with [Q ..]/[H ..] tokens rendered as source links. */
export function Cited({ text, locale = "en" }: { text: string; locale?: Locale }) {
  return <>{split(text, locale).map((x, i) => typeof x === "string"
    ? x
    : <a key={i} className="cite" href={x.url} target="_blank" rel="noopener noreferrer" title={`${OPEN[locale]} ${x.label}`}>({x.label})</a>)}</>;
}
