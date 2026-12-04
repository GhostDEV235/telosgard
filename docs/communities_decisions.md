# Communities: decisions from the grilling session

*Session held 2026-12-04, working from [telosgard-communities.md](telosgard-communities.md). The
Owner set pricing and payments aside to be brainstormed later and asked to build what can be built
without them. The terms in **bold** are defined in [CONTEXT.md](../CONTEXT.md). The attribution
rule is also recorded as [ADR 0010](adr/0010-community-attribution-through-the-invite-request.md).*

## Already out of date in the source document

Three points were corrected before the questions began:

- **"Videos stay off the VPS":** Telosgard has no VPS. Everything runs on Cloudflare (Workers,
  D1, R2).
- **"Consider a French version":** the whole course, the quizzes and the tutor already work in
  French.
- **"`?ref=CODE` filled in automatically":** the landing page already records `?ref=` on each
  **Invite Request**.

Setting pricing aside also defers everything that depends on money: enrollment fees, the bundle,
the Community discount, commissions, Stripe Checkout, Stripe Connect payouts and the Pricing page.

## The questions

### 1. Do the course "levels" wait with pricing?

**Question.** The document splits the course into Discovery (free), Beginner, Intermediate and
Advanced, each with an enrollment fee. The course as built is a **Core Track** (Stages 1–8, 40
lessons), the **Live Readiness** gate, then the **Live Track** and **Advanced Track**, both locked
behind the gate. Levels exist to be sold separately, so splitting now would mean deciding pricing
questions (where Intermediate ends, how levels relate to the gate) without pricing.

**Recommendation.** Defer the level split with pricing. Keep Stages and Tracks. When pricing is
decided, levels will likely map onto what exists (for example Discovery = the first few Stage 1
lessons, Beginner = Core Track, Advanced = Live + Advanced Tracks). Nothing built for communities
depends on levels.

**Decision.** Agreed: levels are deferred with pricing.

### 2. What are a "community" and a "trader", exactly?

**Question.** The document uses "trader community", "partner trader", "verified trader" and
"community space" interchangeably. Is the partner a person or a group?
(a) one person, one community; (b) a group (a Discord server, an academy) with several traders.

**Recommendation.** (a). Two terms: a **Partner** is the trader with an agreement with Telosgard
(verified, publishes, later receives commission); a **Community** is that Partner's audience as it
appears on Telosgard. Tying identity checks and future payouts to one real person is what a
commission needs; a group can take part through one representative. The document's "students" are
**Learners**.

**Decision.** Agreed: one person, one Community. **Partner** and **Community** added to CONTEXT.md.

### 3. How does a Community's member get in, while Telosgard is invite-only?

**Question.** Today a **Visitor** becomes a **Learner** only through an **Invite Link** or **Invite
Code** the Owner issues; the document has members sign up directly with a code.
(a) the Community link leads to an Invite Request tagged with the Community, which the Owner
answers; (b) each Community gets a shared Invite Link usable many times, up to a cap; (c) open
sign-up, the code only recording where people came from.

**Recommendation.** (a) now, (b) later as a per-Community switch. Each Learner costs real Claude
calls and the account is on Workers Free, so a large audience could overwhelm both. Sign-up doesn't
yet ask Learners to accept the Terms (legal pages unpublished). (a) reuses Invite Requests, the
`ref` capture and the email alerts, and adds a Community tag and a dashboard filter.

**Decision.** Agreed: (a) now, (b) later, once the legal pages are live and the account is on
Workers Paid.

### 4. When does a Community claim a Learner, and is it permanent?

**Question.** The cases: a Visitor arrives through Partner A, leaves, returns through Partner B; a
Visitor requests with no Community, then clicks Partner A's link; the Owner invites someone
directly who came from Partner A. Alternatively, first-click tracking across visits.

**Recommendation.** The Community on the Invite Request wins (the link of the visit in which the
request was sent). It becomes the Learner's when the account is created and never changes on its
own. Only the Owner changes it, in the dashboard, audited. The Learner sees it in Settings.
First-click tracking would need a lasting cookie and a cookie notice.

**Decision.** Agreed. Recorded in CONTEXT.md and as ADR 0010.

### 5. What does a Partner see, and do they get an account?

**Question.** Learners trust Telosgard with quiz mistakes, Explain-Backs, journals and emotions; a
Partner is a third party with a commercial interest.
(a) no Partner account; the Owner shares numbers from the dashboard; (b) a Partner account with
aggregate numbers only; (c) a Partner account showing individual members.

**Recommendation.** (a) now, (b) when there are several Partners. One pilot Partner doesn't justify
partner accounts. (c) only ever with each Learner's explicit consent and a privacy-notice section:
a trader seeing that a named member keeps breaking their plan invites pressure and goes against
"education, not signals". In (b), small groups show as "fewer than 5" so no one is identifiable.

**Decision.** Agreed: no Partner accounts now; the Owner shares numbers.

### 6. Public pages: a directory now, or a personal link?

