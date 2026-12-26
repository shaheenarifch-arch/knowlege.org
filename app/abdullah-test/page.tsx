import { Abdullah } from "../../components/Abdullah";

export const metadata = { title: "Abdullah: test page", description: "Private test page for the Knowlege.org website guide.", robots: { index: false, follow: false } };

export default function Page() {
  return <main className="shell page">
    <span className="tag">Test page</span>
    <h1>Try Abdullah</h1>
    <p className="lead">Abdullah finds the right part of our website and shows it word for word. He does not write answers of his own. This page is not linked from the site; please test him here before he goes on every page.</p>
    <h2>What to check</h2>
    <ul>
      <li>Is the passage the right one for the question?</li>
      <li>If we have no page on something, does he say so?</li>
      <li>Try Qur&apos;an references such as 2:255, and questions in Urdu or Arabic.</li>
    </ul>
    <Abdullah startOpen />
  </main>;
}
