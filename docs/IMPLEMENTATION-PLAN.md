# Implementation Plan: Wave 1

> Build order for Wave 1 (the app, all tools, Stage 1). Each phase ends with an **exit check**. A failed check stops the line rather than being worked around.
> References: [PRD](PRD.md) · [Architecture](ARCHITECTURE.md) · [Design System](DESIGN-SYSTEM.md) · [Curriculum](CURRICULUM.md)
>
> **Revised 2026-11-10:** folds in the Learner's outside 7-phase lesson plan (PRD §8 Q3): course map v2 (8 stages, 39 core lessons), Live Readiness 50/8 weeks, new Hard Rules, Pre-Session Checklist, Weekly Review, session clock, Fibonacci and ATR.

## Phase 0: Toolchain ✅
- [x] Rust (`rustup`, stable 1.99.1) + `wasm32-unknown-unknown`
- [x] Trunk 0.22.1 (fetches wasm-bindgen 0.2.130 and wasm-opt itself)
- [x] Tailwind v4.3.5 CLI via npm, local to the project
- [x] Exact crate versions pinned in `Cargo.toml`
- [x] `git init`, `.gitignore`

## Phase 1: Proof of concept ✅ *(go/no-go on ADR 0001)*
- [x] **WASM loads** in the claude.ai viewer (Learner confirmed the counter works)
- [x] **Bridge → db/user:** confirmed by the published app loading the Learner's profile (Phase 4)
- [x] **Bridge → sample** (test 2b): confirmed 2026-11-10, the Learner's Lesson 1 Explain-Back was graded live by Claude (stored attempt, grade "almost")
- [x] **YouTube:** iframes and thumbnails are blocked by the platform → link-out VideoCards
- [x] **Bundle size:** spike 37 KB gzipped; full app 175 KB gzipped

## Phase 2: Domain core (`crates/core`, package `telosgard-core`), test-first ✅
- [x] `money`, `sizing`, `gate`, `course`, `plan`, `journal`, `readiness`, `drills` (56 tests)

## Phase 3: App shell & design system ✅
- [x] Workspace + Trunk + Tailwind pipeline; tokens from DESIGN-SYSTEM §6
- [x] Theme: system default, toggle, `data-theme`, persisted (localStorage now; `profile.theme` in Phase 4)
- [x] Plain-hash router: `#today`, `#lesson-5`, `#practice`, `#drill-direction`, `#size`, `#plan`, `#journal`, `#readiness`
- [x] Components: StageCard, LessonRow, Reader, VideoCard, QuizCard, ExplainBackSheet, GateStatus, SegmentedControl, NumberField, CandleChart, RingProgress, Toast
- [x] Home "Today" card stack; first-launch disclaimer
- [x] Fix: `html`/`body` styles un-layered so the viewer's reset can't override them (ARCHITECTURE §9)

