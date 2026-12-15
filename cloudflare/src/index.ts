// Telosgard's Worker (ADR 0003, 0004). Static files are served by Workers static assets; this code
// runs only for /api/*. Every route needs an identity (see auth.ts) and only ever touches that user's rows.
//
//   *      /api/auth/*             Better Auth (sign-up with an invite, sign-in, sign-out, session)
//   GET    /api/me                 → { signedIn, userId?, email?, isOwner?, fullAccess?, staff?, hidden? }
//   *      /api/admin/*            the dashboard's API (admin.ts): staff with two-factor only
//   POST   /api/invites            → { id, url, expiresAt }   (owner only)
//   GET    /api/invites            → [{ id, createdAt, expiresAt, usedAt }]   (owner only)
//   DELETE /api/invites/:id        (owner only)
//   GET    /api/docs?kind=K        → [{ id, data }]          (all of the user's docs of one kind)
//   GET    /api/docs/:id           → data | null
//   PUT    /api/docs/:id           ← JSON with a string `kind`
//   DELETE /api/docs/:id
//   POST   /api/files              ← an image body (≤ 8 MB)  → { id, url }
//   GET    /api/files/:id          → the image, to its owner only
//   POST   /api/claude/(json|text) ← { prompt, tier } → { value } | { text, truncated }
//   POST   /api/password-reset     ← { token, password }   (signed out: a one-time link from staff)
//   GET    /api/communities/:code  → { code, partnerName, bioEn, bioFr, photo }   (public; active Communities only)
//   GET    /api/communities/:code/photo → the Partner's photo   (public)
//   POST   /api/invite-requests    ← { email, level, news, lang, ref, website, elapsedMs }   (public: an Invite Request)
//   POST   /api/account/delete     ← { password }  Account Deletion by the Learner (ADR 0008)
//
// Settings (D3): the Claude limits are read live from the settings table; in Maintenance Mode,
// /api/me says so and Claude calls are refused for everyone but staff (saves still work, so nothing
// a Learner did is lost). /api/me also carries the current Disclaimer version and text.
//
// A daily cron erases accounts whose 7-day deletion grace has ended.

import Anthropic from "@anthropic-ai/sdk";
import { adminRoute } from "./admin";
import { hasFullAccess, identify, INVITE_DAYS, isOwner, makeAuth, roleOf, sha256, type AuthEnv, type Identity } from "./auth";
import { deriveEvents, recordEvents } from "./events";
import { isStaff } from "./roles";
import { eraseDue, makeAuthContext, scheduleDeletion, useResetLink } from "./learners";
import { audit } from "./audit";
import { hiddenLessons } from "./curriculum";
import { askClaude, ClaudeError, parseTier, type MessagesClient, type Mode } from "./claude";
import { claudeLimits, currentDisclaimer, maintenance, writeSetting, type SettingsEnv } from "./settings";
import { APP_PATH } from "./lesson-ids";
import { purgeOldInviteRequests, submitInviteRequest } from "./invite-requests";
import { sendInviteAlert } from "./alerts";
import { learnerCommunity, photoResponse, publicCommunity } from "./communities";

export interface Env extends SettingsEnv {
  FILES: R2Bucket;
  ASSETS: Fetcher;
  /** Worker secret (`wrangler secret put ANTHROPIC_API_KEY`); `.dev.vars` locally. */
  ANTHROPIC_API_KEY?: string;
  /** "true" once the privacy notice is public (docs/landingPRD.md §5); the landing form follows it. */
  INVITE_REQUESTS_OPEN?: string;
  /** Email Routing send_email binding for Owner alerts (src/alerts.ts). */
  ALERTS?: SendEmail;
  /** Worker secret: the verified address that gets the alerts. Unset means no alerts. */
  ALERT_EMAIL?: string;
}

/** The Owner (an OWNER_EMAILS address, or the localhost dev user) gets the Owner's limit; everyone else the Learner limit. */
export async function dailyLimit(env: Env, who: Identity): Promise<number> {
  const limits = await claudeLimits(env);
  return isOwner(env, who) ? limits.owner : limits.learner;
}

/** Builds the Anthropic client; tests swap it for a fake. */
export type ClientFactory = (env: Env) => MessagesClient;
const realClient: ClientFactory = (env) => new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1 });

const DOC_ID = /^[A-Za-z0-9._-]{1,128}$/;
const KIND = /^[a-z][a-z0-9_-]{0,31}$/;
const MAX_DOC_BYTES = 256 * 1024;
const MAX_FILE_BYTES = 8 * 1024 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/** Errors carry a `code` the app's bridge understands (it maps them to PlatformError). */
const fail = (status: number, code: string, message: string) => json({ code, message }, status);

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    return handle(request, env, realClient, ctx);
  },
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const n = await eraseDue(env);
    if (n) console.log(`erased ${n} account(s) after their deletion grace`);
    const purged = await purgeOldInviteRequests(env.DB);
    if (purged) console.log(`deleted ${purged} answered invite request(s) older than 12 months`);
    // Shown in Settings → Keys & integrations, so a stalled cron is visible.
    await writeSetting(env.DB, "cron_last_run", { at: Date.now(), erased: n }, null);
  },
} satisfies ExportedHandler<Env>;

