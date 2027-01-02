import { NextResponse } from "next/server";
import { z } from "zod";
import { guestDb } from "../../../lib/guest-posts";
import { mailPathFeedback } from "../../../lib/guest-mail";

/** Questions and feedback from the New to Islam "Path to Success" (/new-to-islam). */
const Schema = z.object({
  kind: z.enum(["question", "final"]),
  step: z.string().regex(/^[a-z-]{2,40}$/),
  message: z.string().max(3000).optional().default(""),
  helped: z.string().max(2000).optional().default(""),
  unclear: z.string().max(2000).optional().default(""),
  rating: z.number().int().min(1).max(5).optional(),
  wantsMentor: z.boolean().optional().default(false),
  location: z.string().max(200).optional().default(""),
  email: z.union([z.string().email().max(200), z.literal("")]).optional().default(""),
  completed: z.number().int().min(0).max(20).optional(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

// Saved in Cloudflare D1, in the same database as the newsletter (binding "NEWSLETTER_DB" in wrangler.jsonc).
// To read it: npx wrangler d1 execute newsletter --remote --command "SELECT * FROM path_feedback ORDER BY created_at DESC"
// Help: https://developers.cloudflare.com/d1/
const TABLE = `CREATE TABLE IF NOT EXISTS path_feedback (id TEXT PRIMARY KEY, kind TEXT NOT NULL, step TEXT NOT NULL, message TEXT, helped TEXT,
  unclear TEXT, rating INTEGER, wants_mentor INTEGER NOT NULL DEFAULT 0, location TEXT, email TEXT, completed INTEGER,
  status TEXT NOT NULL DEFAULT 'NEW', created_at TEXT NOT NULL DEFAULT (datetime('now')))`;
const MAX_EMAILS_PER_HOUR = 30; // a flood of messages is still saved, but does not fill the inbox

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_FEEDBACK" }, { status: 400 });
  const d = parsed.data;
  if (d.kind === "question" && d.message.trim().length < 3) return NextResponse.json({ error: "EMPTY_MESSAGE" }, { status: 400 });
  try {
    const db = await guestDb();
    await db.prepare(TABLE).bind().run();
    await db.prepare(`INSERT INTO path_feedback (id,kind,step,message,helped,unclear,rating,wants_mentor,location,email,completed)
      VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)`)
      .bind(crypto.randomUUID(), d.kind, d.step, d.message, d.helped, d.unclear, d.rating ?? null, d.wantsMentor ? 1 : 0, d.location, d.email.toLowerCase(), d.completed ?? null).run();
    // It is saved by now, so an email problem must not tell the visitor that it was lost.
    try {
      const recent = await db.prepare("SELECT COUNT(*) AS n FROM path_feedback WHERE created_at > datetime('now','-1 hour')").bind().first<{ n: number }>();
      if ((recent?.n ?? 0) <= MAX_EMAILS_PER_HOUR) await mailPathFeedback(d);
    } catch (e) { console.error("path feedback email failed", e); }
    return NextResponse.json({ ok: true });
  } catch (e) {
    // The page falls back to a pre-filled email when this fails.
    console.error("path feedback failed", e);
    return NextResponse.json({ error: "FEEDBACK_FAILED" }, { status: 503 });
  }
}
