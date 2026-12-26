/** Spots messages about self-harm, abuse or danger. The reply is fixed; the AI never writes it.
 *  Used in the chat window (so these messages never leave the browser) and again on the server. */
export type Crisis = "self" | "danger";
const R = (s: string) => new RegExp(s, "i");
const SELF = [R("\\b(?:kill|hurt|harm|cut|cutting|hurting|killing) (?:myself|herself|himself|themsel(?:f|ves))\\b"), R("\\bsuicid(?:e|al)\\b"), R("\\b(?:end|ending|take|taking) (?:my|her|his|their) (?:own )?life\\b"), R("\\bwant(?:s|ed)? to die\\b|\\bwish i (?:was|were) dead\\b"), R("\\bself[- ]?harm"), R("\\b(?:don'?t|doesn'?t) want to (?:live|be alive|be here anymore)\\b"), R("\\bbetter off (?:dead|without me)\\b"), R("\\bno (?:reason|point) (?:to|in|of) (?:live|living|life|going on|go on)\\b"),
  /خود\s?کشی|مرنا چاہت|جینا نہیں چاہت|انتحار|أنتحر|انتحر|أريد أن أموت|اريد ان اموت|أقتل نفسي|اقتل نفسي/];
const OBJ = "(?:me|us|(?:my|our)(?: \\w+)? (?:daughter|son|child|kids?|children|girl|sister|brother|mother|mom|wife|friend|baby))";
const DANGER = [R("\\b(?:raped?|assault(?:s|ed|ing)?|molest(?:s|ed|ing)?|abus(?:es|ed|ing)|attack(?:s|ed|ing)?|hurt(?:s|ing)?|hit(?:s|ting)?|beat(?:s|ing|en)?|strangl(?:es|ed|ing)|threaten(?:s|ed|ing)?|stalk(?:s|ed|ing)|forc(?:es|ed|ing)) " + OBJ + "\\b"),
  R("\\b(?:i|we|she|he|my \\w+)(?:'ve| have| has)? (?:was|were|been|being|am being|is being|got) (?:\\w+ )?(?:raped|assaulted|molested|abused|beaten|attacked|threatened|strangled)\\b"),
  R("\\bi(?:'?m| am) (?:not safe|unsafe|in danger|scared (?:of my|for my life))|\\bnot safe at home\\b"), R("\\b(?:i need|send|call) (?:the police|an ambulance)\\b"),
  /شوہر.{0,12}مارتا|مجھے مارت|میری جان کو خطرہ|زوجي يضربني|يضربني|حياتي في خطر/];
export function crisisKind(text: string): Crisis | null {
  const t = text.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ");
  return SELF.some(r => r.test(t)) ? "self" : DANGER.some(r => r.test(t)) ? "danger" : null;
}
export interface Line { text: string; href?: string; link?: string }
export const CRISIS: Record<Crisis, { title: string; lines: Line[] }> = {
  self: { title: "Please talk to a person now", lines: [
    { text: "In the US, call or text", href: "tel:988", link: "988" }, { text: "Free, confidential, day and night:", href: "https://988lifeline.org/", link: "988lifeline.org" },
    { text: "In immediate danger in the US, call", href: "tel:911", link: "911" }, { text: "In another country:", href: "https://findahelpline.com/", link: "find a helpline near you" },
    { text: "You matter, and you don't have to face this alone. If you can, stay with someone you trust." }] },
  danger: { title: "Please get help from a person now", lines: [
    { text: "In immediate danger in the US, call", href: "tel:911", link: "911" }, { text: "National Domestic Violence Hotline (US), day and night:", href: "tel:18007997233", link: "1-800-799-7233" },
    { text: "RAINN sexual assault support (US):", href: "tel:18006564673", link: "800-656-4673" }, { text: "In another country:", href: "https://findahelpline.com/", link: "find a helpline near you" },
    { text: "What happened is not your fault. More services:", href: "/help", link: "Help Resource Directory" }] },
};
