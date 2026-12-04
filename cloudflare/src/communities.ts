// Communities (CONTEXT.md, docs/telosgard-communities.md, ADR 0010). A Partner's audience on
// Telosgard: a banner on the landing page for `?ref=<code>`, the tag on Invite Requests sent through
// it, and the Learners who joined that way. No money is involved yet; Partners have no accounts.

export const CODE = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/;
export const MAX_NAME = 80;
export const MAX_BIO = 400;
export const MAX_PHOTO_BYTES = 1024 * 1024;
const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
const WEEK = 7 * 24 * 3600_000;

export type Status = "active" | "paused";

export interface CommunityRow {
  code: string;
  partnerName: string;
  bioEn: string;
  bioFr: string;
  hasPhoto: boolean;
  status: Status;
  createdAt: number;
  updatedAt: number;
}

interface Raw {
  code: string;
  partner_name: string;
  bio_en: string;
  bio_fr: string;
  photo_key: string | null;
  status: string;
  created_at: number;
  updated_at: number;
}

const toRow = (r: Raw): CommunityRow => ({
  code: r.code,
  partnerName: r.partner_name,
  bioEn: r.bio_en,
  bioFr: r.bio_fr,
  hasPhoto: r.photo_key != null,
  status: r.status === "paused" ? "paused" : "active",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** The ref a Visitor arrived with, as a Community code (lower-cased), or null if it can't be one. */
export function asCode(ref: unknown): string | null {
  if (typeof ref !== "string") return null;
  const c = ref.trim().toLowerCase();
  return CODE.test(c) ? c : null;
}

export async function getCommunity(db: D1Database, code: string): Promise<CommunityRow | null> {
  const r = await db.prepare("SELECT * FROM communities WHERE code = ?1").bind(code).first<Raw>();
  return r ? toRow(r) : null;
}

/** What the landing banner shows. Null for an unknown or Paused code, which shows the normal page. */
export async function publicCommunity(db: D1Database, ref: string) {
  const code = asCode(ref);
  if (!code) return null;
  const c = await getCommunity(db, code);
  if (!c || c.status !== "active") return null;
  return {
    code: c.code,
    partnerName: c.partnerName,
    bioEn: c.bioEn,
    bioFr: c.bioFr,
    photo: c.hasPhoto ? `/api/communities/${c.code}/photo?v=${c.updatedAt}` : null,
  };
}

function clean(s: unknown, max: number): string {
  return typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

type Fields = { partnerName: string; bioEn: string; bioFr: string };

function fields(b: Record<string, unknown>, prev?: CommunityRow): Fields | string {
  const partnerName = b.partnerName === undefined && prev ? prev.partnerName : clean(b.partnerName, MAX_NAME);
  if (!partnerName) return "Give the Partner's name.";
  return {
    partnerName,
    bioEn: b.bioEn === undefined && prev ? prev.bioEn : clean(b.bioEn, MAX_BIO),
    bioFr: b.bioFr === undefined && prev ? prev.bioFr : clean(b.bioFr, MAX_BIO),
  };
}

export async function createCommunity(db: D1Database, b: Record<string, unknown>, now = Date.now()): Promise<CommunityRow | string> {
  const code = typeof b.code === "string" ? b.code.trim().toLowerCase() : "";
  if (!CODE.test(code)) return "Codes are 3–30 lowercase letters, digits or hyphens, starting and ending with a letter or digit.";
  const f = fields(b);
  if (typeof f === "string") return f;
  if (await getCommunity(db, code)) return "That code is taken. Codes are permanent, so choose another.";
  await db
    .prepare("INSERT INTO communities (code, partner_name, bio_en, bio_fr, status, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, 'active', ?5, ?5)")
    .bind(code, f.partnerName, f.bioEn, f.bioFr, now)
    .run();
  return (await getCommunity(db, code))!;
}

/** Edits the Partner's details and/or status. The code never changes. */
export async function updateCommunity(db: D1Database, code: string, b: Record<string, unknown>, now = Date.now()) {
  const prev = await getCommunity(db, code);
  if (!prev) return null;
  const f = fields(b, prev);
  if (typeof f === "string") return f;
  const status: Status = b.status === "paused" ? "paused" : b.status === "active" ? "active" : prev.status;
  await db
    .prepare("UPDATE communities SET partner_name = ?1, bio_en = ?2, bio_fr = ?3, status = ?4, updated_at = ?5 WHERE code = ?6")
    .bind(f.partnerName, f.bioEn, f.bioFr, status, now, code)
    .run();
  return { before: prev, after: (await getCommunity(db, code))! };
}

/** Checks the image's own first bytes, so a public URL never serves anything but a picture. */
export function photoType(bytes: Uint8Array): (typeof PHOTO_TYPES)[number] | null {
  const at = (i: number, ...v: number[]) => v.every((x, j) => bytes[i + j] === x);
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  return null;
}

export async function setPhoto(db: D1Database, files: R2Bucket, code: string, bytes: Uint8Array | null, now = Date.now()) {
  const key = `communities/${code}`;
  if (bytes) {
    const type = photoType(bytes);
    if (!type) return "Choose a PNG, JPEG or WebP image.";
    if (bytes.byteLength > MAX_PHOTO_BYTES) return "Photos up to 1 MB.";
    await files.put(key, bytes, { httpMetadata: { contentType: type } });
  } else {
    await files.delete(key);
  }
  await db.prepare("UPDATE communities SET photo_key = ?1, updated_at = ?2 WHERE code = ?3").bind(bytes ? key : null, now, code).run();
  return null;
}

/** The photo of an active Community, served with headers that stop it being read as anything else. */
export async function photoResponse(db: D1Database, files: R2Bucket, ref: string): Promise<Response | null> {
  const c = await publicCommunity(db, ref);
  if (!c?.photo) return null;
  const obj = await files.get(`communities/${c.code}`);
  if (!obj) return null;
  return new Response(obj.body, {
    headers: {
      "content-type": obj.httpMetadata?.contentType ?? "application/octet-stream",
      "cache-control": "public, max-age=86400",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'",
    },
  });
}

/**
 * Each Community with its numbers, for the Owner to share with the Partner: Invite Requests (and how
 * many still wait), Learners who joined, those active in the last 7 days, and lessons passed.
 */
export async function listCommunities(db: D1Database, now = Date.now()) {
  const { results } = await db.prepare("SELECT * FROM communities ORDER BY created_at DESC").all<Raw>();
  const reqs = await db
    .prepare("SELECT community, COUNT(*) AS n, SUM(CASE WHEN answered_at IS NULL THEN 1 ELSE 0 END) AS waiting FROM invite_requests WHERE community IS NOT NULL GROUP BY community")
    .all<{ community: string; n: number; waiting: number }>();
  const learners = await db
    .prepare(`SELECT id, "community" AS community FROM "user" WHERE "community" IS NOT NULL AND "deleteAfter" IS NULL`)
    .all<{ id: string; community: string }>();
  const active = new Set(
    (await db.prepare("SELECT DISTINCT user_id FROM events WHERE at >= ?1 AND type != 'signed_up'").bind(now - WEEK).all<{ user_id: string }>()).results.map((r) => r.user_id),
  );
  // Parsed here rather than with SQLite's JSON functions, like learners.ts (ADR 0006).
  const passed = new Map<string, number>();
  const progress = await db.prepare("SELECT user_id, body FROM docs WHERE kind = 'progress'").all<{ user_id: string; body: string }>();
  for (const r of progress.results) {
    try {
      if (JSON.parse(r.body)?.passedAt != null) passed.set(r.user_id, (passed.get(r.user_id) ?? 0) + 1);
    } catch {
      /* a malformed document counts as not passed */
    }
  }
  return results.map((r) => {
    const mine = learners.results.filter((l) => l.community === r.code);
    const lessons = mine.map((l) => passed.get(l.id) ?? 0);
    const q = reqs.results.find((x) => x.community === r.code);
    return {
      ...toRow(r),
      requests: q?.n ?? 0,
      waiting: q?.waiting ?? 0,
      learners: mine.length,
      activeThisWeek: mine.filter((l) => active.has(l.id)).length,
      lessonsPassed: lessons.reduce((a, b) => a + b, 0),
      mostLessonsPassed: lessons.length ? Math.max(...lessons) : 0,
    };
  });
}

/** The Owner sets or clears a Learner's Community (ADR 0010). Null code clears it. */
export async function setLearnerCommunity(db: D1Database, userId: string, code: string | null) {
  if (code !== null && !(await getCommunity(db, code))) return "No such Community.";
  const before = await db.prepare(`SELECT "community" AS c FROM "user" WHERE id = ?1`).bind(userId).first<{ c: string | null }>();
  if (!before) return "No such Learner.";
  await db.prepare(`UPDATE "user" SET "community" = ?1 WHERE id = ?2`).bind(code, userId).run();
  return { before: before.c, after: code };
}

/**
 * At account creation: copy the Community of the Invite Request this Invite Link answered (ADR 0010).
 * Called with the invite id the sign-up spent; does nothing for codes, direct invites or untagged requests.
 */
export async function attributeSignUp(db: D1Database, userId: string, inviteId: string) {
  const r = await db.prepare("SELECT community FROM invite_requests WHERE invite_id = ?1 AND community IS NOT NULL").bind(inviteId).first<{ community: string }>();
  if (!r) return null;
  await db.prepare(`UPDATE "user" SET "community" = ?1 WHERE id = ?2 AND "community" IS NULL`).bind(r.community, userId).run();
  return r.community;
}

/** The Learner's Community, for Settings ("You joined through …"). */
export async function learnerCommunity(db: D1Database, userId: string) {
  return db
    .prepare(`SELECT c.code AS code, c.partner_name AS partnerName FROM "user" u JOIN communities c ON c.code = u."community" WHERE u.id = ?1`)
    .bind(userId)
    .first<{ code: string; partnerName: string }>();
}