/** `ctx` lets work finish after the response (the invite alert); without it (tests) that work is awaited. */
export async function handle(request: Request, env: Env, makeClient: ClientFactory, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await route(request, env, url, makeClient, ctx);
    } catch (e) {
      console.error("api error", e);
      return fail(500, "unavailable", "Something went wrong on the server.");
    }
}

async function route(request: Request, env: Env, url: URL, makeClient: ClientFactory, ctx?: ExecutionContext): Promise<Response> {
  const path = url.pathname.slice("/api/".length).split("/").filter(Boolean);
  const method = request.method;
  if (path[0] === "auth") {
    if (!env.BETTER_AUTH_SECRET) return fail(503, "unavailable", "Sign-in isn't set up on the server yet.");
    return makeAuth(env, url.origin).handler(request);
  }

  if (path[0] === "password-reset" && path.length === 1 && method === "POST") {
    const b = (await request.json().catch(() => ({}))) as { token?: unknown; password?: unknown };
    const r = await useResetLink(env, url.origin, String(b.token ?? ""), String(b.password ?? ""));
    if (r === "weak") return fail(400, "invalid_argument", "Choose a password of at least 10 characters.");
    if (r === "invalid") return fail(400, "invalid_argument", "This reset link has been used or has expired.");
    return json({ ok: true });
  }

  // A Partner's banner on the landing page (ADR 0010): public, active Communities only.
  if (path[0] === "communities" && path.length === 2 && method === "GET") {
    const c = await publicCommunity(env.DB, path[1]);
    return c ? json(c) : fail(404, "not_found", "No such Community.");
  }
  if (path[0] === "communities" && path.length === 3 && path[2] === "photo" && method === "GET") {
    return (await photoResponse(env.DB, env.FILES, path[1])) ?? fail(404, "not_found", "No such photo.");
  }

  if (path[0] === "invite-requests" && path.length === 1 && method === "POST") {
    const r = await submitInviteRequest(env.DB, await request.json().catch(() => null), request.headers.get("cf-connecting-ip"), env.INVITE_REQUESTS_OPEN === "true");
    if (r.ok && r.stored) {
      const alert = sendInviteAlert(env, r.stored.level, r.stored.lang);
      if (ctx) ctx.waitUntil(alert);
      else await alert;
    }
    return r.ok ? json({ ok: true }) : fail(r.status, r.status === 404 ? "not_found" : "invalid_argument", r.message);
  }

  const who = await identify(request, env);
  if (path[0] === "me" && path.length === 1 && method === "GET") {
    // `hidden`: Hidden Lessons (D2), so the app can show the "being updated" card without another call.
    // `maintenance` (D3): null, or the messages to show; `disclaimer`: the current version and its text.
    const m = await maintenance(env.DB);
    const disclaimer = await currentDisclaimer(env.DB);
    const shared = { maintenance: m.on ? { messageEn: m.messageEn, messageFr: m.messageFr, since: m.since } : null, disclaimer };
    return json(who ? { signedIn: true, userId: who.userId, email: who.email ?? null, isOwner: isOwner(env, who), fullAccess: hasFullAccess(env, who), staff: isStaff(roleOf(env, who)), hidden: await hiddenLessons(env.DB), community: await learnerCommunity(env.DB, who.userId), ...shared } : { signedIn: false, ...shared });
  }
  if (!who) return fail(401, "not_granted", "Sign in to use Telosgard.");

  if (path[0] === "admin") return adminRoute(request, env, who, path.slice(1), url);
  if (path[0] === "account" && path[1] === "delete" && path.length === 2 && method === "POST") return deleteOwnAccount(request, env, who, url);
  if (path[0] === "invites") return invites(request, env, who, path.slice(1), url);
  if (path[0] === "docs") return docs(request, env, who, path.slice(1), url);
  if (path[0] === "files") return files(request, env, who, path.slice(1));
  if (path[0] === "claude" && path.length === 2 && (path[1] === "json" || path[1] === "text") && method === "POST") {
    return claude(request, env, who, path[1], makeClient);
  }
  return fail(404, "invalid_argument", "No such route.");
}

