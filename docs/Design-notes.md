# FlowRead — Design Notes (long-form rationale)

> **This is not the contract. `CLAUDE.md` is.**
>
> This file is the full long-form text of `CLAUDE.md` as it stood on 2026-11-20, before it was
> trimmed to a lean contract. It is kept verbatim, under the same section numbers, because much of
> it is *why a rule is the rule* — what was tried, what broke, and what the field found — and that
> reasoning is expensive to re-derive and easy to re-break.
>
> **How to use it:** `CLAUDE.md` states each binding rule and, where the reasoning is long, points
> here by section number. Read the rule there first; come here only when you are about to change
> that rule, or when a rule looks arbitrary and you are tempted to "fix" it.
>
> **Precedence:** if this file and `CLAUDE.md` disagree, `CLAUDE.md` wins — it is the one that gets
> updated. Do not add new decisions here; add them to `CLAUDE.md` or `Tasks.md`.

---

## 0. Project Identity

**Name:** FlowRead
**Pitch (current):** Build a daily reading habit. FlowRead nudges you to read instead of scroll — pick the apps that distract you, get a gentle prompt to read first, you're always in control.
**What:** A reading-habit app for Android. Speed reading (5 engines), a curated free-books library, and a habit-interception system that gently redirects time spent in distracting apps (Instagram, Reddit, etc.) toward reading. Privacy-first — offline reading, no account, files never leave the device.
**Target user:** Anyone who wants to read more and scroll less. Broader than the original target — no longer positioned as a tool specifically for PDF power-readers, though that use case is fully retained.

### 0.1 The Pivot — Why This Changed

FlowRead launched as a speed-reading app for PDFs ("Read everything faster. No subscription, no cloud, no account."). Real-world results after launch showed this positioning had a low ceiling:

**What did NOT change:** the underlying reading engines, the cleaning engine, the bridge feature, the Free Books library, offline-first architecture, no-account principle, and privacy-by-architecture. All of this is retained and remains genuinely differentiated — no direct competitor combines PDF-native reading + a two-way original-document bridge + a habit-interception mechanic.

**What changed:** the headline positioning (habit-building, not speed-reading), the addition of a habit-interception ("nudge") system as a new core mechanic, the onboarding flow (Section 10), and the business model (lifetime purchase retained, but a subscription tier is now also offered — see Section 4).

**Explicit non-goal:** this is not a hard app-blocker. Every nudge must have a visible, one-tap escape hatch. The product philosophy is "gentle redirect," not "forced compliance" — see Section 9 for the full specification and the reasoning behind this distinction.

---

## 1. Core Principles (Non-Negotiable)

### 1.1 Offline-First (not "100% offline" — be precise)
- No backend for reading. No cloud APIs for parsing. No analytics phoning home for reading behavior.
- All parsing client-side (pdf.js, mammoth.js). All reading data stored locally.
- Exceptions requiring internet, all already true pre-pivot: Pro URL reader (single fetch per article, labelled "requires internet"), Free Books library downloads (one-time fetch from source, then offline forever), Google Play/App Store billing (inherent to IAP).
- **New exception from the pivot:** anonymous, non-personal usage pings (app-opened, book-downloaded, purchase events) to a lightweight analytics endpoint — see Section 9.6. This is opt-out-safe-by-design (fails silently with no internet, never blocks any user-facing action) and sends no personal identifiers.

### 1.2 No Accounts, Ever
No sign-up, login, email, password. Fully functional 1 second after first launch. Pro/Subscription verified via App Store / Play Store receipt only.

### 1.3 Payment Model — Lifetime AND Subscription (changed from original "no subscriptions" principle)
Original principle was one-time-payment-only. **This has changed as part of the pivot.** Reasoning: the subscription tier's value (monthly curated book drops, full habit-interception customization) is recurring by nature — new content and ongoing personalization can't honestly be sold as a one-time purchase. See Section 4 for the full tier breakdown.
- The lifetime purchase option (`pro_lifetime`, `ocr_vision`) is retained and must never be removed — it remains the answer for subscription-averse users and is an explicit differentiator against subscription-only competitors (e.g., Lummi, which offers no lifetime option and no free tier).
- No dark patterns: no hidden trial-to-paid auto-conversion tricks, no forced annual-only pricing, cancellation must be genuinely one tap via platform billing settings.

### 1.4 Privacy By Architecture
Files never touch any server. No reading-content tracking. No file uploads. This is architecture, not a marketing claim. (Usage-pattern pings per 1.1 are the one deliberate, minimal, anonymous exception — never extend this to reading content, file names, or any personal identifier.)

### 1.5 Honest Limitations
Every limitation shown upfront in onboarding. Never silently fail. Errors explained in plain language.

### 1.6 The Nudge Is a Nudge, Not a Wall
Every habit-interception moment must have an immediate, visible, one-tap way to proceed to the original app anyway. No dark patterns to make the escape hatch hard to find. No guilt-based copy. No countdown timers designed to create anxiety. See Section 9.

---

## 2. Tech Stack

- **Framework:** Capacitor 8 (8.5.2 as of 1.4.5). Keep every `@capacitor/*` package on the same major — mixed majors do not work. Requires JDK 21 and Node ≥22 (Section 3.3).
- **UI:** Vanilla HTML + CSS + JavaScript. No React, Vue, Svelte, Alpine, or any framework. No build step.
- **PDF parsing:** pdf.js 3.11.174 (legacy UMD build)
- **DOCX parsing:** mammoth.js 1.8.0
- **Storage:** Capacitor Preferences (Keychain/EncryptedSharedPrefs) for purchase/subscription state. Capacitor Filesystem for file data. localStorage for UI state (all keys prefixed `fr_`).
- **Screen wake:** @capacitor-community/keep-awake@8
- **Native share sheet:** @capacitor/share 8.0.2 — installed 2026-09-25 for Section 15. Outbound share only. Adds no permission to the merged manifest and reuses the `${applicationId}.fileprovider` already declared in `AndroidManifest.xml`.
- **Network detection:** @capacitor/network 8.0.1 — installed 2026-09-16 for Section 11's offline-triggered reading notification. Read-only network status listener, no other use. Adds only `ACCESS_NETWORK_STATE` to the merged manifest.
- **IAP:** Custom native Capacitor plugin `FlowReadIapPlugin` wrapping Google Play Billing Library **9.1.0** (upgraded from 7.1.1 in 1.4.5, Section 3.1). Still needs extending for subscription products (Section 4). Do NOT use @capacitor/in-app-purchases.
- **Habit interception (Android):** Requires either `UsageStatsManager` (usage-stats permission, simpler, polling-based, lower battery cost) or `AccessibilityService` (real-time app-open detection, higher reliability, more invasive permission ask, higher Play Store review scrutiny). **Default to `UsageStatsManager` first.** Needs a new custom Capacitor plugin — see Section 9.
- **Home screen widget (NEW, Android):** Native `AppWidgetProvider` + `RemoteViews` — see Section 12. Runs outside the WebView/JS process; reads data the JS side writes via a small native bridge whenever reading position changes.
- **Analytics/attribution:** Anonymous event pings via `fetch()` to a Cloudflare Worker endpoint. No SDK dependency — plain fetch, wrapped in try/catch, silent failure.
- **Fonts:** Roboto (free default), Inter · Source Sans 3 · Open Sans · Lato (Pro/Subscriber, bundled), DM Mono (labels/numbers), Noto Sans Devanagari (UI + content, loaded via Google Fonts link).

**Key folder paths:**
```
www/
  index.html
  css/   base.css · components.css · engines.css · themes.css
  i18n/  en.json · hi.json
  js/
    app.js · state.js · storage.js · i18n.js
    parser/  pdf.js · docx.js · txt.js
    engines/ rsvp.js · chunk.js · scroll.js · focusbold.js · page.js
    views/
      upload.js · reader.js · normal.js · dashboard.js · settings.js · free-books.js
      onboarding.js  — Section 10's rebuild (Task 16.3, 2026-11-01). Extracted out of
                        views/settings.js, which no longer contains any onboarding code.
                        Still flagged by fr_onboarding_complete (storage.js) and routed
                        from app.js via the same renderOnboarding() entry point.
    features/
      chapter-detection.js · cleaning.js · bridge.js · keep-awake.js
      paragraphs.js       — §6.1, recovers paragraph boundaries from rawLines
      purchase.js  (extend for subscription products — Section 4; billing library upgrade done)
      notifications.js  (extend with offline-triggered type — Section 11)
      word-tap.js
      nudge.js            — Section 9 core logic
      book-cover.js       — NEW, Section 15 cover thumbnails (PDF page one, offline)
      nudge-apps.js       — NEW, target-app picker UI + storage
      analytics-ping.js   — NEW, Section 9.6 anonymous event pings
      share-stats.js      — Section 15 shareable stats card (built 2026-09-25)
      leaderboard.js      — NEW, Section 14 opt-in leaderboard + badges
      widget-bridge.js    — NEW, Section 12, pushes reading-position data to the native widget
worker/              — NEW, §9.6's receiver. Cloudflare Worker + D1 schema + wrangler.toml.
                       Aggregate counters only, never per-event rows; the request IP is never
                       read, stored or logged. Not part of the app bundle.
android/
  app/src/main/java/com/flowread/app/
    FlowReadIapPlugin.java        — on Billing 9.1.0; add subscription support (Section 4)
    FlowReadOcrPlugin.java
    FlowReadDeviceSyncPlugin.java
    MainActivity.java
    FlowReadNudgePlugin.java      — NEW, Section 9, wraps UsageStatsManager
    FlowReadWidgetProvider.java   — NEW, Section 12, AppWidgetProvider
  variables.gradle — compileSdk/targetSdk/minSdk live HERE, not in app/build.gradle
  app/build.gradle — versionCode/versionName, ML Kit + Billing deps
  gradle.properties — UNTRACKED, pins org.gradle.java.home to JDK 21 (Section 3.3)

NOTE: .gitignore ignores android/ wholesale; hand-edited files are force-added
individually (git add -f). If you create a new native source file, force-add it or
it will silently never be committed.
```

---

## 3. Store Compliance — RESOLVED, shipped in 1.4.5 (versionCode 32), 2026-09-16

Both Play Console notices are cleared. Retained as a record of what was done and why, not as outstanding work. **Historical note worth keeping:** the Aug 31 2026 deadline was *missed* — it had already passed when this work began on 2026-09-16, leaving the app unable to publish any update. A Play Console extension (Policy status → extension form, available until Nov 1 2026) covered the gap. The lesson is that a dated compliance item in this document needs acting on well before the date, not at it.

### 3.1 Billing Library 7.1.1 → 9.1.0 — done

Went past the required v8 minimum because v8 carries all the breaking changes and v9 removed no
APIs, so the migration cost was identical and the runway longer. One source change was needed:
`queryProductDetailsAsync` now returns `QueryProductDetailsResult` — call `getProductDetailsList()`,
and products Play cannot fetch come back separately via `getUnfetchedProductList()` rather than
being silently absent. **Surface those rather than letting a missing product fail silently** (16.1
now does).

### 3.2 Target API 36 — done

`compileSdk`/`targetSdk` 35 → 36, verified on a real Android 16 device.

- **These live in `android/variables.gradle`, not `android/app/build.gradle`.** The earlier text
  here was wrong and cost time.
- **Not a one-line bump, and budget the same next time.** compileSdk 36 needs AGP ≥8.9, which
  Capacitor 6 does not ship, so it required Capacitor 6.2.1 → 8.5.2 across every `@capacitor/*`
  package plus keep-awake, AGP 8.2.1 → 8.13.0, Gradle 8.2.1 → 8.13, and Java 17 → 21.
- **`minSdk` 22 → 24** is forced by `org.apache.cordova:framework:14.0.1`, which Capacitor 8 pulls
  in. Dropped ~1,641 device models. The Cordova bridge is an empty shell here (zero Cordova
  plugins), but Capacitor 8 officially requires 24 and `npx cap sync` regenerates the module, so
  an override would silently revert.
- `MANAGE_EXTERNAL_STORAGE` re-application (§18) is still open and should be evaluated against
  API 36 policy.

### 3.3 Build environment (required to build this project at all)
- **JDK 21.** Capacitor 8's `capacitor-android` sets `sourceCompatibility 21` *without* a toolchain, so Gradle must genuinely run on 21 — toolchain config alone will not do it.
- **Node ≥22** for the Capacitor 8 CLI.
- `android/gradle.properties` pins `org.gradle.java.home` and is **untracked** (machine-specific path), so every new machine and any CI must set it. Android Studio overrides it with its own Gradle JDK setting and must be pointed at JDK 21 separately; AGP 8.13 also needs Android Studio 2025.1.3 or newer.
- **`android/.gradle/config.properties` is a second, separate JDK pin — and it wins in Android Studio.** When Studio's `gradleJvm` is `#GRADLE_LOCAL_JAVA_HOME` (the default, in `android/.idea/gradle.xml`), it reads `java.home` from that file and **ignores `org.gradle.java.home`**. A stale pin there produces `Cause: error: invalid source release: 21` on a Studio build while the identical terminal build succeeds — which is exactly how it presents, and why it looks like a code error rather than a toolchain one. Hit on 2026-09-16: the file still pointed at JBR 17 from before the Capacitor 8 upgrade. Both files must name JDK 21. Homebrew installs JDK 21 keg-only, so `/usr/libexec/java_home` cannot see it and Studio's JDK dropdown will not list it — add it by path: `/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`.

---

## 4. Business Model

### Tiers

**Prices decided 2026-10-30.** The earlier split — Pro at $9.99, OCR as a $4.99 add-on, and a
subscription holding the only unlimited nudge access — is superseded.

| Tier | Price | What It Unlocks |
|---|---|---|
| **Free** | ₹0 | Unlimited PDFs, all 5 reading engines, Free Books library (full catalog, all languages/categories), bridge, dictionary, calm mode, basic dashboard, nudge system limited to **1 selected app**, opt-in leaderboard participation (view only, no badges) |
| **Lifetime** | **₹2,999** one-time — the existing `pro_lifetime`, **repriced and widened**, not a new product | Everything that exists today: Pro *and* OCR *and* unlimited nudge-app selection. Does **not** include future monthly book drops. |
| **Subscription** `flowread_plus` | **₹149/month** or **₹999/year** | Everything the lifetime tier unlocks, **plus** what is recurring by nature: monthly curated book drops (from legal sources only — Section 13.2), nudge scheduling, nudge "strict mode," leaderboard badges + monthly recognition |
| **OCR Add-on** (`ocr_vision`) | **Retired from sale** | Folded into the lifetime tier. Deactivated for new purchases, but **must keep resolving forever** for anyone who bought it — Play will not delete a product with purchases, and §1.3 forbids withdrawing what someone paid for. |

**Implemented 2026-11-01:** `hasOcrAccess()` answers yes to an `ocr_vision` purchase first, then to either paid tier — so a legacy add-on owner keeps OCR even with no other purchase, and `buyOcr()` no longer exists.

Existing `pro_lifetime` owners gain OCR at no charge. That is deliberate goodwill, not an
oversight — one product is simpler to reason about than three, and it costs nothing we were
otherwise collecting.

**Intended trajectory:** lifetime rises to **₹4,999** once sales justify it. Not scheduled.

**Monthly book drops are the boundary that makes the two paid tiers distinct**, and the reason
they are subscription-only. Lifetime buys the product as it stands, not a perpetual content
feed; without that line ₹2,999 strictly dominates ₹999/year and the subscription has no reason
to exist.

**The subscription is positioned as a price anchor for the lifetime deal** (owner's framing,
2026-10-30). Ordinary pricing, not a dark pattern in itself — but it puts weight on §1.3. The
lifetime option stays prominently offered and genuinely purchasable, cancellation stays one tap,
and the store copy describes what a subscriber actually receives. An anchor that misdescribes
itself is where this would become one.

**⚠️ Known gap, accepted 2026-10-30 and still open.** The subscription carries **no recurring
value** — a subscriber pays monthly for what ₹2,999 buys outright. This is the thing the design
intent below explicitly warns against, and it is what drives month-two cancellation. Accepted at
launch given the anchor strategy.

