# FlowRead — Build Manual for Claude Code

> **This file is the contract: the rules that bind future work, and nothing else.** It loads into
> every session, so it is kept short on purpose.
>
> **Four documents, one split rule:**
> - **`CLAUDE.md`** (this file) — the rules. No reasoning, no status, no post-mortems.
> - **`docs/Design-notes.md`** — the long-form *why*, under the **same section numbers**. Read the
>   matching section there before changing a rule here, and before "fixing" one that looks
>   arbitrary: most were got wrong once already, and the note says how. Its §29 lists what was
>   condensed out of this file on 2026-12-17 and where the long form lives.
> - **`Tasks.md`** — the live board: what is open, what it waits on, every decision taken, and the
>   state of every release.
> - **`Tasks-archive.md`** — completed work. Nothing in it is current.
>
> **Before adding to this file, ask which of the four it belongs in.** A constraint that binds
> future work goes here, in as few words as it takes; its reasoning goes to the notes; status goes
> to `Tasks.md`. Narrative growth here is what made it unreadable once.
>
> **Section numbers are referenced from code comments and the other three documents. Do not
> renumber.**

---

## 0. Identity

**FlowRead** — an Android reading-habit app. Speed reading (5 engines), a curated free-books
library, and a habit-interception system that redirects time in distracting apps toward reading.
Offline reading, no account, files never leave the device.

**Pitch:** build a daily reading habit. FlowRead nudges you to read instead of scroll — pick the
apps that distract you, get a gentle prompt to read first, you're always in control.

**The pivot:** FlowRead launched as a speed-reading app for PDFs and is now habit-first. Unchanged:
the engines, cleaning engine, bridge, library, offline-first architecture, no accounts. Changed:
positioning, the nudge as the core mechanic (§8), onboarding (§9), the business model (§3).
**Explicit non-goal: this is not a hard app-blocker.**

---

## 1. Core Principles (non-negotiable)

1. **Offline-first.** No backend for reading, no cloud parsing, and no analytics on reading
   behaviour **beyond one dimension: which catalogue category a free book came from**. Internet is
   needed only for: the Pro URL reader, Free Books downloads, the Free Books catalogue check (§12),
   store billing, and §8.6's anonymous pings (silent failure, never blocking).
2. **No accounts, ever.** Fully functional one second after first launch. Entitlements come from a
   store receipt only.
3. **Lifetime *and* subscription** (§3). The lifetime product is never removed or degraded to push
   subscriptions. No hidden trial conversion, no forced annual pricing; cancellation is one tap
   through platform billing.
4. **Privacy by architecture.** Files never touch a server. §8.6's pings are the one deliberate,
   minimal, anonymous exception — never extended to reading content, file names, or any identifier.
   **The user's own files are the hard edge:** §1.1's category dimension is **omitted entirely** for
   anything imported from the device.
5. **Honest limitations.** Shown upfront. Never silently fail. Plain-language errors, never raw
   exception text. **A confident wrong number is a silent failure.**
6. **The nudge is a nudge, not a wall.** Every interception carries an immediate, visible, one-tap
   way to continue to the original app. No hidden escape hatch, no guilt copy, no anxiety timers.

---

## 2. Tech Stack

- **Capacitor 8** (8.5.2) — keep every `@capacitor/*` on the same major.
- **Vanilla HTML/CSS/JS.** No framework, no build step.
- **Parsing:** pdf.js 3.11.174 (legacy UMD), mammoth.js 1.8.0.
- **Storage:** Capacitor Preferences for purchase/subscription state. Filesystem for file data.
  localStorage for UI state, keys prefixed `fr_`.
- **Plugins:** keep-awake@8 · @capacitor/share 8.0.2 (outbound only, reuses
  `${applicationId}.fileprovider`) · @capacitor/network 8.0.1 (read-only status listener) ·
  `com.google.android.play:review` 2.0.2 (§28.7).
- **IAP:** custom `FlowReadIapPlugin` over Play Billing **9.1.0**. Not @capacitor/in-app-purchases.
- **Habit interception:** a `specialUse` **foreground service** polling `UsageStatsManager` (§8.4).
  **Usage access is required, not supplementary.** No `AccessibilityService` — see §8.4.
- **Analytics:** plain `fetch()` to a Cloudflare Worker. No SDK, try/catch, silent failure.
- **Fonts:** Roboto (free default); Inter · Source Sans 3 · Open Sans · Lato (paid, bundled);
  DM Mono (labels/numbers); Noto Sans Devanagari (UI + content).

```
www/
  index.html
  css/   base.css · components.css · engines.css · themes.css
  i18n/  en.json · hi.json
  js/
    app.js · state.js · storage.js · i18n.js
    platform.js                      — §28.5's Capacitor/browser seam
    parser/  pdf.js · docx.js · txt.js · epub.js
    vendor/  unzip.js                 — store+deflate zip reader, no npm package
    engines/ page.js · rsvp.js · chunk.js · scroll.js · focusbold.js
    views/   upload.js · reader.js · normal.js · dashboard.js · settings.js
             free-books.js · onboarding.js
    features/ chapter-detection.js · cleaning.js · bridge.js · keep-awake.js
             paragraphs.js · purchase.js · notifications.js · word-tap.js
             nudge.js · nudge-apps.js · book-cover.js · analytics-ping.js
             share-stats.js · leaderboard.js · widget-bridge.js · tips.js
             review.js · celebration.js · dictionary.js · morphology.js
             saved-words.js · highlights.js · share-handler.js
worker/            — §8.6's receiver (Worker + D1 + wrangler.toml). Not in the app bundle.
site/              — §28.4's useflowread.com. Not in the app bundle.
video/             — §27's store promo (Remotion). Not in the app bundle; `out/` is gitignored.
tests/epub/        — the EPUB parser's browser harness; `books/` gitignored, rebuilt by its README.
tests/review/      — §28.7's gate harness. Plain node, no device.
tests/download/    — the download-stall harness; transforms the source in memory, so a moved
                     file fails loudly.
tests/tools/       — §28.4's calculator harnesses (run.js · scroll.js · speed.js), same build.
android/app/src/main/java/com/flowread/app/
  FlowReadIapPlugin.java · FlowReadOcrPlugin.java · FlowReadDeviceSyncPlugin.java
  MainActivity.java · FlowReadNudgePlugin.java · NudgeGate.java
  FlowReadReviewPlugin.java · FlowReadNudgeService.java · FlowReadNudgeBootReceiver.java
android/variables.gradle   — compileSdk/targetSdk/minSdk live HERE, not in app/build.gradle
android/app/build.gradle   — versionCode/versionName, ML Kit + Billing deps
android/gradle.properties  — UNTRACKED; pins org.gradle.java.home to JDK 21
```

**`.gitignore` ignores `android/` wholesale.** Hand-edited native files are force-added
individually (`git add -f`); a new one that is not will silently never be committed.

### 2.1 Build environment (required to build at all)

- **JDK 21** (Gradle must genuinely run on it) and **Node ≥22**.
- **Two JDK pins, and Studio reads the second:** `android/gradle.properties`
  (`org.gradle.java.home`, untracked) and `android/.gradle/config.properties` (`java.home`). A stale
  pin there gives `invalid source release: 21` in Studio while the terminal build succeeds. **Both
  must name JDK 21.** Homebrew's is keg-only — add by path:
  `/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`. AGP 8.13 needs Studio 2025.1.3+.
- **targetSdk/compileSdk 36, minSdk 24.** minSdk is forced by Cordova framework 14 via Capacitor 8;
  an override silently reverts on `npx cap sync`.
- `MANAGE_EXTERNAL_STORAGE` re-application is open; evaluate against API 36 policy.
- **A dated compliance item needs acting on well before its date** — a missed deadline once blocked
  every release for six weeks.

---

## 3. Business Model

Prices are the India prices. The Tier 1 international ladder is §28.2.

| Tier | Price | Unlocks |
|---|---|---|
| **Free** | ₹0 | Unlimited PDF **and EPUB** imports, all 5 engines, the **entire** library, bridge, dictionary, calm mode, basic dashboard, nudge on **1** app, leaderboard view-only |
| **Lifetime** (`pro_lifetime`) | **₹2,999** once | Everything today: Pro, OCR, unlimited nudge apps — **and the monthly book drops** |
| **Subscription** (`flowread_plus`) | **₹149/mo · ₹999/yr** | Everything lifetime has, plus nudge scheduling, strict mode, leaderboard badges |
| **OCR add-on** (`ocr_vision`) | retired from sale | Folded into lifetime. **Must keep resolving forever** for anyone who bought it (§1.3). |