async function docs(request: Request, env: Env, who: Identity, rest: string[], url: URL): Promise<Response> {
  const method = request.method;
  if (rest.length === 0) {
    if (method !== "GET") return fail(405, "invalid_argument", "Use GET to list documents.");
    const kind = url.searchParams.get("kind") ?? "";
    if (!KIND.test(kind)) return fail(400, "invalid_argument", "A valid ?kind= is required.");
    const { results } = await env.DB.prepare("SELECT doc_id, body FROM docs WHERE user_id = ?1 AND kind = ?2 ORDER BY doc_id")
      .bind(who.userId, kind)
      .all<{ doc_id: string; body: string }>();
    return json(results.map((r) => ({ id: r.doc_id, data: JSON.parse(r.body) })));
  }
  const id = rest[0];
  if (rest.length !== 1 || !DOC_ID.test(id)) return fail(400, "invalid_argument", "Bad document id.");

  if (method === "GET") {
    const row = await env.DB.prepare("SELECT body FROM docs WHERE user_id = ?1 AND doc_id = ?2").bind(who.userId, id).first<{ body: string }>();
    return json(row ? JSON.parse(row.body) : null);
  }
  if (method === "PUT") {
    const text = await request.text();
    if (text.length > MAX_DOC_BYTES) return fail(413, "quota_exceeded", "That document is too large.");
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return fail(400, "invalid_argument", "The body must be JSON.");
    }
    const kind = (body as { kind?: unknown } | null)?.kind;
    if (typeof body !== "object" || body === null || Array.isArray(body) || typeof kind !== "string" || !KIND.test(kind)) {
      return fail(400, "invalid_argument", "A document is a JSON object with a string kind.");
    }
    // Events (ADR 0006): what this save changed compared with the stored copy.
    const prev = await env.DB.prepare("SELECT kind, body FROM docs WHERE user_id = ?1 AND doc_id = ?2").bind(who.userId, id).first<{ kind: string; body: string }>();
    let before: Record<string, unknown> | null = null;
    if (prev && prev.kind === kind) {
      try {
        before = JSON.parse(prev.body);
      } catch {}
    }
    const now = Date.now();
    const events = deriveEvents(kind, id, before, body as Record<string, unknown>, now);
    await env.DB.prepare(
      "INSERT INTO docs (user_id, doc_id, kind, body, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) " +
        "ON CONFLICT (user_id, doc_id) DO UPDATE SET kind = excluded.kind, body = excluded.body, updated_at = excluded.updated_at",
    )
      .bind(who.userId, id, kind, JSON.stringify(body), now)
      .run();
    try {
      await recordEvents(env.DB, who.userId, events);
    } catch (e) {
      // Analytics must never cost the Learner a save.
      console.error("events", e);
    }
    return json(null);
  }
  if (method === "DELETE") {
    await env.DB.prepare("DELETE FROM docs WHERE user_id = ?1 AND doc_id = ?2").bind(who.userId, id).run();
    return json(null);
  }
  return fail(405, "invalid_argument", "Unsupported method.");
}

async function files(request: Request, env: Env, who: Identity, rest: string[]): Promise<Response> {
  if (rest.length === 0 && request.method === "POST") {
    const type = request.headers.get("content-type") ?? "";
    if (!/^image\/(png|jpeg|webp|gif)$/.test(type)) return fail(400, "invalid_argument", "Please choose a PNG, JPEG, WebP or GIF image.");
    const declared = Number(request.headers.get("content-length") ?? "0");
    if (declared > MAX_FILE_BYTES) return fail(413, "invalid_argument", "Images up to 8 MB.");
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength === 0) return fail(400, "invalid_argument", "The image is empty.");
    if (bytes.byteLength > MAX_FILE_BYTES) return fail(413, "invalid_argument", "Images up to 8 MB.");
    const id = crypto.randomUUID().replace(/-/g, "");
    await env.FILES.put(`${who.userId}/${id}`, bytes, { httpMetadata: { contentType: type } });
    await env.DB.prepare("INSERT INTO files (id, user_id, content_type, size, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(id, who.userId, type, bytes.byteLength, Date.now())
      .run();
    return json({ id, url: `/api/files/${id}` });
  }
  if (rest.length === 1 && request.method === "GET" && /^[a-f0-9]{32}$/.test(rest[0])) {
    const owned = await env.DB.prepare("SELECT content_type FROM files WHERE id = ?1 AND user_id = ?2").bind(rest[0], who.userId).first<{ content_type: string }>();
    if (!owned) return fail(404, "invalid_argument", "No such image.");
    const obj = await env.FILES.get(`${who.userId}/${rest[0]}`);
    if (!obj) return fail(404, "invalid_argument", "No such image.");
    return new Response(obj.body, { headers: { "content-type": owned.content_type, "cache-control": "private, max-age=3600" } });
  }
  return fail(404, "invalid_argument", "No such route.");
}