**This note used to end *revisit when the drops ship*. They shipped, in 1.5.9/1.5.10, and the gap
got wider** (2026-12-01): the 2026-11-24 decision gave the drops to **both** paid tiers, so the
one line that separated them went away and ₹2,999 now dominates ₹999/yr outright. **Nothing
queued will close this gap** — it closes only when the subscription holds something recurring by
nature, which is an open product decision. Until then, store copy describes the subscription as a
way to pay over time, which is what it is.

**Design intent behind the split:** the free tier must remain genuinely generous. Subscription value must be *recurring* value, never a re-labeling of static value. Lifetime Pro exists permanently as the non-recurring option and must never be discontinued or degraded to push subscription uptake.

### Subscription Value Stack (decided; do not add scope beyond this without asking)
1. Unlimited apps selectable for nudge interception (free tier: 1 app only)
2. Nudge scheduling — active only during user-defined hours/days
3. Nudge "strict mode" — longer/harder bypass for users who want more resistance than the default gentle nudge
4. Monthly curated book drops from legal sources — **ten curated books each month, of which the
   subscriber claims one** (revised 2026-11-17; supersedes "3 books per month"). Rotating, not
   cumulative. **Free users get none of this**: they already have the entire catalogue (above),
   and the drops remain the one thing the subscription buys. Choosing is deliberate — a book
   someone picked is a book they meant to read, where a handful handed over is a list. The ten
   need not all be newly sourced: `books[]` is never pruned, so a month's ten can be three new
   plus seven carried from earlier months, which holds curation at three books a month rather
   than ten (36 a year against 120, each needing a §13.2 licence check).
5. Opt-in leaderboard badges + monthly recognition (free users can view/participate in the leaderboard itself, but badges are subscriber-exclusive)

**Explicitly rejected, do not build:** priority book request fulfillment, early access windows to new Free Books catalog additions, in-app advertising of any kind, Z-Library or any non-legal book sourcing (see Section 13.2 — legal exposure, non-negotiable).

**~~Temporary deviation — free nudge-app limit is 2, not 1~~ — resolved 2026-11-01.** `FREE_APP_LIMIT` is back to 1 in `nudge-apps.js`, as Task 16.1 required. It was 2 from 2026-09-25 only because `hasSubscription()` was hardcoded false and nothing on sale could lift the gate, so at a limit of 1 *no user could ever select a second app* — making Section 9.7's scoped unlock unreachable in production and untestable on device. Lowering it takes an app away from existing two-app free users, so `syncToNative()`'s truncation is no longer silent: it names the dropped app once (Section 1.5), keyed to the packages dropped so it cannot re-fire every launch.

### Task — Subscription IAP (Phase 16)

Shipped 2026-11-01. See above for what it settled, and `Tasks.md` 16.1 for what the device still
owes.

---

## 5. Reading Engines

Unchanged from pre-pivot. Five engines, all built on the same word-array/`pageWordIndex[]` position system, fully interchangeable mid-read with no position loss.

**RSVP** — one word at a time, fixed centre position. `60000/wpm` ms per word. 1.8× pause on `.!?` and Devanagari danda `।`, 1.6× on `,;:`. ORP at ~33%, amber `#b8995a`. No flash animation. Comfort controls: A−/A+, ORP toggle, Context, Calm mode.

**Chunk Mode** — 2–7 words per flash (default 3). Delay = `(60000/wpm) × chunkSize`. Scans entire chunk for strongest punctuation pause.

**Focus Bold** — full page, first 40% of each word bold, highlight advances word-by-word. Do NOT call it "Bionic Reading" (trademarked).

**Simple Scroll** — CSS `transform: translateY()`, GPU-composited. Speed multiplier 0.25×–4×.

**Page** (added Phase 15) — same word stream/position system, rendered as swipeable, paginated normal-reading pages. **Listed first in the engine row and in Settings, and the fallback every engine lookup lands on** (2026-11-20): it is the default engine (16.13) and §9.5 sends every nudged read here, so RSVP leading the row was a leftover from the pre-pivot identity (§0.1) putting the least likely choice in the most prominent slot. The order is display only — every dispatch is by engine name. DOM-measured pagination, cached per file/font/viewport **and persisted** (§5.1). **The default landing engine for any read initiated via the nudge system (Section 9)** — RSVP/Chunk are too high-effort for the moment right after someone was redirected from a distracting app. The 2026-09-21 override that sent a nudged read to the user's own engine instead was lifted 2026-11-16, when the load time that caused it was fixed.

### 5.1 Page-mode pagination — three rules that must hold

Rewritten 2026-11-16. The original built a span for every word in the book and read
`offsetHeight` after each one, so opening a book cost a forced layout per word and four
word-tap listeners per word before anything painted — 16s for a 150k-word book on a desktop,
and the reason §9.5 had to be overridden for two months.

1. **Measure in slabs, never per word.** ~3000 words go into the hidden measure leaf in one
   assignment, lay out once, and are read with `offsetTop`, which is free while nothing
   mutates. Reading a geometry property after every DOM write is the thing that made this slow,
   and it is easy to reintroduce without noticing.
2. **Only the slide window exists as DOM.** A leaf is built when it enters prev/current/next and
   released on an LRU of five. The boundaries are two integers per page; the spans are not.
3. **First paint must not depend on the length of the book.** One slab is measured at the
   reader's own position and painted; the grid for the whole book is measured behind it. Until
   that finishes the page numbers are estimates and **say so with a tilde** (§1.5) — a grid
   anchored mid-book genuinely cannot number its pages, and showing a confident wrong number
   would be the silent failure §1.5 forbids.

4. **Paragraph structure comes from the parsers, not from the engine.** `rawLines[]`
   carries `paraStart`; `features/paragraphs.js` turns it into word indices; Page mode
   renders a zero-height block plus a 1.5em indent on the first word. **Indent, no blank
   line** (owner, 2026-11-16) — a printed-book paragraph, which costs no vertical space.
   Both the measurement and the visible leaves build their markup from the *same*
   function (`_wordsHtml`), and must keep doing so: the instant they build it separately
   they can disagree about where a page ends, and pages overflow or come up short.

5. **Chapter headings are styled from the detector's ranges, through that same
   `_wordsHtml`** (added 2026-11-16). `AppState.chapters` gives a word index per heading
   and `_paraStarts` gives where that paragraph ends, so a heading is a word *range*
   wrapped in a block — sized in `em` so the font-scale setting carries it, never
   indented, and never given its own palette (§16; only depth 1, a Book or Part, takes
   `--accent`). Because the wrapper goes through the shared builder, the space a heading
   occupies is space the pagination has already counted. Two rules on it:
   - **A heading may not be stranded at the foot of a page.** A page that would end inside
     a heading, or on its last word with no body text after it, pulls the whole heading to
     the next page instead (`_pullBackOrphanHeading`). A heading alone at the bottom with
     its text overleaf is worse than no styling at all. The pullback only ever moves
     *backwards* and never past the start of the page being closed, which is what stops it
     looping.
   - **A heading range can open or close mid-slab**, because a slab boundary has nothing to
     do with where a chapter starts, so `_wordsHtml` reopens the wrapper on the far side.

The result is cached in `localStorage` under `fr_page_layout_*` (boundaries only — integers,
never content, §1.4), keyed by file + font + scale + viewport, LRU-evicted at ten entries, so a
later open measures nothing at all. **The stored grid is versioned, and that version
must be bumped whenever anything changes what occupies vertical space** — v2 added paragraph
breaks, v3 added headings, and either would otherwise restore a grid describing a layout that
no longer exists. **Page mode deliberately exposes no `hasCache()`**: reader.js
reads that absence as "opens fast enough that a loading card would only flash".

---

### 5.2 Reaching the end of a book marks it read (added 2026-11-16)

**Completion is derived, not stored.** `isFileFullyRead()` (`views/upload.js`) asks
`loadPosition(id) >= item.wordCount`, and the Mark read button simply writes `wordCount` as the
position. So "finished" has to be expressed *as a position* — which is what RSVP's
`_handleEnd` has always done by saving `_words.length`.

Page mode had no equivalent, so a reader who turned to the last page had to leave the reader
and mark the book read by hand. Turning to the last page now saves `_words.length`, as RSVP
does. Three things this has to respect:

- **`_index` stays the honest word the reader is on**, because the §7 bridge reads it. The end
  is a *floor* every save is lifted to (`_savePos`), not a value written into `_index`.
- **It must be the last page of the book, not of the grid.** During the background pass
  `_pages` covers one slab and its last entry is nowhere near the end (§5.1 rule 3), so the
  check is gated on `_pagesExact` — ungated it would declare a long book finished a few pages
  in. A reader who reaches the end while the grid is still estimating is re-checked once it
  becomes exact.
- **Turning away from the last page clears the floor**, so the position is the position again
  (§21). A book therefore un-marks itself if the reader pages back, exactly as it does when
  they seek backwards after finishing in RSVP — completion and position are the same number,
  so they cannot be made to disagree. Mark read remains for anyone who wants it to stick.

**A fresh open never marks a book**, even when it resumes on the last page: only a deliberate
turn counts. The cost is that a book whose whole text fits on one page can never be completed
by reading it, since there is no page to turn — that is what the Mark read button is for.

---

## 6. PDF Cleaning Engine

Extracts text with positions, groups into lines, detects/strips headers/footers/page numbers/ISBN-DOI/bare URLs, converts tables/images/equations to tappable placeholders, builds `pageWordIndex[]`.

### 6.1 Paragraph structure must survive parsing (added 2026-11-16)

Every parser used to find paragraphs and then throw them away — `txt.js` split on blank
lines and immediately flattened the blocks into lines — so `rawLines[]` recorded where
each *line* began and nothing recorded where a *paragraph* did. Downstream, every engine
received a flat word array and could only put spaces between words: a page of Wealth of
Nations arrived as one unbroken wall of text, and chapter titles ran into the prose
behind them. Real numbers from that book: **2,250 paragraphs in the source, all 2,249
boundaries discarded.**

`rawLines[]` therefore carries **`paraStart`**, and each parser owes it:
- **TXT** — the blank-line block boundary, which is the only paragraph marker a plain
  text file has. Exact.
- **DOCX** — every line, because mammoth's `extractRawText` already emits one paragraph
  per newline. Exact, and was always available.
- **PDF** — inferred from geometry, because a PDF has no paragraph marks, only ink:
  a line indented past the body's left margin, or one following a line that stopped well
  short of the right margin. `finishLine()` keeps `x0`/`x1` for this.

**Books imported before this cannot be re-parsed** — only PDFs keep their raw bytes
(`saveRawPdf`), so a TXT in the library is stored as parsed data and its source is gone.
`features/paragraphs.js` infers their boundaries from the stored line lengths instead:
a line that stops short of the wrap width *and* ends a sentence ended its paragraph.
Measured against the real book, **94.6% precision / 86.9% recall** — the sentence-ending
half is what carries it; without it the rule scores 81%. A missed break merges two
paragraphs, which is no worse than the old behaviour. `।` counts as a sentence ending
(§17). Free Books can be re-downloaded for an exact result.

### 6.2 Chapter detection classifies paragraphs, not lines (added 2026-11-16)

The same flatten broke the index. `detectChapters` judged each `rawLine` on its own, so a
wrapped heading became several entries and any prose line beginning with the word "part"
became a chapter — *Wealth of Nations* returned 207 chapters for a book with about 65, and
99 of those were mid-sentence fragments. It takes the file now and groups through
`ParagraphStructure`, so the index is built from the same boundaries Page mode renders.

Four rules bind future work on it:

1. **A heading is a short, standalone paragraph.** Not a line, and not a fragment of a
   longer paragraph. Every rule passes that gate before any pattern is tried.
2. **Anchored rules may be long; guessed ones may not.** A paragraph opening with a heading
   word *and an ordinal* is a heading however long it runs (250 chars) — 18th-century
   chapter titles are sentences in length. Everything inferred from capitalisation alone
   keeps a tight bound (110), because there length is most of what separates a heading from
   a sentence.
3. **A sentence boundary needs two or more letters before the stop.** `Chapter I. The
   Twin-Verses` numbers itself; it does not end a sentence. Testing the stop alone rejects
   nearly every numbered heading there is, which is how this was first got wrong.
4. **Shape-based rules are dropped when the numbered structure dominates.** A book that
   numbers its chapters does not need guesses, and they only add things that look like
   headings. A book of tales or poems has nothing stronger, so there they are the whole
   index and must be kept. Do not make either half unconditional.

**The detector now has a second consumer.** Page mode styles headings from these ranges
(§5.1 rule 5), so a false positive is no longer only a bad index entry — it puts a heading in
the middle of a paragraph. That is why the styling was deliberately held behind this rewrite,
and why the precision bar here is a rendering concern as well as a navigation one.

**`\b` is ASCII-only in JavaScript** and never matches against a Devanagari letter, so
`/^(अध्याय|भाग)\b/` is dead code — use a lookahead. This holds for any Devanagari regex in
this codebase (§17), and it is invisible in testing until a Hindi book is opened.

---

## 7. Bridge System

Unchanged. Speed→Normal: floating button, reverse-lookup, opens Normal view at nearest page. Normal→Speed: "▶ Read from here" button. Page mode carries its own embedded bridge button.

---

## 8. Screen Wake Lock

Unchanged. Acquire on entering any reading view / on play. Release on exit, 5-min idle pause, background. Never held outside reading views.

---

## 9. Reading Habit Interception System ("Nudge") — Core Pivot Feature

### 9.1 Philosophy — Nudge, Not Block (non-negotiable)
Explicitly not a hard app-blocker. A soft interception with an always-visible, one-tap escape hatch. Closest reference point: One Sec's model — pause and reconsider, never a wall. Every nudge screen must contain, without exception, a clear one-tap "Continue to [App Name] anyway" action, always visible, never hidden behind a timer or multiple taps. No guilt-based, shaming, or anxiety-inducing copy.

### 9.2 Core Flow
1. User selects target app(s) from installed apps (free: 1 app; subscriber: unlimited).
2. `FlowReadNudgePlugin` monitors for target app(s) being opened **and for time accumulating while the user is inside one** — see 9.3a.
3. Nudge does not fire on every open — see 9.3.
4. On trigger, show a calm nudge screen ("Read a bit before [App]?") with a "Start reading" action into Page mode (resuming current book, or the Free Books library if none in progress) and the always-visible escape hatch.
   - **"Current book" means the most recently opened unfinished one**, never the furthest along (fixed 2026-11-18). Picking by highest percentage — the rule `notifications.js` still uses correctly, because a *reminder* asks which book is closest to done — meant starting a new book kept reopening the old one until the new one overtook it. A nudge intercepts a moment, and the moment belongs to whatever the reader actually has open.
   - **The screen states which of the day's nudges this is**, and that the cap is a setting with a Reset (added 2026-11-19). The daily cap is §9.3's main guard against this becoming nagging and it was invisible: no way to tell a first interruption from a last, nor that the number was the user's. Two quiet lines, below the actions, never competing with the escape hatch. Blank rather than wrong if the figure cannot be read.
5. If reading: track against a user-configurable threshold. **Q2 defaults, signed off 2026-09-20: nudge after 15 minutes in that app (3rd open when usage access is denied); unlock after 2 Page-mode pages; cap 3 nudges per app per day; back off for the rest of the day after 3 consecutive dismissals.** All are settings, none hardcoded. An "on every open" trigger mode (`fr_nudge_trigger_mode`) was added 2026-09-21 — it skips the minutes/opens threshold but **still honours the daily cap and the dismissal back-off**, without which it would be the wall 9.1 forbids; the daily cap is exposed as a visible setting so the mode's name matches its behaviour (1.5).
6. Once met, **only the originally-requested target app opens**, not the user's whole nudge list (scoped unlock, 9.7).
7. Skipping at any point does not fail or penalize the user — no guilt copy, no broken-streak framing.
8. **Reading pays the clock back (added 2026-10-06).** Meeting the read threshold restarts that app's sitting from zero, zeroes its open count, clears the dismissal streak, and **refunds one nudge against the daily cap**. The unlock modal names what it cost and what it bought. **It does so in two parts, as of 2026-11-20 (§26):** a plain-language line carrying the benefit ("Instagram's clear now — I'll keep out of your way for a while"), and one small DM Mono receipt carrying the figures ("4 pages · 6 min read · 15 min before I say anything"). The requirement is that the reset be *visible*, never that it be the headline — and a sentence built out of four numbers is the same sentence every time however it is worded, which is what made the reward go stale. Without the refund the reset is hollow: a user who read three times would have reset a clock the gate had no nudges left to act on. The cap still holds between reads, so the only way past it is to have read. Leaving a nudged read early credits nothing.