- `hasOcrAccess()` answers `ocr_vision` first, then either paid tier. `buyOcr()` is gone.
- **Trajectory:** lifetime rises to ₹4,999 once sales justify it. Not scheduled.
- **The drops are in both paid tiers** (owner, 2026-11-24, reaffirmed 2026-12-10). Consequence:
  **the subscription has no exclusive of its own**, so ₹2,999 dominates ₹999/yr, and **store and
  paywall copy must present the subscription as a way to pay over time, not as a richer tier** —
  selling it as a tier would be a false claim (§1.5). The gap closes only when the subscription is
  given an exclusive that is **recurring by nature**; that is an open product decision.
- **Existing lifetime owners are grandfathered, permanently.** Narrowing the offer may only apply to
  **new** buyers; withdrawing the drops from someone who bought lifetime is degrading what they paid
  for (§1.3), like `ocr_vision` resolving forever.
- **Subscription value stack (closed — do not add scope without asking):** unlimited nudge apps ·
  nudge scheduling · nudge strict mode · leaderboard badges.
- **Design intent:** the free tier stays genuinely generous; subscription value must be *recurring*
  value, never a relabeling of static value.

**Explicitly rejected, do not build:** priority book-request fulfilment, early access to catalogue
additions, in-app advertising of any kind, Z-Library or any non-legal sourcing (§12.1).

**`FREE_APP_LIMIT` is 1.** `syncToNative()`'s truncation names the dropped app once, keyed to the
dropped packages so it cannot re-fire every launch (§1.5).

---

## 4. Reading Engines

Five engines on one word-array / `pageWordIndex[]` position system, interchangeable mid-read with no
position loss.

- **Page** — the word stream as swipeable paginated pages. **The default engine, listed first
  everywhere, and the fallback every engine lookup lands on.** §8.5 sends every nudged read here.
  Carries its own embedded bridge button. Display order is cosmetic; dispatch is by engine name.
- **RSVP** — one word at a time, fixed centre. `60000/wpm` per word; 1.8× pause on `.!?` and
  Devanagari danda `।`, 1.6× on `,;:`. ORP ~33%, amber `#b8995a`. No flash animation.
- **Chunk** — 2–7 words per flash (default 3). Delay = `(60000/wpm) × chunkSize`; scans the whole
  chunk for the strongest pause.
- **Focus Bold** — full page, first 40% of each word bold, highlight advances word-by-word. Do NOT
  call it "Bionic Reading" (trademarked).
- **Simple Scroll** — `transform: translateY()`, GPU-composited, 0.25×–4×. **Its rate is measured,
  not assumed:** content height over word count, taken off the built DOM.

**The three full-screen engines share paragraph structure** — Page, Focus Bold and Simple Scroll all
take `ParagraphStructure.startsFor()` in one form: **indent, no blank line**. **RSVP and Chunk are
excluded.** **Headings stay Page-mode-only.** Page mode's zero-height `.page-pb` sibling may **not**
be copied into the other two (both address spans by index; a sibling break would desynchronise the
run) — `.fr-para-break` generates the block inside the word instead. A change confined to those two
engines owes **no `fr_page_layout` bump**.

### 4.1 Page-mode pagination (notes §5.1 — read before touching this)

1. **Measure in slabs, never per word.** ~3000 words into the measure leaf in one assignment, laid
   out once, read with `offsetTop`. Reading geometry after every DOM write once cost 16s per open.
2. **Only the slide window exists as DOM** — prev/current/next, released on an LRU of five. A page
   boundary is two integers.
3. **First paint must not depend on book length.** One slab is measured at the reader's position and
   painted while the full grid measures behind it. Until then page numbers are estimates and **say
   so with a tilde** (§1.5).
4. **Paragraph structure comes from the parsers, not the engine.** `rawLines[].paraStart` →
   `features/paragraphs.js` → a zero-height block plus a 1.5em indent on the first word. The
   measurement and the visible leaves must keep building markup from the *same* `_wordsHtml`.
5. **Chapter headings are styled from the chapter index's ranges, through that same `_wordsHtml`** —
   the detector's, or ones a format declared for itself (§5's EPUB nav, which may mark an entry
   navigation-only and therefore unstyled). A word *range* in a block, sized in `em`, never indented,
   never its own palette (only depth 1 takes `--accent`). **A heading may never be stranded at the
   foot of a page** (`_pullBackOrphanHeading` moves it whole, only *backwards*, never past the start
   of the page being closed), and **a range may open or close mid-slab**, so `_wordsHtml` reopens
   the wrapper on the far side.

The grid caches under `fr_page_layout_*` — **boundaries only, integers, never content** (§1.4) —
keyed by file + font + scale + viewport, LRU at ten. **Bump the stored version whenever anything
changes what occupies vertical space** (v2 paragraphs, v3 headings, v4 a bare numeral is its own
paragraph). Page mode deliberately exposes no `hasCache()`.

### 4.2 Reaching the end marks a book read

**Completion is derived, not stored:** `isFileFullyRead()` asks `loadPosition(id) >= wordCount`, and
Mark read writes `wordCount`. So "finished" must be expressed *as a position*.

- **`_index` stays the honest word the reader is on** (the §6 bridge reads it). The end is a *floor*
  every save is lifted to in `_savePos`, never written into `_index`.
- **It must be the last page of the book, not of the grid** — gated on `_pagesExact`, re-checked
  once the grid becomes exact.
- **Turning away from the last page clears the floor.** Mark read remains for anyone who wants it to
  stick.
- **A fresh open never marks a book.** Accepted cost: a one-page book needs Mark read.

---

## 5. Parsing & Structure

The cleaning engine extracts text with positions, groups lines, strips
headers/footers/page-numbers/ISBN-DOI/bare URLs, converts tables/images/equations to tappable
placeholders, builds `pageWordIndex[]`.

**Paragraph structure must survive parsing.** `rawLines[]` carries **`paraStart`**, and every parser
owes it: **TXT** the blank-line boundary · **DOCX** every line · **PDF** inferred from geometry (a
line indented past the body's left margin, or one following a line that stopped short of the right
margin; `finishLine()` keeps `x0`/`x1`) · **OCR** the same two tests on ML Kit's line boxes,
normalised to 0..1000 of page width. The OCR path **reuses `measureParagraphGeometry` and
`_isParagraphStart`**; the parser owes only `x0`/`x1`/`y`. **Two rules are PDF-only, and `fromOcr`
separates them:**

1. **"A line after one that ran the full measure is a continuation" is PDF-only.** Applied to OCR it
   suppressed all but 167 starts in 2715 lines. Tried, reverted, **do not re-apply**.
2. **A short predecessor needs a finished sentence on the OCR path only.**

**A fragment of a line is told from a line by `lineGap`**, the median gap between consecutive lines,
measured per document; under 0.7 of it, two lines are one. Boxes travel with the text that survives,
so merged two-script pages and the embedded-image fallback leave lines box-less and unable to start a
paragraph. **An unmeasurable book must claim nothing at all** — `paragraphs.js` reads a single truthy
`paraStart` as proof the parser recorded them all. **Books imported before this cannot be re-parsed**
(only PDFs keep raw bytes), so `paragraphs.js` infers from stored line lengths: short of the wrap
width *and* ending a sentence (94.6% precision / 86.9% recall).

**The OCR path owes the same cleaning the text-layer path does.** OCR builds the reader's arrays
**once, after the last page** — "does this line recur across the book?" has no answer mid-run, which
is also why the resume checkpoint stores recognised page text rather than built arrays. Two things it
cannot borrow from `pdf.js`: the header/footer band is the first and last lines of a page in reading
order (the plugin returns no boxes); and **a bare numeral is kept**, because in a scanned book a page
number and a chapter marker are the same string. Page numbers are told apart by arithmetic — a
constant offset from the page they sit on, repeating ten times or more — **except on the ten-page
prefix offered while the rest is still recognising**, where the run is half the pages, floored at
five, capped so a full book cleans exactly as before. `normalizeLine` must not delete Devanagari
(`\w` is ASCII-only).

**EPUB is the easiest format this pipeline has and must not be parsed like the hardest.** `paraStart`
is **exact** — one per block element — and must never be inferred from geometry. **A declared title
beats a guessed one:** the detector is **not run** on a file that brought its own nav; a file that
declared none falls back to **its own heading elements first, and only then to the detector**. A nav
entry pointing at a document with no heading **navigates but is never styled** (`noHeadingText`).

