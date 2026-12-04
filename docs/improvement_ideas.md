# Improvement ideas

Ideas to build later, when the need is clear. Each says why it waits, what it needs first, and what
building it would involve.

## Send invites from the dashboard by email

*Added 2026-12-04. Waiting until there's a steady flow of Invite Requests.*

**Today:** in Enrollment → Invite Requests, **Create invite** makes an Invite Link, shows it once,
and marks the request answered. The Owner copies the link and emails it by hand. The Owner gets an
email alert for each new request (`cloudflare/src/alerts.ts`).

**Idea:** a **Send invite** button that creates the link and emails it straight to the person.

**Needs first (Owner):**
1. **Workers Paid plan.** On Workers Free, a Worker can only email verified destination addresses
   (that's how the alerts reach the Owner). Paid allows any recipient: 3,000 emails a month
   included, then $0.35 per 1,000.
2. **Onboard telosgard.com in Email Sending:** Compute → Email Service → Email Sending → Onboard
   Domain. Cloudflare adds SPF and DKIM records on `cf-bounce.telosgard.com`, and a DMARC record
   (`p=reject`) only if none exists. Takes 5–15 minutes; no waitlist. New accounts start with a
   small daily quota that grows over time.

**Build:**
- **Send invite** on each request: create the Invite Link, email it in the request's language
  (English or French), mark the request answered, and record it in the audit log.
- From `invites@telosgard.com`, reply-to `contact@telosgard.com`. Plain and short: who it's from,
  the link, when it expires, and the "Education, not financial advice" notice.
- Uses the same `send_email` binding in its composed form (`env.ALERTS.send({ from, to, subject,
  text, html })`), which needs the onboarded domain. The alerts keep the raw `EmailMessage` form,
  which works without it.
- If sending fails (`E_DAILY_LIMIT_EXCEEDED`, `E_RATE_LIMIT_EXCEEDED`, domain not ready), show the
  link instead so the Owner can send it by hand, as today.
- Privacy notice already covers it ("only to send you an invite"). Add Cloudflare's email sending
  to the processors paragraph when the legal pages are finalised.

**Sources:** Cloudflare Email Service docs (pricing, limits, get started, Workers API), read
2026-12-02: <https://developers.cloudflare.com/email-service/>.
