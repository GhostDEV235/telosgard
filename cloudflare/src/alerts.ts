// Owner alerts: an email when a new Invite Request arrives, so the Owner doesn't have to watch the
// dashboard. Sent with Cloudflare Email Routing's send_email binding (ALERTS), which only delivers to
// verified destination addresses; the address itself is the ALERT_EMAIL secret, kept out of the repo.
//
// The email names the experience level and language only, never the requester's address: the Owner
// reads that in the dashboard, so personal data stays out of the mailbox.

export const ALERT_FROM = "alerts@telosgard.com";
/** One email per burst: a request within this long of the previous one doesn't send another. */
export const ALERT_QUIET_MS = 15 * 60_000;

const LEVEL_TEXT: Record<string, string> = { new: "New to trading", demo: "Some demo trading", live: "Trading live" };

export interface AlertEnv {
  DB: D1Database;
  ALERTS?: SendEmail;
  ALERT_EMAIL?: string;
}

/** The email for a new request, or null when another request arrived within ALERT_QUIET_MS. */
export async function inviteAlert(db: D1Database, level: string, lang: string, now = Date.now()) {
  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM invite_requests WHERE created_at >= ?1")
    .bind(now - ALERT_QUIET_MS)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) > 1) return null;
  const waiting = (await db.prepare("SELECT COUNT(*) AS n FROM invite_requests WHERE answered_at IS NULL").first<{ n: number }>())?.n ?? 1;
  return {
    subject: `New invite request (${waiting} waiting)`,
    text: [
      "Someone asked for an invite on telosgard.com.",
      "",
      `Experience: ${LEVEL_TEXT[level] ?? level}`,
      `Language: ${lang === "fr" ? "French" : "English"}`,
      `Waiting for an answer: ${waiting}`,
      "",
      "Answer it in the dashboard: https://telosgard.com/admin/#enrollment",
      "",
      `Requests within ${ALERT_QUIET_MS / 60_000} minutes of each other send one email.`,
    ].join("\n"),
  };
}

/** Sends the alert if the binding and address are set. Never throws: a failed alert mustn't fail the request. */
export async function sendInviteAlert(env: AlertEnv, level: string, lang: string, now = Date.now()): Promise<void> {
  if (!env.ALERTS || !env.ALERT_EMAIL) return;
  try {
    const msg = await inviteAlert(env.DB, level, lang, now);
    if (!msg) return;
    await env.ALERTS.send({ from: { name: "Telosgard", email: ALERT_FROM }, to: env.ALERT_EMAIL, subject: msg.subject, text: msg.text });
  } catch (e) {
    console.error("invite alert failed", e);
  }
}
