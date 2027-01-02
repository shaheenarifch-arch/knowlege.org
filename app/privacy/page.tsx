import Link from "next/link";
export const metadata = { alternates: { canonical: "/privacy" }, title: "Privacy Policy", description: "How Knowlege.org collects, uses and protects your information, including newsletter emails and research questions." };
const EMAIL = "agents@getservices.ai";
export default function Page() {
  return <main className="shell page legal">
    <span className="tag">Privacy</span>
    <h1>Privacy Policy</h1>
    <p className="lead">Last updated: 1 January 2027</p>
    <p>Knowlege.org ("we") collects as little personal information as possible. This policy explains what we collect, why, and the choices you have.</p>
    <h2>Information we collect</h2>
    <ul>
      <li><strong>Newsletter.</strong> If you subscribe to the <Link href="/newsletter">Knowlege Letter</Link>, we store your email address, your chosen language, and the date you gave consent.</li>
      <li><strong>Path to Success messages.</strong> If you send a question or feedback from <Link href="/new-to-islam">New to Islam</Link>, we store what you write and, if you choose to give them, your email and city. An editor receives it by email. We use it to reply and to improve the path, and delete it on request.</li>
      <li><strong>Research Desk searches.</strong> Searches run in your browser. Your search words are sent directly to the public sources being searched (<a href="https://alquran.cloud/api" target="_blank" rel="noopener noreferrer">AlQuran Cloud</a> for the Qur'an, and <a href="https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net" target="_blank" rel="noopener noreferrer">jsDelivr</a>, which serves the hadith collections), not stored by us.</li>
      <li><strong>Questions to Abdullah.</strong> Abdullah is our AI website guide. Your question is sent to our hosting provider's AI service (<a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/" target="_blank" rel="noopener noreferrer">Cloudflare Workers AI</a>) to find the matching page. We do not save questions; we only count how many are asked each day. Please do not include personal details.</li>
      <li><strong>AI research questions.</strong> If AI research is switched on in future, questions you submit are sent to our AI service to generate a cited answer. Please do not include personal details in questions.</li>
      <li><strong>Nearest mosque.</strong> If you share your location or choose a city on <Link href="/mosques">Find a mosque near you</Link>, the place, rounded to about 100 metres, is sent from your browser to the <a href="https://wiki.openstreetmap.org/wiki/Overpass_API" target="_blank" rel="noopener noreferrer">OpenStreetMap Overpass service</a> to look up mosques, and to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Maps</a>, which shows the map on that page. The Google map loads when you open the page, so Google receives your IP address and may set its own cookies. We do not receive or store your location. City names you type are looked up by <a href="https://open-meteo.com/en/terms" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. The map and links to Google Maps are under Google's own policy.</li>
      <li><strong>Ramadan tracker.</strong> What you mark in <Link href="/ramadan/tracker">My Ramadan tracker</Link> stays in your own browser and is never sent to us.</li>
      <li><strong>Technical data.</strong> Our hosting provider (<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare</a>) processes standard request data such as IP address and browser type to deliver and protect the site.</li>
      <li><strong>Language.</strong> On your first visit we choose a language from your browser settings and the country Cloudflare works out from your IP address; we do not store that country. If you pick a language in the menu, one small cookie named "lang" remembers it for a year. It is not used for tracking.</li>
    </ul>
    <p>We do not sell your information, show ads, or accept donations through this site. We do not use advertising or tracking cookies.</p>
    <h2>How we use it</h2>
    <p>We use your email only to send the newsletter you asked for and, if you write to us, to reply. We may use an email delivery service to send the newsletter; it receives only what it needs to deliver it.</p>
    <h2>Your choices</h2>
    <ul>
      <li><strong>Unsubscribe</strong> at any time using the link in any newsletter, or by emailing <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Unsubscribe")}`}>{EMAIL}</a>.</li>
      <li><strong>See, correct or delete</strong> your data by emailing <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Privacy request")}`}>{EMAIL}</a>. We will respond within 30 days.</li>
    </ul>
    <h2>Retention and security</h2>
    <p>We keep newsletter data while you are subscribed and remove it on request. Data is stored with reputable providers using encrypted connections.</p>
    <h2>Children</h2>
    <p>The newsletter is not intended for children under 13, and we do not knowingly collect their information.</p>
    <h2>Changes</h2>
    <p>If we change this policy, we will update the date above. Questions? <Link href="/contact">Contact us</Link>.</p>
  </main>;
}