### 9.3 Dynamic Triggering — Not Every Open
Trigger only after a threshold, with a daily nudge cap per app and a back-off for the rest of the day after 3 consecutive dismissals.

**The minutes threshold counts the current sitting, not the day (changed 2026-10-06).** This section previously specified cumulative time since midnight ("15–20 minutes already spent that day"). That was wrong three times over, and the field found all three:

- The setting is labelled *"After a while in the app"*, which every reader takes to mean this sitting.
- At small thresholds it degenerates. Past 5 minutes anywhere in the day you are permanently over, so the threshold trigger silently becomes "every time I open it" — the mode the user deliberately did not pick.
- A daily total belongs to Android and nothing the user does can clear it, so Reset announced "Today's counters cleared" and the gate immediately said "you have been on Reddit for 120 minutes". It also left the §9.2 step 8 read credit with nothing it could honestly reset.

A sitting is delimited by the same `SESSION_GAP_MS` quiet heuristic that already defines an "open", and is **timed by the wall clock** — never by a usage-stats delta. `getTotalTimeInForeground()` does not tick while you are in the app: the figure comes from the daily interval buckets and the current session is only added once it ends, so it reads flat for the whole sitting and jumps when the user leaves. Timing a live sitting against it means timing it against a standing-still number, which produces exactly the symptom this was meant to cure — nothing fires while you are inside, and the nudge lands on your next open. Usage stats are accurate for sessions that are over and useless for the one in progress. **The two toggles are therefore orthogonal:** `every_open` is about the moment of opening, the threshold is about the stretch, and neither has anything to say about the other's moment. A threshold nudge consequently never fires at the moment an app is opened — at that instant the sitting is zero minutes old.

The **"Nth open today" fallback is retained** for the ungranted case, as the open-time half of the same toggle: the wall clock can time a sitting the user is navigating around in, but nothing can confirm they are still present when they are not, so a denied grant still needs a trigger that fires on an open.

**All counters reset at local midnight** and this needs no scheduler: `foregroundMinutesToday` re-derives the midnight boundary from `Calendar` on every query, and `NudgeGate.loadState()` discards the day blob when the date key changes. The rollover is lazy — it happens on the first event after midnight — which is safe because nothing reads a counter before rewriting it. Two things deliberately survive it: `suppressUntil`, which is an absolute timestamp (an unlock granted at 23:50 must still hold at 00:10), and `lastSeen`, because a session in progress at midnight is still the same session. The read credit does **not** survive it, since the raw minutes it offsets reset too.

### 9.3a Interception Happens *During*, Not After (added 2026-10-06)

Field testing found the minutes threshold firing on the wrong side of the event. The gate only ran at the start of a session, so a user who opened Reddit and scrolled for an hour was evaluated once — at minute zero, before the time existed — and then nudged on their *next* open with "you've been on Reddit for 47 minutes". That is a report on time already spent, not an interception of it.

The minutes threshold must therefore be allowed to fire from inside a session. Two mechanisms, because neither covers the other:

1. **Navigation events.** A same-session window change is no longer an automatic "no" — the threshold is re-tested on it. Costs nothing: the events were already arriving.
2. **One pending timed check.** Scrolling a single feed produces no window changes at all, so the service keeps exactly one `Handler` message pending, aimed at the moment the threshold could next be met and clamped to 30s–10min. It re-arms itself only while the app is still in front, so the chain ends on its own when the user leaves. **Never a poll loop** (§21). **The timer requires usage access**, because `isForeground()` is the only thing that can prove the user has not already left and a timer that nudges without that proof is the ambush N19 was about. Ungranted, the threshold still fires on navigation events, which are proof of presence in themselves.

Two rules on it. `every_open` fires only on an actual open — firing it mid-session would make it the wall §9.1 forbids — and **it wins the grace when both triggers are satisfied at once**: a threshold-raised nudge takes a 5-minute breather, because its condition does not go away once crossed and a shorter one would spend the whole daily cap inside two minutes of scrolling, but applying that breather to an *open* swallows the next open for five minutes, which is exactly what "Every time I open it" promises not to do and what Settings tells the user it does not do.

### 9.3b Skipping a Threshold Nudge Restarts the Stretch (added 2026-10-29)

Reported from use: with both triggers on, a nudge arriving after the chosen time was followed
by another **two minutes** after it was dismissed, instead of after the chosen time again.

Two causes, one line apart. `continueToApp()` picked the post-skip grace from **which toggles
were enabled** rather than **which trigger raised that nudge**, so with `every_open` on, a
threshold nudge was handed the 2-minute open-grace — and `dismissed: !everyOpen` meant the
skip was not counted toward the back-off either. The gate already makes this distinction
correctly for its own grace (`overEveryOpen` vs `overMinutes`); the JS simply was not using
it. `inSession` travels in the handoff for exactly this and is now what decides.

The deeper cause is that **a threshold's condition does not end when the nudge is dismissed.**
The user is still in the same sitting and still past the limit, so any fixed suppression only
defers the re-fire to the moment it lapses. A skipped threshold nudge therefore **restarts the
sitting** (`sessionStart` → now) and suppresses for the threshold itself, so both halves agree
and neither can undercut the other. The next one is due after the interval the user chose,
counted from the skip — which is what *"After a while in the app"* says.

This is not a way to dodge the gate: the dismissal still counts toward the back-off, and the
nudge has already come off the daily cap. Reading still buys strictly more (§9.2 step 8) — it
also zeroes the open count, clears the dismissal streak and refunds a nudge against the cap.

**An open-raised nudge is unchanged** and must stay so: it keeps the 2-minute grace and does
not restart anything, because "Every time I open it" means the next open is still nudged
(§9.3a). The opens fallback keeps the ordinary 10-minute dismissal grace — restarting a clock
that was not what gated it would do nothing.

**Not to be confused with §9.3a's five-minute breather, which is a different moment.** That
one stops the gate re-raising a nudge that is *already on screen*, while the target app keeps
emitting window changes underneath it; it is set by the gate when the nudge is shown and is
spent whether or not the user ever answers. This one is the gap *after* the user has answered
by skipping. Both exist, they do not overlap, and changing either does not change the other.

### 9.4 Android Implementation Notes — SUPERSEDED, see 9.4a

*Original text, kept because it explains what was tried and why it does not work:*
Default to `UsageStatsManager` (special permission via system settings, not a runtime dialog — onboarding must walk the user to the correct settings page, see Section 10). Poll at a battery-conscious interval; do not poll aggressively. `AccessibilityService` is a fallback only, requiring explicit product-owner sign-off before implementing, given this project's Play Store review history (see Section 18's `MANAGE_EXTERNAL_STORAGE` precedent). No iOS implementation planned.

### 9.4a Detection — `AccessibilityService`, signed off 2026-09-20 (Q8)

**`UsageStatsManager` alone cannot do this, and 9.4 was wrong to assume it could.** It answers *how long* an app has been used, but nothing keeps the app alive to notice an app-open: a plain background thread is killed, and WorkManager's 15-minute floor is useless against "the user just opened Instagram." Polling requires a **foreground service**, whose notification Android 8+ makes undismissable by the app. The product owner ruled that out — a permanent notification is not acceptable for this product.

`AccessibilityService` is therefore the only mechanism that meets the requirement, and it is what comparable apps (One Sec, Opal, ScreenZen) use. **Signed off 2026-09-20.** Three constraints on it are binding:

1. **Minimum possible scope.** `canRetrieveWindowContent="false"` and `typeWindowStateChanged` only, so the service is *structurally* incapable of reading screen content. `packageNames` is narrowed at runtime via `setServiceInfo()` to exactly the user's chosen apps, so the system delivers nothing about any other app. Do not widen either without a logged decision — this configuration is both the privacy guarantee (§1.4) and the Play Console Accessibility API justification.
2. **`SYSTEM_ALERT_WINDOW` is required**, not optional. From Android 10 the background activity start that raises the nudge is dropped without it.
3. **`PACKAGE_USAGE_STATS` is optional** and must stay that way. Requiring three settings-page grants before the feature does anything would be unacceptable onboarding friction. **What it buys changed on 2026-10-06** (§9.3): the minutes threshold no longer depends on it, because a sitting is timed by the wall clock. What the grant buys is **presence** — `isForeground()`, which the timed check needs to prove the user has not already left before it interrupts them — plus the day's total for display. It explicitly does **not** time the sitting. Denied, the threshold still fires on navigation events (which are proof of presence in themselves) and "Nth open today" covers the moment of opening; Settings says which is which in plain language (§1.5).

**Scope note, logged 2026-10-06.** §9.3a's timed check must confirm the user is still in the app before interrupting them, and the accessibility service cannot tell it — it is narrowed to the user's own picks and so never hears that they left. `NudgeGate.isForeground()` therefore reads the most recent resume from `UsageStatsManager.queryEvents`, which can name an app the user never selected. It is compared to the target and discarded: never stored, never logged, never sent (§1.4), and the accessibility service's own `packageNames` filter is untouched. This is a use of a permission the user granted separately and explicitly, not a widening of the accessibility scope — but it is a widening of what usage access is used for, which is why it is written down here. Without usage access the timed check does not run at all, and the feature falls back to the opens trigger exactly as before.

**Never use `QUERY_ALL_PACKAGES`** to list installed apps — it is Play-policy-sensitive and needs a declaration form. A `<queries>` element filtering on `MAIN`/`LAUNCHER` gives the same list with no declaration.

A prominent disclosure screen must precede the accessibility grant. That is Play policy and also §10.1.

**It must precede *every* route to the grant, not the obvious one (N29, 2026-10-13).** The disclosure originally guarded only the master toggle in Settings, while the permission row's Grant button and the trigger toggles reached the system settings page without it. That gap was invisible to anyone who had used the app — the disclosure is shown once — and reachable only by a brand-new user, which is to say precisely the Play reviewer. Two rules follow: the guarantee lives at the choke point (`openAccessibilitySettings()` guards itself) rather than at each call site, since call sites get added and forgotten; and **"enabled by default" is not "set up"** — `fr_nudge_enabled` is absent on a fresh install and reads as on, so UI that gates on it alone will expose permission controls to a user who has been told nothing.

**Declared to Play as: App functionality only, no sensitive data collected, `isAccessibilityTool` unset (false).** The last of those is the honest answer — this is not an assistive tool, and claiming otherwise is a fast rejection. "No sensitive data" rests on the §9.6 allowlist keeping target package names out of analytics: **an event that ever carried one would make the filed declaration false.**

No iOS implementation planned.

### 9.5 Reading Mode on Nudge-Entry
Lands in Page mode. Resumes in-progress book, or opens Free Books library if none — avoids the "empty import screen" drop-off.

**Page mode, as originally specified.** The 2026-09-21 override — which sent a nudged read to
the user's own engine because Page mode's first paint was slow enough to leave them waiting at
exactly the frictionless moment — was lifted 2026-11-16 once §5.1 made first paint independent of
book size. `forceEngine: 'page'` applies to that read only and never writes `fr_last_engine`.

**Unlock progress is engine-agnostic.** The threshold is expressed in pages, but it is counted through `savePosition()` — the seam every engine already goes through — so a nudged read counts in RSVP, Chunk, Scroll and Focus Bold too, converting pages to words (~220 words/page). Page mode keeps its exact page count. Counting only Page-mode turns meant a user reading in any other engine waited for an unlock that could never arrive (Section 1.5).

**Progress is counted as movement, never as distance from an anchor** (rewritten 2026-11-18, after three ways of miscounting a page were found in use). Both counters measured "where are you now, minus where you started", and a position is all a jump looks like from there:

- **One page forward is one page.** `onPageTurn` takes the page turned *from* as well as to, because only `_gotoPage` knows the direction. A backward turn earns nothing — it is not a penalty either, and the ground can be earned again by reading forward over it — and a multi-page jump earns nothing, because it is navigation. The old anchor sat one page behind the first turn seen, which assumed that turn was forward: swiping *back* on arrival credited a page and unlocked the app at the default threshold without a word read.
- **A jump is refused by both counters, not just one.** Page mode's own position saves still reached `onReadProgress`, so "last page" in the nav bar cleared a gate of any size in one tap — `onPageTurn` declining the jump and the word counter crediting it a line later. **Page mode is therefore excluded from `onReadProgress` entirely**, which is what makes "Page mode keeps its exact page count" true rather than merely intended. Elsewhere a step over ~100 words is a seek, a chapter tap or a §7 bridge jump and earns nothing; the widest legitimate step is the ±50 skip buttons. The position always stands — only the credit is refused.
- **Counting turns also needs no anchor**, which matters because §5.1 rule 3 renumbers pages under a live read when the background measure pass finishes. An anchor taken early in a read stops meaning the same thing later; a delta read inside one turn cannot drift.

### 9.6 Anonymous Event Pings
`analytics-ping.js` — `logEvent(eventName, meta)`, fire-and-forget `fetch()` to a Cloudflare
Worker (`worker/`, D1-backed, built 2026-11-16). Never includes a user/device identifier, file name, or reading content. Minimum event set: `app_opened`, `nudge_shown`, `nudge_read_started`, `nudge_read_completed`, `nudge_skipped`, `free_book_downloaded`, `pro_purchased`, `subscription_started`, `subscription_cancelled`, and `stats_shared` (added 2026-09-25 with product-owner approval; carries the share entry point only — `home` / `dashboard` / `milestone` — never the book, the stat, or the destination app). Privacy policy must disclose this.

**Adding an event to this list is a product decision, not an implementation detail.** The allowlist in `analytics-ping.js` drops anything unlisted precisely so a future caller cannot quietly widen what is collected — ask before extending it (§21). **The same list is enforced a second time in the Worker**, because a client can be modified and a closed list that only exists on the client is not closed; the two copies, and the published privacy policy's event list, must be changed together or the policy becomes false.

**Three properties of the receiver are load-bearing, not implementation detail** (`worker/src/index.js` states them as rules at the top):
1. **The request IP is never read, stored or logged.** Cloudflare offers it, the country and the ASN for free; taking any of them turns an anonymous count into personal data with nothing in the client to connect the change to the policy. Worker request logs carry the IP in their own metadata, so observability is off in `wrangler.toml` — turn it on only for a deliberate debug session.
2. **Nothing is stored per event.** A row is a counter for a (day, event, dimensions) tuple, incremented on arrival, so the database physically cannot hold one person's sequence of actions — which is what a raw event log is, identifier or not. The privacy property does not then depend on anyone remembering not to run the wrong query later.
3. **No dimension can carry a package name**, which is what keeps the filed Play accessibility declaration (§9.4a) true.
**Allowlist additions 2026-11-16 (Phase 1, product-owner approved):** `read_session_ended`,
`book_finished`, `book_opened`, `paywall_shown`, `import_completed`. The original twelve could report that nudges
fired and books downloaded, and nothing at all about whether anyone **read** — the product's core
action was the one thing unmeasured, which left §4's monthly-drops question and §22's engine
question both unanswerable. Each of the four is a denominator an existing event lacked:
`book_opened` for `free_book_downloaded` (a catalogue downloaded and never opened is an argument
against paying to curate drops), `paywall_shown` for `pro_purchased` (without it conversion is not
merely unknown but unknowable), `import_completed` to tell a Free Books app from a
bring-your-own-PDF one, and `read_session_ended` for the act itself.

**`book_finished` is fired from `savePosition()`, gated once per book**, and the gate is the whole
design. §5.2 makes completion *derived* from position, so paging back off the last page un-finishes
a book — an ungated event would re-fire on every re-crossing and the count would drift upward
without anyone reading anything. The gate is deliberately sticky across Mark unread and re-reads:
the question is how many books were ever finished, not how many times. It is **not** fired from
`checkMilestones()`, which looks like the natural place and is not: it runs only on the home
screen, bails when a modal is open, and returns after the first new book, so it is a prompt
mechanism rather than a counter. `source` separates reading to the end (`read`) from the Mark read
button (`marked`), because bookkeeping and finishing are different claims and must stay
separable.

Two meta keys were added with them, and both exist to get a per-*person* figure without storing
anything that identifies a person:

