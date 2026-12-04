import { describe, expect, it } from "vitest";
import { MIN_ELAPSED_MS, submitInviteRequest } from "../src/invite-requests";
import { asCode, createCommunity, photoType } from "../src/communities";
import { call, db, invite, signUp, staffWithTwoFactor } from "./helpers";

const request = { level: "new", news: false, lang: "en", website: "", elapsedMs: MIN_ELAPSED_MS + 1000 };
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);

// Storage is shared by the tests in this file, so each test uses its own codes and emails.
let ownerSession: Promise<{ cookie: string }> | null = null;
const owner = () => (ownerSession ??= staffWithTwoFactor("owner@example.com"));

const communityOf = async (email: string) =>
  (await db().prepare("SELECT community FROM invite_requests WHERE email = ?1").bind(email).first<{ community: string | null }>())?.community;

describe("Communities", () => {
  it("validates codes and keeps them permanent", async () => {
    expect(asCode(" GoldWithMike ")).toBe("goldwithmike");
    expect(asCode("youtube")).toBe("youtube");
    expect(asCode("a")).toBeNull();
    expect(asCode("-bad")).toBeNull();
    expect(await createCommunity(db(), { code: "Bad Code", partnerName: "X" })).toMatch(/lowercase/);
    expect(await createCommunity(db(), { code: "mike", partnerName: "" })).toMatch(/name/);
    expect(await createCommunity(db(), { code: "mike", partnerName: "Mike" })).toMatchObject({ code: "mike", status: "active" });
    expect(await createCommunity(db(), { code: "mike", partnerName: "Other" })).toMatch(/taken/);
  });

  it("tags an Invite Request only when ref is an active Community's code", async () => {
    await createCommunity(db(), { code: "goldwithmike", partnerName: "Mike" });
    await createCommunity(db(), { code: "paused-one", partnerName: "P" });
    await db().prepare("UPDATE communities SET status = 'paused' WHERE code = 'paused-one'").run();
    await submitInviteRequest(db(), { ...request, email: "a@example.com", ref: "GoldWithMike" }, "198.51.100.1", true);
    await submitInviteRequest(db(), { ...request, email: "b@example.com", ref: "paused-one" }, "198.51.100.2", true);
    await submitInviteRequest(db(), { ...request, email: "c@example.com", ref: "youtube" }, "198.51.100.3", true);
    expect(await communityOf("a@example.com")).toBe("goldwithmike");
    expect(await communityOf("b@example.com")).toBeNull();
    expect(await communityOf("c@example.com")).toBeNull();
  });

  it("shows the banner data and photo for active Communities only", async () => {
    await createCommunity(db(), { code: "banner", partnerName: "Mike", bioEn: "Teaches gold.", bioFr: "Enseigne l’or." });
    const r = await call("GET", "/api/communities/Banner");
    expect(r.status).toBe(200);
    expect(r.data).toEqual({ code: "banner", partnerName: "Mike", bioEn: "Teaches gold.", bioFr: "Enseigne l’or.", photo: null });
    expect((await call("GET", "/api/communities/nobody")).status).toBe(404);
    expect((await call("GET", "/api/communities/banner/photo")).status).toBe(404);
    await db().prepare("UPDATE communities SET status = 'paused' WHERE code = 'banner'").run();
    expect((await call("GET", "/api/communities/banner")).status).toBe(404);
  });

  it("only accepts real images as photos", () => {
    expect(photoType(PNG)).toBe("image/png");
    expect(photoType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(photoType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });

  it("gives a Learner the Community of the Invite Request their link answered, and shows it in /api/me", async () => {
    const { cookie } = await owner();
    expect((await call("POST", "/api/admin/communities", { code: "attrib", partnerName: "Mike" }, { cookie })).status).toBe(200);
    await submitInviteRequest(db(), { ...request, email: "learner@example.com", ref: "attrib" }, "198.51.100.9", true);
    const { id } = (await db().prepare("SELECT id FROM invite_requests WHERE email = 'learner@example.com'").first<{ id: string }>())!;
    const link = await call("POST", `/api/admin/enrollment/requests/${id}/invite`, {}, { cookie });
    const token = String(link.data.url).split("#join-")[1];

    const joined = await signUp("learner@example.com", token);
    expect(joined.status).toBe(200);
    const me = await call("GET", "/api/me", undefined, { cookie: joined.cookie });
    expect(me.data.community).toEqual({ code: "attrib", partnerName: "Mike" });

    // A direct invite (no request) gives no Community.
    const plain = await signUp("direct@example.com", await invite(cookie));
    expect((await call("GET", "/api/me", undefined, { cookie: plain.cookie })).data.community).toBeNull();

    // Numbers for the Owner to share with the Partner.
    const list = await call("GET", "/api/admin/communities", undefined, { cookie });
    expect((list.data as unknown as Record<string, unknown>[]).find((c) => c.code === "attrib")).toMatchObject({ requests: 1, waiting: 0, learners: 1 });
  });

  it("lets only the Owner manage Communities and change a Learner's Community; Support can view", async () => {
    const { cookie } = await owner();
    const support = await staffWithTwoFactor("support@example.com", await invite(cookie));
    await db().prepare(`UPDATE "user" SET role = 'support' WHERE email = 'support@example.com'`).run();
    const learner = await signUp("l@example.com", await invite(cookie));
    const learnerId = String((await call("GET", "/api/me", undefined, { cookie: learner.cookie })).data.userId);

    expect((await call("POST", "/api/admin/communities", { code: "perm", partnerName: "Mike" }, { cookie: support.cookie })).status).toBe(403);
    expect((await call("POST", "/api/admin/communities", { code: "perm", partnerName: "Mike" }, { cookie })).status).toBe(200);
    expect((await call("GET", "/api/admin/communities", undefined, { cookie: support.cookie })).status).toBe(200);
    expect((await call("POST", `/api/admin/learners/${learnerId}/community`, { code: "perm" }, { cookie: support.cookie })).status).toBe(403);

    expect((await call("POST", `/api/admin/learners/${learnerId}/community`, { code: "nope" }, { cookie })).status).toBe(400);
    expect((await call("POST", `/api/admin/learners/${learnerId}/community`, { code: "perm" }, { cookie })).status).toBe(200);
    expect((await call("GET", "/api/me", undefined, { cookie: learner.cookie })).data.community).toEqual({ code: "perm", partnerName: "Mike" });

    const paused = await call("PUT", "/api/admin/communities/perm", { status: "paused", partnerName: "Mike R." }, { cookie });
    expect(paused.data).toMatchObject({ code: "perm", partnerName: "Mike R.", status: "paused" });
    // A paused Community keeps its Learners.
    expect((await call("GET", "/api/me", undefined, { cookie: learner.cookie })).data.community).toEqual({ code: "perm", partnerName: "Mike R." });

    const actions = await db().prepare("SELECT action FROM audit_log WHERE entity IN ('community', 'learner') ORDER BY id").all<{ action: string }>();
    expect(actions.results.map((r) => r.action)).toEqual(expect.arrayContaining(["community.create", "learner.community", "community.pause"]));
  });
});
