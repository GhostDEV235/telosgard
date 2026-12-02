import { describe, expect, it } from "vitest";
import { handle } from "../src/index";
import { MIN_ELAPSED_MS, RATE_MAX, purgeOldInviteRequests, RETAIN_ANSWERED_MS, submitInviteRequest } from "../src/invite-requests";
import { call, db, e, noClaude, origin, staffWithTwoFactor } from "./helpers";

const ok = { email: "Ada@Example.com", level: "demo", news: true, lang: "fr", ref: "youtube", website: "", elapsedMs: MIN_ELAPSED_MS + 1000 };
const count = async (email: string) => (await db().prepare("SELECT COUNT(*) AS n FROM invite_requests WHERE email = ?1").bind(email).first<{ n: number }>())!.n;
let ipN = 0;
const ip = () => `198.51.100.${++ipN}`;

describe("Invite Requests (landing page)", () => {
  it("stores a valid request once, lower-cased, without any IP address", async () => {
    expect(await submitInviteRequest(db(), ok, ip(), true)).toMatchObject({ ok: true });
    expect(await submitInviteRequest(db(), { ...ok, email: "ada@example.com" }, ip(), true)).toMatchObject({ ok: true });
    const row = await db().prepare("SELECT * FROM invite_requests WHERE email = 'ada@example.com'").first<Record<string, unknown>>();
    expect(row).toMatchObject({ level: "demo", news: 1, lang: "fr", ref: "youtube", answered_at: null });
    expect(Object.values(row!).join(" ")).not.toContain("198.51.100");
    expect(await count("ada@example.com")).toBe(1);
  });

  it("quietly drops bots: the trap field, or a form sent too fast", async () => {
    expect(await submitInviteRequest(db(), { ...ok, email: "trap@example.com", website: "http://spam" }, ip(), true)).toMatchObject({ ok: true });
    expect(await submitInviteRequest(db(), { ...ok, email: "fast@example.com", elapsedMs: 400 }, ip(), true)).toMatchObject({ ok: true });
    expect(await submitInviteRequest(db(), { ...ok, email: "notime@example.com", elapsedMs: undefined }, ip(), true)).toMatchObject({ ok: true });
    expect(await count("trap@example.com")).toBe(0);
    expect(await count("fast@example.com")).toBe(0);
    expect(await count("notime@example.com")).toBe(0);
  });

  it("refuses a malformed email, and cleans unknown values", async () => {
    expect(await submitInviteRequest(db(), { ...ok, email: "not-an-email" }, ip(), true)).toMatchObject({ ok: false, status: 400 });
    await submitInviteRequest(db(), { ...ok, email: "clean@example.com", level: "guru", lang: "de", ref: "<script>", news: "yes" }, ip(), true);
    const row = await db().prepare("SELECT level, lang, ref, news FROM invite_requests WHERE email = 'clean@example.com'").first();
    expect(row).toEqual({ level: "new", lang: "en", ref: null, news: 0 });
  });

  it(`allows ${RATE_MAX} requests per IP per hour, then quietly stops storing`, async () => {
    const same = "203.0.113.7";
    for (let i = 0; i < RATE_MAX + 2; i++) await submitInviteRequest(db(), { ...ok, email: `burst${i}@example.com` }, same, true);
    const { n } = (await db().prepare("SELECT COUNT(*) AS n FROM invite_requests WHERE email LIKE 'burst%'").first<{ n: number }>())!;
    expect(n).toBe(RATE_MAX);
    const later = Date.now() + 3600_000 + 1;
    await submitInviteRequest(db(), { ...ok, email: "after-hour@example.com" }, same, true, later);
    expect(await count("after-hour@example.com")).toBe(1);
  });

  it("is closed until INVITE_REQUESTS_OPEN is true", async () => {
    const send = (open: string) =>
      handle(
        new Request(origin + "/api/invite-requests", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip() }, body: JSON.stringify({ ...ok, email: `gate-${open}@example.com` }) }),
        { ...e(), INVITE_REQUESTS_OPEN: open },
        noClaude,
      );
    expect((await send("false")).status).toBe(404);
    expect(await count("gate-false@example.com")).toBe(0);
    expect((await send("true")).status).toBe(200);
    expect(await count("gate-true@example.com")).toBe(1);
  });

  it("lets staff list, answer with an Invite Link, and delete; Learners can't", async () => {
    await submitInviteRequest(db(), { ...ok, email: "answer-me@example.com" }, ip(), true);
    await submitInviteRequest(db(), { ...ok, email: "delete-me@example.com" }, ip(), true);
    const owner = await staffWithTwoFactor("owner@example.com");
    const list = await call("GET", "/api/admin/enrollment/requests", undefined, { cookie: owner.cookie });
    expect(list.status).toBe(200);
    const rows = list.data as unknown as { id: string; email: string; answeredAt: number | null }[];
    const a = rows.find((r) => r.email === "answer-me@example.com")!;
    const d = rows.find((r) => r.email === "delete-me@example.com")!;

    const link = await call("POST", `/api/admin/enrollment/requests/${a.id}/invite`, {}, { cookie: owner.cookie });
    expect(link.status).toBe(200);
    expect(String(link.data.url)).toMatch(/\/app\/#join-/);
    const answered = await db().prepare("SELECT answered_at, invite_id FROM invite_requests WHERE id = ?1").bind(a.id).first<{ answered_at: number; invite_id: string }>();
    expect(answered!.answered_at).toBeGreaterThan(0);
    expect(answered!.invite_id).toBe(link.data.id);

    const del = await call("DELETE", "/api/admin/enrollment/requests", { ids: [d.id] }, { cookie: owner.cookie });
    expect(del.data).toEqual({ deleted: 1 });
    expect(await count("delete-me@example.com")).toBe(0);
    const audit = await db().prepare("SELECT action FROM audit_log WHERE action LIKE 'invite_request.%' ORDER BY id").all<{ action: string }>();
    expect(audit.results.map((r) => r.action)).toEqual(expect.arrayContaining(["invite_request.answer", "invite_request.delete"]));

    expect((await call("GET", "/api/admin/enrollment/requests")).status).toBe(401);
  });

  it("deletes answered requests after 12 months, keeps unanswered ones", async () => {
    const old = Date.now() - RETAIN_ANSWERED_MS - 1000;
    await db().prepare("INSERT INTO invite_requests (id, email, level, news, lang, created_at, answered_at) VALUES ('old1', 'old@example.com', 'new', 0, 'en', ?1, ?1), ('old2', 'waiting@example.com', 'new', 0, 'en', ?1, NULL)").bind(old).run();
    expect(await purgeOldInviteRequests(db())).toBeGreaterThanOrEqual(1);
    expect(await count("old@example.com")).toBe(0);
    expect(await count("waiting@example.com")).toBe(1);
  });
});