**Question.** The document lists a Communities directory and a profile page per Community.
(a) the Partner's link only: `telosgard.com/?ref=code` shows a banner with the Partner's name,
photo and short bio above the normal landing page, and tags the request; (b) the directory and
profile pages now.

**Recommendation.** (a) now, the directory once there are at least 3 Partners. A one-entry directory
looks empty and implies backing that isn't there yet. Partner details live in the dashboard and the
banner reads them live, so adding a Partner needs no deploy. Profile pages mostly exist to hold
videos.

**Decision.** Agreed: banner now, directory at 3+ Partners.

### 7. Partner videos: when, where, hosted how?

**Question.** Lesson facts are checked against primary sources and course videos are verified
YouTube link-outs (embeds are blocked on purpose). A trader's strategy video is opinion. When
(now, or with profile pages)? Where (profile page, in-app for members, inside lessons)? Hosting
(reviewed YouTube links, or Cloudflare Stream uploads)?

**Recommendation.** With the profile pages; only on the Partner's profile page, labelled as the
Partner's views with the risk notice, never inside lessons, so the "every fact is sourced" promise
stays clear; reviewed YouTube links against the content rules (no signals, no profit claims, no
broker promotion). Stream only if Partners later want private videos. The member threshold and
identity check for "Verified" Partners wait too, since they only govern publishing videos.

**Decision.** Agreed: videos deferred with the profile pages, as reviewed YouTube links, never in
lessons.

### 8. The "Become a partner" form: now or later?

**Question.** (a) later, with a footer line "Trader with a community? Email
contact@telosgard.com."; (b) now: a form, an applications list in the dashboard, an email alert.

**Recommendation.** (a). The first Partners come from conversations, and each needs a real
discussion of terms. A form collects personal data from a new group (traders), needing its own
privacy-notice section, and an open "apply" form attracts the signal sellers the content rules
exclude.

**Decision.** Agreed: footer line now, form later.

### 9. Who manages Communities, and what does "paused" mean?

**Question.** The dashboard has three staff roles (Owner, Instructor, Support), and Communities
will later carry money.

**Recommendation.**
- **Owner only** creates and edits Communities, pauses them, and changes a Learner's Community
  (permission `communities.manage`). **Support** sees Community numbers and request tags, to answer
  requests in batches (`communities.view`). **Instructor** sees nothing here.
- **Codes** are short, lowercase and permanent (for example `goldwithmike`); a rename changes the
  banner name, never the code.
- **Paused:** the banner disappears and new requests aren't tagged; existing Learners keep their
  Community.
- A Community with Learners is **paused, never deleted**, so attribution history survives.

**Decision.** Agreed. "Paused" recorded in CONTEXT.md.

### 10. A written Partner agreement before the pilot?

**Question.** Publishing the pilot trader's name, photo and bio, and receiving their audience,
creates a relationship before any money: consent to publish, how they describe Telosgard (a profit
claim lands on Telosgard's brand and draws regulators' attention), and unwritten commission
expectations.

**Recommendation.** Draft a short Partner agreement in `docs/legal/` (EN and FR), marked for legal
review: consent to publish and its withdrawal; the content rules applied to promoting Telosgard
(no signals, no profit claims, no broker promotion, the risk notice); how attribution works;
commission terms agreed in writing before any paid plan, none owed until then; either side can end
it, and what happens then.

**Decision.** Agreed: draft it.

## What gets built now

| # | Piece | What it does |
|---|---|---|
| 1 | Communities in the dashboard | Owner creates a Community (permanent code, Partner name, bio EN/FR, photo), pauses it, sees its numbers to share with the Partner. Support can view. |
| 2 | Partner link banner | `telosgard.com/?ref=code` shows the Partner above the normal landing page and tags the Invite Request. Unknown or paused codes show the normal page. |
| 3 | Attribution | The request's Community is copied to the Learner at account creation, permanently; only the Owner changes it, audited. Invite Requests show and filter by Community. |
| 4 | Learner Settings | "You joined through [Partner]'s community." |
| 5 | Footer line | "Trader with a community? Email contact@telosgard.com." |
| 6 | Legal drafts | Partner agreement (EN/FR) for legal review; a Community paragraph in the privacy notice draft. |
| 7 | Docs | This record, [telosgard-communities.md](telosgard-communities.md) rewritten as a plan, ADR 0010, and a Communities section in the implementation plan. |

## Deferred

**With pricing (to be brainstormed):** course levels and the free Discovery content; enrollment
fees per level and the bundle; the Community discount; Partner commission and its percentage;
Stripe Checkout, Stripe Connect payouts and webhooks; the Pricing page; the money-back guarantee;
completion certificates and an optional subscription (from the document's recommendations).

**Until there are at least 3 Partners:** the Communities directory and profile pages; Partner
videos (reviewed YouTube links); the "Verified" Partner threshold and identity check; the "Become a
partner" form; Partner accounts with aggregate numbers.

**Later, by trigger:** shared Community Invite Links with a cap, per Community (once the legal pages
are live and the account is on Workers Paid).