- **`tenure`** on `app_opened` — days since first launch, as a coarse bucket (`0`, `1`, `2-3`,
  `4-7`, `8-30`, `31+`). Counts across buckets are a retention curve while no row is linkable to
  another. **A persistent install id would answer the same question and is refused**: it is the
  device identifier this section rules out, and it would flip the Play declaration to collecting
  one.
- **`first`** — true on a device's first ever event of that name, set from a `firstTag` resolved
  *after* the opt-out gate so a flag is never spent on a ping that was not sent. Counting the
  flagged events gives "how many people have ever done this", which bare counts cannot. Known and
  accepted: a reinstall counts as a new person, and a first action taken while opted out is
  counted at the second instead.

**Allowlist additions 2026-11-01 (Task 16.3, product-owner approved):** `onboarding_completed` and `nudge_permission_granted`. §10.2's inline permission ask was chosen *to maximise grant rates*, and a grant rate needs a denominator — without these two there is no way to tell whether that choice was right, which is what §10.1 asks to be testable rather than assumed. A decline needs no event of its own: it is completed minus granted. Neither carries any parameter.


### 9.7 Scoped App Unlock
When the read-threshold is met, only the specific requested app unlocks — other configured target apps remain subject to their own independent thresholds.

---

## 10. Onboarding — rebuilt for the pivot (Task 16.3, 2026-11-01)

The current onboarding (RSVP calibration screen, adaptive difficulty text, speed-reading-first framing per Section 18) was built entirely under the pre-pivot identity. It must be redesigned to match Section 0.1's new positioning. This is a full-surface redesign, not a copy tweak.

### 10.1 Requirements
- **Lead with the reading-habit pitch**, not speed reading. RSVP/Chunk/etc. remain in the app and can still be introduced, but de-emphasized relative to the previous version where RSVP calibration was the centerpiece.
- **Explain the nudge system concept early**, in plain language, before any permission ask — the user needs to understand *why* FlowRead wants to watch for app-opens before being sent to a system settings page to grant the Usage Stats permission. Poor framing here will tank permission-grant rates and trust.
- **Defer the actual permission grant + target-app selection to a "set up later" step if it improves conversion** — getting a special settings-page permission during first-run onboarding is high-friction; consider showing value first (the Free Books library, a first successful read) and prompting the nudge setup once, clearly, but not necessarily blocking the rest of onboarding on it. This is a design judgment call for whoever builds it — flag it, don't force a single approach without testing.
- **Free Books library as the "start reading immediately" moment** — onboarding should end with the user either already reading something or one tap away from it, not staring at an empty import screen.
- **Fully localized in Hindi from day one of the rebuild** — every onboarding string goes through `t()` into both `en.json` and `hi.json` from the start, not retrofitted after an English-only build (see Section 17, i18n rules).
- **Retain the honest-limitations principle** (Section 1.5) — a limitations screen still belongs somewhere in or right after onboarding, just repositioned to fit the new narrative rather than removed.

### 10.2 Permission Placement — RESOLVED

**The ask is inline** (owner, 2026-11-01), taking the higher-conversion and higher-friction option
over deferral, because the nudge is the pivot and a user who never sets it up has a plain reader.
Three things carry that choice and must not be weakened:

- **The ask comes after the user has named an app**, never before. The permission screen can then say "FlowRead needs to notice when you open Instagram" instead of something abstract, and the accessibility service does nothing without a target anyway, since `packageNames` is narrowed to the user's own picks (§9.4a).
- **Every route past it is skippable without dead-ending.** Declining must not cost the user the rest of the app. The forward button reads *Not now* until the grants are in, and backing out of the disclosure or the settings screen returns to the same screen rather than stalling.

- **Usage access is offered, never required** (§9.4a). It is a third, explicitly optional row and
  must never gate the forward button. It is shown only when a trigger that uses it is on —
  `triggers()` defaults to the threshold, and without the grant §9.3a's timed check cannot run at
  all, so a new user would otherwise land in the degraded mode having never been asked.

**Onboarding does not restate the prominent disclosure.** It calls `openAccessibilitySettings()`,
which carries N29's guarantee at the choke point — one copy of that text, in one place, is the
whole point of N29. The onboarding screen motivates and defers to it.

**N4's home card is kept, not absorbed.** `shouldPromptSetup()` is false once any app is chosen,
so it now reaches only someone who skipped the onboarding step — the inline ask buys grant rate
at the cost of a harder refusal, and without the card a user who declined would never be offered
the pivot feature again.

### 10.3 What Onboarding Decides — the reader profile and the trigger choice (added 2026-11-19)

Two settings surfaces were added to the existing screens. Neither is a new screen.

**The intro screen asks what kind of reader you are**, below the language choice, and `nudge.js`'s
`PROFILES` turns the answer into the §9.2 thresholds:

| Profile | Nudge after | Unlock after |
|---|---|---|
| Here and there (`light`) | 20 min | 2 pages |
| Most days (`medium`) | 15 min | 4 pages |
| Every day (`heavy`) | 10 min | 7 pages |

The thresholds were presets no user ever saw, and asking about them directly asks someone to decide
what they have no basis for yet — nobody knows how many pages should buy them Instagram before
trying it once. A self-description they can answer honestly is the substitute. Four rules on it:

- **The options are frequencies, not commitments**, and none implies a correct top rung. A nudge
  built on a goal the user did not mean is a nudge they turn off.
- **Below the language row, never above.** The language buttons label themselves (`English` /
  `हिंदी`) and so can be read before a language is chosen; this question cannot, and its wording is
  the whole point of it.
- **`dailyCap` and `backoffDismissals` do not vary, and the trigger mode is not set from it.** Those
  are §1.6's anti-nagging guardrails rather than taste, and "nudge me every time" is a behavioural
  choice, not a consequence of reading a lot.
- **It writes the same keys the Settings sliders read**, all inside their existing ranges, so it is
  a starting point and not a mode. Skipping it leaves §9.2's signed-off 15 min / 2 pages, which
  therefore has to keep standing on its own.

Stored as **`fr_reader_profile`** in `storage.js`, deliberately not a nudge-scoped key: Task 16.18's
reading plans use the same light/medium/hard taxonomy and should seed from one answer rather than
asking twice in different words. It is a *self-description* — hand-tuning a slider afterwards does
not make it wrong.

**The nudge screen offers both triggers as peers**, either or both, once an app is named. They were
unreachable from onboarding, so every new user left on threshold-only — which misses the reflexive
opener entirely: someone who opens an app twenty times a day for half a minute never accumulates
the threshold in one sitting (§9.3 counts the sitting), so they would never be nudged at all and
would conclude the feature does not work. `every_open` is the only trigger that reaches them.
Added *alongside* the threshold, not replacing it, because §9.3a makes the two orthogonal — so the
profile's minutes still govern long sittings. Settings' "with both on" note is **not** repeated
here: on a first run it reads as a correction to a choice just made, and the two are not in fact
redundant. Turning the threshold off correctly drops the optional usage-access row from the
permission screen (§10.2), a branch that existed but was unreachable before this.

---

---

## 11. Offline-Triggered Reading Notification — built (1.4.7)

Extends the existing notification system (`notifications.js`, already shipping two types: primary daily reminder id `1001`, streak-protection nudge id `1002` — see Section 18). Adds a third trigger type, based on connectivity rather than time-of-day.

### Requirements
- Use `@capacitor/network` (new dependency, Section 2) to listen for a transition to offline status.
- On detecting offline, show a local notification along the lines of "No internet? Good time to read." — exact copy TBD, keep it light, not preachy, consistent with the "nudge not wall" tone (Section 1.6) even though this is a notification rather than the in-app nudge screen.
- **Must not spam.** Apply the same discipline already established for the existing notification types: throttle to a reasonable maximum (e.g., once per few hours, not on every brief connectivity blip), suppress if the user already met their daily reading threshold (reuse the existing suppression logic from the primary daily reminder), and do not fire if the app is currently open/in foreground.
- Use a new notification ID (e.g., `1003`) distinct from the existing two, and follow the same reschedule/cancel patterns already established in `notifications.js`.
- New i18n keys in both `en.json` and `hi.json`.

---

## 12. Home Screen Widget — not built yet, Android only

