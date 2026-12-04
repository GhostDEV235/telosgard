// Invite Requests (CONTEXT.md, docs/landingPRD.md §5): a Visitor asks to join from the landing page;
// the Owner or Support answers with an Invite Link from the dashboard.
//
// Spam protection without a CAPTCHA (no third-party scripts, ADR 0009): a hidden trap field, a
// minimum time between page load and submit, at most RATE_MAX requests per IP per hour, and one
// request per email. A rejected bot, a repeat and a rate-limited request all get the same answer as
// a real one, so the form never reveals who is already on the list.

import { sha256 } from "./auth";
import { createInviteLink } from "./enroll";

export const MIN_ELAPSED_MS = 3000;
export const RATE_MAX = 5;
export const RATE_WINDOW_MS = 3600_000;
export const RETAIN_ANSWERED_MS = 365 * 24 * 3600_000;
const LEVELS = ["new", "demo", "live"] as const;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,63}$/;

/** `stored` holds the new request's level and language when one was saved (for the Owner alert), else null. */
export type SubmitResult = { ok: true; stored: { level: string; lang: string } | null } | { ok: false; status: 400 | 404; message: string };

/** Handles POST /api/invite-requests. `open` is the INVITE_REQUESTS_OPEN switch. */
export async function submitInviteRequest(db: D1Database, raw: unknown, ip: string | null, open: boolean, now = Date.now()): Promise<SubmitResult> {
  if (!open) return { ok: false, status: 404, message: "Invite requests aren't open yet." };
  const b = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  // Bots: the trap field filled, or sent faster than a person could. Quietly accepted, nothing stored.
  if (typeof b.website === "string" && b.website.trim() !== "") return { ok: true, stored: null };
  const elapsed = Number(b.elapsedMs);
  if (!Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) return { ok: true, stored: null };

  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) return { ok: false, status: 400, message: "Please enter a valid email address." };
  const level = LEVELS.includes(b.level as (typeof LEVELS)[number]) ? (b.level as string) : "new";
  const lang = b.lang === "fr" ? "fr" : "en";
  const ref = typeof b.ref === "string" && /^[\w.-]{1,40}$/.test(b.ref) ? b.ref : null;
  const news = b.news === true ? 1 : 0;

  if (ip && !(await withinRate(db, ip, now))) return { ok: true, stored: null };
  // Tagged with a Community only when the ref is an active Community's code (ADR 0010).
  const r = await db
    .prepare(
      "INSERT OR IGNORE INTO invite_requests (id, email, level, news, lang, ref, created_at, community) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, (SELECT code FROM communities WHERE code = lower(?6) AND status = 'active'))",
    )
    .bind(crypto.randomUUID(), email, level, news, lang, ref, now)
    .run();
  return { ok: true, stored: r.meta.changes ? { level, lang } : null };
}

/** Counts this request against its IP's hourly allowance; false once the allowance is used up. */
async function withinRate(db: D1Database, ip: string, now: number): Promise<boolean> {
  const key = await sha256(ip);
  await db.prepare("DELETE FROM invite_request_rate WHERE window_start < ?1").bind(now - RATE_WINDOW_MS).run();
  const row = await db
    .prepare(
      "INSERT INTO invite_request_rate (key, window_start, count) VALUES (?1, ?2, 1) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count",
    )
    .bind(key, now)
    .first<{ count: number }>();
  return (row?.count ?? 1) <= RATE_MAX;
}

export interface InviteRequestRow {
  id: string;
  email: string;
  level: string;
  news: boolean;
  lang: string;
  ref: string | null;
  community: string | null;
  createdAt: number;
  answeredAt: number | null;
}

export async function listInviteRequests(db: D1Database): Promise<InviteRequestRow[]> {
  const { results } = await db
    .prepare("SELECT id, email, level, news, lang, ref, community, created_at, answered_at FROM invite_requests ORDER BY created_at DESC LIMIT 1000")
    .all<{ id: string; email: string; level: string; news: number; lang: string; ref: string | null; community: string | null; created_at: number; answered_at: number | null }>();
  return results.map((r) => ({ id: r.id, email: r.email, level: r.level, news: r.news === 1, lang: r.lang, ref: r.ref, community: r.community, createdAt: r.created_at, answeredAt: r.answered_at }));
}

/** Creates an Invite Link for a request and marks it answered. Null if there's no such request. */
export async function answerInviteRequest(db: D1Database, id: string, createdBy: string, origin: string, now = Date.now()) {
  const req = await db.prepare("SELECT id FROM invite_requests WHERE id = ?1").bind(id).first();
  if (!req) return null;
  const link = await createInviteLink(db, createdBy, origin, now);
  await db.prepare("UPDATE invite_requests SET answered_at = ?1, invite_id = ?2 WHERE id = ?3").bind(now, link.id, id).run();
  return link;
}

export async function deleteInviteRequests(db: D1Database, ids: string[]): Promise<number> {
  let n = 0;
  for (const id of ids.slice(0, 500)) {
    const r = await db.prepare("DELETE FROM invite_requests WHERE id = ?1 RETURNING id").bind(id).first();
    if (r) n++;
  }
  return n;
}

/** Daily: answered requests are kept 12 months, then deleted (privacy notice §5). */
export async function purgeOldInviteRequests(db: D1Database, now = Date.now()): Promise<number> {
  const r = await db.prepare("DELETE FROM invite_requests WHERE answered_at IS NOT NULL AND answered_at < ?1").bind(now - RETAIN_ANSWERED_MS).run();
  return r.meta.changes ?? 0;
}