A content document is parsed as the **XHTML it is**, falling back to the HTML parser only when that
fails — `<a id="x"/>` is complete in XHTML and unclosed in HTML, and the HTML parser's recovery
silently collapses a whole chapter into one paragraph. The OPF's `cover` gives §14 a real cover.
Three limits: **a DRM-protected file must fail by name** ("this file is protected"), never as a parse
error — but **font obfuscation is not DRM** — `META-INF/encryption.xml` is present for both, and what
decides it is whether a *content* document is encrypted · **fixed-layout EPUBs are out of scope** and must say so · **no `epub.js`, no `JSZip`**
(§20): the zip reader is vendored and uses `DecompressionStream('deflate-raw')`, which sets a
**device floor of WebView 80**; a device below it is told it cannot open EPUBs, never shown a parse
error that blames the book.

**Chapter detection classifies paragraphs, not lines.** `detectChapters` groups through
`ParagraphStructure`, so the index is built from the boundaries Page mode renders. Five rules:
1. **A heading is a short, standalone paragraph.** Every rule passes that gate first.
2. **Anchored rules may be long; guessed ones may not.** Heading word plus an ordinal: 250 chars.
   Inferred from capitalisation alone: 110.
3. **A sentence boundary needs two or more letters before the stop** (`Chapter I. The Twin-Verses`).
4. **Shape-based rules are dropped when numbered structure dominates** — but a book of tales or poems
   has nothing stronger. Do not make either half unconditional.
5. **A bare numeral is a chapter only as part of a sequence:** ascending, steps of at most 3, 400+
   words between markers, a run of at least 3 — **rejected if the values track the page number** at a
   constant offset. A run of 5+ is the book's structure, so the shape guesses go with it. This is the
   **one rule that reads `rawLines`**, and `paragraphs.js` also makes a numeral line a paragraph on
   both sides (the v4 grid bump).

**The detector has a second consumer:** Page mode styles headings from these ranges (§4.1 rule 5), so
a false positive puts a heading mid-paragraph.

**Script-aware scoring is not optional.** A Devanagari word counts as real text in both `pdf.js` and
`ocr.js`; scoring "real text" as ASCII-with-a-vowel declared clean Hindi PDFs scanned. Legacy
KrutiDev genuinely is ASCII and still scores as junk. **`\b` is ASCII-only in JavaScript** and never
matches a Devanagari letter — use a lookahead, for every Devanagari regex.

## 6. Bridge · 7. Wake Lock

**Bridge.** Speed→Normal: floating button, reverse-lookup, opens Normal view at the nearest page.
Normal→Speed: "▶ Read from here". Page mode carries its own embedded button.

**Wake lock.** Acquire on entering any reading view / on play. Release on exit, 5-min idle pause and
background. Never held outside reading views.

---

## 8. Nudge — the habit-interception system

> **The field findings behind every threshold here are in notes §9. Read them before changing a
> number.**

### 8.1 Philosophy (non-negotiable)
Not an app-blocker. **Every nudge screen contains, without exception, a clear one-tap "Continue to
[App] anyway"** — always visible, never behind a timer or a second tap. No guilt or shaming copy.

### 8.2 Flow
1. The user picks target app(s) — free: 1, paid: unlimited.
2. `FlowReadNudgePlugin` watches for those apps opening **and for time accumulating inside one**.
3. The nudge does not fire on every open (§8.3).
4. On trigger: a calm screen with **Start reading** into Page mode and the escape hatch as deliberate
   peers.
   - **"Current book" is the most recently opened unfinished one**, never the furthest along. (The
     *reminder* in `notifications.js` picks by highest percentage — a different question.)
   - **The screen states which of the day's nudges this is**, and that the cap is a setting with a
     Reset — two quiet lines below the actions. Blank rather than wrong if the figure can't be read.
5. **Defaults:** nudge after 15 min in the app · unlock after 2 Page-mode pages · cap 3 nudges per
   app per day · back off for the rest of the day after 3 consecutive dismissals. All are settings;
   none hardcoded. `fr_nudge_trigger_mode`'s "every open" skips the threshold but **still honours the
   daily cap and the back-off**, without which it is the wall §8.1 forbids.
6. **Scoped unlock:** only the requested app opens. Other targets keep their own thresholds.
7. Skipping never fails or penalises the user.
8. **Reading pays the clock back.** Meeting the threshold restarts that app's sitting from zero,
   zeroes its open count, clears the dismissal streak, and **refunds one nudge against the daily
   cap**. Leaving a nudged read early credits nothing. **What the unlock buys is the user's own
   threshold, never a fixed figure** — floored at the every-open grace, since the app returning to
   the front is the next thing detection sees.

### 8.3 Triggering
**The minutes threshold counts the current sitting, not the day** — delimited by `SESSION_GAP_MS` and
**timed by the wall clock, never by a usage-stats delta** (`getTotalTimeInForeground()` does not tick
while you are in the app).

**The two toggles are orthogonal:** `every_open` is about the moment of opening, the threshold about
the stretch; a threshold nudge therefore never fires at the moment an app opens. **There is no "Nth
open today" fallback** — usage access is the only detection input (§8.4), so a user without it has no
nudge feature rather than a degraded one, and a branch that can no longer be reached must be removed
rather than left to rot.

**All counters reset at local midnight with no scheduler** — the boundary is re-derived from
`Calendar` on every query and `loadState()` discards the day blob on a date-key change. Two things
survive it deliberately: `suppressUntil` (absolute) and `lastSeen` (a session in progress at midnight
is the same session). The read credit does **not**.

**Interception happens *during*, not after**, and there is **one mechanism: the foreground service's
own poll**, which both notices an app come to the front and re-tests the threshold while it stays
there.

**The poll is the one place §20's "no tight polling" is argued rather than obeyed, and the terms are
fixed:** it runs **only while the screen is on** (a `SCREEN_OFF` receiver stops it dead), reads
`queryEvents` (a binder read of a ring buffer the system already maintains — no wakelock, no alarm),
and runs at **exactly one cadence, `POLL_INTERVAL_MS` (15s), always**. **Do not reintroduce a second
cadence or a sleep-until-due:** comparing against the previous look is only a sound test for "they
have just arrived" because the previous look was fifteen seconds ago. Do not raise the interval
without measuring battery on a real device.

**`isForeground()` is what gates an interruption** — the only proof the user has not already left.

**Three grace periods, three different moments. They do not overlap:**
- **A threshold-raised nudge takes a 5-minute breather when shown**, spent whether or not the user
  answers.
- **`every_open` wins when both triggers fire at once** and keeps its 2-minute grace. The breather
  must never be applied to an *open*.
- **A skipped threshold nudge restarts the sitting** (`sessionStart` → now) and suppresses for the
  threshold itself. **An open-raised nudge restarts nothing** and keeps the 10-minute dismissal
  grace.

**Which trigger raised the nudge — `inSession` in the handoff, not which toggles are enabled —
decides the grace and whether the skip counts toward the back-off.** The dismissal still counts and
the nudge has already come off the cap.

### 8.4 Detection — a `specialUse` foreground service

**Accessibility is not an option and will not be revisited:** Google Pay refuses UPI payments on any
device with FlowRead's accessibility service enabled (Play Integrity `appAccessRiskVerdict`; it fires
on Play Store installs; enforcement is India-only and India is the primary market; Play's enhanced
accessibility review lists monitoring apps as ineligible). Rejected with it: two region-split
backends, and `disableSelf()` between nudges.

Four binding constraints:
1. **Usage access is required.** It is the only detection input: no grant, no feature. Settings and
   onboarding must say so plainly rather than offering a degraded mode (§1.5).
2. **`SYSTEM_ALERT_WINDOW` is still required** — from Android 10 the background activity start that
   raises the nudge is dropped without it.
3. **The service stops when it has nothing to do.** No targets, or the feature off, means
   `stopSelf()` and no notification. Play's `specialUse` declaration claims this, and a claim the
   code does not honour is what costs an account.
4. **Minimum possible scope.** The service reads a package name and nothing else.

**Do not call `setOngoing(true)`** — that reinstates the undismissable notification this design was
originally rejected over. **Never use `QUERY_ALL_PACKAGES`**; a `<queries>` element filtering
`MAIN`/`LAUNCHER` gives the same list for free.

**`queryEvents` names whatever app is in front, including apps the user never selected.** It is
compared to the target list and discarded — never stored, logged or sent (§1.4). **The filtering is
ours to get right** and the discard is the whole guarantee.

**The prominent disclosure lives at the choke point:** `openUsageAccessSettings()` guards itself,
because call sites get added and forgotten. **"Enabled by default" is not "set up"** —
`fr_nudge_enabled` is absent on a fresh install and reads as on, so UI gating on it alone exposes
permission controls to a user told nothing.

