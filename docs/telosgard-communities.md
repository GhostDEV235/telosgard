# Telosgard: Communities

*Rewritten 2026-12-04 after a grilling session; every decision and its reasoning is in
[communities_decisions.md](communities_decisions.md). Terms in **bold** are defined in
[CONTEXT.md](../CONTEXT.md). Pricing and payments are set aside to be brainstormed separately.*

## 1. The idea

Telosgard teaches gold trading well, and that quality is what draws **Learners** in. Trader
communities can bring their audiences to Telosgard. In return, a **Partner** (one trader) gets
visibility now and, once paid plans exist, a commission on what their **Community** brings.

## 2. Now

### Who's who
- A **Partner** is one person with an agreement with Telosgard. A group takes part through one
  representative.
- A **Community** is that Partner's audience on Telosgard: its banner, its link, and the Learners
  who joined through it.

### How a member joins
1. The Partner shares `telosgard.com/?ref=<code>`.
2. The landing page shows the Partner's name, photo and short bio above the usual page, with
   "Joining through [Partner]'s community".
3. The Visitor sends an **Invite Request**, tagged with the Community. The Owner gets the usual
   email alert and answers it from the dashboard.
4. When the account is created, the Community is copied to the Learner, permanently
   ([ADR 0010](adr/0010-community-attribution-through-the-invite-request.md)). The Learner sees it in
   Settings.

An unknown or **Paused** code shows the normal landing page and tags nothing.

### Dashboard
- **Communities** (Owner only, `communities.manage`): create a Community with a permanent lowercase
  code, the Partner's name, a bio in English and French, and a photo; edit; pause. No deleting a
  Community with Learners.
- **Numbers per Community** (Owner and Support, `communities.view`): Invite Requests, sign-ups,
  weekly active Learners, and how far they've got. The Owner shares them with the Partner.
- **Invite Requests** show their Community and can be filtered by it.
- **Changing a Learner's Community**: Owner only, audited.

### Partners see nothing inside Telosgard
No Partner accounts yet. A Partner never sees individual Learners without their consent.

### Content rules (for anything a Partner publishes or says about Telosgard)
- No trade signals.
- No profit claims or performance screenshots.
- No promoting a specific broker.
- The risk notice whenever Telosgard is mentioned.

### Legal
A Partner agreement (draft for legal review, `docs/legal/partner.*.md`): consent to publish name,
photo and bio; the content rules; attribution; commission agreed in writing before any paid plan,
none owed until then; ending the agreement. The privacy notice draft gains a paragraph on Community
attribution.

### Footer
"Trader with a community? Email contact@telosgard.com."

## 3. Later, when there are at least 3 Partners
- **Communities directory** and a **profile page** per Community.
- **Partner videos** on the profile page only, never inside lessons: YouTube links the Owner reviews
  against the content rules, labelled as the Partner's views, with the risk notice. Cloudflare Stream
  only if private videos are wanted.
- **"Verified" Partners** (member threshold, identity check) for publishing videos.
- **"Become a partner" form** with review in the dashboard.
- **Partner accounts** with aggregate numbers only; groups under 5 shown as "fewer than 5".
- **Shared Community Invite Links** with a cap, switched on per Community, once the legal pages are
  live and the account is on Workers Paid.

## 4. Deferred with pricing
To be brainstormed; nothing is built for these yet:
- **Course levels** (Discovery free, then Beginner, Intermediate, Advanced) and the free content.
  They'll likely map onto Stages and Tracks.
- **Enrollment fees** per level (one-time, lifetime access), the **all-levels bundle**.
- **Community discount** on fees, **Partner commission** and its percentage.
- **Stripe Checkout**, **Stripe Connect** payouts, the payment webhook that unlocks a level.
- **Pricing page**, **money-back guarantee**, **completion certificates**, an optional
  **subscription** for ongoing content.
- Marketing principle that stays: market a course, never profits.

## 5. Build order (now)
1. Docs: this plan, the decisions record, ADR 0010, the implementation plan.
2. Database and Worker: Communities, the request tag, attribution at account creation.
3. Dashboard: Communities section, request tags and filter, changing a Learner's Community.
4. Landing page: the Partner banner and the footer line.
5. App: "You joined through…" in Settings.
6. Legal drafts: Partner agreement (EN/FR) and the privacy notice paragraph.
7. Pilot with the trader who validated the course as the first Partner.