async function claude(request: Request, env: Env, who: Identity, mode: Mode, makeClient: ClientFactory): Promise<Response> {
  if (!isStaff(roleOf(env, who)) && (await maintenance(env.DB)).on) {
    return fail(503, "maintenance", "Telosgard is being updated. Professor Aurel will be back shortly.");
  }
  if (!env.ANTHROPIC_API_KEY) return fail(503, "tutor_no_key", "Professor Aurel isn't set up: the server has no API key.");
  let body: { prompt?: unknown; tier?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail(400, "invalid_argument", "The body must be JSON.");
  }
  if (typeof body.prompt !== "string") return fail(400, "invalid_argument", "A prompt is required.");

  const limits = await claudeLimits(env);
  const limit = isOwner(env, who) ? limits.owner : limits.learner;
  const since = Date.now() - 24 * 3600 * 1000;
  const used = await env.DB.prepare("SELECT COUNT(*) AS n FROM claude_calls WHERE user_id = ?1 AND at > ?2").bind(who.userId, since).first<{ n: number }>();
  if ((used?.n ?? 0) >= limit) {
    return fail(429, "rate_limited", limit === 0 ? "Professor Aurel is paused for now." : `You've reached today's limit of ${limit} Claude requests. It resets over the next 24 hours.`);
  }
  if (limits.total !== null && !isOwner(env, who)) {
    const all = await env.DB.prepare("SELECT COUNT(*) AS n FROM claude_calls WHERE at > ?1").bind(since).first<{ n: number }>();
    if ((all?.n ?? 0) >= limits.total) return fail(429, "rate_limited", "Professor Aurel has answered as many requests as Telosgard allows today. Try again later.");
  }

  const log = (ok: boolean, input = 0, output = 0) =>
    env.DB.prepare("INSERT INTO claude_calls (user_id, at, mode, ok, input_tokens, output_tokens) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(who.userId, Date.now(), mode, ok ? 1 : 0, input, output)
      .run();
  try {
    const r = await askClaude(makeClient(env), mode, body.prompt, parseTier(body.tier));
    await log(true, r.usage.input, r.usage.output);
    return json(mode === "json" ? { value: r.value } : { text: r.text, truncated: !!r.truncated });
  } catch (e) {
    await log(false);
    if (e instanceof ClaudeError) return fail(e.status, e.code, e.message);
    throw e;
  }
}

async function invites(request: Request, env: Env, who: Identity, rest: string[], url: URL): Promise<Response> {
  if (!isOwner(env, who)) return fail(403, "not_granted", "Only the owner can manage invites.");
  if (rest.length === 0 && request.method === "POST") {
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const id = crypto.randomUUID();
    const now = Date.now();
    const expiresAt = now + INVITE_DAYS * 24 * 3600 * 1000;
    await env.DB.prepare("INSERT INTO invites (id, token_hash, created_by, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(id, await sha256(token), who.userId, now, expiresAt)
      .run();
    return json({ id, url: `${url.origin}${APP_PATH}#join-${token}`, expiresAt });
  }
  if (rest.length === 0 && request.method === "GET") {
    const { results } = await env.DB.prepare("SELECT id, created_at, expires_at, used_at FROM invites WHERE created_by = ?1 ORDER BY created_at DESC LIMIT 50")
      .bind(who.userId)
      .all<{ id: string; created_at: number; expires_at: number; used_at: number | null }>();
    return json(results.map((r) => ({ id: r.id, createdAt: r.created_at, expiresAt: r.expires_at, usedAt: r.used_at })));
  }
  if (rest.length === 1 && request.method === "DELETE") {
    await env.DB.prepare("DELETE FROM invites WHERE id = ?1 AND created_by = ?2 AND used_at IS NULL").bind(rest[0], who.userId).run();
    return json(null);
  }
  return fail(404, "invalid_argument", "No such route.");
}

/** A Learner deletes their own account (ADR 0008): password check, then the same 7-day grace. */
async function deleteOwnAccount(request: Request, env: Env, who: Identity, url: URL): Promise<Response> {
  if (who.dev || isOwner(env, who)) return fail(403, "not_granted", "The Owner's account can't be deleted here.");
  const b = (await request.json().catch(() => ({}))) as { password?: unknown };
  const ctx = await makeAuthContext(env, url.origin);
  const acct = await env.DB.prepare('SELECT password FROM "account" WHERE "userId" = ?1 AND "providerId" = \'credential\'').bind(who.userId).first<{ password: string | null }>();
  if (!acct?.password || !(await ctx.password.verify({ hash: acct.password, password: String(b.password ?? "") }))) {
    return fail(403, "not_granted", "That password isn't right.");
  }
  const after = await scheduleDeletion(env, url.origin, who.userId);
  await audit(env.DB, who, "learner", { action: "learner.delete_scheduled", entity: "learner", entityId: who.userId, before: { deleteAfter: null, suspended: false }, after: { deleteAfter: after, by: "self" } });
  return json({ deleteAfter: after });
}