**A dead service is an expected state, not an edge case** (OEM battery managers, Android 13's Task
Manager). §1.5 therefore requires: **the app detects that the service is not running and says so, on
the home screen and in a notification. Never report the feature as working on the strength of the
permission alone.**

**Declared to Play as: App functionality only, no sensitive data collected.** The `specialUse`
declaration and its demo-video script are in `docs/fgs-specialuse-declaration.md` and are a **release
gate**. "No sensitive data" rests on §8.6's allowlist keeping target package names out of analytics —
**an event carrying one would make the filed declaration false.** No iOS implementation planned.

### 8.5 Reading mode on nudge-entry
**Page mode** — `forceEngine: 'page'` for that read only, never writing `fr_last_engine`. Resumes the
in-progress book, or opens Free Books if none.

**Unlock progress is engine-agnostic** — the threshold is in pages but counted through
`savePosition()`, at ~220 words/page; Page mode keeps its exact count.

**Progress is counted as movement, never as distance from an anchor:**
- **One page forward is one page.** `onPageTurn` takes the page turned *from* as well as to. A
  backward turn earns nothing and is not a penalty. A multi-page jump earns nothing.
- **A jump is refused by both counters.** **Page mode is excluded from `onReadProgress` entirely**
  (or "last page" clears any gate in one tap). Elsewhere a step over ~100 words is a seek and earns
  nothing. The position always stands; only the credit is refused.

### 8.6 Anonymous event pings
`analytics-ping.js` — `logEvent(name, meta)`, fire-and-forget to the Worker in `worker/`. **Never a
user/device identifier, file name, or reading content.**

Allowlist: `app_opened` · `nudge_shown` · `nudge_read_started` · `nudge_read_completed` ·
`nudge_skipped` · `free_book_downloaded` · `pro_purchased` · `subscription_started` ·
`subscription_cancelled` · `stats_shared` (entry point only — `home`/`dashboard`/`milestone`) ·
`read_session_ended` · `book_finished` · `book_opened` · `paywall_shown` · `import_completed` ·
`onboarding_completed` · `nudge_permission_granted` · `drop_claimed`.

**The `category` dimension** rides on `drop_claimed`, `free_book_downloaded` and `book_opened`. Three
limits keep §1.4 true:
1. **On `book_opened` it is present only for a catalogue book, and absent — not blank, not `other` —
   for a self-imported one.**
2. **It is a catalogue slug and nothing else.** Never a title, id or file name.
3. **The Worker's `DIMS` and `schema.sql` take a column**, so the dimension is enumerable by
   construction.

**Adding an event is a product decision** — ask first. **It is enforced a second time in the
Worker.** The two copies and the published privacy policy's event list must change together, or the
policy becomes false.

**No dimension may carry geography** — not a country, market, currency or locale. Play Console's
financial and subscription reports answer per-market questions already (§28.2).

**Three load-bearing properties of the receiver** (stated atop `worker/src/index.js`):
1. **The request IP is never read, stored or logged.** Worker observability is **off** in
   `wrangler.toml`.