### Requirements
- Android home-screen widget (`AppWidgetProvider` + `RemoteViews`) showing the user's most recent in-progress book — title, and reasonable progress indication (percentage or similar, keep it simple/legible at widget scale).
- Tapping the widget deep-links directly into the app, opening that specific book at its last saved position, in the user's preferred/last-used reading engine — not just opening the app to the home screen. This needs a deep-link/intent-extra mechanism so `app.js` can detect on cold start "opened from widget with fileId X" and route straight to the reader.
- **Data flow:** the widget process runs outside the WebView/JS context and cannot read app state directly. The JS side (`widget-bridge.js`) pushes the current in-progress book's data to native storage via a small bridge method whenever reading position saves (event-driven, not polled — battery-friendly, consistent with the project's existing performance discipline in Section 17).
- New native component `FlowReadWidgetProvider.java`.
- Android only — no iOS equivalent planned (consistent with the project's current Android-first status, Section 22).

### Open Implementation Decision
Classic `AppWidgetProvider`/`RemoteViews` vs. Jetpack Glance — default to the classic approach for consistency with the project's existing native-plugin style (Java, no additional Jetpack/Compose dependencies introduced elsewhere in the codebase), but flag this as worth a quick evaluation before committing, not a forced decision.

---

## 13. Free Books Library

### 13.1 Status
Implemented (Phase 15). 88 curated books in `www/data/free-books.json`, region-aware sorting, language tabs, category filters, auto-OCR for catalog entries, full i18n.

### 13.2 Legal Sourcing — What May Enter the Catalogue

The rule §4, §14 and §21 all point at. Written 2026-11-03; it was cited from the day the catalogue
existed and was never actually in this document, so for three months the one constraint meant to
keep this project away from legal exposure on book content pointed at nothing.

**Two source types are allowed, and nothing else:**

1. **Public domain.** Verified by the *edition's* status, not the work's age — a 1890 text in a
   2015 translation is a 2015 copyright. Check the author's death date against the term in the
   country of publication, and check the specific edition being linked.
2. **Works whose licence permits redistribution** — CC-BY, CC-BY-SA, or an explicit written grant
   from the rights holder. A licence that forbids derivatives is still fine here; the app
   redistributes the text unchanged.

**"Free to read" is not "free to re-host."** This is the distinction that actually matters, and
the one that is easy to get wrong in good faith. A publisher putting a PDF on their own site for
anyone to download grants no redistribution right whatsoever. Reading it is permitted; serving a
copy from somewhere else is publishing it. The absence of a paywall is not a licence.

**Linking and hosting are different legal positions — and this note had the catalogue on the wrong
side of its own rule until 2026-12-10.** The distinction is sound and unchanged: a reference to
someone else's server leaves FlowRead out of the distribution chain, serving the file from a domain
this project controls makes it the publisher, and moving a book between the two is a legal change
rather than a hosting change.

The error was factual, and it was found by reading the Hostinger account rather than the catalogue:
**`castefreeindia.com` is the owner's own site**, a WordPress install on the same Premium plan that
now hosts `useflowread.com`. Counted from `free-books.json`, the 23 "off-site" entries are **18
self-published** (`castefreeindia.com`) and **5 third-party** (`mkgandhi.org` 3, `tipitaka.org` 1,
`archive.org` 1). So for 78% of them FlowRead has been the publisher all along, while this paragraph
claimed the referrer position for all 23.

Worth being precise about what did and did not go wrong. **The sourcing was fine** — those 18 are
public-domain or permissively licensed, which is the test §12.1 actually sets, and `Tasks.md` Q4
records the WordPress media library as the intended home for drop files, so nothing was done in
ignorance. **The reasoning was wrong**, and that is the part that matters for a rule written to be
leaned on later: a paragraph that tells you you are not the distributor, when you are, is worse than
no paragraph, because it answers a question you would otherwise go and check. The lesson generalises
past this section — a claim about infrastructure should be verified against the infrastructure, which
took one API call once anyone thought to make it.

**Non-negotiable, regardless of convenience:** Z-Library, Library Genesis, Anna's Archive, and any
equivalent shadow library. Not as a source, not as a mirror, not as a fallback, not "just for the
ones we cannot find elsewhere."

**Per-book provenance is deliberately not recorded** (owner, 2026-11-03). It was proposed as a
catalogue field and declined for both the bundled 88 and the monthly drops. The consequence to
accept knowingly: a future challenge on any single book has to be answered by re-deriving why that
edition was clear, which is harder the further it is from the day it was added. The mitigation is
that this section's allowlist is narrow enough that a book outside it should never have been added
in the first place.

**Monthly drops (§4, Task 16.4) are bound by this section exactly as the bundled catalogue is.**
A drop is new content on infrastructure this project controls, which is the publisher position
above — so the licence question is not "may I read this" but "may I serve this," every time.

### 13.3 Known Issue — RESOLVED
Previously: catalog entries with `fileType: "html"` failed with a download error. The catalog now holds only `pdf` (23) and `txt` (65) entries and `free-books.js` branches on exactly those two, so there is nothing left to fix. **If you add a catalog entry, it must be `pdf` or `txt`** — an `html` entry would hit the PDF parser and fail.

---

## 14. Leaderboard & Badges — Planned, Not Yet Built

**Opt-in only, never default-shown.** Monthly reset, no permanent ranking. Free users can view/opt into the leaderboard; badges are subscriber-exclusive (Section 4). Explicitly rejected: default-visible leaderboards, permanent rankings, competitive-pressure framing.

Badges tie to the monthly curated book drops — start with 1-2 badge types, expand only if usage data supports it. A Lummi-style mascot/persona-leveling layer was considered and rejected as tonally inconsistent with FlowRead's calmer brand and its more serious catalog content (Ambedkar, Phule, etc.) — if gamified identity is revisited, tie it to *what a user reads*, not a generic unrelated game mechanic. Not scoped for current implementation.

**Needs a lightweight backend beyond the anonymous analytics pings (Section 9.6)** — a leaderboard requires actual opt-in, user-chosen-name records, not just anonymous counts. Clarify with product owner whether this reuses the same Cloudflare Worker infrastructure with a new endpoint, or needs something more structured.

---

## 15. Share Stats Feature — built; device test outstanding

Elevated in priority because it doubles as a distribution mechanic, not just retention — relevant given the product's current distribution-bottleneck stage (Section 22).

### Requirements
- **Free for everyone — not Pro-gated** (decided 2026-09-25). The dashboard this feature nominally lives on is Pro-gated, which would have hidden the one feature prioritized *for distribution* from the users whose shares actually reach non-users. The free tier is also meant to be genuinely generous (§4).
- **Two entry points, both required:** (1) a visible "Share" button, always available, not just milestone-triggered — in the **home header** (where every user has it) and on the dashboard; (2) a milestone-triggered prompt for natural completion moments, which convert better than a buried button alone: **book completion** ("You finished [Book] — share it?") and **7 / 30 / 100-day streaks**, kept sparse so the prompt never becomes nagging. A milestone is marked celebrated when the offer is *made*, not when it is accepted — re-offering because the user declined is the nagging §9.1 rules out.
- **A completion prompt may interrupt only where the engine can prove the reading is done**
  (rewritten 2026-11-20; supersedes "milestone prompts fire from the home screen only"). The old
  rule sent every prompt to home, and the field result was that finishing a book produced a share
  offer on the *next app launch* — the moment gone, and reading as a bug. The direct cause was that
  `checkMilestones()` is called from `renderUpload()` alone, while a book opened from the Free Books
  library returns to **that** screen, so it reproduced on catalogue books and not on imported ones.
  Both halves are fixed:
  - **RSVP, Chunk, Scroll and Focus Bold ask at `_handleEnd()`.** Playback has run past the last
    word, so every word has been on screen, the engine is idle, and there is nothing left to
    interrupt — the same reasoning that puts §23's tip on the nudge *unlock* modal rather than the
    nudge screen.
  - **Page mode offers instead of asking**, with a tappable line at the foot of the final page
    (owner, 2026-11-20). Arriving on the last page is not reading it, and how long that page takes
    is unknowable, so a modal there lands on top of text the reader is still in. The automatic
    marking stays exactly as §5.2 has it; only the share offer waits for a deliberate tap. The
    offer is positioned absolutely over the stage and **never in the flow** — anything occupying
    vertical space changes what fits on a page (§5.1), which would reflow the last page at the
    moment it is reached.
  - **Streak milestones stay on home.** A streak crosses at an arbitrary moment mid-chapter, which
    is exactly what the original rule was protecting, and that protection still stands. Home also
    remains the backstop for a book marked read from the library or finished in a session the
    engine did not end.
- **A multi-book card is reachable without waiting for a window** (added 2026-11-20). The all-time
  count is a *hero*, not only a supporting line: a reader who had finished four books was told "4
  books finished" in 34px grey with no way to make the card about it, and the collage was
  unreachable unless a recap window happened to qualify. It sits after the named books (§15 ranks a
  named book above any number) and before the counters.
  **One hero per distinct book count, and the survivor is the narrowest window** — in a first year
  "this year" holds everything, so the all-time hero and the year recap are two rows making one
  claim. For an equal count the tighter window is strictly the better sentence: four books in the
  last 7 days says more than four books ever. The all-time hero is the fallback for when no window
  qualifies or the counts genuinely differ, never the preferred phrasing; a first attempt that kept
  display order threw the good sentence away in favour of the weak one.
- **Any multi-book hero carries its books as `hero.bookList`**, normalised rather than nested under
  `hero.recap` — `_coversFor` and `_coverPool` must not have to know which kind of hero they were
  handed, and they did until the all-time hero existed.
- **The editor's toggle has two states and is never removed.** It first shipped deleting itself on
  open, on the grounds that "change what's on it" above its own contents says nothing — which left
  no way back to the card, and on a phone an open editor pushes the preview off screen, so
  collapsing is exactly when it is wanted. Reported from use.
- **Covers scale with the number of books** (added 2026-11-20). One book gets the cover panel §15
  already describes. **Two or three get a fan** — overlapped inside that same column, drawn back to
  front so the most recent is on top, leaving the side-by-side layout untouched. **Four or more get
  a collage**: the headline moves above a single row of four tiles, and the supporting lines are
  dropped, because six covers under three lines of statistics is the data dump §15 rules out.
  Four rules on it:
  - **One row of four, not two rows of three.** The hero band is 616px and a cover is 1.375× as
    tall as it is wide, so two rows only fit by shrinking each tile to ~132px — at which point
    nobody can see which books they are and the collage has defeated its purpose.
    `_collageFootprint` therefore clamps to the height it is given as well as the width; sizing on
    width alone put a 768px grid in that 616px band on the first attempt.
  - **A fifth book is not drawn.** The headline states the real number, so the grid is a sampler,
    and a "+2 more" line would restate the headline minus four.
  - **A multi-book card prefers books that have real artwork and drops the rest** (owner,
    2026-11-20). Asked for as a "hide books without covers" option and built as a rule instead:
    nobody would ever switch that option *on*, since a grid of initial-boxes says nothing about
    what was read — so it is a defect with a workaround attached, not a preference. Two or more
    real covers give a fan or collage, exactly one gives the single-cover layout, none gives a
    clean text card. Honest because the covers were always a sampler: the headline says "9 books
    this year" and draws four, so drawing two of five is the same kind of claim. **A single-book
    hero is untouched** — initials work when they are *that book's* identity, which is what §15
    designed them for, and stop working as a grid.
  - **Which books can be coverless is narrower than §15 once implied.** All 150 catalogue entries
    carry a `coverImage`, TXT included (127 of them), and `BookCover.cacheRemote()` stores it at
    download time — so every Free Books title has artwork and a self-imported PDF has its page one.
    **Only a self-imported DOCX or TXT has no cover.** Earlier comments blamed "two thirds of the
    catalogue is TXT with no page one", which was true before catalogue covers shipped and is false
    now; do not reason from it again.
  - **The collage's second editor section is the cover picker, not the stat toggles** — and that is
    a bug fix as much as a feature. `drawCard` drops the supporting lines when it draws a collage,
    so those toggles were being offered while the card ignored them: the silent failure §1.5
    forbids. The slot was dead in exactly that mode, which is the only reason a picker is
    affordable here — as a third group under the hero radios it would be the "too many choices"
    problem over again. Below four books there is nothing to pick. At capacity a fifth tick drops
    the longest-standing choice rather than being ignored or greyed out, so the trade is visible.
  - **In a grid the frame is the tile and the artwork is centred inside it**, which is the opposite
    of `_drawCover`'s contain-and-shrink — correct there, because a lone cover has nothing to line
    up with. Mixing the two made every tile a different width and the gaps ragged.
- **The covers of one card resolve in parallel against one deadline.** `_coverOf` takes an absolute
  timestamp, not a duration: four four-second races run in sequence is a share button that hangs for
  sixteen seconds. Whatever has arrived when the budget expires is what gets drawn.
- **The accompanying share text carries the Play link** (added 2026-11-20). §15's "tasteful, not a
  loud ad" governs the *image*; the message a recipient reads beside it is not the image, and it
  named the app without saying where to get it — so a card reaching a non-user left them nowhere to
  go, which is the whole mechanic stopping one step short of the thing §22 prioritised it for. The
  URL is appended in code rather than embedded in the string, so no translation can drop or mistype
  it.
- **Recap windows — offered, never prompted** (owner, 2026-11-20). Finishing a book is rare and a
  streak builds slowly, so for most weeks the card has nothing new to say; "what I read last week"
  renews every week, and §22 puts this product in a distribution bottleneck. Three windows exist
  (last 7 days, last 30 days, **this year** — not "last year", which is empty for every current
  user and would stay broken until December). **At most two are offered at once, deduped on the
  figures rather than the sentence**: early on every window holds the same reading, so "1,200 words
  in the last 7 days" and "1,200 words this year" are one card with two captions. Nothing goes
  looking for the user — a recap arriving unbidden in a week they read nothing has no honest
  phrasing that is not the guilt framing §9.1 rules out. **A window is offered only when it holds
  substance**: a finished book, 3+ days read, or an hour of reading. The owner's first proposal was
  to require a 7-day streak or a finished book; the accepted counter is that a streak measures
  *consecutive* days, so it gates on consistency where the card is about volume — someone who read
  four days this week with two hours logged has a good recap and may never string seven days
  together. Milestones were also the wrong mechanism to hang it on: they are celebrate-once and
  carry spent-flag sets, where a recap is an always-available option. Those three numbers are the
  lever if it needs tightening.
- **The sheet opens composed, not as a form** (owner, 2026-11-20). §15 requires the card be editable
  before sharing and it still is — behind one "Change what's on it" tap. It previously opened as up
  to **seven hero radios and four checkboxes**, asking the user to decide something this section
  already has a considered opinion about, and the owner's reading was "too many choices". Book
  heroes are capped at 2 (the list is sorted by `lastOpened`; past the recent couple nobody is
  scanning radios for a book). Default path: open → look → share.
- Generate the card entirely on-device (Canvas API) — no server, no upload.
- Must include app name/branding on the image itself, tasteful and small, not a loud ad.
- User-editable before sharing: simple per-item toggle for which books/achievements to include.
- **The book's cover and its real title (added 2026-10-06).** A book hero carries a cover panel beside the headline. Offline by construction (§1.1): for a PDF it is page one, rendered from the raw bytes already in IndexedDB; everything else gets a typographic cover drawn from the title's initials and the author, in §16 colours only — and never the catalogue's own placeholder palette, which is outside §16.

  **A Free Books title uses its catalogue cover (owner, 2026-11-16).** Its own artwork says
  more than initials in a box, and two thirds of the catalogue is TXT with no page one to
  render. **The card still fetches nothing**, which is the part of the original rule that
  mattered: `BookCover.cacheRemote()` stores the cover at *download* time, when the device is
  online by definition, and `get()` finds it in the same on-disk cache a rendered PDF page
  would land in. It is self-validating — unless the bytes decode into an image nothing is
  written, so an old WebView that cannot read AVIF falls back to the typographic cover instead
  of showing a gap. A catalogue cover **takes precedence over page one** for a Free Books PDF,
  but an already-cached page one is never replaced: that is a cover of the real edition, and
  re-fetching on every library visit would be churn for a thumbnail. The share card itself was
  not touched; the artwork arrives through the cache it already reads.

  Covers are the same third-party artwork the library screen already displays, cached on the
  user's own device — §13.2's distinction holds, this is not re-hosting. If a cover's licence
  is ever challenged, the answer is to drop that `coverImage` from the catalogue, which costs
  the placeholder and nothing else. Titles go through `displayTitle()`, which strips the file extension for display everywhere in the app: the stored name stays a filename because library de-duplication keys on it, but "Finished जाति का विनाश.pdf" must never leave the device.
- **Hero-metric framing, not a data dump** — one strong stat per share ("Finished Annihilation of Caste in 4 days"), with at most three supporting lines under it. Hero priority: a finished book, then the streak, then total words — a named book is the most shareable thing on the card and the most on-brand; a bare streak could be any habit app.
- **Design with a future "time reclaimed" stat in mind** once Section 9's nudge system is live (e.g., "You chose reading over Reddit 14 times this week") — not required for v1, but the card layout shouldn't need to be rebuilt to add it later. **Honoured:** the supporting lines are a flat ordered array in `_extraOptions()`, so adding the stat is one entry and no change to the drawing code. `NudgeGate` already holds the counters it would need.
- Share via native share sheet (`Capacitor.Share`) — this inherently supports sharing to any installed app the user chooses, no platform-specific restriction needed.
- Design: warm, on-brand, large readable text, one achievement per share image. 1080×1080, §16 palette only.
- **A successful share emits `stats_shared`** (approved 2026-09-25), carrying the entry point and nothing else — no book, no stat, no destination app. Fired after the share completes, fire-and-forget, and inert until the Worker endpoint exists. See §9.6.

---

## 16. UI Design System

```css
:root {
  --bg: #0d0d0d;  --surface: #141414;  --surface-2: #1c1c1c;  --border: #2a2a2a;
  --accent: #e8c547;  --accent-2: #c47a3a;
  --text: #e8e4dc;  --text-muted: #6b6660;  --text-dim: #3a3632;
  --rsvp-stage-bg: #161410;  --page-stage-bg: #161812;  --rsvp-orp: #b8995a;
  --success: #5a9a6a;  --error: #c45a3a;
}
```

No pure black/white anywhere text appears. Border radius 2–4px (max 6px), no pill buttons. Animations 0.12–0.2s hover, 0.3s view transitions, no bounce, no RSVP flash. Fonts per Section 2.

**New surfaces (nudge screen, onboarding, leaderboard, share-card, widget) must follow this system exactly** — no new palette, no new typography scale. The nudge screen especially must feel calm, not alarming — it's interrupting a habitual action; jarring visuals work against the "gentle redirect" philosophy (Section 9.1).

---

## 17. i18n Rules (Permanent — Apply to All Future Work)

Every new UI string uses `t('key')` — never hardcode English. Add keys to both `en.json` and `hi.json` together; product owner supplies Hindi. Dynamic strings use `{placeholder}` syntax. Terms kept in English/Roman regardless of language: WPM, PDF, DOCX, TXT, OCR, RSVP, and all engine mode names (RSVP, Chunk, Focus Bold, Scroll, Page).

**This applies to every new section in this document** — nudge screen, onboarding rebuild, offline notification, widget, leaderboard, badges, and share-card all need `en.json`/`hi.json` keys from day one of implementation.

---

## 18. Work Completed So Far (Summary)

Phases 0–15 are functionally complete and shipped (Android versionCode 24–28, versionName 1.2–1.4.1 as last recorded). This section summarizes what exists; consult the codebase for implementation specifics.

**Core reading product (Phases 0–10):** PDF/DOCX/TXT/URL import, 4 original reading engines, cleaning engine, bi-directional bridge, chapter detection, auto-resume, screen wake lock, RSVP-calibration onboarding (now superseded — see Section 10).

**Phase 11 — Sync & sharing:** Android device file sync (MediaStore-based, after `MANAGE_EXTERNAL_STORAGE` removal per a Play Store policy rejection — re-application strategy documented, still open), share-sheet URL intent, global error boundaries.

**Phase 12 — OCR, dictionary, dashboard:** On-device OCR (ML Kit, Latin + Devanagari, custom plugin), 82k-word offline dictionary, Pro dashboard v1, "Open with PDF" intent, Paste Text reader, camera/gallery import.

**Phase 13 — Store launch polish:** Safe-area insets, wake-lock fix, ORP/ligature fixes, hardware back-button handling, real Google Play Billing integration (now needing the Section 3.1 upgrade), legacy Indic font detection with OCR recovery, Hindi danda pause support, numerous smaller fixes. Android store setup complete; iOS store setup not started.

**Phase 14 — Deferred items, still open:** `MANAGE_EXTERNAL_STORAGE` re-application, background OCR Foreground Service, SAF folder-picker fallback. ("Share reading stats" item here is superseded by Section 15 above.)

**Phase 15 — Feedback-driven UX & India expansion (functionally complete, some device testing still open):** Full Hindi i18n system (~240 keys), settings page restructure, additional reading fonts (Inter, Source Sans 3), word-tap action setting, notification system v1 (daily reminder + streak nudge — now being extended per Section 11), Page mode (fifth engine, device testing pending), Free Books Library (Section 13), India Custom Store Listing plan (not yet executed, messaging needs revision — see below).

**Why Phase 15's India-specific messaging is now superseded:** Phase 15 was built under the original "speed reading + privacy" identity. The Free Books library, Hindi localization, and India CSL plan remain equally or more relevant under the new "reading habit" identity — but the India CSL *copy* originally planned should lead with the habit/nudge angle rather than the original framing, per real-world feedback that the original angle underperformed with a real test audience. Do not treat old India CSL copy drafts as final.

---

## 19. Current Phase — Phase 16: Reading Habit Pivot

All items are net-new, motivated by §0.1.

**This section is the authoritative list of *what* Phase 16 contains. `Tasks.md` tracks *where
each item stands*** — status, blockers, per-task steps, the decisions log and the open-questions
table. Completed detail and resolved device findings are in `Tasks-archive.md`. Keep the three
consistent, and do not grow status narrative here: that is `Tasks.md`'s job.

| Task | What it is | § | Status |
|---|---|---|---|
| **16.0a** | API 36 target bump + the toolchain upgrade it forced | 3.2 | ✅ 1.4.5 / 32 |
| **16.0b** | Play Billing 7.1.1 → 9.1.0 | 3.1 | ✅ 1.4.5 / 32 |
| **16.1** | Subscription IAP (`flowread_plus`) alongside the repriced lifetime product | 4 | ✅ code complete; device test, Hindi and store/privacy copy outstanding |
| **16.2** | Habit interception — the pivot mechanic | 9 | ✅ **code complete and device-verified** (checklist 1–16 passed 2026-11-02 on 1.5.3 / 41, R8 active); not promoted |
| **16.3** | Onboarding redesign onto the habit pitch | 10 | ✅ code complete; device run and Hindi outstanding |
| **16.4** | Monthly curated book drops | 4, 13 | ⬜ needs Q4 (count; bundled vs remote catalog) |
| **16.5** | Opt-in leaderboard & badges | 14 | ⬜ needs Q5 (backend approach) |
| **16.6** | Share stats card | 15 | ✅ code complete, on Internal testing; device test of the native share path + PDF cover outstanding |
| **16.7** | Offline-triggered reading notification | 11 | ✅ 1.4.7, device-verified; Q6 copy outstanding |
| **16.8** | Home screen widget | 12 | ⬜ **next engineering task**; needs Q7 (classic vs Glance) |
| **16.9** | Home screen reorder (in-progress books first) | — | ✅ 1.4.7 |
| **16.12** | Page-mode pagination rewrite; restores §9.5's nudge entry | 5.1 | ✅ code complete; device run outstanding |
| **16.13** | Paragraph structure end to end; Page mode becomes the default engine | 6.1 | ✅ code complete; device run outstanding |
| **16.14** | Chapter detection is wrong on every file | 6.2 | ✅ code complete; device run owed |
| **16.15** | Chapter headings styled as headings in Page mode | 5.1 | ✅ code complete; device run owed |
| **16.16** | Free Books titles use their catalogue cover on the share card | 15 | ✅ code complete; device run owed |
| **16.17** | Reaching the last page in Page mode marks the book read | 5.2 | ✅ code complete; device run owed |
| **16.18** | Reading plans — light / medium / hard, as a daily page target | 4 | ⬜ added 2026-11-17 |
| **16.19** | Streak freeze | — | ⬜ added 2026-11-17; *when it is granted* is the open design |
| **16.20** | Reclaim a lost streak by reading more | — | ⬜ added 2026-11-17 |
| **16.21** | Nudge opened the wrong book; three ways the gate miscounted a page | 9.2, 9.5 | ✅ code complete; device run owed |
| **16.22** | Reading stats — furthest point, measured WPM, active duration | 20 | ✅ code complete; device run owed |
| **16.23** | Reader profile + peer trigger choice in onboarding; daily-cap disclosure on the nudge | 10.3 | ✅ code complete; device run and Hindi owed |
| **16.24** | Rotating feature-discovery tips on home and the nudge unlock | 23 | ✅ code complete; device run and Hindi owed |
| **16.25** | Paywall placement — a deliberate purchase path, and three gates that said nothing | 24 | ✅ code complete; device run and Hindi owed |
| **16.26** | Debug-only "simulate the free tier" flag, so 16.25 can be tested on device | 25 | ✅ code complete; device run owed |
| **16.27** | Variable reward on the unlock — rotating copy, a measured count line, milestone tier | 26 | ✅ code complete; device run and Hindi owed |
| **16.28** | Share moments — card-first sheet, completion prompt at the moment, recap windows | 15 | ✅ code complete; device run and Hindi owed |
| **16.29** | Highlights & notes — the Hooked *investment* phase | 27 | ⬜ **noted only**, added 2026-11-20; not scoped |
| **16.30** | Engine order — Page first, RSVP second | 5 | ✅ code complete; device run owed |
| **16.10** | Store listing rewrite onto the habit framing | 0.1 | ⬜ **next product task**; now the main listing, not just the India CSL |
| **H3** | Notifications failed silently without exact-alarm permission | 1.5 | ✅ 1.4.7 |
| **H4** | Pro purchase failed with a generic error | 1.5 | ✅ verified on a Play build; revenue blocker closed |
| **R8** | DEX optimization / obfuscation | — | ✅ done locally (1% → 93%); Play-side figure unconfirmed |

**Two notes that outlived their tasks and still constrain work:**

- **H4's real defect was the error taxonomy**, not the symptom: every non-OK
  `BillingResponseCode` collapsed into one string, so a customer who *owned* Pro was told their
  purchase failed. 16.1 is built on the taxonomy that replaced it — keep it.
- **H3's original diagnosis was wrong.** Capacitor 8's LocalNotifications plugin already degrades
  exact → inexact on its own, so `SCHEDULE_EXACT_ALARM` was *removed* rather than requested.
  Don't re-add it.

### Open items requiring product-owner input during Phase 16
- ~~Exact nudge default thresholds~~ — **resolved 2026-09-20: 15 min / 2 pages. See 9.2.**
- ~~Subscription pricing~~ — **resolved 2026-10-30; 16.1 shipped 2026-11-01. See Section 4.**
- ~~Monthly book-drop count and catalog-update mechanism~~ — **resolved 2026-11-03, mechanic
  revised 2026-11-17: ten choices, one claimed, subscribers only. See Section 4 and Task 16.4.**
- **Streak freeze — when is it granted, and is it a subscription perk?** (Task 16.19.) §4's value
  stack is closed, so adding it there is a decision rather than an assumption. Whatever the
  answer, a freeze is never purchasable on its own: sold in the moment of losing a streak it is a
  pressure sale against an anxiety the app created (§1.3).
- **Reading-plan page targets** — 2 / 10 / 20 is the owner's sketch, not signed off (Task 16.18).
- Leaderboard backend approach
- ~~Whether `AccessibilityService` escalation is ever pursued~~ — **resolved 2026-09-20: yes, signed off. See 9.4a.**
- ~~Whether the nudge permission ask is inline in onboarding or deferred~~ — **resolved 2026-11-01: inline, after the user has named an app. See 10.2.**
- Exact copy/tone for the offline-triggered notification (Section 11)
- **Hindi copy sign-off for the Task 16.1 and 16.3 strings** (subscription paywall, onboarding) — drafted 2026-11-01 rather than left as key names, since `i18n.js` has no English fallback and a missing key renders the raw key to a Hindi user. Owner-written replacements welcome, same standing as Q10.
- Widget implementation approach — classic AppWidgetProvider vs. Jetpack Glance (Section 12)


## 20. Reading Stats — What a Session Records (added 2026-11-18)

One recorder, `_flushSessionIfActive()` in `views/reader.js`, writing `{ date, wordsRead,
durationMs, wpm, fileId }`. It was built around RSVP's play/pause, and all three numbers were wrong
once Page mode became the default engine (§19 task 16.13) — because Page mode has no pause: it
starts the session on init (`page.js`) and nothing stops it until the view is left.

1. **Words read is the furthest point reached, not the point the reader stopped on.** It was
   end-minus-start, so paging back subtracted what had been read, and a backward jump past the
   opening position (the "first page" button, a §7 bridge round-trip, the seek box) clamped to zero
   and fell under the 10-word floor — discarding the session outright. Five pages read, then a look
   at something earlier, and nothing was recorded: no words, no time, **no streak day**. The
   furthest point is tracked from `_syncReaderPosition`, the seam every engine already calls.
2. **Duration is time spent moving through the book**, counted per gap between position changes up
   to a 3-minute cap, not wall clock from open to close. A phone put down with Page mode open
   otherwise banked the whole absence as reading time.
3. **WPM is measured** (`wordsRead / durationMs`), not stamped from the slider. It was
   `AppState.wpm`, so the dashboard's "avg WPM" was an average of a *slider position* — and in Page
   mode, where the WPM bar is hidden, it recorded whatever the slider was last left at. An
   impossible implied rate stores `0`, which `last7DaysAvgWpm` already filters, so a forward jump
   cannot own the average.

**Duration and WPM must keep using the same figure**, or `wpm × time ≠ words`. **Sessions recorded
before this hold slider-setting WPM values**, so the 7-day average is a blend until they age out.

**A forward seek still credits the distance jumped as words read** — pre-existing, and "furthest
reached" preserves it. The *rate* is dropped but the word count is not. Separating traversal from
jumps properly means doing it at the engine level.

---

## 21. Code Rules

### Architecture
Vanilla JS only. No frameworks, no build step. No external runtime dependencies beyond pdf.js, mammoth.js, and Capacitor plugins listed in Section 2. No npm utility packages. No CSS frameworks.

### Storage
Never localStorage for purchase/subscription state — always Capacitor Preferences. localStorage fine for: position, WPM, theme, UI state, nudge target-app list, nudge thresholds. All keys prefixed `fr_`.

### Performance
No layout thrashing during playback; word stage must repaint at 600+ WPM. Lazy-render PDF canvas pages. `requestAnimationFrame` for scroll/page-transition animation. Build spans once, manipulate classes during playback. **Nudge detection must be battery-conscious** — no tight polling loops, no unnecessary wake locks outside active reading views. **Widget updates must be event-driven** (pushed on position-save), not polled.

### UX
Reading position is sacred — every navigation calls `savePosition()`. Never more than one modal at a time. Always show loading state for operations over 200ms. Never show raw exception text to user. **Nudge screens must always show the escape hatch (Section 9.1)** — this is a product/legal rule, not a style preference; do not let any future task override it without an explicit logged product-owner decision.

### Style
Functions: verbs. State: nouns. Files single-purpose. Comments explain *why* not *what*.

### When to stop and ask
Before uploading any release build, run §25's check. Before any new dependency. Before changing palette or typography. Before adding any new file format. Before changing pricing (including the undetermined subscription price). Before adding features not listed here. Before escalating nudge detection to `AccessibilityService`. Before sourcing any Free Books/book-drop content from anything other than the verified-legal sources in Section 13.2. Before finalizing the onboarding permission-flow design (Section 10.2) without product-owner review.

---

## 22. Project Status

- **Current phase:** Phase 16 — Reading Habit Pivot (§19). Day-to-day tracking in `Tasks.md`;
  completed detail in `Tasks-archive.md`.
- **The pivot is released.** **1.5.4 / versionCode 42 went to production on 2026-11-02** at a
  **full 100% rollout from day one** (owner, corrected 2026-12-01 — the 20% staged rollout this
  section recorded never happened, here or on any later release), clearing the backlog of builds
  33–42 that had sat in Internal testing since September. The privacy policy is rewritten, version-controlled as `privacy_policy.html`
  and published; the listing text describes the subscription and the habit framing.
  **Verify against actual Play Console state before assuming current.**
- **Latest build:** **1.5.6 / versionCode 44** (2026-11-17) — 1.5.5's six reading changes plus
  the analytics receiver. **This is the first build in which §9.6's pings actually send**:
  `ENDPOINT` is filled, so installing it starts collecting. **Two things are owed before it is
  promoted, and both are compliance rather than engineering:** re-file Play Data safety as
  *Optional* (the standing filing says collection is required, which stopped being true when the
  opt-out shipped), and re-publish the amended `privacy_policy.html` to its hosted URL — the live
  policy's event list is now incomplete, and committing the file does not publish it.
- **Previous build:** **1.5.5 / versionCode 43** (2026-11-16), carrying the eight commits that
  landed after the release: the Page-mode pagination rewrite (16.12), paragraph structure end to
  end with **Page mode as the default engine** (16.13), chapter detection (16.14), styled
  headings (16.15), catalogue covers on the share card (16.16), last-page completion (16.17), and
  the catalogue's growth to 150 books (16.4 Phase B).
- **This is the build to watch, because Page mode stopped being optional.** 16.13 made it the
  default engine, so every reader now lands in the surface those six commits rewrote, and §9.5
  already sent every nudged read there. Two of the changes also touch state that outlives a
  session: the persisted layout grid went **v2 → v3**, so every existing book re-measures once on
  upgrade, and the position-save path (`_savePos`) is what decides whether a book counts as
  **read** — a defect there moves books into the library's Read section and fires §15's
  completion milestone. **Device-verify both before advancing the rollout.**
- **Still owed on the listing:** 8 screenshots and the 1024×500 feature graphic (Task 16.10).
  Never a release gate — stale screenshots cost installs, they do not make the listing false —
  and they can only honestly be captured from the build being shipped, which is why they follow
  a build rather than precede one.
- **Unreleased work on top of 1.5.6 / 44** (branches `nudge-book-selection-fix`,
  `reader-type-preset`, `feature-discovery-tips` and `paywall-placements`, 2026-11-18/20): tasks
  16.21–16.26. Two of these touch things a device run
  should look at directly — the nudge gate's page counting, where a backward swipe used to unlock
  the app outright, and the reading-session recorder, where a backward jump used to discard a
  session's streak day. The onboarding additions also need the Hindi checked on a narrow screen.
- **16.4 shipped end to end and the drops are live** (owner, 2026-12-01) — Phase C's remote
  catalogue and Phase D's drops went out in 1.5.9/1.5.10 and the monthly cadence is running.
  **This section used to say the drops close §4's gap. They did not**, because the 2026-11-24
  decision moved them to both paid tiers, so the subscription gained nothing exclusive by their
  shipping. See §4's amended gap note.
- **Immediate priority:** give the subscription a genuinely recurring exclusive, and add a price
  rung under ₹2,999. **16.8 (home screen widget) is deferred by the owner** until the app has
  traction; **16.5 (leaderboard)** still needs Q5 and a backend.
- **Toolchain:** targetSdk 36, minSdk 24 (7.0, raised from 5.1 in 1.4.5 — dropped ~1,641 device
  models), Capacitor 8.5.2, Billing 9.1.0, `@capacitor/network` 8.0.1, `@capacitor/share` 8.0.2.
  **JDK 21 and Node ≥22 required** — read §3.3 before building on a new machine.
- **Target platforms:** Android first. iOS store setup not started, and no iOS path is planned for
  the nudge system or the widget.
- **Target launch of pivot:** done — 2026-11-02, 1.5.4 / 42, at 100% rollout.
- **Distribution context (for product decisions, not implementation):** the product is in a
  **distribution** bottleneck, not a retention or monetization one. That is why the share card
  (§15) is prioritized partly for reach, and why Phase 16 favours mechanics with plausible
  organic spread alongside pure retention plays.

---

## 23. Feature Discovery — Rotating Tips (added 2026-11-20)

Most of what this app does has no surface that teaches it. Onboarding leads with the habit pitch
and ends in the Free Books library (§10.1), which is right, and the consequence is that a user can
read for weeks without learning that their own PDFs work, that long-pressing a word looks it up, or
that a PDF can be read against its original pages (§7). None of those justifies a permanent place
in the UI, and the reason to fix it here rather than with a help screen is that nobody opens a help
screen.

`features/tips.js` owns a pool, which tip comes next, and the bookkeeping that stops one outliving
its usefulness. Two surfaces draw from it, and the split between them is the design:

| Surface | Shows | Tappable |
|---|---|---|
| Nudge unlock modal (`features/nudge.js`) | after every completed nudge-read | no — inert text |
| Home strip (`views/upload.js`) | one a day, the same one all day | yes, when the tip has a destination |

**Three rules, and they are the whole design:**

1. **Nothing goes on the nudge screen itself.** That screen has two actions and they are
   deliberate peers — Start reading, and the escape hatch §9.1 and §21 make a product rule rather
   than a style preference. A third thing to read, and worse a third thing to tap, makes the
   escape hatch one of three, which is how a nudge starts reading as a wall. **The unlock modal is
   the nudge path's slot**: the threshold is already met, so nothing is withheld and nothing is
   interrupted, and the user has just succeeded — which is when a "you can also…" is welcome
   rather than noise. It also needs no throttle of its own, because a completed nudge-read is rare
   and earned. This was weighed and rejected rather than overlooked; re-adding it needs a logged
   decision.
2. **Relevance is a gate, and it is not the same thing as a cap.** A tip's `when()` asks whether
   *this user* has any use for it — the import tip disappears the moment a non-catalogue book is
   in the library, the bridge tip only appears when the last book opened was a PDF, the scan tip
   only reaches someone who has OCR at all. Separately, **every tip is spent after three shows**,
   acted on or not, because a tip that keeps arriving after being understood and declined is the
   nagging §1.6 rules out. Capability tips also retire the first time the user does the thing,
   which is what `TipsFeature.markDone()` is for — called from the feature itself
   (`dictionary.js`, `bridge.js`), not from the strip.
3. **Tappable only where nothing else is pending.** On the home strip a tap does the thing the
   sentence describes, which is what closes the loop — "open your own PDF" sits one row above the
   PDF card. In the unlock modal it is inert text: that modal exists for the choice between the
   book and the app the user just earned, and navigating off it would discard what they read for.

**Three further constraints that are easy to lose:**

- **A tip is never truncated** (owner, 2026-11-20). Not on the strip, not in the modal. A Hindi tip
  is routinely longer than its English twin, half a sentence with an ellipsis teaches nothing, and
  a slot whose whole job is to explain something cannot clip the explanation. Both surfaces wrap to
  as many lines as the sentence needs.
- **A tip must never teach a locked feature.** DOCX/TXT import and Scan are Pro (§4), so the
  import tip names PDF, which is free, and the scan tip is gated on Pro. The **`url` tip**
  (added 2026-11-20) is gated the same way: `_handleShareUrl()` and the home URL card both go
  through `hasProAccess()`. It covers the least discoverable thing the app does — **that FlowRead
  appears in the browser's own share sheet**. Nothing in FlowRead says so and nothing in the
  browser explains what sharing to a reading app would do, so without a tip it is found by
  accident or not at all. Its `go` focuses the URL card, since no tap inside the app can open
  another app's share menu, and `share-handler.js` calls `markDone('url')` on a real shared link —
  the feature retiring its own tip, as `dictionary.js` and `bridge.js` do. A tip for something the
  user cannot do is an advert, and this slot is not an advert — §4 rules out in-app advertising
  outright. **This is the rule that found the dictionary bug** below: a tip that cannot be acted on
  is the symptom, and the gate behind it is usually the defect.
- **Rotation is round-robin from a stored cursor, not random.** Random is correct for the nudge's
  six interchangeable subtitles and wrong for a dozen distinct tips: it repeats one three times
  before another is seen, and a tip nobody sees is a feature nobody learns. One tip per calendar
  day on the strip, the same one all day — picking per render reshuffles it every time the user
  backs out of a reader, which reads as a glitch and spends the show cap in an afternoon.

**No analytics event.** `tip_shown` is not in §9.6's allowlist and was deliberately not added: the
list is closed so that a caller cannot quietly widen what is collected, and retirement-on-action
already shows up in the existing events (`import_completed`, `book_opened`). Adding one is a
product decision, not an implementation detail.

**The dictionary is now free in code, as §4 has always said** (owner, 2026-11-20). Writing the
dictionary tip surfaced that `DictionaryFeature.showDictionaryModal()` gated the lookup on
`AppState.isPro` and sent every free user to a paywall, while §4 lists the dictionary under the
free tier — a contradiction that had been shipping unnoticed because nothing in the UI advertised
the feature to the users it was being withheld from. **The gate was the bug, not the table**: it is
removed, `_showProGate` is gone, and the limitations copy no longer says "Pro tier dictionary" in
either language (§1.5). The online-lookup fallback that gate offered is still reachable from the
dictionary modal's own button and from the word-tap setting.

---

## 24. Paywall Placement (added 2026-11-20)

One modal — `showPaywall()` in `features/purchase.js` — lifetime row first and preselected (§1.3).
`showOcrPaywall()` is an alias for it, since §4 folded OCR into the lifetime product. Every call
site passes a `source`, which `paywall_shown` carries (§9.6), so placements are rankable against
`pro_purchased` rather than argued about.

**The stance (owner, 2026-11-20): show what Pro adds without apology, but never unnecessarily and
never repeatedly.** The test for a placement is whether the user is, at that moment, looking at the
thing they would be buying. If they are, naming the price is service. If they are not, it is an
advert, and §4 rules those out.

### Where it fires

| Trigger | `source` |
|---|---|
| URL reader card · DOCX import · TXT import | `url-reader` · `docx-import` · `txt-import` |
| Scan/camera import · scanned-PDF modal · legacy-encoding banner | `image-scan` · `scanned-pdf` |
| A URL shared in from another app | `share` |
| 2nd nudge app on the free plan | `nudge-apps` |
| A locked font or theme chip in Settings | `font` · `theme` |
| The device-sync sheet's non-PDF note | `device-sync` |
| The dashboard preview's lock card | `dashboard` |
| **Settings → Unlock FlowRead** | `settings` |

`source` is a free-text dimension in both `analytics-ping.js` and the Worker, so a new placement
needs no allowlist change — but it must stay a *feature* name. §9.6's third receiver rule holds:
no dimension may ever carry a package name.

**The last row is the only non-reactive placement, and it is the one that was missing.** Every
other one fires because the user hit a wall; until 2026-11-20 there was no way to *decide* to pay —
Settings offered Restore purchases and nothing else, which to a non-purchaser reads as a dead end.
§1.3 requires the lifetime option stay "prominently offered and genuinely purchasable", and it can
be neither if the only route to it is by accident. Shown only to a user who has not paid, on a
screen they navigated to themselves. **Not on home, not a banner, nothing that follows them.**

**It is one button — "Unlock the full power of FlowRead" — and nothing else** (owner,
2026-11-20). It first shipped with a heading, a line of benefits and a price note; all three say
what the paywall modal says one tap later, so they were length on a screen that is already long.
The rule to keep: **a purchase entry point names itself and gets out of the way. The pitch belongs
in the paywall, once.** Repeating it on the way in is the nagging §1.6 rules out as much as
repetition over time is.

### Two rules that produced the rest of this work

1. **A locked control must do something when tapped.** A `disabled` lock icon is a silent failure
   (§1.5) *and* the best-timed paywall in the app discarded — the user has just pointed at exactly
   what they would be buying. Settings' font and theme chips were `disabled`; they are now
   tappable, still refuse to apply, and open the paywall. The device-sync sheet's "DOCX and TXT
   require Pro" was inert text under a list of the user's own unopenable files; it is a button.
   **Any future Pro gate inherits this**: mark it, let it be tapped, say what it costs. The §23
   dictionary gate is the counter-example worth remembering — a gate nothing advertised, which is
   how it survived three months of contradicting §4.
2. **A gated screen should show itself before it asks.** The dashboard answered a tap with a modal,
   so nobody ever saw what they would be buying. It now opens for real with the user's **own**
   top-line figures and one card in place of the charts naming what Pro adds — "show value first",
   the same reasoning §10.1 applies to onboarding. **Nothing may be fabricated**: a preview with
   invented numbers would be the silent lie §1.5 forbids, which is why the KPI tiles are the real
   ones and the withheld parts are *named* rather than blurred. `paywall_shown` therefore fires
   when the user taps the card's button, not on arriving, so the event keeps meaning "was offered a
   price" rather than "opened a screen". The share button stays on the preview: §15 made it free
   for everyone deliberately, and the dashboard being Pro is exactly why it also lives on home.

### Where a paywall must not go

- **The nudge screen and the unlock modal** (§9.1, §23). A sales pitch at an interception is the
  dark pattern §1.3 forbids, and the escape hatch may never share a screen with a price. The §23
  tip slot is not a loophole in this: a tip names a feature, never a price.
- **Book completion and streak milestones.** The emotional peak, and §15 already owns it with the
  share prompt — which is the distribution play in a product §22 describes as distribution-bound.
  Do not trade a share for a paywall impression.
- **The Free Books library.** §4 gives the whole catalogue away. The monthly drops are the
  subscription's content and they are unbuilt.
- **Reading itself** — the engines, Page mode, the bridge, the dictionary (free in code since
  2026-11-20, §23), own-PDF import. Free by §4, and not to be gated later.

### Sequencing

New placements come from `paywall_shown` data, not from guesses. The eight pre-existing sources
plus the four added here are enough to rank; anything further waits for the numbers. One caution
that is not optional: §4 records that the **subscription currently carries no recurring value**
until the drops ship, so every new surface sells that harder. New copy leads with the one-time
purchase, as the modal already does.

---

## 25. The Debug Flag — and the Release Check It Needs (added 2026-11-20)

**Settings → Debug → "Simulate the free tier"** makes every entitlement gate answer *free*, so
§24's free-tier surfaces — the Unlock section, the locked appearance chips, the device-sync note,
the dashboard preview — can be checked on a device whose Google account owns `pro_lifetime`.
Without it they cannot be: `refreshEntitlements()` queries Play on every launch and a one-time
purchase is owned by that account forever, so clearing app storage re-grants Pro a second after
boot. Testing on a desktop browser, a second account, or a refunded order were all considered and
ruled out by the owner.

### The release check

**Before building any release: confirm the Debug section is absent from Settings.** If it is
visible, that build is debuggable and must not be uploaded — for reasons that have nothing to do
with this flag.

**That check is the backstop, not the mechanism.** A release checklist is the weakest guarantee
available, and this project has already been burned by one: §3 records a dated compliance item
sitting in this document until after its deadline, which blocked every release for six weeks. So
the flag is made *structurally* unshippable instead, two ways over:

1. **The row cannot render in a release build.** `window.Capacitor.DEBUG` is injected by Capacitor
   from the app's `FLAG_DEBUGGABLE` before `index.html` loads (`JSExport.getGlobalJS`), and
   `minifyEnabled true` means a release build is not debuggable. `isDebugBuild()` reads it, the
   Settings section is gated on it, and `setDebugForcedFree()` refuses to write without it.
   Nothing native was added for this — the value is already there.
2. **The flag is inert in release even if the key is set.** `debugForcedFree()` checks the build
   before the key, so a `fr_debug_force_free` that survives into production does nothing.
3. And Play refuses an upload marked `android:debuggable="true"` regardless.

### Two properties that must not be weakened

- **It can only withhold, never grant.** Every gate returns `false` under the flag; nothing reads
  it to turn anything *on*. The worst case if it ever escaped is a paying user whose features are
  hidden — visible and instantly reversible — rather than a free unlock. **A "simulate Pro" toggle
  would be an unlock vector and must not be added**; a developer's own purchase supplies that half
  of the matrix, which is the whole reason this direction was chosen.
- **The key lives in `localStorage`, not Capacitor Preferences.** §21 forbids localStorage for
  *purchase state*; this is not purchase state but a dev-only lens that cannot carry an
  entitlement. In Preferences it would survive an app-data clear and be harder to be rid of. Do not
  "correct" it.

**`hasOcrAccess()` checks the flag before the `ocr_vision` purchase**, or a legacy add-on owner
would keep OCR while simulating free — and OCR is one of the gates §24 asks to be testable.
`refreshEntitlements()` still writes the real stored entitlements while the flag is on, because
they are true: the flag is a lens, not a revocation. It resets the in-memory flags afterwards,
since `hasProAccess()` short-circuits before reaching `hasSubscription()` and cannot correct them
itself.

**A debug build is not a release rehearsal.** R8 is off (`minifyEnabled` applies to `release`
only), so anything verified this way still needs a pass on a release build — which is why 16.2's
checklist was deliberately run against 1.5.3 / 41 with R8 active. Debug and release also share
`applicationId com.flowread.app` with different signing keys, so swapping between them requires an
uninstall, which wipes the library, reading positions and streak. The purchase comes back by
itself; the reading history does not.

## 26. The Unlock Celebration — Variable Reward (added 2026-11-20)

The unlock modal is the only moment in this product where the user has unambiguously done the
thing it exists for: they were on their way into Instagram and they read instead. It said the same
two sentences every time, which is how a reward becomes wallpaper. `features/celebration.js` owns
the pools, the counters and the tier decision; `features/nudge.js` still draws the modal, as it
does the §23 tip line.

**The mechanic is variable *magnitude*, not variable decoration** — this is the whole design, and
rotating copy alone would not have been it. If every unlock celebrates equally hard the user
calibrates to it inside a week however many skins it has. So the great majority of unlocks are
quiet (a rotating line, the credit, the count) and a small minority are genuinely bigger, carrying
a real milestone and the only animation this feature ever draws.

**What makes that honest rather than a dice roll:** milestones fire on measured thresholds the
user actually crossed — 1, 5, 10, 25, 50, 100, 250 nudge-reads, and day runs of 3, 7, 14, 30 —
each **once ever**. Unpredictable to the user, deterministic in the code. The sticky grant is the
same reasoning §9.6 gives for `book_finished`: the question is whether this user ever reached ten,
not how many times a counter passed through it. A day run beats a count when both cross on the
same read, because a run cannot be caught up on; the count milestone is left unspent for the next
one rather than stacked, since two celebrations in one modal is one too many.

**The modal is four lines, and the split between them is the design.** A rotating title, a
rotating plain-language sentence carrying the benefit, one small DM Mono **receipt** carrying every
figure, and the rotating count line. The first version put the figures *in* the sentence — pages,
minutes, clock, fresh minutes — and the owner's reading of it was immediate and correct: five
variants of a number-dump is still a number-dump, because the numbers are the shape of the
sentence and the wording around them is noise. So the figures moved to a receipt, which §2 already
has a face for. **§9.2 asks for the reset to be visible, never for it to be the headline**, and
pulling the numbers out is what lets the sentence rotate *perceptibly*. Do not put them back.

**Five rules on it:**

1. **Nothing may be invented.** §24's bar on fabricated figures applies to a celebration as much
   as to the dashboard preview. *"You saved 15 minutes of scrolling"* is unmeasurable — nothing
   knows what the user would have scrolled — and therefore unsayable, however motivating it reads.
   What **is** measured is how many times they chose the book, so that is the line: *"that's 4
   times this week you've picked the book first."* **"Invested", never "saved".**
2. **Counters are derived from an append-only list, never stored beside it.** `fr_nudge_reads` is
   dates; total, week and day run are computed. Same discipline as `computeStreak()` and for the
   same reason — a stored total and a stored list drift, and then the modal is congratulating the
   user on a number nothing can substantiate. The week is **Monday-to-today, not a rolling seven
   days**, because the copy says "this week" and a rolling window makes that quietly false six days
   out of seven.
3. **The visual stays inside §16**: three variants (bloom, sweep, ring), under a second, ease-out,
   accent palette only, no bounce, one pseudo-element and no extra DOM. Confetti was considered and
   **rejected** — this screen is two taps from the nudge, where the brief is explicitly "calm, not
   alarming", and a party-coloured burst is a different product's voice. Copy rotation is random
   (interchangeable lines, as §9.3's subtitles are); the **visual** is round-robin, which is not an
   inconsistency: a milestone is rare enough that a user may see six in their life, so a random
   pick would plausibly repeat and at that frequency the repeat is the thing they notice.
4. **A pool never repeats its previous pick.** Unseeded random hands out the same line twice
   running about one time in eight, and this module exists because the modal read as a fixed
   string — so the last pick is *excluded*, not merely made unlikely. Remembered in storage rather
   than in memory, because consecutive unlocks are usually separate app sessions, which is exactly
   where an in-memory guard would fail and a repeat would be most visible.
5. **Reduced motion is honoured in both layers** — the JS withholds the variant class and the CSS
   hides the pseudo-element. This is the first rule in the stylesheet to respect the preference;
   anything animated added later should. A milestone still reads as one through its headline and
   colour, which is where the meaning lives.

**Haptics were considered and deliberately left as an empty function with the call site in place**
(owner, 2026-11-20). A haptic is confirmation, not reinforcement: vibration has no perceptible
dynamic range, so it cannot carry the variable-magnitude job this module exists to do, and turning
it on costs `android.permission.VIBRATE` in the merged manifest permanently. Where it would earn
that is as punctuation on the milestone alone. Switching it on is `_haptic()`'s body plus the
manifest line and nothing else moves — **judge it on a device once the milestone visual is real.**

**No analytics event.** `nudge_read_completed` already fires at exactly this moment, and §9.6's
allowlist stays closed. `CelebrationFeature.stats()` is exposed for the dashboard and for §15's
future "time reclaimed" line, which these are the only honest figures for.

---

## 27. Highlights & Notes — the Investment Phase (noted 2026-11-20, not built)

§26 gave the habit loop its variable reward. This is the fourth phase of the same model: the user
puts something *in*, which makes the app better for them than it was yesterday and loads the next
trigger by itself. **Nothing here is scoped or signed off** — it is written down so the reasoning is
not re-derived later.

**Why this investment rather than another.** Several candidates are already on the board and are
investments in the Hooked sense — the nudge app list (§9), reading plans (16.18), a streak freeze
(16.19). Highlights are the strongest because they are the only one that creates **content the user
made**: it accrues, it is theirs, and it exists nowhere else. It is also the only one that makes a
*finished* book worth reopening, and §5.2 currently treats finishing as the end of a book's life.

**Two mechanisms, not one, and the engines force the split:**
1. **A highlight is a text selection**, so it needs text on screen: Page, Focus Bold, Scroll, and
   the §7 Normal view. The owner's guess was right.
2. **A note or bookmark is a position**, so it works everywhere — RSVP and Chunk included. One tap
   to mark the spot, because there is no selection to make when one word is on screen. Offering
   highlights in RSVP would be the silent failure §1.5 forbids; offering *nothing* there is worse,
   since RSVP is where a reader moves fastest and is most likely to pass something they wanted.

**The interaction problem to settle first.** Long-press is already taken: `word-tap.js` binds it for
the dictionary, and §23 made the dictionary free precisely so it would get used. Native text
selection and the word-tap gesture cannot both own the same press. The feature hinges on this and it
should be decided before any UI is drawn.

**Where it is shown — three places, each for a different reason:**
- **In the reader**, as a list reachable from the chrome, because a highlight's value is jumping
  back to it. Each entry stores a word index, so it rides the position system every engine already
  shares (§5) and needs no new seam.
- **On the library row**, as a count. This is the part that cannot be skipped: an investment that is
  not *visible* is not felt, and a highlight the user cannot watch accumulating is a note in a
  drawer.
- **Free, never Pro.** §24 puts reading itself on the never-gate list and a highlight is reading.
  Gating it later would be the dictionary mistake over again — a contradiction with §4 that shipped
  for three months unnoticed.

**Discoverability is §23's job, not a help screen.** A tip, `when()` gated on having read enough to
have wanted one, retiring through `markDone()` the first time a highlight is made.

**What would close the loop, and the care it needs.** A highlight is the one thing in this app that
gives a notification something true and specific to say, which is also exactly how it becomes
nagging. §11's discipline applies, and "revisit your highlights" must never fire on a book the user
touched an hour ago.

---

## 28. International Expansion — the reasoning behind contract §28 (2026-12-10)

> **Numbering note:** from §24 onward this file's section numbers run one behind the contract's
> (this file's §24 is the contract's §23, its §27 the contract's §26). This section is keyed to the
> contract's **§28 by name, not by position** — it is the newest section in both files.

### 28.1 Why the comparison set is friction apps, not readers

FlowRead is a reading-habit app (§0.1), so the question "what may we charge" is answered by what a
user pays to stop doomscrolling, not by what they pay to read faster. The speed-reading set prices
low and erratically — Spreeder's lifetime is reported at about $67 but two sources read the same
figure as monthly, which is itself a sign of how thin that market's data is. The friction set is
consistent, and it is expensive.

**Researched 2026-12-10, from third-party comparison sites rather than official pricing pages.**
That caveat is load-bearing: these sites disagree with each other by 2× on Opal and by 60% on
Unpluq, and several are affiliate-funded. **Verify each competitor's own store listing before
filing a price in Play Console.** Figures as reported:

| App | Monthly | Annual | Lifetime | Free tier |
|---|---|---|---|---|
| Opal | — (one outlier says $9.99) | **$99.99** (outlier: $59.99) | $399 | blocking + basic timers |
| Clearspace | $6.99 | $44.99–$49.99 | — | 1 app |
| Unpluq | $6.99 | $59.99 | — | 2 apps; hardware tag sold separately |
| Jomo | $5.99 | $29.99 | $99.99 | 1 session; strict mode is paid |
| one sec | $6.99 | **$17.99–$19.99** | $99.99 | 1 app |
| StayFree | — | ~$20 (varies by region) | — | generous |
| ScreenZen | — | — | — | **free, and stays free** |
| Readwise Reader | $9.99 | — | — | none, 30-day trial |

Three readings of that table drove the decision:

1. **The band is $30–100/year and nobody owns the lifetime slot.** Jomo's $99.99 lifetime is the
   only one, and it is priced against a $29.99 annual, which makes it a poor deal rather than an
   offer. FlowRead's §3 position — pay once, own it, nothing leaves the device — is unclaimed in
   this category.
2. **₹149/mo is $1.70, which reads as broken rather than cheap.** In a category whose free tier is
   "one app" and whose paid tier is $5–7/mo, the India price would be taken as a signal about the
   app, not about the market.
3. **The free floor is real.** ScreenZen is genuinely free and StayFree is nearly so, so the free
   tier cannot be thin. §3's "the free tier stays genuinely generous" is a competitive requirement
   abroad, not only a principle.

**The ladder, per market.** US at `$4.99 / $29.99 / $69.99` and everything else scaled to local
psychological price points, not converted:

| Market | Monthly | Annual | Lifetime | |
|---|---|---|---|---|
| US | $4.99 | $29.99 | $69.99 | **file** |
| Canada | C$6.99 | C$39.99 | C$94.99 | **file** |
| Australia | A$7.99 | A$44.99 | A$104.99 | **file** |
| New Zealand | NZ$8.49 | NZ$47.99 | NZ$109.99 | **file** |
| India | ₹149 | ₹999 | ₹2,999 — unchanged | **leave alone** |
| ~~UK~~ | ~~£3.99~~ | ~~£24.99~~ | ~~£54.99~~ | ⛔ **do not file** |
| ~~Ireland (€)~~ | ~~€4.99~~ | ~~€29.99~~ | ~~€69.99~~ | ⛔ **do not file** |

**⛔ The UK and Ireland rows are dead, and the danger is that they still read as a plan.** 17.2
declared the account **non-trader** on 2026-12-16, which is only available to a developer that does
not distribute in the EEA or the UK (contract §28.1, §28.3 rule 4). Filing a GBP or EUR price is
harmless on its own; **enabling either country is what makes the declaration false**, and in Play
Console setting a price and ticking availability are the same screen. The rows are kept struck
through rather than deleted so that nobody re-derives them from scratch and thinks they are new —
they are costed and correct, and they become live the day a trader declaration with an address
behind it does.

Tier 2, for when it is scheduled and not before: Switzerland CHF 4.90 / 29.90 / 69.90 · Sweden and
Norway 59 / 349 / 799 kr · Denmark 39 / 229 / 529 kr · Singapore S$6.98 / 39.98 / 89.98 · UAE AED
18.99 / 109.99 / 259.99 · Eurozone as Ireland.

**Why annual at exactly half of twelve months, and lifetime at 2.3× annual.** The annual has to be
the obvious choice over monthly, and the lifetime has to be the obvious choice over the annual, or
§1.3's "lifetime is never degraded to push subscriptions" is satisfied on paper while the price
does the pushing. At $69.99 the lifetime undercuts Opal's *yearly* price, which is the line the
listing can make.

**Rejected:** a trial at launch (the generous free tier is the trial, and §1.3's no-hidden-conversion
rule is cheapest to keep when there is nothing to convert); a fourth SKU below lifetime (the annual
is that rung); and any per-market A/B of the ladder, because the measurement would want a geography
dimension in §8.6 and Play Console reports it for free.

### 28.2 Why these four markets

Spend-per-user against localisation debt, and nothing else. US, UK, Canada and Australia are the
highest-spending Google Play markets that need **no new copy** — the English listing exists, the app
is already in English, and Ireland and New Zealand ride along for nothing. Per-country Play ARPU is
not published and the aggregator figures conflict badly (estimates of total Play spend ranged
$46.7B–$65B in the same search), so the ranking here is directional: North America and the
English-speaking Commonwealth are consistently top-quartile, and RevenueCat's regional median
day-60 revenue per install on Play is roughly $0.26 in North America, against a long tail elsewhere.

**Deferred, with reasons, so they are not re-proposed as quick wins:**
- **Japan and South Korea** spend more per user than Tier 1 and are the most tempting mistake here.
  A listing translation does not reach them: the catalogue would need native public-domain content,
  the nudge copy needs a native register, and the competitive set is different. A project.
- **Germany, Netherlands, Nordics, Switzerland, Singapore, UAE** are Tier 2 purely for sequencing —
  they are high-ARPU and English-tolerant, and the only reason they are not in Tier 1 is that one
  market set should prove the ladder before more variables are added.
- **France, Spain, Italy** need localisation for less Play spend than Germany.
- **Brazil, Mexico, Indonesia** are India-like ARPU: more support surface, no price uplift, and the
  §12 catalogue does not serve them either.

**The known ceiling, recorded rather than discovered later:** in Tier 1 the digital-wellbeing buyer
skews iOS, where this category's best-known names live. Android-only means less competition and a
smaller pool at once. iOS is the lever after this phase works, not inside it.

### 28.3 Trader status is the only hard gate, and it is about a home address

Google requires every active developer account to declare trader or non-trader status by
**2027-02-01**, *regardless of where it distributes*; distribution decides only whether non-trader
is a permissible answer. India-only, FlowRead could answer non-trader. **The UK and Ireland remove
that option**, and from **2027-03-01** a trader's name, address, phone and D-U-N-S are shown to
users worldwide — on a personal developer account, that is the owner's home address, published.

So Tier 1 has a prerequisite that is not code and not Play: either a registered business address to
declare, or the UK and Ireland come out of Tier 1. Nothing else in §28 is blocked by it, and
**declaring late is worse than either option** — non-declaration blocks updates and risks removal
globally, which would take India down with it. §2.1's rule about dated compliance items is the one
this project has already paid for once.

### 28.4 Why the site is custom at the root with WordPress in a subdirectory

The funnel pages and the content engine want opposite things. Conversion pages want the app's own
palette, no build step, no plugins and no database; a blog wants an editor. **WordPress at the root
would make every conversion page a theme problem**, and a theme is how a second design system
arrives — §15 exists because the project has one palette and one type scale.

So: custom static at `/`, `/tools/*` and `/read`; WordPress confined to `/blog`. The one shared
artefact is `flowread-tokens.css`, holding §15 verbatim and imported by both. A token file is small
enough to stay honest; two stylesheets are not.

**The tools are the strategic part, not the blog.** Each is a calculator with its own search intent
— screen-time-to-books-per-year, a reading-speed test, how long a book takes at a given WPM — and
each is a page a stranger can be linked to. §1.5 binds them: a calculator whose arithmetic flatters
the user is the same failure as a confident wrong page count, and here it is the first impression.

**Why blog posts are scored offline (2026-12-30).** AIOSEO computes TruSEO in the editor's browser
and stores only the total (`wp_aioseo_posts.seo_score`), so without a local check a post is tuned
by trial and error in wp-admin. Its analysis is the Yoast engine bundled into the plugin's
`dist/Lite/assets/index-*.js`; `scripts/blog-seo-check.mjs` re-implements the same assessments
with the score values read out of that file. The text analysis is approximate, and calibration
against the two live posts put it **1 and 6 points under** AIOSEO (81 vs 82, 82 vs 88), which is
the safe direction for an 80 gate. What moves the number most is cheap and honest: the keyphrase in
the first paragraph, in the meta description, in a third or more of the subheadings, and at the
start of the SEO title, plus one image whose alt text describes it. Shorter sentences are the main
readability cost in this house style. **Nofollow on external citations costs a point and is kept**
for third-party sources. **The trap is the one the reading-speed post already shows:** a phrase
dropped into a sentence for density ("manages average reading speed of 300 words") reads as
written for a machine, which is the opposite of what a stranger landing from search should meet.

**Hostinger and Cloudflare.** The domain for three years is the owner's call and is fine; the
renewal rate is higher than the term rate, which is worth knowing rather than discovering.
Cloudflare takes DNS because §8.6's Worker is already there, and a PHP app on shared hosting is the
only attack surface this project has ever had — minimal plugins, auto-updates, cache in front.

**Two URLs that cannot follow the brand to the new domain:** §12's catalogue path and the
GitHub-hosted privacy policy. Both are compiled into builds that will still be running in years.
This is the same reasoning as §12's `v1/` segment, and it is why a nicer URL is not worth it.

### 28.5 The web reader is a seam, not a second app

`www/` currently calls Capacitor directly, so the honest choices were a platform shim or a fork.
A fork loses on the first §4.1 change: pagination has fifteen rules in the contract and they would
then exist in two places, which is exactly the failure §4.1 rule 4 already warns about for
measurement and rendering inside one engine. One `platform.js` maps storage, wake lock and share to
browser equivalents; the four things the web genuinely cannot do — nudge, OCR, IAP, device sync —
are **absent**, not stubbed, because a stub that looks present is the silent failure §1.5 forbids.

The reader sells nothing on the web. §21 records distribution as the bottleneck, so the web
reader's job is to prove five engines to a stranger in thirty seconds and hand them the Play link.
It also has to say that the nudge — the thing the app is actually about — is Android-only.

### 28.6 EPUB: the easiest format, and the library that would have made it hard

An EPUB is a zip of XHTML. That makes it the **only** format in this project where paragraph
structure is exact, chapter titles are *declared* rather than inferred, and the cover is a real
image — three problems §5 and §14 each spent a long section solving for PDF. The parser is a DOM
walk, which the browser already does.

**Why not `epub.js`.** It needs JSZip beside it and lands around 465 KB minified for a bundle whose
main contribution — a renderer — is thrown away, because FlowRead's five engines render from a word
array. §21's code rules forbid npm utility packages, and this would be the largest dependency in the
app for the part of the job already done. `foliate-js` is lighter but still needs a zip reader, which
is the only piece actually missing.

So the zip reader is vendored: central directory, store and deflate, decompressing through the
platform's own `DecompressionStream('deflate-raw')`. Roughly two hundred lines, no dependency, and
the same file serves Android and the web.

**Two honest failures to build on day one.** Adobe-DRM and Kindle files must be refused **by name**
— a reader that reports a parse error on a bookshop download looks broken rather than lawful — and
fixed-layout EPUBs must say they are unsupported, because a word stream is the premise of every
engine and rendering one anyway produces nonsense the user cannot diagnose.

**Free, with PDF.** Asked as a tier question and answered as a positioning one: outside India, EPUB
is what a book *is*. The Pro gate on DOCX/TXT survives because those are document formats someone
converts into — a distinction a user never has to be told, because they never meet it.

### 28.7 Ratings, and the moment they must not take

Play ratings are per-country, so Tier 1 opens at zero stars with India's rating invisible. In a
category where the listing *is* the rating, that is worth a prompt — and the prompt is dangerous
for one reason: the moments worth asking at are already spoken for.

§14 gives book completion and the 7/30/100-day streaks to the share offer, deliberately, because
§21 says the bottleneck is distribution and a share reaches a non-user where a rating reaches a
ranking. §25 owns the unlock modal, and §22 rule 1 already refused to put a third tappable thing
near §8.1's escape hatch. So the review ask is **sequenced, never substituted**: it fires after the
share offer has resolved, and on the nudge path only after the celebration modal closes on a real
milestone.

The second constraint is that the API is opaque. Play throttles the dialog on a quota it does not
expose, returns no rating and may show nothing; there is no success signal to branch on. That makes
it structurally identical to §8.6's pings — fire-and-forget, never blocking, never retried, nothing
in the UI claiming it happened — and it is why the app keeps its own spent-flag bookkeeping instead
of asking Play whether it asked.

The third is policy and principle agreeing for once: a sentiment gate that routes happy users to
Play and unhappy ones to a feedback form is against Play's rules **and** is the dark pattern §1.3
forbids. Nothing is offered in exchange for a rating.

### 28.8 What this phase does not fix

**§3's gap.** The drops stay in both paid tiers (owner, 2026-12-10), so a $4.99 subscription has no
exclusive against a $69.99 lifetime — the same hole as in India, at a price where a subscriber is
more likely to notice and cancel. The decision is deliberate: lifetime funds the project and must
look like the better buy. What it costs is honesty in copy, and §28.2 pays it by describing the
subscription as instalments rather than as a tier. **It closes only when the subscription gets an
exclusive that is recurring by nature** — nudge scheduling and strict mode are static, badges are
cosmetic, and the drops have been given away. That remains the project's central product question,
and an international launch raises its price rather than answering it.

---

## 29. The contract was cut back to rules (2026-12-17)

`Claude.md` had grown to ~25,000 words and loads into every session, which is a real cost paid on
every task before any work starts. It was cut to ~11,400 by enforcing the split rule the document
already stated: **a constraint that binds future work stays; its reasoning belongs here; status
belongs in `Tasks.md`; a record of an action already taken belongs in `Tasks-archive.md`.**

**What was removed, and where it went:**
- **Incident narratives and measured evidence** — how a rule was got wrong, the percentages and
  book-by-book figures that justified a threshold. The rule survives in one line; the account of it
  is in this file, in the sections of the same number, and in full in the contract as it stood at
  **commit `6defc25`**.
- **The old §21 "Project Status"** — every release, versionCode, verification and sign-off. All of
  it was already in `Tasks.md`, which is checked before any release anyway. What it *taught* was
  kept and is now **§21 "Release rules"**: never reuse a versionCode, verify from the artifact,
  Play's 500-character limit, a publish is recorded against the hosted file, a permissions change
  is a policy change.
- **The old §18 Phase 16 task table** — scope and status, so `Tasks.md`. **§18 is now reserved and
  deliberately empty**, because section numbers are referenced from code comments and from this
  file. **Nothing was renumbered.**

**Two things a future reader must know:**
1. **Where the two documents disagree, the contract wins.** Several sections here predate decisions
   the contract carries: **§9.4a still describes the `AccessibilityService`** that §8.4 replaced in
   1.5.10, **§27 calls highlights "not built"** when §26 shipped them, and **§19 and §22 describe a
   phase and a status that have both moved on**. They are kept as the record of why a decision was
   taken at the time, not as a description of the app.
2. **The cut removed no rule.** It was checked mechanically as well as by reading: every
   backtick-quoted token in the old file — identifier, key, constant, file path, permission — was
   diffed against the new one, and each of the 157 that no longer appear was looked at. The ones
   that were operational rather than narrative were put back (the release permission set,
   `META-INF/encryption.xml`, the files that carry the cache stamp, `index.html`'s script list as
   the web build's mechanism, `privacy_policy.html`, `applicationIdSuffix`). The rest were branch
   names, release-note filenames, morphology examples and measurements — the evidence for rules
   that are still stated.

---

*This document is the contract. Update it before changing direction, not after.*
