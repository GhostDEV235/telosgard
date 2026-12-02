# Telosgard landing page: product requirements

*v2, 2026-11-30. Rewritten after a grilling session against the built product; supersedes the first draft (which described a futures course, cohorts and an in-app settings screen). Terms in **bold capitals** are defined in [CONTEXT.md](../CONTEXT.md). Build plan: [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md#landing-page). Architecture: [ADR 0009](adr/0009-landing-page-at-root-app-at-app.md).*

## 1. Purpose

The public front door at **telosgard.com**. It explains what Telosgard teaches, shows that it's honest and risk-first, and turns a **Visitor** into an **Invite Request**. It sells exactly the product that exists: the self-paced **Gold (XAUUSD) Course** for CFD trading on MT5, taught in short lessons, checked by understanding, gated by **Live Readiness**.

### Brand and tone
- **Positioning:** calm, disciplined trading literacy. Risk first.
- **Never:** hype, urgency, scarcity, profit claims, signals, trade alerts, leverage theatre, "crypto bro" tropes.
- **Always:** education only, never financial advice; the CFD risk notice on every page.

## 2. Audience
- **Complete beginners** who want to understand gold trading properly before risking money.
- **Self-taught traders** who've tried and lost, and want structure, risk management and a written plan.
- **Busy adults (18+)** who prefer a few focused minutes at a time over hours of video.

French speakers are served in French from day one.

## 3. Pages and addresses

| Address | Page |
|---|---|
| `/` · `/fr/` | Landing page (English · French) |
| `/privacy` · `/fr/confidentialite` | Privacy notice ([drafts](legal/)) |
| `/terms` · `/fr/conditions` | Terms of use |
| `/risk` · `/fr/risques` | Risk disclosure |
| `/app/` | The app (moves here from `/`) |
| `/admin/` | Dashboard (unchanged) |

- Static, pre-rendered HTML with its own small CSS and a little vanilla JavaScript; no framework, no WASM. Fast first paint, readable by search engines.
- **Old links keep working:** a visit to `/` or `/fr/` with an app route in the hash (`#join-…`, `#reset-…`, `#lesson-…`, any other) is forwarded at once to `/app/#…`.
- **Language:** a first visit to `/` from a browser set to French offers the French page once (never forced; the choice is remembered). `hreflang` links pair the two. "Request an invite" and "Sign in" carry the language into the app.
- **No third-party scripts** (ADR 0009), enforced by a Content Security Policy for the whole site (new; the app had none). Fonts self-hosted (see [legal/REVIEW.md](legal/REVIEW.md)).

## 4. Landing page sections (one idea each)

**Top bar** (sticky, frosted glass): the `telosgard-primary` logo (left); How it works · Curriculum · About · FAQ (centre); English/Français switch, **Sign in** (→ `/app/`) and the ochre **Request an invite** pill (right). A signed-in **Learner** sees **Resume lesson** (→ `/app/`) instead. Below 768 px the links fold into a frosted slide-over sheet, keyboard accessible.

1. **Hero.** Newsreader headline "Learn to trade gold. *A few calm minutes at a time.*", one-line subtitle, the **Request an invite** pill and a secondary "See the curriculum" link. A device frame (soft gold and green glow behind it) holds a **live exercise** from Lesson 33: *"$5,000 account, 1% risk, $8 stop. How many lots?"* Options 0.06 / 0.07 / 0.12 / 0.60; the right answer explains "$50 ÷ $8 = 6.25 oz, rounded down to 0.06 lots, risking $48"; each wrong one gets the app's own "why" (rounded up, double risk, a misplaced decimal). Two floating glass cards with real facts: "40 core lessons · 2–5 min each" and "Explain it back: graded on understanding, not memory".
2. **How it works.** Three steps: *One idea at a time* (Lesson Steps), *Check you understood* (Quiz, then Explain-Back graded by Professor Aurel), *Review and practise* (Spaced Review, drills, a demo journal). Beside it, a **lot-size toggle** (0.01 / 0.10 / 1.00 lot → 1 / 10 / 100 oz → $1 / $10 / $100 per $1 move), the same maths as Lesson 8.
3. **Curriculum.** The eight **Stages** in order with their real lesson counts and one-line descriptions: Foundations (12), Sessions & Timing (3), What Moves Gold (5), Reading the Chart (3), Price Action (5), Fibonacci & Confluence (3), Risk & Psychology (5), Plan & Practise (4). Then a **Live Readiness** card: 50 Demo Trades over at least 8 weeks at 90% **Plan Adherence** before real money. Then **Live Track** (4 lessons) and **Advanced Track** (10; the ones not yet written shown as "coming"), marked "Unlocks with Live Readiness". Counts and order come from the app's catalogue at build time; descriptions are the landing page's own text.
4. **Philosophy.** Centred Newsreader line: *"Discipline first. Results, if they come, follow."* Three unboxed columns: **No signals** (you learn to read the chart yourself), **Risk first** (every lesson sets the stop before the target; 1% is the ceiling), **Measured progress** (you pass a lesson by explaining it back).
5. **About.** Telosgard Ventures LLC; two or three sentences on why it exists; the founder, named, with one line and an optional photo [name and photo to confirm]; how lessons are checked (primary sources: CME Group, CFTC, FCA, ESMA, Federal Reserve); nothing is sold, no broker.
6. **FAQ** (`<details>` disclosures): Do I need experience? · Is this financial advice? · Do you recommend a broker? · What does it cost? (free for now) · How long does it take? (self-paced; Live Readiness takes at least 8 weeks of demo trading) · Do I need money to start? (no, a free demo account) · Which platform? (MT5) · Who is Professor Aurel? (an AI tutor; what's sent to it, per the Privacy notice) · Is it available in French? · Can US residents use it? [wording pending counsel].
7. **Request an invite.** Centred card with the same form as the dialog (§5).

**Footer** (darkest canvas): Product (How it works, Curriculum, FAQ, Sign in) · Company (About, Contact) · Legal (Privacy, Terms, Risk) · Contact (contact@telosgard.com); the notice *"Education, not financial advice. Trading CFDs carries a high risk of losing money."*; © Telosgard Ventures LLC.

## 5. Invite Request

Opened from any **Request an invite** button as a frosted-glass dialog (the `telosgard-mark` logo, "Request an invite", a close button), or filled in the section 7 card.

- **Fields:** email (required, format checked) · experience level (New to trading · Some demo trading · Trading live) · optional, unticked box "Send me occasional product news" · the line "We use your email only to send your invite. [Privacy notice]".
- **Under the button:** "Most retail CFD accounts lose money (74–89% in the EU regulator's analysis)." [pending counsel, REVIEW.md Q3]
- **On submit:** "Request received. We'll email your invite." No reload, no counters, no seats. A repeat request for the same email shows the same message.
- **Stored:** email, experience level, news opt-in, language, `?ref=` tag if the Visitor arrived with one, and time. Not stored: IP address beyond the short-lived rate-limit counter.
- **Spam protection, no CAPTCHA:** a hidden trap field, a minimum of about 3 seconds between page load and submit, at most 5 requests per IP per hour, one request per email. Turnstile only if spam gets through (would amend ADR 0009).
- **Dashboard:** an **Invite Requests** list for the **Owner** (date, email, level, language, ref), with **Create invite** (makes an **Invite Link** and marks the request answered; the Owner sends it until email sending exists) and **Delete** (single and bulk). Counts per week, by level and by ref.

## 6. Design

The app's design system, [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) v3, not a separate kit:
- **Light first** (warm off-white, teal-green ink, ochre accent); the dark-green theme when the device prefers dark. Both themes meet the app's measured WCAG AA contrast.
- **Type:** Newsreader for headlines (with the italic accent phrase), Plus Jakarta Sans for everything else; tabular figures for every number.
- **Buttons:** ochre pill primary, outlined pill secondary. Gold stays reserved for achievements.
- **Glass** only on the top bar, the floating hero cards and the dialog/sheet; solid surfaces elsewhere. A faint radial glow behind the hero and the invite card.
- **Layout:** 1120 px max width, generous vertical spacing, one idea per section; works at 390 px with no sideways scroll.
- **Motion:** reveal on scroll with opacity and transform only, off under `prefers-reduced-motion`; visible focus rings everywhere.
- **Logos:** the existing set: `telosgard-primary` (top bar), `telosgard-mark` (dialog, mobile), `telosgard-favicon`.
- **Tokens:** the landing CSS uses the app's colour tokens, so a palette change updates both.

## 7. Functional requirements

| ID | Requirement |
|---|---|
| LP-01 | The hero exercise accepts one answer, shows right/wrong with the app's explanation, and can be retried. |
| LP-02 | The lot-size toggle switches 0.01 / 0.10 / 1.00 and updates ounces and $ per $1 move. |
| LP-03 | The invite form validates email, saves an Invite Request without a page reload, and shows the same confirmation for new and repeat requests. |
| LP-04 | Spam protections in §5 are enforced server-side; a rejected bot sees the normal confirmation. |
| LP-05 | Links with an app hash are forwarded to `/app/#…` before anything renders. |
| LP-06 | Below 768 px the nav becomes a slide-over sheet that opens and closes by keyboard and traps focus while open. |
| LP-07 | English and French pages are built from one text file per language; lesson counts come from the app's catalogue. |
| LP-08 | The page loads no third-party script; the whole site sends a Content Security Policy that blocks them (the app and dashboard keep working under it). |
| LP-09 | axe clean (WCAG 2 A/AA) in both themes, both languages, at 390 px and 1280 px; no horizontal scroll. |
| LP-10 | Signed-in Learners see "Resume lesson" instead of "Request an invite". |

## 8. Out of scope

- The PRD v1 account-settings screen (avatar, handle, bio, streaks, cohort, MGC/GC default). Backlog: study-reminder emails and a progress summary in Settings, once email sending exists.
- Cohorts, seat counts, paid plans, analytics scripts, a futures course.

## 9. Legal

Privacy notice, terms and risk disclosure are drafted in [docs/legal/](legal/) in both languages and are **not published until counsel has reviewed them** ([REVIEW.md](legal/REVIEW.md)). The landing page and every app screen keep the notice *"Education, not financial advice. Trading CFDs carries a high risk of losing money."*