2. **Nothing is stored per event.** A row is a counter for a (day, event, dimensions) tuple.
3. **No dimension may carry a package name** (§8.4's declaration depends on it).

**`book_finished` is fired from `savePosition()`, gated once per book** and deliberately sticky
across Mark unread and re-reads. **Not** from `checkMilestones()`. `source` separates `read` from
`marked`.

Two meta keys give a per-*person* figure without storing anything identifying: **`tenure`** on
`app_opened` (days since first launch, bucketed `0`/`1`/`2-3`/`4-7`/`8-30`/`31+`) and **`first`**
(true on a device's first ever event of that name, resolved *after* the opt-out gate). **A persistent
install id is refused.**

---

## 9. Onboarding

**Requirements.** Lead with the habit pitch, not speed reading. **Explain the nudge concept in plain
language before any permission ask.** **End with the user reading or one tap from it** — the library,
never an empty import screen. **Fully localised in Hindi from day one** (§16). **Retain the
honest-limitations screen** (§1.5).

**The permission ask is inline.** Three things carry it:
- **The ask comes after the user has named an app**, so the screen can say "FlowRead needs to notice
  when you open Instagram".
- **Every route past it is skippable without dead-ending.** The forward button reads *Not now* until
  the grants are in; backing out returns to the same screen.
- **Usage access is required** (§8.4) and is a required row — but **skipping still may not
  dead-end:** the controls stay in Settings and the home setup card.

**Onboarding does not restate the prominent disclosure** — it calls `openUsageAccessSettings()`.

**The home setup card is kept, not absorbed.** `shouldPromptSetup()` is false once any app is chosen,
so it reaches only someone who skipped the step.

**The intro screen asks what kind of reader you are**, below the language choice. `nudge.js`'s
`PROFILES` turns the answer into §8.2's thresholds:

| Profile | Nudge after | Unlock after |
|---|---|---|
| Here and there (`light`) | 20 min | 2 pages |
| Most days (`medium`) | 15 min | 4 pages |
| Every day (`heavy`) | 10 min | 7 pages |

- **The options are frequencies, not commitments**, and none implies a correct top rung.
- **Below the language row, never above.**
- **`dailyCap` and `backoffDismissals` do not vary, and the trigger mode is not set from it.**
- **It writes the same keys the Settings sliders read.** Skipping it leaves §8.2's defaults, which
  must keep standing alone.
- Stored as **`fr_reader_profile`**, deliberately not nudge-scoped: reading plans seed from the same
  answer.

**The nudge screen offers both triggers as peers**, either or both, once an app is named — without it
every new user is left on threshold-only, which misses the reflexive opener entirely. Settings' "with
both on" note is **not** repeated here.

---

## 10. Notifications · 11. Widget · 12. Free Books · 13. Leaderboard

**Notifications** (`notifications.js`): daily reminder `1001`, streak nudge `1002`, offline-triggered
`1003` on `@capacitor/network`. Copy stays light, not preachy (§1.6). **Must not spam:** throttle to
once per few hours, suppress when the daily reading threshold is met, never fire in the foreground.

**Widget — not built, Android only.** Most recent in-progress book, title and simple progress.
Tapping deep-links **into that book at its last position in the user's preferred engine** — needs an
intent-extra so `app.js` can route on cold start. `widget-bridge.js` pushes the book's data to native
storage on every position save — **event-driven, never polled** (§20). Open decision (Q7): classic
`AppWidgetProvider`/`RemoteViews` vs Jetpack Glance; default classic.

**Free Books.** 150 curated books in `www/data/free-books.json`, language tabs, category filters,
auto-OCR, full i18n. **One global ordering, `_CATEGORY_ORDER`** — the shelf is not weighted by
subject for anyone, and nothing is ranked down on subject either. **Region decides one thing, and it
is language:** outside India Hindi titles sort after English, inside India they are mixed in.
**Entries must be `pdf`, `txt` or `epub`** — `free-books.js` branches on exactly those.

**The remote catalogue lives at one URL that may never move:**
`https://raw.githubusercontent.com/lost-coder1/flowread-privacy/main/catalog/v1/catalog.json`.
The path is compiled into every build ever shipped: **the `v1/` segment is the only escape hatch** —
an incompatible shape change is a *new* file at `v2/`. **The bundled file stays in the app forever as
the offline floor** (§1.1); the remote file only ever *adds*, and any failure is silent. A book's
identity is its `sourceUrl`, so **editing a live entry's `sourceUrl` orphans everyone's saved
position** — add a new entry instead. The same permanence holds for the GitHub-hosted privacy policy
that shipped builds link; §28.4's domain replaces neither.

**The remote file may declare its own categories**, so a new genre needs no release:
`categories: { slug: { en, hi } }`. **`en` is required and `hi` falls back to it.** The twelve
built-in categories are the offline floor and **cannot be shadowed**. Consequences: a declared
category with no book is left off the chip row, a label reaching `innerHTML` **must be escaped**, and
the chip row is rebuilt on refresh.

**How the drops present:**
- **Free users see the real cards, muted, tagged `Pro`** — real title, author and cover, nothing
  blurred or invented. Tapping one opens `showPaywall()` with `source: 'book-drop'`.
- **The gate is `AppState.isPro` — either paid tier**, so the drop paywall is an ordinary paywall
  with lifetime first (§23). **If the drops are ever narrowed to subscribers again, that exception
  comes back with them.**
- **One line states the benefit, and the benefit is ONE NEW BOOK A MONTH.** **No user-facing copy
  anywhere names the size of the choice set** — not the paywall, shelf, store listing or promo. No
  string carries that number, hardcoded or derived.
- **A claimed book is the reader's for good** — it survives a lapsed subscription; what lapsing stops
  is claiming the *next* one.
- **Paid users see the same section with a `New` tag, sorted first, and the tag retires** on download
  or when `dropMonth` rolls over.

### 12.1 Legal sourcing — what may enter the catalogue
**Two source types, nothing else:** (1) **public domain**, verified by the *edition's* status, not
the work's age; (2) **a licence that permits redistribution** — CC-BY, CC-BY-SA, or an explicit
written grant. **"Free to read" is not "free to re-host."**

**Linking and hosting are different legal positions.** Of the 23 off-site entries, **18 are
`castefreeindia.com`, which this project owns and operates — for those FlowRead is the publisher**,
and the question for each is "may I serve this". Only 5 are genuinely third-party (`mkgandhi.org`,
`tipitaka.org`, `archive.org`). **`useflowread.com` does not become a book host by default** —
adding book files to it is a decision under this section.

**Per-book provenance is deliberately not recorded** (owner). A future challenge must be answered by
re-deriving why that edition was clear; the mitigation is that the allowlist is narrow.

**Monthly drops are bound by this exactly as the bundled catalogue is.**

**Non-negotiable:** Z-Library, Library Genesis, Anna's Archive and any equivalent shadow library. Not
a source, not a mirror, not a fallback.

**Leaderboard — planned, not built.** **Opt-in only, never default-shown.** Monthly reset, no
permanent ranking. Free users may view and opt in; badges are subscriber-exclusive. **Rejected:**
default-visible leaderboards, permanent rankings, competitive-pressure framing, and a
mascot/persona-leveling layer — if gamified identity is revisited, tie it to *what a user reads*.
**Needs a backend beyond §8.6's counters** (Q5).

---

## 14. Share Stats Card

Generated entirely on-device (Canvas), 1080×1080, §15 palette only, app branding small. Shared via
`Capacitor.Share`. **Free for everyone, not Pro-gated.** **The card fetches nothing** (§1.1).

**Entry points, both required:** a Share button in the **home header** and on the dashboard; plus
sparse milestone prompts (book completion, 7/30/100-day streaks). **A milestone is marked celebrated
when the offer is *made*, not accepted.**

**A completion prompt may interrupt only where the engine can prove the reading is done.** RSVP,
Chunk, Scroll and Focus Bold ask at `_handleEnd()`. **Page mode offers instead of asking**, with a
tappable line at the foot of the final page, **positioned absolutely over the stage, never in the
flow** (§4.1). **Streak milestones stay on home**, which is also the backstop.

**Content:**
- **Hero-metric framing** — one strong stat, at most three supporting lines. Priority: a finished
  book, then a highlight quote, then the streak, then total words.
- **One hero per distinct book count, and the survivor is the narrowest window.**
- **Any multi-book hero carries its books as `hero.bookList`**, normalised.
- **Covers scale with the count:** one gets the cover panel · two or three a **fan** · four or more a
  **collage** (headline above one row of four tiles, supporting lines dropped). **One row of four,
  not two of three**; `_collageFootprint` clamps to height as well as width. **A fifth book is not
  drawn.** **In a grid the frame is the tile with artwork centred inside.**
- **A multi-book card prefers books with real artwork and drops the rest.** **A single-book hero is
  untouched.**
- **Only a self-imported DOCX or TXT has no cover.** A catalogue cover takes precedence over page
  one, but **an already-cached page one is never replaced**. The cache is self-validating.
  Everything else gets a typographic cover from initials and author, §15 colours only.
- Covers are cached on the user's own device — §12.1 holds. If a licence is challenged, drop that
  `coverImage`.
- Titles go through `displayTitle()`, which strips the extension everywhere.
- **The share text carries the Play link**, appended in code so no translation can drop it.
- **Supporting lines are a flat ordered array** in `_extraOptions()`, so a future "time reclaimed"
  stat is one entry.
- **The covers of one card resolve in parallel against one deadline.** `_coverOf` takes an absolute
  timestamp, not a duration.

**Recap windows — offered, never prompted.** Three: last 7 days, last 30 days, this year. **At most
two offered at once, deduped on the figures.** **A window is offered only when it holds substance:** a
finished book, 3+ days read, or an hour of reading. Deliberately *not* on the milestone mechanism.

**The sheet opens composed, not as a form** — editable behind one "Change what's on it" tap, book
heroes capped at 2. **The toggle has two states and is never removed.** **In collage mode the second
editor section is the cover picker, not the stat toggles.** At capacity a fifth tick drops the
longest-standing choice rather than being ignored.

**A successful share emits `stats_shared`** with the entry point and nothing else (§8.6).

---

## 15. UI Design System

```css
:root {
  --bg: #0d0d0d;  --surface: #141414;  --surface-2: #1c1c1c;  --border: #2a2a2a;
  --accent: #e8c547;  --accent-2: #c47a3a;
  --text: #e8e4dc;  --text-muted: #6b6660;  --text-dim: #3a3632;
  --rsvp-stage-bg: #161410;  --page-stage-bg: #161812;  --rsvp-orp: #b8995a;
  --success: #5a9a6a;  --error: #c45a3a;
}
```

No pure black/white anywhere text appears. Radius 2–4px (max 6px), no pill buttons. Animations
0.12–0.2s hover, 0.3s view transitions, no bounce, no RSVP flash. Fonts per §2. **Every new surface
follows this exactly** — no new palette, no new typography scale. The nudge screen especially must
feel calm, not alarming.

## 16. i18n (permanent)

Every UI string uses `t('key')` — never hardcoded English. Add keys to `en.json` and `hi.json`
**together**; the owner supplies Hindi. **`i18n.js` has no English fallback**, so a missing key
renders the raw key to a Hindi user. Dynamic strings use `{placeholder}`. Kept in English/Roman
regardless of language: WPM, PDF, EPUB, DOCX, TXT, OCR, RSVP, and all engine names.

---

## 17. What already exists, and what is still open

Phases 0–15 are shipped and the code is the authority. In brief: PDF/DOCX/TXT/EPUB/URL import, the
five engines, cleaning engine, bidirectional bridge, chapter detection, auto-resume, wake lock,
device file sync (MediaStore), share-sheet intents, error boundaries, on-device OCR (ML Kit, Latin +
Devanagari), 82k-word offline dictionary, Pro dashboard, real Play Billing, Hindi i18n, Page mode,
Free Books, the nudge, the monthly drops, highlights, saved words, the share card, the review ask
and the web reader.

**Still open from Phase 14:** `MANAGE_EXTERNAL_STORAGE` re-application, background-OCR foreground
service, SAF folder-picker fallback.

**Two notes that outlived their tasks:**
- **The billing error taxonomy is load-bearing** — every non-OK `BillingResponseCode` once collapsed
  into one string, telling a customer who *owned* Pro that their purchase failed. Keep it.
- **Capacitor 8's LocalNotifications degrades exact → inexact on its own**, so `SCHEDULE_EXACT_ALARM`
  was removed rather than requested. **Don't re-add it.**

**Phase 16 and 17 scope and status live in `Tasks.md`.** Open product questions that bind work:
- **Streak freeze — when is it granted, and is it a subscription perk?** §3's stack is closed, so
  adding it there is a decision. Either way **a freeze is never purchasable on its own**: sold in the
  moment of losing a streak it is a pressure sale against an anxiety the app created (§1.3).
- **Reading-plan page targets** (2 / 10 / 20 is a sketch, not signed off) · leaderboard backend (Q5) ·
  widget classic vs Glance (Q7) · copy for the offline notification · §27's Hindi end-card copy.

**§18 is reserved.** It held the Phase 16 task table, which is status and now lives in `Tasks.md`.

---

## 19. Reading Stats — what a session records

One recorder, `_flushSessionIfActive()` in `views/reader.js`, writing
`{ date, wordsRead, durationMs, wpm, fileId }`.

1. **Words read is the furthest point reached, not where they stopped**, tracked from
   `_syncReaderPosition`. End-minus-start discarded whole sessions, including the streak day.
2. **Duration is time spent moving through the book** — per gap between position changes, each capped
   at 3 minutes, not wall clock.
3. **WPM is measured** (`wordsRead / durationMs`), never stamped from the slider. An impossible
   implied rate stores `0`, which `last7DaysAvgWpm` filters.

**Duration and WPM must keep using the same figure**, or `wpm × time ≠ words`. **Sessions recorded
before this hold slider values.** **A forward seek still credits the distance as words read** —
pre-existing; the *rate* is dropped but the count is not.

---

## 20. Code Rules

**Architecture.** Vanilla JS only. No frameworks, no build step. No runtime dependencies beyond
pdf.js, mammoth.js and the §2 plugins. No npm utility packages. No CSS frameworks.

**Storage.** Never localStorage for purchase/subscription state — always Capacitor Preferences.
localStorage is fine for position, WPM, theme, UI state, nudge targets and thresholds. All keys
prefixed `fr_`.

**Performance.** No layout thrashing during playback; the word stage must repaint at 600+ WPM. Lazy
PDF canvas pages. `requestAnimationFrame` for scroll/page animation. Build spans once, manipulate
classes during playback. **Nudge detection must be battery-conscious.** **Widget updates are
event-driven.**

**UX.** Reading position is sacred — every navigation calls `savePosition()`. Never more than one
modal at a time. Always show a loading state over 200ms. Never show raw exception text. **A control
offered because something went wrong may not wait on that thing to come right** — it has to act on
its own, immediately. **Nudge screens always show the escape hatch (§8.1)** — a product rule, not a
style preference.

**Style.** Functions are verbs, state are nouns, files single-purpose. Comments explain *why*.

**Stop and ask before:** uploading any release build (run §24's check) · any new dependency ·
changing palette or typography · adding a file format · changing pricing · adding a feature not
listed here · extending §8.6's event allowlist · sourcing book content from outside §12.1 · widening
§8.4's scope.

---

## 21. Release rules

**Release status is in `Tasks.md`. Verify anything against Play Console before trusting it.** What
binds every future release:

- **Never reuse a versionCode. Always bump.** Play reserves one permanently on *any* upload to *any*
  track, including an internal test or a discarded draft, and none of that leaves a trace in the
  repo. **A number is free only if Play says so, and bumping costs nothing.**
- **A rejected upload can leave the release draft with no artifact** ("You cannot remove all
  production APKs and Android App Bundles"). Discard the draft and start it again; the artifact is
  fine.
- **Play's "What's new" is 500 characters per language.** Check the count before writing the file.
- **Verify from the artifact, not the config:** versionCode, versionName, targetSdk, minSdk,
  `apksigner` verification, **no `application-debuggable`**, no `usesCleartextTraffic`, and the
  permission set, which is `SYSTEM_ALERT_WINDOW` · `PACKAGE_USAGE_STATS` ·
  `FOREGROUND_SERVICE_SPECIAL_USE` · `RECEIVE_BOOT_COMPLETED` and nothing else. **`jarsigner -verify` reporting "jar is unsigned" is not a fault** — AGP signs v2
  only; `apksigner` is the tool.
- **R8 is checked rather than assumed** for every native plugin entry point: a stripped plugin fails
  silently forever.
- **A permissions change is a privacy-policy change**, and so is any change to §8.6's allowlist. The
  two travel together.
- **A publish is recorded against the hosted file, verified byte-identical — never against the
  commit.** Committing `privacy_policy.html` does not publish it.
- **A debug build is not a release rehearsal** (§24).

---

## 22. Feature Discovery — Rotating Tips

`features/tips.js` owns the pool, the cursor and the bookkeeping. Two surfaces: the **nudge unlock
modal** (inert text) and the **home strip** (one a day, tappable when the tip has a destination).

1. **Nothing goes on the nudge screen itself** — a third thing to tap makes the escape hatch one of
   three. The unlock modal is the nudge path's slot. Re-adding needs a logged decision.
2. **Relevance is a gate, and it is not a cap.** `when()` asks whether this user has any use for the
   tip; separately **every tip is spent after three shows**. Capability tips also retire the first
   time the user does the thing — `TipsFeature.markDone()`, called from the feature itself, never
   from the strip.
3. **Tappable only where nothing else is pending.** On the strip a tap does the thing the sentence
   describes; in the unlock modal it is inert.
4. **A tip is never truncated** — not on the strip, not in the modal. Both wrap.
5. **A tip must never teach a locked feature.** The import tip names PDF **and EPUB**; the scan and
   `url` tips are gated on Pro.
6. **Rotation is round-robin from a stored cursor, not random.** One tip per calendar day, the same
   one all day.

**No analytics event** — `tip_shown` is deliberately not in §8.6's allowlist.

---

## 23. Paywall Placement

One modal — `showPaywall()` in `features/purchase.js` — lifetime row first and preselected (§1.3).
`showOcrPaywall()` is an alias. Every call site passes a `source`, carried by `paywall_shown`.

**The test is whether the user is, at that moment, looking at the thing they would be buying.** If
they are, naming the price is service. If not, it is an advert, and §3 rules those out.

Sources: `url-reader` · `docx-import` · `txt-import` · `image-scan` · `scanned-pdf` · `share` ·
`nudge-apps` · `font` · `theme` · `device-sync` · `dashboard` · `settings` · `book-drop`. `source` is
free-text in client and Worker, so a new placement needs no allowlist change — but it must stay a
*feature* name, and **no dimension may ever carry a package name** (§8.6).

**Settings → Unlock FlowRead is the only non-reactive placement.** Shown only to a non-purchaser.
**Not on home, not a banner, nothing that follows them.** **It is one button — "Unlock the full power
of FlowRead" — and nothing else:** the pitch belongs in the paywall, once.

**Two rules that any future gate inherits:**
1. **A locked control must do something when tapped.** A `disabled` lock icon is a silent failure
   *and* the best-timed paywall in the app discarded. Mark it, let it be tapped, say what it costs.
2. **A gated screen should show itself before it asks.** The dashboard opens with the user's **own**
   figures and one card naming what Pro adds. **Nothing may be fabricated** — withheld parts are
   *named*, not blurred. `paywall_shown` fires on tapping the card's button, not on arriving.

**Where a paywall must not go:**
- **The nudge screen and the unlock modal** (§8.1, §22). The escape hatch may never share a screen
  with a price.
- **Book completion and streak milestones** — §14 owns that moment. Do not trade a share for a
  paywall impression.
- **The Free Books library** — no part of the 150 may ever be gated. **The monthly drops are the one
  exception**, in their own labelled section; a drop card may never be mixed into the catalogue grid.
- **Reading itself** — engines, Page mode, the bridge, the dictionary, own-PDF **and own-EPUB**
  import. **EPUB sits with PDF and not with DOCX/TXT on purpose:** outside India it is *the* book
  format, and DOCX/TXT are document formats someone converts into.

**New placements come from `paywall_shown` data, not guesses.** New copy leads with the one-time
purchase (§3).

---

## 24. The Debug Flag — and the release check it needs

**Settings → Debug → "Simulate the free tier"** makes every entitlement gate answer *free*, so §23's
free-tier surfaces can be checked on a device whose account owns `pro_lifetime`. Second action:
**"Reset share prompts"**, which forgets which books and streaks have been celebrated —
**`fr_share_seeded` is left set** (clearing it re-seeds everything straight back), and the reset arms
a **one-render skip** of `checkMilestones()`, because home is §14's backstop. It clears only this
bookkeeping.

**Before building any release: confirm the Debug section is absent from Settings.** If it is visible
that build is debuggable and must not be uploaded.

**That check is the backstop, not the mechanism.** The flag is *structurally* unshippable: the row
cannot render in a release build (`window.Capacitor.DEBUG` from `FLAG_DEBUGGABLE`; `minifyEnabled
true` means release is not debuggable; `setDebugForcedFree()` refuses to write without it), the flag
is inert in release even if the key is set, and Play refuses a debuggable upload.

**Two properties that must not be weakened:**
- **It can only withhold, never grant.** **A "simulate Pro" toggle would be an unlock vector and must
  not be added**; a developer's own purchase supplies that half of the matrix.
- **The key lives in `localStorage`, not Preferences.** A dev-only lens cannot carry an entitlement,
  and in Preferences it would survive an app-data clear. **Do not "correct" it.**

`hasOcrAccess()` checks the flag before the `ocr_vision` purchase. `refreshEntitlements()` still
writes the real entitlements and resets the in-memory flags afterwards.

**The debug build must keep the real `applicationId`** — `applicationIdSuffix ".debug"` makes it a
different app to
Play Billing, so every gate answers free whatever the flag says and the Pro half of the matrix
disappears. The suffix survives behind `-PsideBySide` for comparing UI against a store build.

**A debug build is not a release rehearsal.** R8 is off, so anything verified that way still needs a
pass on a release build. Debug and release share `applicationId` with different keys, so swapping
requires an uninstall, which wipes library, positions and streak.

---

## 25. The Unlock Celebration — variable reward

`features/celebration.js` owns the pools, counters and tier decision; `nudge.js` draws the modal.

**The mechanic is variable *magnitude*, not variable decoration.** Most unlocks are quiet (a rotating
line, the credit, the count); a small minority carry a real milestone and the only animation this
feature draws. **Milestones fire on measured thresholds the user crossed** — 1, 5, 10, 25, 50, 100,
250 nudge-reads, and day runs of 3, 7, 14, 30 — each **once ever**. A day run beats a count when both
cross on the same read; the count milestone is left unspent rather than stacked.

**The modal is four lines:** a rotating title, a rotating sentence carrying the benefit, one small DM
Mono **receipt** carrying every figure, and the rotating count line. **The figures stay in the
receipt — do not put them back into the sentence.**

1. **Nothing may be invented.** "You saved 15 minutes of scrolling" is unmeasurable and therefore
   unsayable. **"Invested", never "saved".**
2. **Counters are derived from an append-only list, never stored beside it.** `fr_nudge_reads` is
   dates; total, week and day run are computed. The week is **Monday-to-today**, because the copy
   says "this week".
3. **The visual stays inside §15:** three variants (bloom, sweep, ring), under a second, ease-out,
   accent palette only, one pseudo-element, no extra DOM. **Confetti was rejected.** Copy rotation is
   random; the **visual** is round-robin.
4. **A pool never repeats its previous pick** — excluded, and remembered in storage, not memory.
5. **Reduced motion is honoured in both layers** (JS withholds the class, CSS hides the
   pseudo-element). Anything animated added later should.

**Haptics are deliberately an empty function with the call site in place** — a haptic cannot carry
variable magnitude and costs `android.permission.VIBRATE` permanently. Judge it on a device once the
milestone visual is real.

**No analytics event** — `nudge_read_completed` already fires at this moment.
`CelebrationFeature.stats()` is exposed for the dashboard and §14's future "time reclaimed" line.

---

## 26. Investment — saved words and highlights (both built)

### 26.1 Saved words
Every word looked up is kept, grouped by the book it was met in, on a Words screen reached from home.

- **A word is kept only when the lookup was worth something** — a definition was found, or the user
  chose Google. The list is honest by construction rather than filtered at render time.
- **Identity is the resolved base form** (§26.2). **First save wins.**
- **The count is on the home screen**, as **its own row below the library, never a header button and
  never a card**. Each row hides itself at zero.
- **`localStorage` under `fr_saved_words`**, capped at 1,000, dropping the oldest.
- **Free, never Pro** — §23 puts reading on the never-gate list.

### 26.2 The dictionary's morphology
`features/morphology.js` is WordNet's Morphy: try the word as given, then an irregular-forms table,
then suffix rules, first dictionary hit wins. Three rules:
1. **The word as typed is always tried first.** Order is the entire guarantee.
2. **One letter before two.** The bare `-s` rule runs *before* `-es`, or `castes` resolves to `cast`
   and `rates` to `rat` — silently, with a real definition for the wrong word.
3. **A rule may only shorten, never guess at meaning.** The irregular table is the one exception and
   is a fixed list.

**When the entry shown is not the word tapped, the modal says so** (`shown for: book`). **A direct
hit always wins**, even where a plural has its own meaning. **A non-Latin word fails honestly** — it
names the limitation and still offers Google, rather than returning before showing anything.

### 26.3 Highlights
`features/highlights.js` owns the store, the mode and the range lookup. **No notes, highlights only**
— the data model keeps room for a note field without showing one.

**Native text selection is not used:** `user-select: none` is global, `word-tap.js` owns long-press,
and **Page mode's horizontal drag is the page turn**. The §6 Normal view renders PDF pages to
`<canvas>` with no text layer at all.

**So: tap the first word, tap the last word.** Entered from a glyph button in the reader header. The
bar under the header carries the instruction, the second tap commits, and the mode exits itself —
never a mode left on, never a mode plus a modal. A backwards second tap normalises.

**The commit is the second tap, so Undo has to be real:** the bar stays five seconds as
"Highlighted · Undo" rather than firing a toast, because `showToast()` carries no action.

**In RSVP and Chunk the same button marks the sentence the reader is on** — one tap, same word-range
model, bounded by the punctuation those engines pause on. Neither engine tints.

**Tap handling is one capture listener per surface, never per word.** It must beat the word-tap
binding and the chrome toggle, and survive Page mode's LRU releasing a leaf. **Page's handler is
cleared in `_createShell`.**

**A highlight is two word indices** — which is what survives a page turn mid-highlight, §4.1 rule 3's
renumber, a font-scale change and a different device width. **It is a background tint on existing
spans and nothing structural**; anything occupying vertical space forces a `fr_page_layout` bump.

**Highlights survive a delete and re-import of the same book** (`generateFileId()` is
content-derived).

**Four places:** the reader's index panel (jumping to the word index, above the chapter search,
**capped and scrolled on its own**, with `min-height: 0`) · the global screen · the home library row
count, on **all four** render paths · the share card, second in hero priority. Two rules on the
quote: **length is capped at share time, not at highlight time** (long highlights are left out of the
picker rather than ellipsised), and **the card must name the book**, which doubles as attribution.
**The quote's budget covers the attribution** (`QUOTE_BUDGET_CHARS`, 150) — `_fitHero` ellipsises the
*last* line, which in this hero is the credit. `_wrap()` honours `\n`.

**The global screen is grouped by book** — an ungrouped stream of quotes from six books is a feed,
not a collection. **Tapping a quote opens its book at that word**, through `resumeFromLibrary`'s
`startIndex`, which **must beat the completed-book reset to word zero**. **Book order is recency
while order inside a book is reading order.**

**The home row shares §26.1's class** (`.home-collection-row`). **Free, never Pro.**

**The button is drawn (inline SVG), not a font glyph** — Unicode has no highlighter, and a marker
emoji breaks §15. **The band beneath the nib is load-bearing.** **No string may name the glyph** —
copy describes the control, never the character.

**Discoverability is §22's job: two tips, not one** — `highlights` teaches the gesture and retires on
the first commit; `highlights_screen` reveals where the marks are collected. A notification about
highlights must obey §10 and never fire on a book touched an hour ago.

---

## 27. The store promo video

`video/` is a Remotion project, outside the app bundle. **Four renders come off two compositions:**
orientation is layout, locale is copy. Beats, timings, clips and the bed live in `Promo.tsx`;
`PromoVertical.tsx` imports them and changes only position; **every word on screen lives in
`strings.ts`.**

1. **Nothing zooms or pans the footage.** Where a screen needs to be bigger, the camera **scales the
   whole device**, and holds still for the beat.
2. **The push stops where the escape hatch does.** Footage must never crop "Continue to [App] anyway"
   while a caption claims *"Always your choice"* (§8.1).
3. **The vertical cut's bottom fifth belongs to the platform.** **No call to action below 1536px.**
4. **The feed is drawn, never recorded.**
5. **The bed is normalised in `public/audio`**, and fades are in frames against `durationInFrames`.
6. **Frames render as PNG at CRF 15.**
7. **Noto Sans Devanagari is bundled, not fetched**, appended as a per-glyph fallback.
8. **Caption staggers scale to the time available.**

**The caption may not name a count** — §12's one-book-a-month rule binds the video, where a wrong
number cannot be corrected without a re-render.

**Remotion is not MIT.** Free for companies of three people or fewer; four or more needs a paid
licence, and the terms change in 5.0. The plugin is MIT; the library is not.

**Two footage debts (tracked in `Tasks.md`):** the Hindi cut needs Hindi footage and re-taken
screenshots in both orientations; the English cut's library beat predates the drops. **A footage
change is not a re-edit.**

---

## 28. Phase 17 — International

> The competitor price table, the market shortlist and what was rejected are in notes §28.

**The move.** Four English-speaking markets at category prices, EPUB as a first-class format, and
`useflowread.com` as the top of the funnel. **India is untouched.** **Not a rewrite, not a second
app, not an iOS port, and not a change to any §1 principle.**

### 28.1 Markets
**Tier 1 is US · Canada · Australia · New Zealand.** The English listing already exists.

**The UK and Ireland are out**, because the account is **declared non-trader** (§28.3 rule 4):
- **No release track may list an EEA country or the UK** while non-trader stands, India's included.
- **Adding the UK, Ireland or any EEA market later is a trader declaration first, not a checkbox.**

**Tier 2, named so it is not re-argued and not scheduled:** Netherlands, Sweden, Norway, Denmark,
Switzerland, Singapore, UAE, then Germany with a `de-DE` listing. **Nothing may assume Tier 2.**
Japan and South Korea are deliberately deferred — a project, not a country checkbox. **India stays
its own price tier; every §28 price is an addition, never a replacement.** **iOS remains unplanned**,
and the cost is a smaller funnel in markets where the high-intent buyer skews iOS.

### 28.2 Pricing
**`$4.99/mo · $29.99/yr · $69.99 lifetime` in the US**, which Play stores rounded as
`$5 · $30 · $70`. Annual is half of twelve months; lifetime ~2.3× annual, so **lifetime still looks
the better buy** (§1.3). Scaled per market in notes §28.

- **Every market gets an explicit price. Never accept Play's auto-conversion.**
- **Prices are gross and tax-inclusive.** Net is ~15% below the VAT-exclusive figure.
- **No free trial at launch.** It may be revisited on data; it may never be added quietly.
- **No fourth SKU.** The rung below ₹2,999 is the annual.
- **§3's gap is carried into Tier 1 by decision**, so **international copy must present the
  subscription as a way to pay over time, not as a tier**, and must lead with lifetime.
- **Per-market conversion is read in Play Console, never in §8.6's pings.**
- **Price changes after launch are not free** — Play's subscriber-increase rules and §1.3 both apply.

### 28.3 Play Console obligations
1. **Country availability on the production track *and* regional availability plus explicit prices on
   each subscription base plan.** A base plan does **not** inherit the app's country list; a market
   enabled on the app but missing from a base plan sells nothing and reports no error.
2. **A pricing template for `pro_lifetime`**, per-country prices on both base plans.
3. **Tax info complete** for the new regions.
4. **DSA trader status: declared non-trader.** Every active developer account must declare by
   **2027-02-01** regardless of where it distributes; non-trader is available only to a developer who
   does not distribute in the **EEA or the UK**, and monetisation is itself what makes a developer a
   trader. **The declaration and the country list are one decision.** Declaring as a trader publishes
   name, address and phone worldwide from **2027-03-01** — on a personal account, a home address.
   Failing to declare blocks updates and risks removal **globally**.
5. **One listing for every market, and only the price varies.** There is no US listing and no India
   listing; `hi-IN` is a *language*, not a market. **It must be true in Mumbai and Toronto at the same
   time**, so regional framing is out of it, and **a listing defect is a defect in every market at
   once**. Screenshot text is localised **art**, not a listing field, and stays per-locale.
6. **The privacy policy needs a GDPR / UK-GDPR section before the UK or any EEA market ships** —
   controller identity, the legal basis for §8.6's counters, data-subject rights, a contact address.
   Not a gate while non-trader stands; owed the day either is added.
7. **No new declarations.** The `specialUse` FGS declaration, Data safety and the age rating are
   unaffected by adding countries.
8. **Play rounds filed prices to its own price points**, so what Play *stored* must be re-read per
   country — and any price hardcoded on the website must match what Play stored, or the site is
   false (§1.5). `purchase.js` holds no price and renders only what Play reports.

### 28.4 The website — `useflowread.com`

```
useflowread.com/            custom landing            — hand-built, §15 palette, no build step
              /read         the web reader            — §28.5
              /tools/...    the funnel calculators
              /blog         WordPress, in a subdirectory
              /privacy      the canonical policy
```

- **One token file keeps the site and the app one brand.** `site/flowread-tokens.css` holds §15's
  palette and type scale verbatim; the custom pages and the WordPress theme import the **same file**.
  **§15 forbids a second design system, and a WordPress theme is how one arrives.**
- **WordPress owns content and nothing else.** No conversion page, no pricing, no reader. Minimal
  plugins, auto-updates on, Cloudflare in front.
- **The tools must each be honest on their own** — §1.5 governs a calculator exactly as it governs a
  page count, and these pages are the first thing a stranger sees.
- **A site newsletter is not an account and may never be joined to app data.**
- **A blog post is scored before upload**: `node scripts/blog-seo-check.mjs` over
  `site/blog-posts/<slug>.html` and its `.seo.json`, **80 or above**, and the repo copy is the live
  one (pull it back after any wp-admin edit). **A keyphrase never costs a true or grammatical
  sentence** — §1.5 outranks the score, and a forced phrase is the visible kind of SEO.
- **Two things never move to this domain:** §12's catalogue URL and the GitHub-hosted privacy policy
  that shipped builds link.
- **The static pages stamp `?v=YYYYMMDD` by hand, and a changed stylesheet is not deployed until that
  stamp moves.** `site.css`, `landing.css` and `site.js` carry one date across every page and the
  `@import` inside `landing.css` (the WordPress theme derives its own from `filemtime`). **A date
  cannot carry two deploys in one day, so the stamp takes a letter** (`20261216b`). **Byte-verification proves the file is on the server, never that a browser will
  fetch it.**
- **`[hidden]` must be forced to hide, once, in `site.css`** — any class rule setting `display` beats
  the user agent's `[hidden]`. The app needed the same fix in `components.css`.
- **Verify text byte-identical against the hosted file; verify images decoded** — this host
  re-encodes uploads and stamps EXIF, so a size difference is not evidence of a failed upload, but a
  pixel difference is.
- **An image must make the same claim as the words beside it.** A mismatched screenshot is read as
  evidence and is worse than an empty frame; a sweep of every `/assets/img/` reference is cheap and
  catches a file that was never created.

### 28.5 The web reader
`/read` is the existing `www/` **minus the nudge**, not a second reader. It is a
**bring-your-own-file utility** — open your own PDF or EPUB in the browser, nothing uploaded —
resting on the claim no competing web reader can make honestly: **there is no server for the file to
go to.** Its purpose is **downloads**, not revenue.

- **It is exactly what the free tier is, minus what a browser cannot do:** PDF and EPUB, all five
  engines, the dictionary, highlights. **DOCX, TXT, the URL reader and OCR stay absent** — they are
  Pro. Nudge, IAP and device sync are absent too. **Absent, never stubbed to look present.**
- **The catalogue is not on `/read`:** neither `gutenberg.org` nor `castefreeindia.com` sends an
  `Access-Control-Allow-Origin` header, so a browser cannot fetch any catalogue file. Carrying it
  would mean proxying or re-hosting ~132 files (§12.1).
- **Instead: a few complete short public-domain books, bundled in the web build.** **Complete books,
  not excerpts.** They are served from our domain, so **§12.1 applies to each one**. English only for
  now.
- **The whole seam is `www/js/platform.js`:** Filesystem→IndexedDB, Preferences→localStorage,
  keep-awake→Screen Wake Lock, Share→Web Share. **It asks what the device can do, never where it is
  running** — `Platform.has('nudge')`, never `if (isWeb())`.
- **A hand-maintained copy of `www/` is forbidden; a generated one is the mechanism.** Which code
  exists is decided entirely by `index.html`'s script list (§20 bans a build step, which is what
  makes this exact), so the web build omits the files it must not have, and **web-only code lives
  outside `www/`**.
- **The entire reading surface contains no platform reference at all**, so a §15 or §4.1 change is
  the same file on both. **The web build fails on a platform reference outside the seam**, and runs
  only at web deploy, so it can never block an Android release.
- **The web reader is free and sells nothing**, and **it must say what it cannot do** (§1.5).

### 28.6 EPUB
**Free for everyone, with PDF.** Parsing rules are in §5. The rest:
- **Both targets, one parser** — `parser/epub.js` and the vendored `vendor/unzip.js`.
- **Catalogue EPUBs are free like every other catalogue book.**
- **The share-sheet and "Open with" intents carry `application/epub+zip`.**
- **A `fr_page_layout` bump is not owed** by the format itself; it **is** owed if declared chapter
  ranges change what occupies vertical space differently from the detector's.

### 28.7 Ratings — the in-app review ask
Play's In-App Review API behind a thin native method. Six rules:
1. **It never takes a moment §14 already owns.** It rides **after** the share offer resolves — shown,
   declined or completed — never instead of it and never on the same render.
2. **Not on the nudge screen, and not on the unlock modal.** The nudge path's moment is **after §25's
   celebration modal is dismissed**, on a milestone the user crossed (the 10th completed nudge-read).
3. **The API tells you nothing:** fire-and-forget, never blocking, never retried, and **nothing in
   the UI may claim it was shown**.
4. **Our own bookkeeping** (`fr_review_asked`): at most one ask per 90 days and **two in a lifetime**,
   spent when the ask is *made*, and **spent before the call, never after**.
5. **No sentiment gate, no incentive, no pre-prompt.**
6. **No analytics event.**

**Three guards beyond the bookkeeping:** a **7-day tenure floor** · **never while one of our own
modals is open** · **never in a session where the error card appeared** (`window.__frErrorShown`).
The second route is a **finished book, spent on the next app open**: `share-stats.js` arms the flag
where the offer resolves, home spends it. `tests/review/run.js` covers all of it.

---

*This document is the contract. Update it before changing direction, not after.*