## Phase 3b: Realign to course map v2 ✅ *(test-first in `telosgard-core`)*
Code built before the 2026-11-10 revision that now disagrees with the docs:
- [x] `course`: `LAST_CORE = 39`, `LAST_LIVE = 43`, `LAST_ADVANCED = 10`, 8 `STAGES` (1–11, 12–14, 15–19, 20–22, 23–27, 28–30, 31–35, 36–39); Indicators unlocks after L27. Update tests.
- [x] `readiness`: `REQUIRED_TRADES = 50`, `REQUIRED_DAYS = 56`. Update tests (boundary cases at 49/50 trades and 55/56 days).
- [x] `time` *(new module)*: UTC ↔ New York conversion with the US daylight-saving rule (2nd Sunday of March → 1st Sunday of November, 02:00 local), so sessions and rollover need no timezone database. Session at an instant (Asian / London / New York / London–NY overlap / closed). Tests on both DST transition days and across the year boundary.
- [x] `journal`: new Hard Rules, each with a plain-language detail: *(the session is now derived from the entry time, not typed in)*
  - `DailyLossLimit`: closed losses earlier that day (in R, where 1R = the plan's max risk) have reached the plan's limit → fail
  - `NoTradeWindow`: entry within the daily rollover (17:00–18:00 NY), the first hour after the Sunday open (18:00–19:00 NY), or ±5 min of a tier-1 event listed in that day's checklist → fail
  - `ChecklistDone`: no Pre-Session Checklist saved for the entry's local day → fail
- [x] `plan`: `HardRules.daily_loss_limit_r` (validated > 0); the "matches a written Scenario" Soft Rule is implicit in every plan
- [x] `checklist` *(new module)*: `PreSessionChecklist` (date, events with UTC times and tier, Asian high/low, macro mood, bias, zones, Scenarios, risk commitment) + validation (≥ 1 Scenario, ≥ 1 zone)
- [x] `review` *(new module)*: `weekly_review(entries) -> WeeklyReview` (win rate, average R, rule breaks by rule, skipped count); R of a closed trade = P/L ÷ planned risk
- [x] App: `catalog.rs` titles and stage blurbs from CURRICULUM v2; stale copy ("20 trades over 3 weeks", "Lesson 24/25") → 50 / 8 weeks, Lesson 38/39; StageCard shows the suggested pace

**Exit check:** `cargo test --workspace` green; every new Hard Rule has a pass case, a fail case and a boundary case; Home shows 8 stages + Live + Advanced with the new titles.

## Phase 4: Platform bridge & persistence
- [x] `bridge.js` (JSON-string results, one retry on `unavailable`, 12 s timeout for storage, 90 s for Claude) + `platform::{init, get, set, delete, list, sample_json}` with typed `PlatformError`
- [x] `store::` repositories: profile, progress, attempts, plans, trades, checklists, runs, drills, readiness; every document `kind`-tagged
- [x] Race-safe saves: a lesson save merges with what's stored (`LessonProgress::merge`, tested in `telosgard-core`); progress made before the load finishes is saved once it lands
- [x] Wired now: lesson progress, theme + disclaimer in `profile`, drill totals. Attempts, plans, trades, checklists and runs are wired in Phases 5 and 7
- [x] Degraded mode: a status chip on Home (Connecting / Saved / Not saving in this view / sign in / couldn't save); with no platform the app renders all content (checked locally, no console errors)
- [x] Published with capabilities `db`, `user`, `sample{images}`, `assets`; the live page reports "Progress saved to your account"
- [x] **Learner check:** confirmed 2026-11-10 via `ArtifactData`: the Learner's `lesson-01` progress (quiz best 100%) and their Explain-Back attempt are stored in their private folder

**Exit check:** in the published preview, progress survives a reload, and with the platform absent the app still renders all content.

## Phase 5: Learning loop
- [x] Quiz flow: shuffle, instant feedback, best score saved
- [x] Explain-Back: prompt builder + strict reply check in `telosgard_core::grading` (7 tests), the three Grade UIs (Got it + optional tip / Almost + "what's missing" / Not yet + re-teach with a different analogy), errors with "Try again" (no auto-retry, per the platform), attempt history saved and listed
- [x] GateStatus wiring + unlocking the next lesson; a gold "Lesson passed" banner and toast
- [x] Rubrics + 3 fixtures for each of L1–11 (`rubrics.rs`; moves into `crates/content` in Phase 6)
- [x] **Rubric tuning:** grader lab run 2026-11-10: 32 of 33 as expected. The miss: L8's correct answer got Almost because the rubric demanded "margin is not the cost of the trade" literally; reworded to "a deposit that lets you control a much bigger position (it is not the full cost)". **Re-run 2026-11-10 19:06 UTC: 33 of 33 as expected**, and all 22 Almost / Not yet replies carried a marked suggested answer (one awkward but correct L11 sentence noted)

**Exit check:** for all 11 Stage 1 lessons, correct → Got it, gap → Almost, misconception → Almost or Not yet.

## Phase 6: Content (Stage 1, L1–11) ✅
- [x] `crates/content` with `build.rs` validation + Markdown pre-rendering (ARCHITECTURE §7); 4 tests; a planted rule break fails the build
- [x] Lessons 1–11 written per CURRICULUM's authoring rules (prices near 4,100; ~5 min each at 130 wpm)
- [x] **Fact check:** each lesson lists its sources with the date checked. Confirmed pages: MT5 Help (order types, execution, trade), SIX ISO 4217 list (XAU = 959), LBMA (USD per troy ounce), World Gold Council (demand), FCA (CFD leverage 30:1–2:1; high-risk investments), NFA BASIC, ASIC registers, MT5 platform (demo). Unconfirmable claims were dropped or reworded: troy-ounce grams, CME's 100-oz contract (site unreachable; 100 oz is stated as the course's working assumption), FCA's 20:1 for gold
- [x] 15 videos, 1–2 per lesson, each confirmed via YouTube oEmbed on 2026-11-10 (title, channel)
- [x] Stage 1 drill kinds tagged per lesson (`candle_direction`, `bid_ask`, `dollar_distance`, `pip_convert`, `order_type`); the players arrive in Phase 7
- [x] App reads lessons, rubrics and grader fixtures from `telosgard-content`; the Phase 3 Lesson 1 draft and `rubrics.rs` are gone

**Exit check:** the build passes validation; each lesson takes 5–8 minutes to read; every fact has a recorded source; every video link was opened and confirmed within the last 7 days. *(Met 2026-11-10.)*

## Phase 7: Tools ✅ *(Claude's live verdicts pending the Learner's check)*
- [x] New core modules, test-first: `clock` (next overlap/rollover, week start), `daily` (same-day count and realized P/L), `adherence` (verdict prompt with Hard Rule facts, fenced learner notes, dispute section; strict reply check incl. consistency), `stage1_drills` (bid/ask, distance, pip conversion, order type). 108 unit tests
- [x] Position-size calculator (Tools) and the plan's max size suggested live in the trade form
- [x] Trading Plan builder: Hard + Soft Rules incl. Daily Loss Limit; every save is a new version; earlier versions listed read-only
- [x] Session clock on Home, Journal and the checklist (local time; updates every 30 s)
- [x] Pre-Session Checklist: news events (local time → UTC, tier), Asian range, mood, bias, zones, Scenarios, risk with sizes for planned stops; links to the BLS and Fed calendars
- [x] Journal: log a trade (Hard Rules previewed as you type, Scenario picker, optional screenshot via `assets`), log a skipped setup; trade page with Hard Rules, Claude's verdict (judged against the plan version in force), one Dispute, result after close. Trade fields can't be edited after saving
- [x] Weekly Review (this / last / two weeks ago) with a saved note
- [x] Live Readiness on real data: Readiness Runs (Run 1 starts with the first trade's balance; a breach blocks new trades until the next run is started with a fresh balance), rings, drawdown, permanent unlock record
- [x] Chart Drill player: the candle drill plus four Stage 1 drills, with all-time totals
- [x] Exit check, deterministic part: `crates/core/tests/phase7_e2e.rs` runs the whole scenario and matches the hand calculation
- [x] Local walk-through without the platform: plan → checklist → trade (8/8 Hard Rules previewed) → verdict fails safely with "Get Claude's verdict" → result → readiness, review, drills; no console errors
- [ ] **Learner check:** on the live app, log a trade and get a real verdict; dispute one; confirm everything survives a reload
- Note: screenshots are stored and shown, but not yet sent to Claude (`has_screenshot: false`); sending images is a later improvement

**Exit check:** an end-to-end scripted run: create plan v1 → log a trade with no checklist (not adherent, no dispute) → save a checklist → log an adherent trade matching a Scenario → log a trade at 17:30 New York (No-Trade Window fail) → log trades until the Daily Loss Limit is hit, then one more (fail) → dispute a Soft Rule verdict → the dashboard and Weekly Review numbers match a hand calculation.

## Phase 8: Ship Wave 1 ✅
- [x] Accessibility pass:
  - contrast measured for every text/background token pair in both themes; one failure fixed (light `up` on `bg` was 4.22 → `#2A6E27`, 4.95)
  - axe-core 4.10.2 (WCAG 2 A/AA) on 13 screens × both themes, plus populated plan, journal, trade, readiness and an open Explain-Back sheet: one violation (unlabelled review note), fixed
  - keyboard: visible focus everywhere; sheets now move focus inside when they open and close on Escape
  - reduced motion respected (CSS + the new loading screen); charts and the session clock have accessible names; colour is never the only signal (▲/▼, ✓/✗, words)
- [x] Loading screen while the WebAssembly starts (the first visit can take several seconds)
- [x] Published with capabilities `db`, `user`, `sample{images}`, `assets` (version 8); verified with `ArtifactData list`: the Learner's private folder holds their saved profile (theme, disclaimer acceptance)
- [x] Handover: the link and a 2-minute "how to use this" note (README)

**Still open (Learner checks):** Phase 7 live verdict and dispute.

## After Wave 1
- [x] Fix: finishing the quiz reset it to question 1 instead of showing the score (the lesson reader re-rendered on every progress save; it now re-renders only when the lock state changes). The same bug closed the Explain-Back sheet when a grade arrived
- [x] "Want to be quizzed on more concepts?" after the quiz: Claude writes 5 fresh questions on the lesson, or mixed with earlier passed lessons (`telosgard_core::practice`, 5 tests; strict checks, malformed questions dropped, fewer than 3 good = error). Practice never affects the Gate
- [x] Explain-Back attempts now also store the "what's missing" note
- [x] **Suggested answer:** on Almost / Not yet, Claude returns the Learner's own answer minimally rewritten to include the missing idea, additions in [[brackets]] and highlighted in the app; required by the reply check (3 tests). The Learner still rewrites it in their own words to pass
- [x] The latest grade, feedback and suggestion also show on the Explain-Back card, so they can't be lost when the sheet closes; sheets focus their first field on open

## Wave 1.5: Learning upgrades *(from the second LLM review, decided 2026-11-10)*

> Source: `Gold Trading Course Notes — LLM 2 Review`. It reviewed an earlier, different dashboard, so only the ideas that fit Telosgard are taken. Not adopted: a US futures track (the Learner trades outside the US on MT5), fresh numbers on retry, bar replay, zone-tolerance grading (the existing Wave 5 drill stays as planned), data export, dated real headlines, Lightweight Charts, Papermorph narration. Already covered: current example prices (~4,100), Dollar Moves instead of pips, real yields and central banks (Stage 3), accessibility, process-based graduation (Live Readiness), DST-correct sessions.

### Phase 9: Lessons in steps, the new Lesson 2, risk early ✅
- [x] `telosgard-core` course map v3, test-first: 40 core lessons, Live Track L41–44, `STAGES = (1,12) (13,15) (16,20) (21,23) (24,28) (29,31) (32,36) (37,40)`, Indicators after L28. Checked with `ArtifactData` before publishing: the Learner's only lesson record is `lesson-01` (passed 2026-11-10), so nothing needed migrating
- [x] Content format v2 (ARCHITECTURE §7): hook + **3–6 explanation steps** (≤ 60 words of main text each; detail in `why`; optional `widget`) + analogy, example, mistake, takeaways, videos + a 3-question **Recall Set**; stable quiz ids (`q1…`, recall `r1…`); main path 2–5 min at 130 wpm, ≤ 8 min with every "Why?" opened; the Markdown body must be empty. A planted 65-word step fails the build with a clear message
- [x] Reader v2: one screen at a time (9–12 per lesson), progress bar, Back / Next, "Why? Tell me more", Recall Set, then Quiz, Explain-Back and Gate; "Skip to the quiz" for lessons already started
- [x] Nine Widgets, checked one by one on the hidden `#widget-lab` page against hand calculations: `price_drag`, `lots_money`, `one_percent`, `stop_first` (Enter disabled until the stop is set), `short_risk` (whole $1,000 gone at 4,250, with the close-out / negative-balance note), `leverage_toggle` (50×: 12.20 oz, $20 move = ±$243.90, wiped after $82), `bid_ask`, `win_rate` (35% at 2:1 → +0.05R), `pip_convert`
- [x] **Lesson 2: The honest maths of trading**: ESMA's 74–89% of retail CFD accounts losing money and the FCA/ESMA risk-warning and negative-balance rules (both pages checked 2026-11-10), win-rate maths, process over conviction; `win_rate` widget; 2 videos confirmed via oEmbed; rubric + 3 fixtures
- [x] Lessons 1 and 3–12 rewritten into steps by a one-off migration that kept every fact, source, video, quiz and rubric. Additions: the 1% step (`one_percent`) in Lesson 8, the shorts step (`short_risk`) in Lesson 5, stop-first in Lessons 10 and 12. Two changes from the plan: lessons have **up to** 2 widgets (Lessons 3 and 11 have none; nothing there moves one number), and explanation steps are 3–6 with the analogy, example, mistake and takeaways as their own screens
- [x] Renumbered everywhere: content files, catalogue, drill labels, "Lesson 39/40" copy; the router test caught the new valid Lesson 44
- [x] **Grader lab re-run 2026-11-10 20:09 UTC: 36 of 36 as expected**, including Lesson 2 (correct → Got it, gap → Almost, misconception → Not yet, each with a marked suggested answer)

**Exit check:** `cargo test --workspace` green (124); the build rejects a step over 60 words; all 12 Stage 1 lessons render step by step with working widgets; grader lab 36 of 36 as expected. *(Met 2026-11-10.)*

### Phase 10: Retention (Spaced Review, Confidence, Question Records)
- [x] `telosgard-core` `retention` module, test-first: `QuestionRecord { answered, wrong, guessed_right, last_at }`; `record(answer_correct, confidence)`; `pick_review(records, eligible_lessons, n, seed) -> Vec<QuestionId>` weighted towards wrong (×3) and right-but-guessing (×2), only from **passed** lessons other than the current one, deterministic for a seed; a question answered right while "Sure" twice in a row drops out
- [x] Quiz: a **Sure / Guessing** choice per answer (before the answer is revealed). A right answer counts towards the Gate either way (decided 2026-11-10)
- [x] Storage: one `qrec-<lesson>` document per lesson (question id → record); written after each quiz and review
- [x] **Spaced Review** card at the start of each lesson (2–3 questions; skipped when there's nothing eligible); practice only
- [x] Question stats view for course tuning: per question, answered / wrong % / guessed %, readable by Claude Code through `ArtifactData` on `data/users/me`

*Done 2026-11-11: 9 retention tests (133 in total); records in `qrec-NN` docs; stats at the hidden `#question-stats`; Spaced Review checked on the live Artifact (version 13).*

**Exit check:** retention tests green (weighting, eligibility, determinism, drop-out rule); a guessed right answer still passes the Gate and reappears in the next lesson's Spaced Review.

### Phase 11: Drills and journal upgrades
- [x] **Calibration drill** (Practice, after Lesson 2): predict up/down on 10 seeded illustrative charts, then see the hit rate (expected ≈ 50%) and the lesson: you can't predict the next candle; you manage risk over many trades. No streaks. `telosgard-core` test: seeded rounds are reproducible; the score is a plain hit rate
- [x] Journal: **R-Multiple** on each closed trade and in the list (`telosgard-core` `r_multiple`, test-first); **Emotion Tag** (calm / FOMO / revenge / fear / overconfident) set when closing; a one-line **post-trade lesson**, separate from the pre-trade reason
- [x] Weekly Review: **Expectancy** in R (`telosgard-core` `review`, test-first), emotions shown against broken rules, and the week's post-trade lessons
- [x] Phase 7's end-to-end test extended with R, Expectancy and emotion counts against a hand calculation

*Done 2026-11-11: `calibration` module and `r_multiple` / `Emotion` in `journal`; the Weekly Review's "Average R" became Expectancy; an Emotion Tag is required when recording a result, the lesson is optional; 140 tests; published as Artifact version 14.*

**Exit check:** tests green; a closed −$100 trade risking $100 shows −1.0R; a week of +2R, −1R, −1R, +2R shows Expectancy +0.5R.

### Phase 12: Ask Claude and the risk footer
- [x] **Ask Claude about this step**: a button on each Lesson Step opens a small sheet; the question goes to Claude with the lesson title, the current and previous steps, and the rule "answer as this course's tutor, using its terms; no trade recommendations; say so when a question is beyond this lesson". Plain-text answer (bridge gains `sampleText`), answers kept for the session only, failures show a message and never invent an answer
- [x] **Risk footer** on every screen: "Education, not financial advice. Trading CFDs carries a high risk of losing money."
- [x] Accessibility re-scan (axe) on the reader v2, widgets and new sheets, both themes

*Done 2026-11-11: `tutor` module (6 tests, 144 in total); bridge `sampleText` (no cache); the sheet was checked locally (focus, empty question, the unavailable message, closing) and live by the Learner ("Why is a 60% win rate not enough?" on Lesson 2: stayed on the lesson, used 1R, no trade advice). The footer shows on every route. axe-core 4.10.2 (WCAG 2/2.1 A/AA) ran in both themes on every Lesson 1 screen, the Confidence step, Recall and the quiz (picked and revealed), the Ask sheet, the widget lab, question stats, Today, Practice, all three calibration states, Tools, Plan, a new and a closed trade, Journal, Weekly Review, Checklist and Readiness. One real violation: no `lang` on the page, because the viewer's skeleton has none; it's now set at startup. Scanning note: in a hidden tab, CSS transitions don't advance, so disable them before scanning or axe reads half-faded colours. Published as Artifact version 16.*

**Exit check:** asking about a step returns an answer that stays on the lesson; the footer shows on every route; axe finds no violations.

## Wave 1.75: Design polish *(decided 2026-11-11)*

> A polished design file in the Learner's green palette, blended with the structure of Figma's own workspace. taste-skill (github.com/leonxlnx/taste-skill, 2.5.1) is **not installed**: it targets marketing sites (hero, one section per screen, photographs, a finish-gate hook) and its house rules conflict with a learning app. Its fitting principles are folded into [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) v2; checking stays with our own tools. Built straight into the app, no separate mockup; each phase is published for the Learner to review. Comes before Stage 2 so new lessons are written in the final layout.

### Phase 13: Design spec, tokens and fonts ✅
- [x] `DESIGN-SYSTEM.md` v2: workspace layout, type pairing, spacing and radius system, hairlines, canvas, motion tokens, Milestone moments, the principles borrowed from taste-skill and the ones left out
- [x] Fonts: Inter (interface, body) and Newsreader (screen and lesson titles) from Google Fonts with system fallbacks; tabular figures kept
- [x] Tokens in `tailwind.css`: type scale (nothing under 13px, labels in sentence case), one radius family, a hairline, dot-grid colours per theme, motion durations and curves; contrast measured for every new text pairing
- [x] Applied app-wide without layout changes: titles in Newsreader, tracked capitals become sentence-case labels, the quiet press and hover layer on buttons, links and linked cards

*Done 2026-11-11: `DESIGN-SYSTEM.md` v2 (incl. what was borrowed from taste-skill and what wasn't, measured contrast, workspace and motion specs); Inter + Newsreader loading in the app (display sizes always Newsreader); hairline rings on every card, `press` and `lift` motion utilities, one button shape (`rounded-btn`), 13 px sentence-case labels, tab labels 13 px. axe (WCAG 2/2.1 A, AA) clean on 12 screens in both themes. Bundle 568 KB gz (budget 2 MB); font transfer sizes aren't readable cross-origin, Google serves only the Latin subsets in use. Published as Artifact version 18.*

**Exit check:** every screen renders in the new type and tokens in both themes; contrast table in the spec is filled; axe clean; bundle within budget.

### Phase 14: Workspace shell ✅
- [x] From 1024 px: left sidebar (Today, Practice, Tools, Journal; the course outline as a layers-style tree: every stage, current stage open, ✓ passed, ● current, 🔒 locked) replacing the bottom tab bar; centre canvas with a faint dot grid and a frame card with a Figma-style label; hairline borders between panels
- [x] Right panel where it adds context: Lesson (progress, Gate, Ask Claude inline, sources); Journal and trade pages (Live Readiness at a glance, today's checklist). Today, Practice and Tools use the full canvas width
- [x] Below 1024 px: one column and the bottom tab bar, as now; Ask Claude stays a sheet

*Done 2026-11-11: `screens/workspace.rs` (sidebar with the course outline, frame labels, Journal panel), `LessonPanel` (jump to any step, Gate checks, Ask Claude inline, sources) sharing the step through a `LessonUi` context; Ask Claude split into one body used by the phone sheet and the panel ("Ask Claude about this step" focuses the panel on wide screens). Sidebar 240 / panels 272–280 px from 1024, 272 / 300–320 from 1280. Checked at 1512, 1024, 768 and 390 (same-origin iframes; the browser window couldn't be resized): no horizontal scroll; keyboard order sidebar → canvas → panel. axe found locked outline rows dimmed below AA (fixed); then clean on 11 screens in both themes. Published as Artifact version 19.*

**Exit check:** every route works at 1440 / 1024 / 768 / 390 with no horizontal scroll; keyboard order follows sidebar → canvas → panel; axe clean.

### Phase 15: Screens and motion
- [x] Screen-by-screen polish (Today, lesson reader, quiz and Explain-Back, Practice and drills, Tools, Plan, Checklist, Journal, trade, Weekly Review, Readiness) to the v2 spec
- [x] Motion: the quiet layer everywhere; steps slide a few pixels; progress bars fill; **Milestone** moments (lesson passed on the Gate card, stage complete, Live Readiness); count-up numbers on stats; screen transitions on the canvas. Never for a profitable trade. All off under reduced motion

*Built 2026-11-11 (awaiting the Learner's review): `ui/moments.rs` (Moments context, Badge with a drawn ring and a green/gold burst on the Gate card, a full-canvas card for stage complete and Live Readiness, CountUp). Moments fire only from the Learner's own action (quiz or Explain-Back passing the Gate; the readiness write), never on load. Steps slide in the direction travelled; routes fade up; Readiness rings fill on arrival; count-ups on the quiz score, hit rate, Readiness, Weekly Review tiles, the progress card and the Journal panel. Screens: Today gets a two-column top (next lesson | progress + session clock) and the real lesson time; Practice cards equal height, in lesson order; lesson section headings in Newsreader; the Journal panel hides its checklist link on the checklist. `#widget-lab` replays all three moments. axe clean on 10 screens and the overlay, both themes; phone widths without horizontal scroll; bundle 604 KB gz. Published as Artifact version 20.*

**Exit check:** each screen reviewed by the Learner on the published Artifact; reduced motion shows every final state.

### Phase 16: Checks ✅
- [x] Chrome at 1440 / 1024 / 768 / 390 in both themes; axe (WCAG 2/2.1 A and AA, transitions disabled while scanning); bundle and font weight; first paint under 2 s

*Done 2026-11-11, on the Phase 15 build (Artifact version 20), in same-origin iframes at exact widths (the browser window can't be resized):*
- *Widths × themes: 16 routes (Today, Lesson 1, Practice, three drills, Tools, Plan, Journal, Readiness, Checklist, Weekly Review, new trade, skipped setup, widget lab, question stats) at 1440 / 1024 / 768 / 390 in dark and light: 128 of 128 clean.*
- *axe-core 4.10.2, WCAG 2 / 2.1 A and AA, transitions off while scanning: 0 violations in all 128.*
- *Horizontal overflow: no element past the screen edge on any of the 64 route × width pairs (checked per element, since `body` hides horizontal overflow).*
- *Weight: app bundle 604 KB gz (1.56 MB raw; budget 2 MB compressed), JS glue 7 KB gz, page 38 KB, fonts ≈ 176 KB (two Latin woff2 files; `display=swap`, so they never block content).*
- *Start-up: with files cached, lesson content is on screen 43–54 ms after the frame starts loading; the loading screen within ~15 ms. A first visit is dominated by downloading ~650 KB (≈ 0.5 s at 10 Mbit/s, ≈ 1 s at 5 Mbit/s if the host serves it compressed; ≈ 1.3 s at 10 Mbit/s if not), so under 2 s on a typical connection. Paint timings couldn't be read because the automated tab is hidden.*

**Exit check:** all checks pass and are recorded here. ✅

## Wave 1.9: Telosgard on Cloudflare, and the new look *(decided 2026-11-11)*

> The Learner asked for Postgres, Cloudflare deployment and the look of a reference screenshot (warm off-white, deep teal-green ink, an ochre accent, pill buttons, serif headlines with an italic accent phrase, small-caps eyebrows, white cards with soft shadows, tinted status chips). Decisions: **Cloudflare only** (Pages, a Worker, **D1**, R2, **Access**); the claude.ai Artifact is frozen at version 21. Cloudflare has no Postgres of its own, so D1 (SQLite) is used ([ADR 0003](adr/0003-cloudflare-pages-d1-access.md)). Fonts: **Newsreader** (display, with italic accents) and **Plus Jakarta Sans** (interface), the closest Google Fonts to the screenshot.

### Phase 17: The new look ✅
- [x] `DESIGN-SYSTEM.md` v3: light-first warm palette (off-white ground, deep teal-green ink, ochre accent), dark mode redesigned from the original greens; Plus Jakarta Sans + Newsreader; pill buttons (ochre primary, outlined secondary); small-caps eyebrows in ochre; white cards with soft shadows; tinted status chips; contrast measured for every pairing
- [x] Applied app-wide, keeping the workspace layout, the motion and the Milestone moments

*Done 2026-11-11: fonts identified by setting the reference sentence in 8 sans and 4 serif candidates (Plus Jakarta Sans and Newsreader matched); tokens rewritten light-first with dark from the original greens; pills, ochre eyebrows, tinted chips, teal progress bars, italic accent titles ("Today, one step at a time." · "Practice, without pressure." · "Tools for the plan." · "Your journal, kept honest."). 16 routes × 4 widths × 2 themes: axe clean, no overflow. Not published: the Artifact is frozen; it ships with Phase 20.*

**Exit check:** every screen in the new look at 1440 / 1024 / 768 / 390, both themes; axe clean.

### Phase 18: Cloudflare backend (local first) ✅
- [x] `cloudflare/`: a Worker with static assets (TypeScript; Cloudflare's current recommendation instead of Pages Functions) with a D1 binding: `GET/PUT/DELETE /api/docs/:id`, `GET /api/docs?kind=`, `GET /api/me`; identity from the Access JWT (verified against the team's keys), with a local-dev identity under `wrangler dev`
- [x] D1 schema and migrations: `docs (user_id, doc_id, kind, body, updated_at)`, primary key `(user_id, doc_id)`, index on `(user_id, kind)`
- [x] R2 for chart screenshots (`POST /api/files`, served from `/api/files/:id` to the owner only)
- [x] `bridge.js` Cloudflare twin with the same exports; the Rust app unchanged apart from asset URLs
- [x] Tests for the Worker (Vitest with `@cloudflare/vitest-plugin`, the renamed Workers pool): auth required, one user can't read another's documents, list by kind

*Done 2026-11-11: `cloudflare/` (wrangler 4.154.0, jose 6.2.13, vitest 4.1.12 with `@cloudflare/vitest-plugin` 1.4.9; versions at least two weeks old). 9 Worker tests green, types clean. The app's `bridge.js` now calls `/api/*` with the same exports; images at `/api/files/:id`. Checked in Chrome against `wrangler dev` with a local D1 and R2: quiz progress and Question Records saved, plan, a trade with a screenshot (served back as image/png), reload keeps everything (disclaimer stays dismissed, "Progress saved to your account"), Delete this entry removes the trade and the emptied run. Claude calls answer "not connected yet" until Phase 19.*

**Exit check:** the whole app works against `wrangler dev` with a local D1: progress, plan, checklist, journal, delete, screenshots.

### Phase 19: Claude through the Worker
- [x] `POST /api/claude/json` and `/api/claude/text`: fixed model and output cap per call type (grading, verdict, practice, tutor), API key as a Worker secret, per-user rate limit, errors mapped to the bridge's codes (never a made-up answer)
- [x] The grader lab re-run against the new path (now 45 fixtures, Lessons 1–15)

*2026-11-11: `src/claude.ts` with `@anthropic-ai/sdk` 1.3.0; model `claude-opus-5-5` (the current default; effort low / medium / high by tier), adaptive thinking, output caps, server-side refusal fallbacks (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`); usage log and daily cap in D1 (`0002_claude_calls.sql`). 7 new tests (16 in total) with a fake client; checked in Chrome that without a key the Explain-Back says grading isn't available and grades nothing. Still open: the grader lab against the real API once the Learner has put their key in `cloudflare/.dev.vars`.*

**Exit check:** grading, verdicts, practice and Ask Claude work through the Worker; grader lab 36/36.

### Phase 20: Deploy and move the data
- [x] The Learner's one-time steps, guided: Cloudflare account and `wrangler login`, the Anthropic key as a secret, sign-in on the site (Better Auth, not Access)
- [x] Deploy (a Worker with static assets, not Pages); copy the Learner's existing documents from the Artifact database into D1; the Artifact is frozen at version 21 as a backup
- [x] Phase 16's checks repeated on the deployed site

**Exit check:** the Learner signs in through Access on the live site and sees their own progress.

*2026-11-12: deployed to https://telosgard.emmaadjam.workers.dev (D1 `telosgard`, R2 `telosgard-files`, secrets `ANTHROPIC_API_KEY` and `OWNER_EMAILS`). Sign-in changed from Cloudflare Access to **Better Auth, invite-only** ([ADR 0004](adr/0004-better-auth-invite-only.md)): built and tested (25 Worker tests; local end-to-end with curl: signed-out refused, stranger sign-up 403, owner sign-up, invite created, tester joined, invalid invite 403, tester can't invite). Still open: production migration `0003_auth.sql`, the `BETTER_AUTH_SECRET` secret and the deploy (waiting for the Learner's approval), the Learner's own account via `/#join`, data copy from the Artifact, live checks.*

*Live checks 2026-11-12:* signed out, the API refuses with 401; sign-up without an invite 403; wrong password 401; forged cookie ignored; cross-site sign-in 403. Sign-in and join screens 16/16 clean (4 widths × 2 themes). Signed in, 16 routes × 4 widths × 2 themes: 128/128 axe clean, no overflow. The Learner signed in and sees their copied progress (Lesson 1 passed, Question Records merged). **Grader lab on live: 43 of 45 as expected** (56,866 input + 29,173 output tokens, about $0.81). Misses: L8 Gap graded Got it (Professor Aurel noticed the unexplained "100" but treated it as a tip), so the first key idea now says what the 100 stands for; L13 Gap was a dropped connection, not a grade (every Worker call logged ok). The lab now retries a dropped connection once and has **Re-run misses**, so a re-check costs two calls instead of 45.

## Wave 2.5: English and French *(decided 2026-11-12)*
- [x] Language switch (Appearance, sign-in and join), saved per device and in the profile; `<html lang>` follows it
- [x] Lessons 1–15 in French (`lessons/fr/`), checked against the English structure at build time; glossary and typography in `docs/FRENCH.md`
- [x] Every interface string, drill, Hard Rule message and error in both languages; French number formats, and French-style input accepted
- [x] Professor Aurel replies in French ([ADR 0005](adr/0005-english-and-french.md))
- [x] Grader lab in French: run the French fixtures through Professor Aurel
- [x] Grader lab on Claude Haiku 5.5 (2026-11-14, live, all 31 lessons): English 91 of 93 as expected, French 92 of 93, no errors; every miss was stricter, never more lenient. Lesson 19's "correct" fixture lacked the rubric's soft-data idea in both languages (fixed), and Lesson 13's "gap" fixture left out two ideas instead of one (fixed). Haiku's re-teach examples used old prices ($2,000–2,400) and once miscalculated a level, so the grading prompt now pins illustrative prices near 4,100 and asks it to check its sums

## The admin dashboard *(decided 2026-11-13; [ADR 0006](adr/0006-dashboard-on-the-existing-stack.md), [0007](adr/0007-staff-roles-and-sign-in.md), [0008](adr/0008-account-deletion.md))*
Built on the existing Worker, D1 and Leptos, at `/admin` until there is a domain. Order: D0, D1, then course waves and dashboard phases alternate (Wave 4, D2, Wave 5, D3, …). Each phase is live and useful before the next starts.

### Phase D0: Foundations ✅ *(built 2026-11-13; waiting for the Owner's deploy and GitHub secrets)*
- [x] Auto-deploy on merge to `main` (`.github/workflows/deploy.yml`: test, build, apply D1 migrations, deploy), with a preview link on each pull request. Needs the Owner to add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub secrets
- [x] `role` column on the user (`learner` | `instructor` | `support`); Owner stays `OWNER_EMAILS`; permissions checked by name in the Worker (`cloudflare/src/roles.ts`)
- [x] Two-factor (TOTP + 10 backup codes) required for staff before any `/api/admin/*` route answers; 12-hour dashboard sessions. Staff signing in to the course are sent to the dashboard's code step and back. *Re-asking the code for sensitive actions arrives with those actions in D1.*
- [x] Audit log: every staff write records actor, action, entity, before and after
- [x] Server-recorded events from document saves (`cloudflare/src/events.ts`), plus "Rebuild past history" from stored timestamps
- [x] `crates/ui` (shared tokens, controls, theme) and `crates/admin`: the `/admin` shell with sidebar, phone tab bar, ⌘K, sign-in, two-factor setup with a QR code, Overview (first four numbers) and the audit log. English only for now

*Checks 2026-11-13:* 29 Worker tests (4 new, including a real two-factor sign-in, a refused wrong code, an Instructor kept out of the audit log, and a stored "owner" role granting nothing); 160 Rust tests. Local browser run: sign-in, setup by QR, Overview, rebuild (44 past events), audit log, and a course sign-in sent through the code step and back. axe: 52 scans (4 widths × 2 themes × the dashboard's pages and ⌘K) clean, no overflow. The dashboard bundle is 380 KB of wasm, separate from the app's 1.96 MB.

### Phase D1: Learners & Enrollment ✅ *(built 2026-11-13; waiting for deploy)*
- [x] Learners list (search; All, Active, Suspended, Deleting) and a profile panel at `#learner-<id>`: joined and how, last active, lessons passed, progress per lesson, Explain-Back history, drills, journal counts (never journal contents). ⌘K finds Learners by name or email
- [x] Invite Links and Invite Codes (use limit, expiry, revoke and restore); codes work typed on the sign-in screen or as a `#join-CODE` link; each Learner shows where they came from (migration `0005_learners.sql`)
- [x] Password-Reset Links (24 hours, one use, sign out everywhere) with the Learner's "Choose a new password" screen in both languages; progress reset per lesson; suspend and unsuspend (signed out at once, sign-in refused)
- [x] Full Access switch (`user.fullAccess`). `FULL_ACCESS_EMAILS` still counts until the Owner switches the reviewer on and removes the secret
- [x] Account Deletion with the 7-day grace, from the dashboard and from the Learner's Appearance sheet; a daily cron erases due accounts and keeps anonymised events (ADR 0008)
- [x] Step-up: Full Access and deletion need the current authenticator code (`x-telosgard-code`)
- [x] Undo from the audit log for suspend, unsuspend, Full Access, lesson resets, scheduled deletions and revoked codes

*Checks 2026-11-13:* 32 Worker tests (3 new: the whole Learner lifecycle including erasure and anonymised events; Support and Instructor kept inside their roles; self-deletion and cancelling it). Local browser run: list, profile, every action with its message, code-protected Full Access and deletion, Undo, Enrollment codes and links, a reset link used once from the Learner's screen, joining with a typed code, self-deletion refused with a wrong password and then suspending the account. The workflow now uses Node 24 actions. axe: 48 signed-out course scans (sign-in with the code field open, join by code, reset; 4 widths × 2 themes × English and French) and 40 dashboard scans (Learners, a profile, Enrollment, audit log; 4 widths × 2 themes) clean, no overflow; one finding fixed on the way (the profile panel's dialog role moved from `<aside>` to a `<div>`).

### Phase D2: Curriculum & Overview ✅ *(built 2026-11-13; waiting for deploy)*
- [x] Curriculum page: every written lesson by Stage with Live, Hidden or English-only, passed of started, share of right quiz answers, Explain-Back grades and how many accounts are waiting at it; a panel per lesson (`#lesson-NN`) with each question's text and right rate (migration `0006_curriculum.sql`)
- [x] Hidden Lessons: hide with an optional reason and a confirmation naming how many Learner accounts it pauses; Undo from the audit log. In the app, `/api/me` lists them: Learners see a "being updated" card (passed stays passed; the side panel is empty), staff see the lesson with a banner, and their questions leave Spaced Review
- [x] Explain-Back answers without identities (Owner and Instructors only); notes per lesson (Owner and Instructors)
- [x] Overview: Learners, new this week, weekly active, Activation (joined 2–30 days ago, passed Lesson 1 within 48 hours), the At-Risk list (names only for roles that may see Learners), the Stage funnel, the five hardest lessons, Readiness Runs (entries and share that followed the plan) and Claude usage with its estimated cost at Opus 5.5 list prices ($4 / $20 per million tokens)

*Checks 2026-11-13:* 33 Worker tests (1 new covering the stats, a hide with its paused count, the app's hidden list, Undo, anonymous answers, each role's limits and the Overview numbers). Local browser run: the lesson panel's note, hide with confirmation and unhide; a Learner signed in to a hidden Lesson 1 sees the card. axe: 32 scans (Overview, Curriculum, a lesson panel and the course's staff banner; 4 widths × 2 themes) clean, no overflow. Bugs found and fixed on the way: in the waiting count, accounts that never saved anything weren't counted, a lesson nobody had opened yet always showed 0, and suspended accounts were counted; on wide screens, a Hidden Lesson's side panel still listed its steps.

### Phase D3: Settings & staff roles ✅ *(built 2026-11-13; waiting for deploy)*
- [x] Settings page (Owner only; migration `0007_settings.sql`): Professor Aurel's daily limits as live settings (the Owner, each other account where 0 pauses him, and an optional cap on all accounts together; the `CLAUDE_DAILY_LIMIT` / `TESTER_DAILY_LIMIT` vars are only the defaults now)
- [x] **Maintenance Mode** with optional messages in English and French: Learners see a "being updated" screen, Claude answers only staff, saves keep working; staff see a banner in the course, and signed-out visitors see a notice
- [x] The **Disclaimer** in English and French, versioned (paragraphs and `**bold**`, with a preview). Version 1 is the shipped text, so nobody is asked again until a new version is published; then every Learner accepts it again (stored on the profile as `disclaimerVersion`)
- [x] Keys & integrations by status only: Anthropic key (with the last 24 hours' answered and failed calls), sign-in secret, Owner address, a reminder while `FULL_ACCESS_EMAILS` is still set, D1, R2 and the daily clean-up's last run
- [x] Instructor and Support switched on: the Owner picks a role on a profile and confirms with the authenticator code; the account is signed out, staff set up two-factor at their next sign-in; Undo from the audit log (with the code)

*Checks 2026-11-13:* 36 Worker tests (2 new: limits, Maintenance Mode, Disclaimer versions and key status with no secret in the answer, Support kept out; a role assigned with the code, the sign-out, the two-factor step for the new Instructor, and its Undo); 173 Rust tests (new: the Disclaimer text format and the stored Disclaimer version). Local browser run: limits saved, Maintenance Mode on with a message (the staff banner, a Learner's "being updated" screen), Disclaimer version 2 published and accepted again, a role changed and undone. axe: Settings at 390, 768 and 1512 px and the maintenance screen, both themes, clean, no overflow. Fixed on the way: a save's message vanished when the page reloaded its data.

### Later, by trigger
- A domain: `learn.` and `admin.` subdomains, Cloudflare Access, passkeys, email sending → waitlist, Communications (onboarding, announcements, nudges)
- Support inbox (then decide whether Support may read journals), cohorts, billing (Stripe), the move to Hostinger

## Later waves
One stage per wave (Stages 2–8, then the Live and Advanced Tracks). Each wave: review the Learner's attempt history → write the stage (CURRICULUM) → fact-check → verify videos → tune rubrics → publish to the **same** Artifact URL. Drills arrive with their stage:
- Wave 2 ✅ *(2026-11-12)*: Stage 2 written (L13 The trading week & sessions, L14 The overlap, in your local time, L15 Windows to avoid), every fact sourced (CME, LBMA, BLS, Federal Reserve, GOV.UK, US Naval Observatory, World Gold Council, FOREX.com and FXCM for broker rollover practice), 6 videos verified by oEmbed. New `session_clock` widget; drills "Which session is it?" and "Is this a No-Trade Window?" (`telosgard_core::stage2_drills`, answers computed by the same `sessions_at` / `no_trade_window` the clock and Hard Rules use; 6 tests). Curriculum's "13:00–17:00 UTC" overlap corrected (winter only). axe clean on the new lessons, widget and drills in both themes. Open: grader lab for the 9 new Explain-Back fixtures (real Claude calls), then deploy
- Wave 3 ✅ *(2026-11-12)*: Stage 3 written in English and French (L16 The US dollar, L17 Real yields & the Fed, L18 Tier-1 news, L19 Surprise vs forecast, L20 Fear, war & central banks). Every fact checked against a primary source (ICE, Federal Reserve, FRED, BLS, BEA, US Census Bureau, World Gold Council); 8 videos verified by oEmbed (one from the Federal Reserve itself). New `surprise_meter` widget and the "Hot or soft?" drill (`telosgard_core::stage3_drills`: CPI, jobs, unemployment (inverted) and retail sales; 4 tests). Open: grader lab on the 15 new fixtures in both languages
- Wave 4 ✅ *(2026-11-13)*: Stage 4 written in English and French (L21 Candlesticks, L22 Timeframes & top-down analysis, L23 The five-step chart read), checked against CME Group Education; 6 videos verified by oEmbed. New widgets `candle_builder` and `candle_merge`, and the **candle reconstruction** drill "Build the candle" (`telosgard_core::stage4_drills`: four drawings on one price scale, the distractors being the classic misreadings: open and close swapped, wicks mirrored, wicks mistaken for body; then who won; 3 tests). Checks: 163 Rust and 32 Worker tests pass; a played round of the drill; axe 95 of 96 scans confirmed clean (Lessons 21–23, the drill, the widget lab and Practice; 4 widths × 2 themes × English and French; the last scan's result wasn't read back), no overflow. The sweep found one older issue, fixed on the way: the sticky bar above sub-screens sat outside any landmark (now a `<header>`). Grader lab: covered by the 2026-11-14 Haiku run
- Wave 5 ✅ *(2026-11-13)*: Stage 5 written in English and French (L24 Support & resistance zones, L25 Market structure: BOS & CHoCH, L26 Confirmation candles, L27 The pullback play, L28 The bounce play), checked against CME Group Education; 10 videos verified by oEmbed. Three drills (`telosgard_core::stage5_drills`, 6 tests): **Find the level** (one zone touched twice among four), **Name the structure** (up, down or range; then BOS or CHoCH from a drawn break) and **Name the candle** (pin bar, engulfing, inside bar or none, each generated candle checked against the recogniser). Drill questions can now carry a picture (candles, or swing points with zones and breaks). The optional Indicators lesson is not written yet (it has no lesson number). Checks: 169 Rust and 33 Worker tests; the three drills played in the browser; axe 92 scans (Lessons 24–28, the three drills, Practice and the widget lab; phone and desktop widths, both themes, English and French, plus tablet widths for the drills) clean, no overflow. Fixed on the way: the Find the level picture wasn't a clean zigzag, its nearest decoy zone almost touched the real one, and a candle strip of one or two candles scaled its labels up too far. Open: grader lab on the 15 new fixtures in both languages
- Wave 6 ✅ *(2026-11-13)*: Stage 6 written in English and French (L29 Drawing Fibonacci correctly, L30 What the Fibonacci levels mean, L31 Confluence), checked against CME Group Education and Fidelity; 6 videos verified by oEmbed. Three drills (`telosgard_core::stage6_drills`, 4 tests): **Pick the leg** (the last impulse that broke structure, in the right order, against the same leg backwards, an older leg and the pullback), **Place the level** (a retracement or extension price from a leg; the wrong answers are the backwards grid and the neighbouring levels) and **Find the confluence** (the zone where 50% or 61.8% meets the swing the leg broke, sometimes on a round number, against a 38.2%-only zone, one past 78.6% and one beyond the leg). Swing pictures can now carry letters on points and labelled Fibonacci lines. Checks: 177 Rust tests; the three drills played in both languages; axe 48 scans (Lessons 29–31 and the three drills at 390 and 1280 px, both themes, English and French) clean, no overflow. Fixed on the way: the confluence zones sat too close together and showed odd cents; the 50% explanation claimed a backwards grid gives a different price (it's the midpoint either way). Grader lab: covered by the 2026-11-14 Haiku run
- Wave 7 ✅ *(2026-11-16)*: Stage 7 written in English and French (L32 Stops beyond structure, sized by ATR, L33 Position sizing, L34 Risk-to-reward & expectancy, L35 Daily Loss Limit & drawdown, L36 Bad trade vs losing trade), checked against CME Group Education, Fidelity and a Federal Reserve Bank of New York staff report; 10 videos verified by oEmbed. Two drills (`telosgard_core::stage7_drills`, 3 tests): **Place the stop** (about 1–1.5× ATR beyond the confirmation candle's wick and a few dollars past the round number, against a stop just under the wick, one on or a few cents past the round number, and one three ATRs away) and **Size it in 30 seconds** (lots from balance, risk and stop, rounded down; the wrong answers are rounding up, a misplaced decimal and double risk; each answer is timed against the 30-second target). Checks: 168 core tests and the Worker tests pass; both drills played in the browser; axe 16 scans (Lessons 32–36, the two drills and Practice, desktop width, both themes, English) clean, no overflow. Open: grader lab on the 15 new fixtures in both languages; French and phone-width scans of the new pages
- Wave 8 ✅ *(2026-11-16)*: Stage 8 written in English and French (L37 The Classic Price Action setup end to end, L38 The pre-session routine, L39 Writing your Trading Plan, L40 Your first Demo Trade & the Weekly Review), checked against CME Group Education's "Building a Trade Plan" course and the BLS and Fed calendars, and against the app's own screens; 8 videos verified by oEmbed. Drill **Spot the broken rule** (`telosgard_core::stage8_drills`, 2 tests): a Demo Trade against an example plan breaks exactly one Hard Rule (risk, reward-to-risk, Daily Loss Limit, No-Trade Window, checklist, session) or none. Plan builder defaults changed to the course's values (2:1, 2R); the French setup template says « avalement » like the lessons. Checks: 170 core tests; the drill played in the browser; axe 12 scans (Lessons 37–40, the drill and Practice, desktop, both themes, English) clean; no overflow at 390 px for Lessons 32 and 37–40 and the three new drills. Open: grader lab on the 12 new fixtures in both languages; French scans of Stages 7–8
- Live Track ✅ *(2026-11-16)*: L41 Reviewing your journal, L42 Brokers & scams, L43 Going live, small, L44 Scaling up, in English and French (stage 9; the dashboard labels it "Live Track"), checked against the CFTC, FCA, NFA, ESMA and CME Group Education; 7 videos verified by oEmbed. Checks after unlocking Lessons 31–44 for the local test account only (local database): axe 26 scans of the real lesson pages for Lessons 32–44 (desktop, both themes, English) and 16 in French (Lessons 32–44 and the three Stage 7–8 drills, dark) clean, no overflow. The earlier Wave 7 and 8 lesson scans had only reached the locked card, because the local account hadn't passed Lesson 31; these replace them. Open: grader lab on the 39 fixtures of Lessons 32–44 in both languages
- Grader lab run *(2026-11-16/17, Haiku, live site)*: English 130 of 132 as expected. Fixes: L44's correct answer ended "the balance growing does the rest" (read as profits speeding up the steps), reworded; L13's gap answer reworded twice (without the trading hours the grader says Not yet in both languages; the gap is now which hours are busiest). French: 79 of the first 80 as expected (the one miss a rate-limit error), then the run stopped at the Owner's 300-a-day Claude limit. Open: the remaining 52 French answers, the reworded L13 and L44 answers, and the 18 A1–A3 answers
- Advanced Track, wave 1 ✅ *(2026-11-17)*: A1 Breakout & retest, A2 Asian-range breakout, A3 News follow-through, in English and French (stage 10). New content numbering: `LessonId::content_id` stores A1–A10 as 101–110 and the Indicators side lesson as 100 (`CONTENT_SIDE`), with `from_content_id` back; content files `101-…`, build sorts by id; the app, the dashboard (labels "A1", "Advanced 1", the "Advanced Track" section) and the Worker (`lesson-ids.ts`: 101 → `lesson-a1`) use it. Checks: 171 core, 7 content and 38 Worker tests; axe on A1–A3 in light (theme set in the app), dark and French, clean, no overflow at desktop width; the dashboard's Curriculum and lesson panel checked locally. Open: A4–A10
- Advanced Track, wave 2 ✅ *(2026-11-29)*: A4 Supply & demand zones, A5 Fresh vs tested zones, A6 Zones with Classic structure, in English and French. Checks: content validation; axe on A4–A6 in dark, light (set in the app) and French, clean; no overflow at 390 px for A1–A6 (measured in a 390 px frame). Open: A7–A10
- Grader lab, English *(2026-11-29, live)*: 146 of 150 as expected; the reworded L13 and L44 answers now pass, A1–A6 pass except A3's correct answer. Fixes: L25's gap answer claimed "so the trend has changed" (a misconception, graded Not yet), now it just leaves out what a CHoCH means; L39's correct answer now says rules never change to excuse a trade; A3's correct answer now says ATR is bigger after news. L11 was an unreadable reply, not a grade. Open: re-run those four, then the full French run
- Domain *(2026-11-29)*: the app is served on **https://telosgard.com** and www.telosgard.com (Worker custom domains in `wrangler.toml`, created by the CI deploy). The old workers.dev address is off by decision; unused invite links made on it must be re-sent, and everyone signs in once on telosgard.com

Stage numbers above refer to the stage, not the lesson number; from Phase 9 every lesson after Lesson 1 moves up by one.

## Landing page *(decided 2026-11-30; [landingPRD.md](landingPRD.md), [ADR 0009](adr/0009-landing-page-at-root-app-at-app.md))*

Seven steps, each its own commit and deploy, in this order so nothing visible breaks between them. Steps 1–3 change the app; 4–6 add the landing page; 7 is launch.

**Step 1: Fonts and a Content Security Policy for the whole site**
- [x] Self-host Newsreader and Plus Jakarta Sans (woff2, the weights in use) for the app and the dashboard; remove Google Fonts (privacy, REVIEW.md)
- [x] `_headers` in `dist/`: `Content-Security-Policy` with `default-src 'self'`, scripts and styles from `'self'` only (plus `'wasm-unsafe-eval'` for the Leptos bundles), `img-src 'self' data: blob:`, `connect-src 'self'`, `frame-ancestors 'none'`; plus `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`
- [x] Trunk's inline start-up `<script type="module">` and the app's inline `style` attributes: allow them by hash (scripts) and `style-src 'self' 'unsafe-inline'` (styles only), or move the start-up script to a file; never `'unsafe-inline'` for scripts
- [x] Check: the app and dashboard run with no CSP errors in the console (every screen, both languages); axe unchanged
- **Exit:** no request leaves telosgard.com except the API and links the Learner clicks
- Done *(2026-11-30, local)*: fonts from `@fontsource-variable` 5.3.0 (Latin + Latin Extended, 8 files) in `crates/ui/style/fonts.css`, copied to `/fonts/` by `scripts/build.sh`; `scripts/csp.py` writes `dist/_headers` with the inline scripts allowed by SHA-256 hash (no `'unsafe-inline'` for scripts). Checked under the policy: 10 app screens and 6 dashboard screens, no violations, no console errors; Newsreader and Plus Jakarta Sans load from `/fonts/`. Found on the way: since the custom domains, `wrangler dev` addressed requests to telosgard.com, so the localhost-only dev sign-in stopped applying; `[dev] host = "localhost"` fixes it. Note: axe can no longer be injected from a CDN under the policy; future scans load it from a local copy

**Step 2: Move the app to `/app/`**
- [x] `crates/app/Trunk.toml`: `public_url = "/app/"`; `scripts/build.sh` copies the app to `dist/app/`
- [x] Every absolute path in the app and Worker that assumes `/` (assets, invite and reset links built from `url.origin`, the dashboard's "Preview it in the course" link, `/#lesson-…` links) points at `/app/`
- [x] Temporary `dist/index.html` that forwards `/#…` to `/app/#…` (replaced by the landing page in Step 4)
- [x] Tests: invite link, reset link and dashboard preview link all open `/app/#…`; an old `/#join-…` link still works
- **Exit:** the app works at `/app/`, every old link still lands in it
- Done *(2026-11-30, local)*: `APP_PATH` in the Worker (`lesson-ids.ts`) and `APP` in the dashboard (`main.rs`) are the one place the address lives; invite, reset and invite-code links, "Go to the course" and "Preview it in the course" use it; the app itself only navigates by `#` routes, so it needed no change. `landing/index.html` (temporary) forwards `/` and any `/#…` to `/app/#…`. Tests assert the new link shape. Checked locally: `/#lesson-12`, `/#join-…` and `/` land in the app signed in; 6 app screens and the dashboard's links work; no CSP violations

**Step 3: App touch-ups for the public**
- [x] Rename the "Appearance" panel to **Settings / Réglages** with a gear icon (sidebar button, aria-label, sheet title)
- [x] Stage 5's description says "the way your friend trades": reword for the public (EN and FR)
- [ ] Settings → About links the Privacy notice, Terms and Risk disclosure (once published; moved to Step 6)
- Done *(2026-11-30, local)*: button, aria-label and sheet title read Settings / Réglages with a gear icon (sidebar and the phone header); internal names follow (`SettingsOpen`, `SettingsSheet`). Stage 5 now reads "the core skill the rest of the course builds on" / « sur laquelle s’appuie la suite du cours ». axe clean with the sheet open, English and French

**Step 4: The landing page, static**
- [x] `landing/` source: one HTML template, `landing.css` built on the app's colour tokens (shared token file, both themes), and `landing.en.toml` / `landing.fr.toml` holding all text
- [x] A small build script renders `dist/index.html` and `dist/fr/index.html` from the template and text files, pulling stage names, lesson counts and Advanced "coming" states from `telosgard-content` / the catalogue (LP-07); run from `scripts/build.sh`
- [x] Sections per PRD §4: top bar with mobile sheet (LP-06), hero with the Lesson 33 exercise (LP-01), How it works with the lot-size toggle (LP-02), Curriculum, Philosophy, About, FAQ, invite card, footer with the risk notice
- [x] Hash forwarding before first render (LP-05); first-visit French offer; `hreflang`, title, description and Open Graph image per language
- [x] Signed-in check via `/api/me` → "Resume lesson" (LP-10)
- [x] Logos from `~/Documents/Telosgard/logos`: the mark drawn inline in the page's colours (the files are black on white, unreadable in dark mode) with the wordmark set in Newsreader; the favicon copied as is
- **Exit:** axe clean, both themes, both languages, 390 and 1280 px, no horizontal scroll (LP-09); Lighthouse performance ≥ 95 on mobile
- Done *(2026-11-30, local)*: `scripts/landing.py` builds `/` and `/fr/` from `landing/en.toml` / `fr.toml`, counts lessons per stage from `crates/content`, takes the Advanced titles from the catalogue and copies the colour tokens out of `base.css`. Switches `INVITES_OPEN` and `LEGAL_PUBLISHED` (both off): until the privacy notice is public the invite section says requests open soon and points to Sign in, and the footer says legal pages are coming. Checked: hero exercise and its four explanations, lot toggle (pointer and arrow keys), stage counts 12/3/5/3/5/3/5/4, A7–A10 "coming", app hashes forwarded and section hashes kept, mobile sheet (focus in, Tab wraps, Escape closes and returns focus), axe 0 at 1512 px and 390 px in both themes and both languages, no overflow, no CSP violations. Not yet measured: Lighthouse. Found and fixed on the way: switching language in Settings and then pressing Escape panicked the app (window key listeners in `Sheet` and the big-moment overlay outlived a rebuilt screen); they're now removed on cleanup

**Step 5: Invite Requests**
- [x] Migration `0008_invite_requests.sql`: email (unique, lower-cased), level, news opt-in, lang, ref, created_at, answered_at, invite_id
- [x] `POST /api/invite-requests` (public): validation, hidden trap field, ≥ 3 s since page load, ≤ 5 per IP per hour (short-lived counter, no IP stored with the request), duplicates and rejected bots answered with the normal confirmation (LP-03, LP-04); Worker tests for each rule
- [x] Section form wired to it (no separate dialog: every Request an invite button scrolls to the one form); `?ref=` captured on arrival and kept for the session
- [x] Dashboard: **Invite Requests** on the Enrollment page (`invites.manage`: Owner and Support, like links and codes): list, filters, **Create invite** (Invite Link, marks answered), delete one or many, weekly counts by level and ref; audit-logged
- **Exit:** a request made on the live page appears in the dashboard and turns into a working Invite Link
- Done *(2026-11-30, local)*: `src/invite-requests.ts`, migration 0008 (requests, plus an hourly counter keyed by the SHA-256 of the IP, rows deleted after the hour). Closed on the server until `INVITE_REQUESTS_OPEN = "true"` in `wrangler.toml` (and `INVITES_OPEN` in `scripts/landing.py`; `LANDING_INVITES_OPEN=1` builds a local preview with the form on). The daily cron deletes answered requests after 12 months. 7 Worker tests (45 in all). Checked end to end locally: a Visitor's request with `?ref=youtube` stored without any IP, shown in the dashboard with its summary, answered with a `/app/#join-…` link, then deleted; axe clean. Also: the landing page now forwards an app hash typed while it's open

**Search and sharing** *(2026-11-30)*
- [x] `robots.txt` (only `/api/` blocked; the app and dashboard send `X-Robots-Tag: noindex`, which crawlers must be allowed to fetch to see), `sitemap.xml` with hreflang pairs (generated; legal pages join once published), schema.org Organization / WebSite / Course data
- [x] Social preview images `og-en.png` / `og-fr.png` (1200 × 630), rendered from the hero text by `scripts/og-image.py` with headless Chrome and committed; `og:image` and `twitter:card` tags per language. Re-run the script when the hero text changes
- [x] Google Search Console (URL-prefix property, verified by a meta tag in the landing head), `sitemap.xml` submitted and read (2 pages)
- [x] IndexNow (Bing, Yandex, Seznam, Naver, Yep): key file `landing/site/<key>.txt`, `scripts/indexnow.py` submits the sitemap URLs; CI runs it after a main deploy when the landing or lessons changed
- [ ] ⓞ Request indexing of `/` and `/fr/` in Search Console; Bing Webmaster Tools (import from Google) for reports; Cloudflare Crawler Hints on; a Cloudflare Redirect Rule from www to the root domain (301)

**Step 6: Legal pages**
- [ ] Render `docs/legal/*.md` to `/privacy`, `/terms`, `/risk` and the French addresses with the landing template — **only after counsel's review and the Owner's approval** (REVIEW.md placeholders filled)
- [ ] Sign-up screen: "By creating an account you agree to the Terms and the Privacy notice", with the accepted version stored like the disclaimer's

**Step 7: Launch checklist** *(Owner tasks marked ⓞ)*
- [ ] ⓞ Workers Paid plan
- [ ] ⓞ contact@telosgard.com via Cloudflare Email Routing
- [ ] ⓞ Accept Cloudflare's and Anthropic's data processing agreements
- [ ] ⓞ Founder name (and photo, optional) for the About section
- [ ] ⓞ Counsel's answers to REVIEW.md (financial promotion, US residents, EU representative, risk figure)
- [ ] Full French run of the grader lab passes; A7–A10 either written or shown as "coming"
- [ ] Final sweep: axe, CSP console, links, both languages, both themes, phone and desktop

**Backlog (not this project):** study-reminder emails and a progress summary in Settings, once email sending exists; Turnstile on the invite dialog only if spam gets through.

## Communities *(decided 2026-12-04; [telosgard-communities.md](telosgard-communities.md), [decisions](communities_decisions.md), [ADR 0010](adr/0010-community-attribution-through-the-invite-request.md))*

Pricing and payments are deferred; this builds Partners and attribution without money.

- [x] **C0: Docs.** Plan rewritten, decisions record, ADR 0010, Partner / Community / Paused in CONTEXT.md
- [x] **C1: Database and Worker.** `communities` table (permanent code, Partner name, bio EN/FR, photo in R2, active/paused); Invite Requests tagged when `ref` is an active Community's code; the Community copied to the Learner when an account is created from an answered request; public `GET /api/communities/:code` (active only: name, bio, photo); permissions `communities.manage` (Owner) and `communities.view` (Owner, Support)
- [x] **C2: Dashboard.** Communities section (create, edit, pause, numbers per Community); Invite Requests show and filter by Community; Owner can change a Learner's Community (audited)
- [ ] **C3: Landing page.** Partner banner for `?ref=<code>` (both languages); footer line "Trader with a community? Email contact@telosgard.com."
- [ ] **C4: App.** Settings → "You joined through [Partner]'s community."
- [ ] **C5: Legal drafts.** `docs/legal/partner.en.md` / `partner.fr.md` for review; Community paragraph in the privacy notice drafts
- [ ] ⓞ **C6: Pilot** with the trader who validated the course

## Open items
1. The Learner's live journal check for Phase 7 (a real verdict and a dispute). Test entries can now be deleted: "Delete this entry" on any entry for 24 hours after logging (two-step, permanent); if that empties the latest open Readiness Run, the run is removed too (added 2026-11-11, Artifact version 17).
