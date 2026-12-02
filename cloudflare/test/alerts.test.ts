import { describe, expect, it } from "vitest";
import { ALERT_FROM, ALERT_QUIET_MS, inviteAlert, mime, sendInviteAlert } from "../src/alerts";
import { db } from "./helpers";

const T = 1_900_000_000_000;
const add = (email: string, at: number, answered: number | null = null) =>
  db().prepare("INSERT INTO invite_requests (id, email, level, news, lang, ref, created_at, answered_at) VALUES (?1, ?2, 'new', 0, 'en', NULL, ?3, ?4)")
    .bind(crypto.randomUUID(), email, at, answered).run();

describe("invite alerts", () => {
  it("describes a new request without the requester's address", async () => {
    await add("old@example.com", T - 3 * ALERT_QUIET_MS);
    await add("answered@example.com", T - 4 * ALERT_QUIET_MS, T - 2 * ALERT_QUIET_MS);
    await add("new@example.com", T);
    const msg = await inviteAlert(db(), "demo", "fr", T);
    expect(msg?.subject).toBe("New invite request (2 waiting)");
    expect(msg?.text).toContain("Experience: Some demo trading");
    expect(msg?.text).toContain("Language: French");
    expect(msg?.text).not.toContain("@example.com");
  });

  it("sends one email per burst", async () => {
    await add("first@example.com", T);
    await add("second@example.com", T + 60_000);
    expect(await inviteAlert(db(), "new", "en", T + 60_000)).toBeNull();
    await add("later@example.com", T + 60_000 + ALERT_QUIET_MS + 1);
    expect(await inviteAlert(db(), "new", "en", T + 60_000 + ALERT_QUIET_MS + 1)).not.toBeNull();
  });

  it("sends through the binding to ALERT_EMAIL, and never throws", async () => {
    const T = 1_900_000_000_000 + 100 * ALERT_QUIET_MS;
    await add("a@example.com", T);
    const sent: unknown[] = [];
    const ALERTS = { send: async (m: unknown) => { sent.push(m); return {} as EmailSendResult; } } as unknown as SendEmail;
    await sendInviteAlert({ DB: db(), ALERTS, ALERT_EMAIL: "owner@example.com" }, "new", "en", T);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ to: "owner@example.com", from: ALERT_FROM });

    await sendInviteAlert({ DB: db(), ALERTS }, "new", "en", T); // no address: nothing sent
    const broken = { send: async () => { throw new Error("not verified"); } } as unknown as SendEmail;
    await expect(sendInviteAlert({ DB: db(), ALERTS: broken, ALERT_EMAIL: "x@example.com" }, "new", "en", T)).resolves.toBeUndefined();
    expect(sent).toHaveLength(1);
  });

  it("builds a plain-text message with the headers mail servers need", () => {
    const raw = mime("owner@example.com", "New invite request (1 waiting)", "line one\nline two", T);
    expect(raw).toMatch(/^From: Telosgard <alerts@telosgard\.com>\r\nTo: <owner@example\.com>\r\nSubject: New invite request \(1 waiting\)\r\n/);
    expect(raw).toContain("\r\nMessage-ID: <");
    expect(raw).toContain("\r\nDate: ");
    expect(raw.endsWith("\r\n\r\nline one\r\nline two")).toBe(true);
  });
});
