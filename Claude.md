# FlowRead — Build Manual for Claude Code

> **Read this whole file before writing code.** It is the contract: the rules that bind future
> work, stated once. It is kept short on purpose — it loads into every session.
>
> **Four documents:**
> - **`CLAUDE.md`** (this file) — the rules. No status, no post-mortems.
> - **`docs/Design-notes.md`** — the long-form *why* behind every rule here: what was tried, what
>   broke, what the field found. **Same section numbers.** Read the matching section there before
>   changing a rule, and before "fixing" one that looks arbitrary — most of them were got wrong
>   once already, and the note says how.
> - **`Tasks.md`** — the live board: what is open, what it waits on, every decision taken.
> - **`Tasks-archive.md`** — completed work and resolved device findings. Nothing in it is current.
>
> **The split rule:** a constraint that binds future work goes here; its reasoning goes in the
> notes; status and per-task detail go in `Tasks.md`; a record of an action already taken goes in
> the archive. **Do not grow narrative in this file** — that is what made it unreadable before.

---

## 0. Identity

**FlowRead** — a reading-habit app for Android. Speed reading (5 engines), a curated free-books
library, and a habit-interception system that gently redirects time in distracting apps toward
reading. Privacy-first: offline reading, no account, files never leave the device.

**Pitch:** build a daily reading habit. FlowRead nudges you to read instead of scroll — pick the
apps that distract you, get a gentle prompt to read first, you're always in control.

**The pivot (notes §0.1).** FlowRead launched as a speed-reading app for PDFs; that had a low
ceiling in the field. Unchanged: the engines, cleaning engine, bridge, library, offline-first
architecture, no accounts, privacy by architecture. Changed: habit-first positioning, the nudge
system as a core mechanic (§8), onboarding (§9), and the business model (§3). **Explicit non-goal:
this is not a hard app-blocker.**

---

## 1. Core Principles (non-negotiable)

1. **Offline-first, stated precisely.** No backend for reading, no cloud parsing, and no analytics
   on reading behaviour **beyond one dimension: which catalogue category a free book came from**
   (owner, 2026-11-24 — §8.6). That is a real move of this line, recorded here rather than left to
   contradict the sentence it replaced: before it, a ping could say *that* someone read and never
   *what*. It is bounded by §1.4, which is unchanged — a self-imported file contributes nothing.
   Internet is needed only for: the Pro URL reader (one labelled fetch), Free
   Books downloads (one fetch, then offline forever), **the Free Books catalogue check** (one fetch
   on opening the library, silent fallback to the bundled list, §12), store billing, and §8.6's
   anonymous pings (silent failure, never blocking).
2. **No accounts, ever.** Fully functional one second after first launch. Entitlements come from a
   store receipt only.
3. **Lifetime *and* subscription** (§3). The lifetime product must never be removed or degraded to
   push subscriptions. No dark patterns: no hidden trial conversion, no forced annual pricing,
   cancellation is one tap through platform billing.
4. **Privacy by architecture.** Files never touch a server. No reading-content tracking, no uploads.
   §8.6's pings are the one deliberate, minimal, anonymous exception — never extend them to reading
   content, file names, or any identifier. **The user's own files are the hard edge**: §1.1's
   category dimension describes a book the catalogue published, which is public already, and is
   **omitted entirely** for anything imported from the device. An event that carried a category for
   a self-imported file would breach this principle, not merely stretch it.
5. **Honest limitations.** Shown upfront. Never silently fail. Plain-language errors, never raw
   exception text. A confident wrong number is a silent failure.
6. **The nudge is a nudge, not a wall.** Every interception carries an immediate, visible, one-tap
   way to continue to the original app. No hidden escape hatch, no guilt copy, no anxiety timers.

---

## 2. Tech Stack

- **Capacitor 8** (8.5.2) — keep every `@capacitor/*` on the same major; mixed majors do not work.
- **Vanilla HTML/CSS/JS.** No framework, no build step.
- **Parsing:** pdf.js 3.11.174 (legacy UMD), mammoth.js 1.8.0.
- **Storage:** Capacitor Preferences for purchase/subscription state. Filesystem for file data.
  localStorage for UI state, keys prefixed `fr_`.
- **Plugins:** keep-awake@8 · @capacitor/share 8.0.2 (outbound only, reuses the existing
  `${applicationId}.fileprovider`) · @capacitor/network 8.0.1 (read-only status listener).
- **IAP:** custom `FlowReadIapPlugin` over Play Billing **9.1.0**. Not @capacitor/in-app-purchases.
- **Habit interception:** a `specialUse` **foreground service** polling `UsageStatsManager`
  (§8.4, signed off 2026-11-30). **Usage access is required, not supplementary.** This replaces the
  `AccessibilityService` that shipped through 1.5.9 — see §8.4 for why, which is not a preference.
- **Analytics:** plain `fetch()` to a Cloudflare Worker. No SDK, try/catch, silent failure.
- **Fonts:** Roboto (free default); Inter · Source Sans 3 · Open Sans · Lato (paid, bundled);
  DM Mono (labels/numbers); Noto Sans Devanagari (UI + content, via Google Fonts).

```
www/
  index.html
  css/   base.css · components.css · engines.css · themes.css
  i18n/  en.json · hi.json
  js/
    app.js · state.js · storage.js · i18n.js
    platform.js                      — §28.5's Capacitor/browser seam
    parser/  pdf.js · docx.js · txt.js · epub.js
    vendor/  unzip.js                 — §28.6's store+deflate reader, no npm package
    engines/ page.js · rsvp.js · chunk.js · scroll.js · focusbold.js
    views/   upload.js · reader.js · normal.js · dashboard.js · settings.js
             free-books.js · onboarding.js
    features/ chapter-detection.js · cleaning.js · bridge.js · keep-awake.js
             paragraphs.js · purchase.js · notifications.js · word-tap.js
             nudge.js · nudge-apps.js · book-cover.js · analytics-ping.js
             share-stats.js · leaderboard.js · widget-bridge.js · tips.js
             review.js
             celebration.js · dictionary.js · morphology.js · saved-words.js
             highlights.js · share-handler.js
worker/            — §8.6's receiver (Worker + D1 + wrangler.toml). Not in the app bundle.
site/              — §28.4's useflowread.com: landing, tools, the web reader. Not in the app bundle.
video/             — §27's store promo (Remotion). Not in the app bundle; `out/` is gitignored.
tests/epub/        — 17.5's browser harness: the parser needs a real DOM. Not a test runner,
                     not in the app bundle; `books/` is gitignored and rebuilt by its README.
tests/review/      — 17.12's gate harness: two asks in a lifetime cannot be checked by hand.
                     Plain node, no device.
tests/download/    — 16.40's stall harness: a twenty-second silence from someone else's
                     server cannot be staged by hand. Plain node; it transforms the source in
                     memory and asserts every anchor, so a moved file fails loudly.
tests/tools/       — 17.11's calculator harness, built the same way, because a ceiling over a
                     division is wrong by one at exactly the boundaries nobody clicks.
android/app/src/main/java/com/flowread/app/
  FlowReadIapPlugin.java · FlowReadOcrPlugin.java · FlowReadDeviceSyncPlugin.java
  MainActivity.java · FlowReadNudgePlugin.java · NudgeGate.java
  FlowReadReviewPlugin.java                                     — §28.7's ask, Play's own dialog
  FlowReadNudgeService.java · FlowReadNudgeBootReceiver.java   — §8.4's detection backend
android/variables.gradle   — compileSdk/targetSdk/minSdk live HERE, not in app/build.gradle
android/app/build.gradle   — versionCode/versionName, ML Kit + Billing deps
android/gradle.properties  — UNTRACKED; pins org.gradle.java.home to JDK 21
```

**`.gitignore` ignores `android/` wholesale.** Hand-edited native files are force-added
individually (`git add -f`); a new one that is not will silently never be committed.

### 2.1 Build environment (required to build at all)

- **JDK 21** — `capacitor-android` sets `sourceCompatibility 21` with no toolchain, so Gradle must
  genuinely run on 21. **Node ≥22** for the CLI.
- **Two separate JDK pins, and the second wins in Android Studio:** `android/gradle.properties`
  (`org.gradle.java.home`, untracked) and `android/.gradle/config.properties` (`java.home`, which
  Studio reads when `gradleJvm` is `#GRADLE_LOCAL_JAVA_HOME`). A stale pin there gives
  `invalid source release: 21` in Studio while the terminal build succeeds. **Both must name JDK
  21.** Homebrew's is keg-only and will not appear in Studio's dropdown — add by path:
  `/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`. AGP 8.13 needs Studio 2025.1.3+.
- **targetSdk/compileSdk 36, minSdk 24.** minSdk is forced by Cordova framework 14 via Capacitor 8;
  an override silently reverts on `npx cap sync`. It dropped ~1,641 device models — a cost paid, not
  a decision to revisit.
- `MANAGE_EXTERNAL_STORAGE` re-application is open; evaluate against API 36 policy.
- **A dated compliance item in this document needs acting on well before the date** — the Aug 2026
  deadline was missed and blocked every release for six weeks (notes §3).

---

## 3. Business Model

Prices decided 2026-10-30. **These are the India prices and they are unchanged.** The Tier 1
international ladder is §28.2; nothing in §28 is a global price change.

| Tier | Price | Unlocks |
|---|---|---|
| **Free** | ₹0 | Unlimited PDF **and EPUB** imports, all 5 engines, the **entire** library, bridge, dictionary, calm mode, basic dashboard, nudge on **1** app, leaderboard view-only |
| **Lifetime** (`pro_lifetime`) | **₹2,999** once | Everything today: Pro *and* OCR *and* unlimited nudge apps — **and the monthly book drops** (owner, 2026-11-24, reversing the original exclusion). |
| **Subscription** (`flowread_plus`) | **₹149/mo · ₹999/yr** | Everything lifetime has, **plus** what is recurring: monthly curated drops, nudge scheduling, strict mode, leaderboard badges |
| **OCR add-on** (`ocr_vision`) | retired from sale | Folded into lifetime. **Must keep resolving forever** for anyone who bought it (§1.3). |

- `hasOcrAccess()` answers `ocr_vision` first, then either paid tier. `buyOcr()` is gone. Existing
  lifetime owners gained OCR free — deliberate goodwill.
- **Trajectory:** lifetime rises to ₹4,999 once sales justify it. Not scheduled.
- **Monthly book drops are the only thing separating the two paid tiers.** Lifetime buys the product
  as it stands, not a perpetual content feed; without that line ₹2,999 dominates ₹999/yr outright.
- **The subscription is a price anchor for lifetime** (owner). Ordinary pricing, but it puts weight
  on §1.3: lifetime stays prominently offered and genuinely purchasable, cancellation stays one tap,
  store copy describes what a subscriber actually receives.
- **⚠️ Accepted gap, and shipping the drops did not close it.** The subscription carries **no
  recurring value** — a subscriber pays monthly for what ₹2,999 buys outright. Drives month-two
  cancellation. This bullet used to say *revisit when the drops ship*; **the drops shipped in
  1.5.9/1.5.10 and the gap widened instead**, because the 2026-11-24 decision gave them to both
  paid tiers. There is no pending event that closes this — **it closes only when the subscription
  is given an exclusive that is recurring by nature** (§3's design intent), which is an open
  product decision rather than a queued task. **The owner reaffirmed on 2026-12-10 that the drops
  stay in both paid tiers**, international launch included, so the gap is carried deliberately into
  a market where it costs more: at `$4.99/mo` against a `$69.99` lifetime the subscription has no
  exclusive at all. The binding consequence is copy, not code — see §28.2.

**Subscription value stack (closed — do not add scope without asking):** unlimited nudge apps ·
nudge scheduling · nudge strict mode · leaderboard badges. **The monthly drops are no longer in
this stack** — three curated books a month, one claimed, now come with *either* paid tier.

**The drops moved to both tiers — owner, 2026-11-24.** The reasoning is cash, stated plainly:
lifetime is what funds the project now, so it must be the better-looking purchase, and the offer
is expected to change later. Two consequences, both binding:
- **§3's accepted gap is now total, not partial.** The drops were the single line separating the
  tiers; without them the subscription has **no** exclusive of its own and ₹2,999 dominates
  ₹999/yr outright. Deliberate and temporary. **The subscription needs a real recurring exclusive
  before it can be sold honestly as a tier rather than as instalments** — until then, store copy
  must describe it as a way to pay over time, which is what it is.
- **Existing lifetime owners are grandfathered, permanently.** "Changing the offer later" may only
  narrow it for **new** buyers. Withdrawing the drops from someone who already bought lifetime is
  degrading the product they paid for, which §1.3 forbids outright — the same rule that keeps
  `ocr_vision` resolving forever. **Design intent:** the free tier stays genuinely generous, and subscription
value must be *recurring* value, never a relabeling of static value.

**Explicitly rejected, do not build:** priority book-request fulfilment, early access to catalogue
additions, in-app advertising of any kind, Z-Library or any non-legal sourcing (§12.1).

**`FREE_APP_LIMIT` is 1.** `syncToNative()`'s truncation is not silent — it names the dropped app
once, keyed to the dropped packages so it cannot re-fire every launch (§1.5).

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
  not assumed:** content height over word count is pixels per word, taken off the built DOM wherever
  `_maxScrollY` is. The old `(wpm/60000) × 28 / 8` hardcoded a 28px line of exactly 8 words, so every
  font scale but the default scrolled slower than the number promised, and paragraphs would have
  added to the same silent error (§1.5).

**The three full-screen engines share paragraph structure** — Page, Focus Bold and Simple Scroll all
take `ParagraphStructure.startsFor()`, in §4.1 rule 4's one form: **indent, no blank line**. **RSVP
and Chunk are excluded**, deliberately: one word at a time has nothing to indent. **Headings stay
Page-mode-only** (owner) — Focus Bold and Scroll guide the eye through a stretch of text, and a
heading is a navigational landmark, which is not their job. Page mode's zero-height `.page-pb`
sibling may **not** be copied into the other two: both address their spans by index and Focus Bold's
pagination appends `_allSpans[j]` one node at a time, so a sibling break would be orphaned and
desynchronise the run. `.fr-para-break` generates the block inside the word instead — no extra node,
same layout. Focus Bold needs nothing further, since its pagination measures real geometry; neither
engine caches a grid, so **no `fr_page_layout` bump is owed** by a change confined to them.

### 4.1 Page-mode pagination (notes §5.1 — read before touching this)

1. **Measure in slabs, never per word.** ~3000 words into the measure leaf in one assignment, laid
   out once, read with `offsetTop`. Reading a geometry property after every DOM write is what made
   opening a book cost 16s, and it is easy to reintroduce.
2. **Only the slide window exists as DOM** — built on entering prev/current/next, released on an LRU
   of five. A page boundary is two integers; the spans are not.
3. **First paint must not depend on book length.** One slab is measured at the reader's position and
   painted while the full grid measures behind it. Until then page numbers are estimates and **say so
   with a tilde** (§1.5).
4. **Paragraph structure comes from the parsers, not the engine.** `rawLines[].paraStart` →
   `features/paragraphs.js` → a zero-height block plus a 1.5em indent on the first word —
   **indent, no blank line** (owner), like a printed book. The measurement and the visible leaves
   must keep building markup from the *same* `_wordsHtml`; built separately they can disagree about
   where a page ends.
5. **Chapter headings are styled from the chapter index's ranges, through that same `_wordsHtml`**
   — the detector's, or the ones a format declared for itself (§5's EPUB nav, which may mark an
   entry as navigation-only and therefore unstyled) — a
   word *range* in a block, sized in `em` so font-scale carries it, never indented, never its own
   palette (only depth 1 takes `--accent`). **A heading may never be stranded at the foot of a page**
   (`_pullBackOrphanHeading` moves it whole, only ever *backwards* and never past the start of the
   page being closed, which is what stops it looping), and **a range may open or close mid-slab**, so
   `_wordsHtml` reopens the wrapper on the far side.

The grid caches under `fr_page_layout_*` — **boundaries only, integers, never content** (§1.4) —
keyed by file + font + scale + viewport, LRU at ten. **Bump the stored version whenever anything
changes what occupies vertical space** (v2 = paragraphs, v3 = headings, v4 = a bare numeral is its
own paragraph) or a stale grid describes a layout that no longer exists. Page mode deliberately exposes no `hasCache()`.

### 4.2 Reaching the end marks a book read

**Completion is derived, not stored:** `isFileFullyRead()` asks `loadPosition(id) >= wordCount`, and
Mark read writes `wordCount`. So "finished" must be expressed *as a position*.

- **`_index` stays the honest word the reader is on** (the §6 bridge reads it). The end is a *floor*
  every save is lifted to in `_savePos`, never written into `_index`.
- **It must be the last page of the book, not of the grid** — gated on `_pagesExact`, or a long book
  is declared finished a few pages in (§4.1 rule 3). Re-checked once the grid becomes exact.
- **Turning away from the last page clears the floor**, so a book un-marks itself if the reader pages
  back — completion and position are the same number and cannot be made to disagree. Mark read
  remains for anyone who wants it to stick.
- **A fresh open never marks a book.** Cost, accepted: a book whose text fits on one page can only be
  completed with Mark read.

---

## 5. Parsing & Structure

The cleaning engine extracts text with positions, groups lines, strips
headers/footers/page-numbers/ISBN-DOI/bare URLs, converts tables/images/equations to tappable
placeholders, builds `pageWordIndex[]`.

**Paragraph structure must survive parsing** (notes §6.1). `rawLines[]` carries **`paraStart`**, and
every parser owes it: **TXT** the blank-line boundary (exact) · **DOCX** every line, since
`extractRawText` emits one paragraph per newline (exact) · **PDF** inferred from geometry — a line
indented past the body's left margin, or one following a line that stopped short of the right margin
(`finishLine()` keeps `x0`/`x1`) · **OCR** the same two tests on ML Kit's own line boxes, normalised
to 0..1000 of the page width because the hi-res fallback describes one layout in two pixel scales.
The OCR path **reuses `measureParagraphGeometry` and `_isParagraphStart`** rather than restating
them: one definition of a paragraph start, and the parser only owes `x0`/`x1`/`y`. **But two of
those rules hold only for PDF geometry, and `fromOcr` is what separates them** — ML Kit reports the
extent of a *block*, not of a line of type. (1) **"A line after one that ran the full measure is a
continuation"** is PDF-only: it is what stops a *hanging* indent — a numbered list whose
continuation lines align under the item text — from stranding a sentence's last word as its own
paragraph, and on the English volume it took paragraph starts from 31% of lines to 18% (5.7 lines
each, against a measured p50 = p80 right edge, i.e. justified). **Applied to OCR it suppressed all
but 167 starts in 2715 lines**, so a chapter heading's range — which runs to the next paragraph
start (§4.1 rule 5) — styled a book's opening pages whole. Tried, reverted, do not re-apply.
(2) **A short predecessor needs a finished sentence on the OCR path only**, since a block ends
wherever the recogniser grouped: 70% of starts followed a sentence on a 435-page book against 14%
on an 86-page one. **A fragment of a line is told from a line by `lineGap`**, the median gap between
consecutive lines, measured per document because the units are the PDF's own; under 0.7 of it, two
lines are one line, which is what `groupIntoLines`' 3-unit baseline tolerance produces on a text
layer whose words carry their own baselines. Boxes travel with the
text that survives, so a merged two-script page and the embedded-image fallback leave their lines
box-less and unable to start a paragraph. **An unmeasurable book must claim nothing at all** —
`paragraphs.js` reads a single truthy `paraStart` anywhere as proof the parser recorded them all, so
flagging only the first line would make the whole book one paragraph, worse than the inference it
displaced. **Books imported before this cannot be re-parsed** (only PDFs keep
raw bytes), so `paragraphs.js` infers from stored line lengths: short of the wrap width *and* ending
a sentence ended the paragraph — 94.6% precision / 86.9% recall, carried by the sentence half (81%
without). A missed break merges two paragraphs, no worse than before.

**The OCR path owes the same cleaning the text-layer path does.** `ocr-pdf.js` ran none of it, so
every scanned book carried its running heads, footers and page numbers in the reading text (Godaan:
399 footer lines) and offered them to the chapter detector. OCR therefore builds the reader's arrays
**once, after the last page** — "does this line recur across the book?" has no answer mid-run, which
is also why the resume checkpoint stores recognised page text rather than built arrays. Two things
it cannot borrow from `pdf.js`: the header/footer band is the first and last lines of a page in
reading order, since the plugin returns text and no boxes; and a bare numeral is kept, because
`isNoiseLine` strips every one of them and in a scanned book **a page number and a chapter marker
are the same string**. Page numbers are told apart by arithmetic — a constant offset from the page
they sit on, repeating ten times or more — **except on the short prefix a reader is offered while
the rest of a scan is still being recognised, where ten repeats cannot exist**: there the run is
half the pages, floored at five, and capped so a full book is cleaned exactly as before (owner,
2026-12-15, with the prefix lowered to ten pages so a scan can be read sooner) — and
`normalizeLine` had to stop deleting Devanagari
(`\w` is ASCII-only, so every Hindi footer normalised to `#` and no two of them ever matched).

**EPUB is the easiest format this pipeline has and must not be parsed like the hardest** (§28.6).
An EPUB is a zip of XHTML, so `paraStart` is **exact** — one per block element, the DOCX-grade path —
and must never be inferred from geometry. **The spine and the nav document carry real chapter
titles**, which makes §5's detector not merely more accurate but *unnecessary* for an EPUB: a
declared title beats a guessed one, so the detector is **not run** on a file that brought its own
index. A file that declared none falls back to **its own heading elements first, and only then to
the detector** (amended 2026-12-14, 17.5): an `<h1>` is the author's markup rather than a guess made
from capitalisation, so the same "declared beats guessed" rule that excludes the detector also ranks
the markup above it. **The index is also what Page mode styles** (§4.1 rule 5), which makes one case
load-bearing: a nav entry may point at a document with no heading in it, where the words at that
index are the first paragraph of prose. Such an entry **navigates but is never styled** —
`noHeadingText` — or a declared nav would set a book's opening paragraphs in heading type, which is
rule 5's false positive arriving through another door.

A content document is parsed as the **XHTML it is**, falling back to the HTML parser only when that
fails. Not a preference: `<a id="x"/>` is a complete empty element in XHTML and an unclosed tag in
HTML, and the HTML parser's recovery wraps every following paragraph inside it — on a real book that
silently collapsed a whole chapter into one "paragraph" with every word still present and in order,
which is the §1.5 failure hardest to see.

The OPF's `cover` gives §14 a real cover with no page-one render. Three limits: **a DRM-protected
file must fail by name** ("this file is protected"), never silently and never as a parse error
(§1.5) — but **font obfuscation is not DRM**: `META-INF/encryption.xml` is present for both, and
what decides it is whether a *content* document is encrypted, because refusing a readable book is
its own confident wrong answer · **fixed-layout EPUBs are out of scope**, because a word stream is
the premise of all five engines, and one must say so rather than render nonsense · **no `epub.js`,
no `JSZip`** — §20 forbids npm utility packages and the renderer would be thrown away, so the zip
reader is vendored and uses the platform's own `DecompressionStream('deflate-raw')`. That sets a
**device floor of WebView 80**, which minSdk 24 does not guarantee; a device below it is told it
cannot open EPUBs, never shown a parse error that blames the book for the browser.

**Chapter detection classifies paragraphs, not lines** (notes §6.2). `detectChapters` groups through
`ParagraphStructure`, so the index is built from the same boundaries Page mode renders. Five rules:
1. **A heading is a short, standalone paragraph** — not a line, not a fragment. Every rule passes
   that gate before any pattern is tried.
2. **Anchored rules may be long; guessed ones may not.** Heading word *plus* an ordinal: up to 250
   chars (18th-century titles are sentence-length). Inferred from capitalisation alone: 110.
3. **A sentence boundary needs two or more letters before the stop.** `Chapter I. The Twin-Verses`
   numbers itself. Testing the stop alone rejects nearly every numbered heading there is.
4. **Shape-based rules are dropped when numbered structure dominates** — but a book of tales or poems
   has nothing stronger and they are its whole index. Do not make either half unconditional.
5. **A bare numeral is a chapter only as part of a sequence.** Godaan, and much Hindi publishing,
   marks chapters with a number and no word; one `7` proves nothing, while `5`, `6`, `7` each a
   chapter's worth of words apart is an index. Verified document-wide: ascending, steps of at most
   3, 400+ words between markers, a run of at least 3 — and **rejected if the values track the page
   number** at a constant offset, which is what page numbering looks like and which an 86-page book
   turned into 61 "chapters". A run of 5+ is the book's structure, so the shape guesses go with it
   (Godaan: 34 real markers against 149 short-Devanagari guesses). This is the **one rule that reads
   `rawLines`**, deliberately: a bare numeral is standalone by construction, and paragraph inference
   merges it into the chapter's first paragraph, where the detector cannot see it and Page mode's
   heading range would style the whole paragraph. So `paragraphs.js` also makes a numeral line a
   paragraph on both sides — which is what the v4 grid bump in §4.1 is for.

**The detector has a second consumer:** Page mode styles headings from these ranges (§4.1 rule 5), so
a false positive puts a heading mid-paragraph, not merely a bad index entry.

**Script-aware scoring is not optional, and it was wrong in two places.** `pdf.js` scored "real
text" as ASCII-with-a-vowel, so a clean Unicode Devanagari text layer scored `junkRatio` 1.00,
`hasTextLayer` came back false, and **a perfectly readable Hindi PDF was declared scanned** — sent
to OCR, which is slower than and worse than the text it discarded, or to the scanned-PDF modal for
a user without OCR. `ocr.js` had the same rule, which made every Hindi page look like a failed
recognition. A Devanagari word counts as real in both. Legacy KrutiDev is unaffected: it genuinely
is ASCII and still scores as junk.

**`\b` is ASCII-only in JavaScript** and never matches a Devanagari letter, so `/^(अध्याय|भाग)\b/` is
dead code — use a lookahead. Holds for every Devanagari regex here, and it is invisible until a
Hindi book is opened.

## 6. Bridge · 7. Wake Lock

**Bridge.** Speed→Normal: floating button, reverse-lookup, opens Normal view at the nearest page.
Normal→Speed: "▶ Read from here". Page mode carries its own embedded button.

**Wake lock.** Acquire on entering any reading view / on play. Release on exit, 5-min idle pause and
background. Never held outside reading views.

---

## 8. Nudge — the habit-interception system

> **The field findings behind every threshold and grace period here are in notes §9. Read them
> before changing any number.**

### 8.1 Philosophy (non-negotiable)
Not an app-blocker. A soft interception with an always-visible one-tap escape hatch. **Every nudge
screen contains, without exception, a clear one-tap "Continue to [App] anyway"** — always visible,
never behind a timer or a second tap. No guilt, shaming or anxiety copy.

### 8.2 Flow
1. The user picks target app(s) — free: 1, paid: unlimited.
2. `FlowReadNudgePlugin` watches for those apps opening **and for time accumulating inside one**.
3. The nudge does not fire on every open (§8.3).
4. On trigger: a calm screen with **Start reading** into Page mode and the escape hatch as
   deliberate peers.
   - **"Current book" is the most recently opened unfinished one**, never the furthest along. (The
     *reminder* in `notifications.js` correctly picks by highest percentage — a reminder asks which
     book is closest to done; a nudge intercepts a moment, and the moment belongs to whatever the
     reader actually has open.)
   - **The screen states which of the day's nudges this is**, and that the cap is a setting with a
     Reset — two quiet lines below the actions, never competing with the escape hatch. Blank rather
     than wrong if the figure cannot be read.
5. **Defaults, signed off 2026-09-20:** nudge after 15 min in the app (3rd open where usage access is
   denied) · unlock after 2 Page-mode pages · cap 3 nudges per app per day · back off for the rest of
   the day after 3 consecutive dismissals. All are settings; none hardcoded. The
   `fr_nudge_trigger_mode` "every open" option skips the threshold but **still honours the daily cap
   and the back-off**, without which it is the wall §8.1 forbids.
6. **Scoped unlock:** only the requested app opens, never the whole list. Other targets keep their
   own independent thresholds.
7. Skipping never fails or penalises the user. No guilt copy, no broken-streak framing.
8. **Reading pays the clock back.** Meeting the threshold restarts that app's sitting from zero,
   zeroes its open count, clears the dismissal streak, and **refunds one nudge against the daily
   cap** — without the refund the reset is hollow. The cap still holds between reads, so the only way
   past it is to have read. Leaving a nudged read early credits nothing.
   **What the unlock then buys is the user's own threshold, never a fixed figure** (owner,
   2026-11-30, correcting a flat 60 minutes). "Restarts the sitting from zero" already says when the
   next nudge is due — after the interval they chose, counted from the read — and an hour layered on
   top silently overrode the one number they set. It also made the feature look broken across two
   apps at once, because the hours overlap: a read on one app at 16:48 silenced it past every test
   until 17:48, which reads as "the second app doesn't work". Floored at the every-open grace, since
   the app returning to the front is the next thing detection sees and a zero window re-nudges
   instantly. With only `every_open` on there is no threshold to honour and the floor is the whole
   answer.

### 8.3 Triggering
**The minutes threshold counts the current sitting, not the day** — delimited by the same
`SESSION_GAP_MS` heuristic that defines an "open" and **timed by the wall clock, never by a
usage-stats delta** (`getTotalTimeInForeground()` does not tick while you are in the app, so timing a
live sitting against it is timing it against a standing-still number).

**The two toggles are orthogonal:** `every_open` is about the moment of opening, the threshold about
the stretch. A threshold nudge therefore never fires at the moment an app opens — at that instant the
sitting is zero minutes old. The **"Nth open today" fallback is gone** (2026-11-30). It existed for
the case where usage access was denied but accessibility was granted, and §8.4's swap makes that case
impossible: usage access is now the *only* detection input, so a user without it has no nudge feature
at all rather than a degraded one. `NudgeGate`'s `overOpens` branch and its `!hasUsageAccess(ctx)`
guard are dead code and must be removed rather than left to rot — a branch that can no longer be
reached is a lie about how the gate works.

**All counters reset at local midnight with no scheduler** — the boundary is re-derived from
`Calendar` on every query and `loadState()` discards the day blob on a date-key change. Lazy rollover
is safe because nothing reads a counter before rewriting it. Two things survive it deliberately:
`suppressUntil` (absolute — an unlock granted at 23:50 must hold at 00:10) and `lastSeen` (a session
in progress at midnight is the same session). The read credit does **not**.

**Interception happens *during*, not after.** The threshold must be able to fire from inside a
session. There is now **one mechanism, not two**: the foreground service's own poll. The navigation
events that used to re-test the threshold for free came from the accessibility API and no longer
exist, so the poll carries both jobs — noticing an app come to the front, and re-testing the
threshold while it stays there.

**The poll is the one place §20's "no tight polling" has to be argued rather than obeyed**, so the
terms are fixed here: it runs **only while the screen is on** (with the screen off nothing is in the
foreground and there is nothing to detect, so a `SCREEN_OFF` receiver stops it dead), it reads
`queryEvents` — a binder read of a ring buffer the system already maintains, no wakelock, no alarm —
and it runs at **exactly one cadence, `POLL_INTERVAL_MS` (15s), always**.

**That it is one and not two is load-bearing, and it was got wrong once** (owner-reported,
2026-11-30). The first build inherited the accessibility service's pending check and slept until the
threshold was next due, up to ten minutes. The accessibility build could afford that because window
events woke it; a poll has no such safety net. Asleep with a target in front it cannot see the user
leave, cannot see them open the *other* target, and on waking finds the same package it last saw and
concludes nothing happened — so `every_open` stopped firing after the first nudge. **Comparing
against the previous look is only a sound test for "they have just arrived" because the previous
look was fifteen seconds ago.** Do not reintroduce a second cadence, and do not raise the interval
without measuring battery on a real device.

**`isForeground()` is still what gates an interruption**, for the reason it always was: it is the
only proof the user has not already left, and a timer that nudges without it is an ambush.

**Three grace periods that are three different moments. They do not overlap, and changing one does
not change the others:**
- **A threshold-raised nudge takes a 5-minute breather when shown**, because its condition does not
  go away once crossed and a shorter one would spend the whole daily cap inside two minutes of
  scrolling. Set by the gate, spent whether or not the user answers.
- **`every_open` wins when both triggers are satisfied at once** and keeps its 2-minute grace.
  Applying the breather to an *open* would swallow the next open for five minutes, which is exactly
  what "every time I open it" promises not to do.
- **A skipped threshold nudge restarts the sitting** (`sessionStart` → now) and suppresses for the
  threshold itself, so the next is due after the interval the user chose, counted from the skip. A
  threshold's condition does not end when the nudge is dismissed, so any fixed suppression only
  defers the re-fire. **An open-raised nudge restarts nothing**; the opens fallback keeps the
  ordinary 10-minute dismissal grace.

**Which trigger raised the nudge — `inSession` in the handoff, not which toggles are enabled — is
what decides the grace and whether the skip counts toward the back-off.** The gate distinguishes
`overEveryOpen` from `overMinutes` correctly; use it. None of this dodges the gate: the dismissal
still counts toward the back-off and the nudge has already come off the cap.

### 8.4 Detection — a `specialUse` foreground service (signed off 2026-11-30)

**This section was reversed, and the reason is not a preference.** Through 1.5.9 detection was an
`AccessibilityService`, chosen on 2026-09-20 because polling needed a foreground service "whose
notification Android 8+ makes undismissable". **Both halves of that reasoning failed:**

- **The cost was overstated and is now out of date.** From Android 13 (API 33) a foreground-service
  notification is swipe-dismissable by default; stickiness is opt-in via `setOngoing(true)`. The
  decision was taken against a price that mostly no longer exists. **Do not call `setOngoing(true)`** —
  that would reinstate the exact cost this section was originally decided on.
- **The accessibility route acquired a cost nobody priced.** Google Pay refuses UPI payments on any
  device with FlowRead's accessibility service enabled, via Play Integrity's `appAccessRiskVerdict`.
  Verified on the owner's own device, 2026-11-30, on a **Play Store install** — so the block fires on
  the `KNOWN_CONTROLLING` verdict and is not limited to sideloaded `UNKNOWN_` copies. It is a
  platform signal any bank or fintech can read, not GPay-specific code, and it names FlowRead on a
  security screen telling the user to uninstall unverified apps. Enforcement is India-only today;
  India is the primary market. There is no mitigation: the documented exemption is Play's enhanced
  accessibility review, whose policy page lists **monitoring apps** as ineligible, which is what this
  service is.

**Rejected alternatives, so they are not re-proposed:** shipping two detection backends split by
region (one binary, both Play declarations, both review risks, and "is this user in India" is not a
reliable question — a wrong guess fails silently either way, which §1.5 forbids); and
`disableSelf()` on the accessibility service between nudges (the user would have to re-grant by hand
through Settings every time).

Four binding constraints:

1. **Usage access is required, and that is a reversal of this section's old rule 3.** It is now the
   only detection input: no grant, no feature. Settings and onboarding must say so plainly rather
   than offering a degraded mode that no longer exists (§1.5).
2. **`SYSTEM_ALERT_WINDOW` is still required**, unchanged: from Android 10 the background activity
   start that raises the nudge is dropped without it. **It is not itself a payment-app trigger** —
   GPay blocks on an app *actively drawing* an overlay, which FlowRead only does at the moment of a
   nudge, and nobody nominates GPay as a target.
3. **The service stops when it has nothing to do.** No targets, or the feature switched off, means
   `stopSelf()` and no notification. This is not tidiness: it is one of the five criteria Play's
   `specialUse` review scores, and the declaration claims it. **A claim in a Play form that the code
   does not honour is the kind of thing that costs an account.**
4. **Minimum possible scope, as before.** The service reads a package name and nothing else. It
   cannot read screen content — not as a matter of configuration this time but because the API
   simply does not offer it, which is a stronger guarantee than the old
   `canRetrieveWindowContent="false"` was.

**Scope note, carried over and now larger:** `queryEvents` names whatever app is in front, including
apps the user never selected. It is compared to the target list and discarded — never stored, logged
or sent (§1.4). Under the accessibility build the system filtered to the user's picks before we saw
anything; it no longer does, so **the filtering is now ours to get right** and the discard is the
whole guarantee.

**Never use `QUERY_ALL_PACKAGES`** — Play-policy-sensitive, needs a declaration form. A `<queries>`
element filtering `MAIN`/`LAUNCHER` gives the same list for free.

**The prominent disclosure survives the swap and still lives at the choke point.** Play's
accessibility disclosure requirement no longer applies, but §1.5 and §9 require the *why* before any
permission ask regardless, and the usage-access grant is the one that now gates the entire feature.
`openUsageAccessSettings()` guards itself, for the same reason `openAccessibilitySettings()` did:
call sites get added and forgotten. And **"enabled by default" is not "set up"**: `fr_nudge_enabled`
is absent on a fresh install and reads as on, so UI gating on it alone exposes permission controls to
a user told nothing.

**The OEM problem is real and is mitigated, not solved.** Xiaomi, Realme, Oppo, Vivo and Samsung
battery managers stop foreground services — on idle, on reboot, or until the user finds a per-OEM
autostart setting. Those brands are most of the Indian market, and an accessibility service was
*more* resilient to them. Android 13's Task Manager also lets any user stop the service directly. So
a dead service is an expected state, not an edge case, and §1.5 forbids letting it fail silently:
**the app must detect that the service is not running and say so, on the home screen and in a
notification**, the same way the accessibility grant was surfaced. **Never report the feature as
working on the strength of the permission alone** — the grant can be held while the service is dead,
and that is precisely the OEM failure.

**Declared to Play as: App functionality only, no sensitive data collected.** The
`isAccessibilityTool` question no longer arises. The `specialUse` declaration and its demo-video
script are drafted in `docs/fgs-specialuse-declaration.md` and are a **release gate** — if that
review fails, this section does not revert to accessibility, because the GPay block is the thing
that made accessibility unshippable. "No sensitive data" still rests on §8.6's allowlist keeping
target package names out of analytics — **an event that ever carried one would make the filed
declaration false.** No iOS implementation planned.

### 8.5 Reading mode on nudge-entry
**Page mode** — `forceEngine: 'page'` for that read only, never writing `fr_last_engine`. Resumes the
in-progress book, or opens Free Books if none, avoiding the empty-import drop-off.

**Unlock progress is engine-agnostic** — the threshold is in pages but counted through
`savePosition()`, the seam every engine goes through, at ~220 words/page. Page mode keeps its exact
count. Counting only Page-mode turns left readers in other engines waiting for an unlock that could
never arrive (§1.5).

**Progress is counted as movement, never as distance from an anchor** (notes §9.5 — three ways of
miscounting a page were found in use):
- **One page forward is one page.** `onPageTurn` takes the page turned *from* as well as to. A
  backward turn earns nothing and is not a penalty — the ground can be re-earned by reading forward.
  A multi-page jump earns nothing; it is navigation.
- **A jump is refused by both counters.** **Page mode is excluded from `onReadProgress` entirely**,
  or "last page" in the nav bar clears any gate in one tap. Elsewhere a step over ~100 words is a
  seek, chapter tap or bridge jump and earns nothing — the widest legitimate step is the ±50 buttons.
  The position always stands; only the credit is refused.
- **Counting turns needs no anchor**, which matters because §4.1 rule 3 renumbers pages under a live
  read: an anchor taken early stops meaning the same thing later.

### 8.6 Anonymous event pings
`analytics-ping.js` — `logEvent(name, meta)`, fire-and-forget to the Worker in `worker/`. **Never a
user/device identifier, file name, or reading content.**

Allowlist: `app_opened` · `nudge_shown` · `nudge_read_started` · `nudge_read_completed` ·
`nudge_skipped` · `free_book_downloaded` · `pro_purchased` · `subscription_started` ·
`subscription_cancelled` · `stats_shared` (entry point only — `home`/`dashboard`/`milestone`, never
the book, stat or destination app) · `read_session_ended` · `book_finished` · `book_opened` ·
`paywall_shown` · `import_completed` · `onboarding_completed` · `nudge_permission_granted` · `drop_claimed`.

**`drop_claimed` and the `category` dimension — added 2026-11-24 (product owner).** The event
carries which month's drop was claimed and the claimed book's category, never its id or title.
`category` also joins `free_book_downloaded` (acquisition) and `book_opened`, which is what answers
"which kinds of free book actually get read" rather than merely downloaded. **Three limits, and
they are what keep §1.4 true:**
1. **On `book_opened` it is present only for a catalogue book, and absent for a self-imported
   one** — not blank, not `other`, absent. A category for a file off the user's device is the
   thing §1.4 forbids outright.
2. **It is a catalogue slug and nothing else** — one of §12's twelve, or a slug the remote
   catalogue declared. Never a title, never an id, never a file name. A slug is public: it is
   printed on a chip in a library anyone can open.
3. **The Worker's `DIMS` and `schema.sql` take a column, so the dimension is enumerable by
   construction** — it cannot smuggle free text into a counter row, and §8.6's second receiver
   rule (no dimension may carry a package name) is unaffected.

**Adding an event is a product decision, not an implementation detail** — the allowlist exists so a
future caller cannot quietly widen collection; ask first. **It is enforced a second time in the
Worker**, because a closed list that only exists on the client is not closed. The two copies and the
published privacy policy's event list must change together, or the policy becomes false.

**No dimension may carry geography — not a country, a market, a currency or a locale** (added
2026-12-10, §28.2). It would be the natural way to ask which of Tier 1's markets converts, and it
breaks receiver rule 1 below outright, since the country is exactly what Cloudflare offers for free
beside the IP. **Play Console's financial and subscription reports already answer it**, per market
and per product, with nothing added to the client. There is no version of this that is a small
change.

**Three load-bearing properties of the receiver** (stated atop `worker/src/index.js`):
1. **The request IP is never read, stored or logged.** Cloudflare offers it, the country and the ASN
   for free; taking any turns an anonymous count into personal data with nothing in the client to
   connect the change to the policy. Worker request logs carry the IP in their own metadata, so
   observability is **off** in `wrangler.toml` — on only for a deliberate debug session.
2. **Nothing is stored per event.** A row is a counter for a (day, event, dimensions) tuple, so the
   database physically cannot hold one person's sequence of actions. The property does not depend on
   anyone remembering not to run the wrong query later.
3. **No dimension may carry a package name**, which is what keeps §8.4's filed declaration true.

**`book_finished` is fired from `savePosition()`, gated once per book** — §4.2 makes completion
derived, so paging back un-finishes a book and an ungated event would drift upward with nobody
reading. The gate is deliberately sticky across Mark unread and re-reads: the question is how many
books were *ever* finished. It is **not** fired from `checkMilestones()`, which runs only on home,
bails on an open modal and returns after the first new book — a prompt mechanism, not a counter.
`source` separates `read` from `marked`.

Two meta keys get a per-*person* figure without storing anything identifying: **`tenure`** on
`app_opened` (days since first launch, bucketed `0`/`1`/`2-3`/`4-7`/`8-30`/`31+` — a retention curve
while no row is linkable to another; **a persistent install id is refused**, it is the identifier this
section rules out and would flip the Play declaration) and **`first`** (true on a device's first ever
event of that name, from a `firstTag` resolved *after* the opt-out gate so a flag is never spent on an
unsent ping; a reinstall counts as a new person, accepted).

---

## 9. Onboarding

**Requirements.** Lead with the habit pitch, not speed reading — the engines may still be introduced,
de-emphasised. **Explain the nudge concept in plain language before any permission ask** (poor framing
tanks grant rates and trust). **End with the user reading or one tap from it** — the library, never an
empty import screen. **Fully localised in Hindi from day one** (§16). **Retain the
honest-limitations screen** (§1.5), repositioned rather than removed.

**The permission ask is inline** (owner) — the higher-conversion, higher-friction option, because the
nudge *is* the pivot and a user who never sets it up has a plain reader. Three things carry it:
- **The ask comes after the user has named an app**, never before, so the screen can say "FlowRead
  needs to notice when you open Instagram" — and the service does nothing without a target anyway.
- **Every route past it is skippable without dead-ending.** The forward button reads *Not now* until
  the grants are in; backing out of the disclosure or settings returns to the same screen.
- **Usage access is required** (§8.4, reversed 2026-11-30 — it was "offered, never required"). It is
  the grant the whole feature now rests on, so it is a required row and the forward button stays
  *Not now* until it is in. **It still may not dead-end:** skipping leaves the controls in Settings
  and the home setup card, exactly as before. What changed is the honesty of the label, not the
  escapability of the screen.

**Onboarding does not restate the prominent disclosure** — it calls `openUsageAccessSettings()`,
which carries the guarantee at the choke point. One copy of that text in one place is the point.

**The home setup card is kept, not absorbed.** `shouldPromptSetup()` is false once any app is chosen,
so it reaches only someone who skipped the step — the inline ask buys grant rate at the cost of a
harder refusal, and without the card a user who declined would never be offered the pivot again.

**The intro screen asks what kind of reader you are**, below the language choice. `nudge.js`'s
`PROFILES` turns the answer into §8.2's thresholds — asking about thresholds directly asks someone to
decide what they have no basis for yet:

| Profile | Nudge after | Unlock after |
|---|---|---|
| Here and there (`light`) | 20 min | 2 pages |
| Most days (`medium`) | 15 min | 4 pages |
| Every day (`heavy`) | 10 min | 7 pages |

- **The options are frequencies, not commitments**, and none implies a correct top rung.
- **Below the language row, never above** — the language buttons label themselves and can be read
  before a language is chosen; this question cannot.
- **`dailyCap` and `backoffDismissals` do not vary, and the trigger mode is not set from it** — those
  are §1.6 guardrails rather than taste.
- **It writes the same keys the Settings sliders read**, inside their existing ranges: a starting
  point, not a mode. Skipping it leaves §8.2's signed-off defaults, which must keep standing alone.
- Stored as **`fr_reader_profile`**, deliberately not nudge-scoped: reading plans (Task 16.18) use the
  same light/medium/hard taxonomy and should seed from one answer. It is a *self-description*;
  hand-tuning a slider afterwards does not make it wrong.

**The nudge screen offers both triggers as peers**, either or both, once an app is named. Without this
every new user was left on threshold-only, which misses the reflexive opener entirely — someone who
opens an app twenty times a day for half a minute never accumulates the threshold in one sitting, and
would conclude the feature does not work. Added *alongside* the threshold, since §8.3 makes the two
orthogonal. Settings' "with both on" note is **not** repeated here: on a first run it reads as a
correction to a choice just made.

---

## 10. Notifications · 11. Widget · 12. Free Books · 13. Leaderboard

**Notifications** (`notifications.js`): daily reminder `1001`, streak nudge `1002`, and the
offline-triggered type `1003` built on `@capacitor/network`. Copy stays light, not preachy (§1.6).
**Must not spam:** throttle to once per few hours, suppress when the daily reading threshold is
already met (reuse the daily reminder's suppression), never fire with the app in the foreground.

**Widget — not built, Android only.** Shows the most recent in-progress book, title and simple
progress. Tapping deep-links **into that book at its last position in the user's preferred engine**,
not to the home screen — needs an intent-extra so `app.js` can route on cold start. The widget process
runs outside the WebView and cannot read app state: `widget-bridge.js` pushes the book's data to
native storage on every position save — **event-driven, never polled** (§20). Open decision (Q7):
classic `AppWidgetProvider`/`RemoteViews` vs Jetpack Glance — default classic for consistency with the
existing Java plugin style and no new Compose dependency, but worth a quick evaluation first.

**Free Books.** 150 curated books in `www/data/free-books.json`, language tabs, category filters,
auto-OCR, full i18n. **One global ordering, `_CATEGORY_ORDER`** (owner, 2026-11-24) — the shelf is
not weighted by subject for anyone. India used to get social_justice, constitution_law and every
Hindi title first, which opened the library on nine caste titles in ten cards; those books have
their own chip, which is where a subject belongs when it is asked for rather than assumed. **Region
decides one thing, and it is language, not subject:** outside India Hindi titles sort after English
(141 of 150 are English and the tab defaults to English there), inside India they are mixed in.
Nothing is ranked *down* on subject either. **Entries must be `pdf` or `txt`** — `free-books.js` branches
on exactly those two, and an `html` entry would hit the PDF parser and fail.

**The remote catalogue lives at one URL that may never move:**
`https://raw.githubusercontent.com/lost-coder1/flowread-privacy/main/catalog/v1/catalog.json`
(owner, 2026-11-24 — the same public repo that hosts the privacy policy, chosen because it already
exists, is already public and already publishes). The path is compiled into every build ever
shipped, so an install from today must still find it years from now: **the `v1/` segment is the only
escape hatch** — an incompatible shape change is a *new* file at `v2/`, never an edit to this one.
**The bundled file stays in the app forever as the offline floor** (§1.1); the remote file only ever
*adds*, and any failure is silent. A book's identity is its `sourceUrl` (`generateFileId()` hashes
it), so **editing a live entry's `sourceUrl` orphans the saved position of everyone who has it** —
add a new entry instead.

**§28.4's domain changes nothing here.** The catalogue URL is pinned to the public GitHub repo
forever, and `useflowread.com` is **not** where it moves to — every build ever shipped compiles that
path in. The same holds for the hosted privacy policy: shipped builds link the GitHub copy, so it
stays live and accurate permanently even once the site publishes the canonical one (§28.4).
**What Tier 1 does change is curation, not ordering** — §12's single global ordering stands, and 127
Gutenberg entries travel fine, but the curated India spine is not what a reader in Toronto opens to.
That is a question for the monthly drops, never for a regional re-weighting of the shelf.

**The remote file may declare its own categories, so a new genre needs no release** (owner,
2026-11-24 — the twelve were hard-coded and made every genre an app release, which defeats the
point of a remote catalogue). `catalog.json` carries `categories: { slug: { en, hi } }`; a book's
category must be one of the twelve **or** declared there. **`en` is required and `hi` falls back to
it** — a Hindi reader seeing an English chip is a small wrong, where refusing the entry hides the
book from everyone (§1.5). The twelve stay built in as the offline floor and **cannot be shadowed**,
so the app's own translated label always wins. **A declared label is the first user-visible string
to live in data rather than `en.json`/`hi.json`** — §16 still governs app chrome; a category name
arrives with the catalogue it names. Consequences: a declared category with no book is left off the
chip row rather than filtering to nothing, a label reaching `innerHTML` **must be escaped** (`t()`
strings never had to be), and the chip row is now rebuilt on refresh because a category can appear
that was not on screen a moment ago.

**How the drops present in that section** (owner, 2026-11-24):
- **Free users see the real cards, muted, tagged `Pro`.** Real title, real author, real cover —
  nothing blurred, nothing invented (§23 rule 2). Tapping one opens `showPaywall()` with
  `source: 'book-drop'`; a muted card that does nothing is the silent failure §23 rule 1 exists to
  stop.
- **The tag says `Pro`, and the gate is `AppState.isPro` — either paid tier** (owner,
  2026-11-24). **This rule previously said the exact opposite**, for the opposite gate: while the
  drops were subscription-only, a `Pro` tag would have promised a lifetime owner the one thing
  their tier excluded. It no longer excludes it, so the reasoning inverts with the gate. A
  subscriber and a lifetime owner see the identical section.
- **The drop paywall is an ordinary paywall.** It briefly could not be: a lifetime owner tapping a
  locked drop was shown the lifetime row, first and preselected per §23, which answered their tap
  with the one product that could not unlock it. The gate change removed that case — a lifetime
  owner never reaches this paywall now — so lifetime leads again, as §23 asks everywhere else.
  **If the drops are ever narrowed to subscribers again, this comes back with them.**
- **One line states the benefit, and the benefit is ONE NEW BOOK A MONTH** (owner, 2026-12-16).
  **No user-facing copy names the size of the choice set**, anywhere — not the paywall, not the
  shelf, not the store listing, not the promo. That the month holds three to pick from is a
  *mechanic*, visible in the cards themselves; the *offer* is a book a month, and selling "three
  curated books" oversells what anyone actually receives, which is one. This settles a rule that
  previously allowed either branch — *"derive it from `dropChoices.length` at render time, or omit
  it"* — and it is now **omit, always**. §27's promo rule already said exactly this for the video
  (*"a new book every month", never "one of three"*); the app's own copy was the half that had not
  caught up.
  **The hardcoding ban is unchanged and is now moot by construction:** a number written into
  `en.json`/`hi.json` is a confident wrong number (§1.5) the first month a drop ships short, and a
  translated one cannot be corrected without a release — so no string carries one, and the code
  that used to supply the figure is gone rather than left to be re-used.
- **A claimed book is the reader's for good** (owner, 2026-11-24) — it survives a lapsed or
  cancelled subscription. It is on the device and readable offline the moment it downloads (§1.1),
  so revoking it means deleting a book out from under someone mid-read, which is the dark pattern
  §1.3 forbids. What lapsing stops is claiming the *next* one. The benefit copy may therefore say
  the book is theirs to keep.
- **Paid users of either tier see the same section with a `New` tag, sorted first, and the tag retires** — on
  download or when `dropMonth` rolls over. A permanent tag is noise within a week, and last
  month's carried titles wearing "New" is simply false.

### 12.1 Legal sourcing — what may enter the catalogue
**Two source types, nothing else:** (1) **public domain**, verified by the *edition's* status, not the
work's age — a 1890 text in a 2015 translation is a 2015 copyright, so check the author's death date
against the term in the country of publication *and* the specific edition linked; (2) **a licence that
permits redistribution** — CC-BY, CC-BY-SA, or an explicit written grant. A no-derivatives licence is
fine; the app redistributes the text unchanged.

**"Free to read" is not "free to re-host."** A publisher putting a PDF on their own site grants no
redistribution right whatsoever. The absence of a paywall is not a licence.

**Linking and hosting are different legal positions**, and **this paragraph described the catalogue
wrongly until 2026-12-10.** The rule is unchanged: a reference to someone else's server does not make
FlowRead the distributor, serving the same file from a domain this project controls makes it the
publisher, both are acceptable, **they are not interchangeable**, and moving a book between them is a
legal change rather than a hosting change. What was wrong is which side of it the catalogue sits on.
**The 23 off-site entries are not one group but two**, counted from `free-books.json`:

- **18 are `castefreeindia.com`, which this project owns and operates** — a WordPress site on the
  owner's own Hostinger plan, the same plan that now serves `useflowread.com` (§28.4). For those 18
  **FlowRead is the publisher**, not a referrer, and the protection this paragraph used to claim for
  them never applied. Nothing about their licensing changes — they are public-domain or permissively
  licensed, which is what §12.1 actually requires — but the question for each of them is "may I serve
  this", exactly as it is for a monthly drop.
- **5 are genuinely third-party:** `mkgandhi.org` (3), `tipitaka.org` (1), `archive.org` (1). These
  are the referrer case, and only these.

Two consequences that bind future work:
- **§12.1's "per-book provenance is deliberately not recorded" is a bigger bet on the 18 than it was
  on 23 references.** It stands as the owner's decision, but the narrow-allowlist mitigation is now
  the *only* mitigation for books this project publishes itself. A challenge to one of those is
  answered by re-deriving the edition's status, with no link to a third party to point at.
- **`useflowread.com` does not become a book host by default.** It is §28.4's funnel, and adding book
  files to it is a decision under this section — "may I serve this" — not a convenience of having a
  new server.

**Non-negotiable regardless of convenience:** Z-Library, Library Genesis, Anna's Archive and any
equivalent shadow library. Not as a source, not a mirror, not a fallback, not "just for the ones we
cannot find elsewhere."

**Per-book provenance is deliberately not recorded** (owner). Consequence, accepted knowingly: a
future challenge must be answered by re-deriving why that edition was clear. The mitigation is that
this allowlist is narrow enough that a book outside it should never have been added.

**Monthly drops are bound by this exactly as the bundled catalogue is** — a drop is new content on
infrastructure this project controls, so the question is not "may I read this" but "may I serve
this," every time.

**Leaderboard — planned, not built.** **Opt-in only, never default-shown.** Monthly reset, no
permanent ranking. Free users may view and opt in; badges are subscriber-exclusive. Badges tie to the
monthly drops — start with 1–2 types, expand only if data supports it. **Rejected:** default-visible
leaderboards, permanent rankings, competitive-pressure framing, and a mascot/persona-leveling layer
(tonally wrong against a catalogue holding Ambedkar and Phule) — if gamified identity is revisited,
tie it to *what a user reads*. **Needs a backend beyond §8.6's anonymous counters** (Q5: reuse the
Worker with a new endpoint, or something more structured?).

---

## 14. Share Stats Card

Generated entirely on-device (Canvas), 1080×1080, §15 palette only, app branding on the image —
tasteful and small, never a loud ad. Shared via `Capacitor.Share`. **Free for everyone, not
Pro-gated** — it is prioritised for *distribution* (§21), and the dashboard it nominally lives on is
Pro. **The card fetches nothing** (§1.1). Full layout reasoning in notes §15.

**Entry points, both required:** a visible Share button in the **home header** and on the dashboard;
plus milestone prompts at natural completion moments (book completion, 7/30/100-day streaks), kept
sparse. **A milestone is marked celebrated when the offer is *made*, not accepted** — re-offering
because the user declined is the nagging §8.1 rules out.

**A completion prompt may interrupt only where the engine can prove the reading is done.** RSVP,
Chunk, Scroll and Focus Bold ask at `_handleEnd()` — playback ran past the last word, the engine is
idle, nothing is left to interrupt. **Page mode offers instead of asking**, with a tappable line at
the foot of the final page (owner): arriving on the last page is not reading it. The §4.2 marking is
unchanged; only the offer waits for a deliberate tap, and **it is positioned absolutely over the
stage, never in the flow** — anything occupying vertical space changes what fits on a page (§4.1).
**Streak milestones stay on home**, which also remains the backstop for a book marked read from the
library or finished in a session the engine did not end.

**Content:**
- **Hero-metric framing, not a data dump** — one strong stat, at most three supporting lines. Hero
  priority: a finished book, then the streak, then total words. A named book is the most shareable and
  most on-brand thing on the card; a bare streak could be any habit app.
- **One hero per distinct book count, and the survivor is the narrowest window** — four books in the
  last 7 days says more than four books ever. The all-time hero is the fallback for when no window
  qualifies or counts genuinely differ, never the preferred phrasing.
- **Any multi-book hero carries its books as `hero.bookList`**, normalised — `_coversFor` and
  `_coverPool` must not have to know which kind of hero they were handed.
- **Covers scale with the count:** one gets the cover panel · two or three a **fan** (overlapped in
  the same column, back to front, most recent on top) · four or more a **collage** (headline above a
  single row of four tiles, supporting lines dropped). **One row of four, not two of three** — the
  band is 616px and a cover is 1.375× as tall as wide, so two rows only fit at ~132px tiles where
  nobody can tell which books they are; `_collageFootprint` clamps to height as well as width. **A
  fifth book is not drawn** — the headline states the real number, so the grid is a sampler. **In a
  grid the frame is the tile with artwork centred inside**, the opposite of `_drawCover`'s
  contain-and-shrink; mixing them made every tile a different width.
- **A multi-book card prefers books with real artwork and drops the rest** (owner) — asked for as an
  option, built as a rule, because nobody would ever switch it *on*. Two or more real covers give a
  fan or collage, exactly one gives the single-cover layout, none gives a clean text card. **A
  single-book hero is untouched:** initials work as *that book's* identity and fail as a grid.
- **Only a self-imported DOCX or TXT has no cover.** All 150 catalogue entries carry a `coverImage`
  and `BookCover.cacheRemote()` stores it at download time; a self-imported PDF has its page one. Do
  not reason from the old "two thirds of the catalogue is TXT with no page one" — false now.
- A catalogue cover takes precedence over page one, but **an already-cached page one is never
  replaced** — that is the real edition. The cache is self-validating: unless the bytes decode nothing
  is written, so an old WebView falls back to the typographic cover rather than showing a gap.
  Everything else gets a typographic cover from the title's initials and author, in §15 colours only,
  never the catalogue's placeholder palette.
- Covers are the same third-party artwork the library already displays, cached on the user's own
  device — §12.1 holds, this is not re-hosting. If a licence is challenged, drop that `coverImage`.
- Titles go through `displayTitle()`, which strips the extension everywhere. The stored name stays a
  filename because de-duplication keys on it, but "Finished जाति का विनाश.pdf" must never leave the
  device.
- **The share text carries the Play link**, appended in code rather than embedded in the string so no
  translation can drop or mistype it. §14's "tasteful, not a loud ad" governs the *image*; a card
  reaching a non-user with nowhere to go stops the mechanic one step short of what §21 wants it for.
- **Design with a future "time reclaimed" stat in mind** — supporting lines are a flat ordered array
  in `_extraOptions()`, so adding it is one entry. `NudgeGate` already holds the counters.
- **The covers of one card resolve in parallel against one deadline.** `_coverOf` takes an absolute
  timestamp, not a duration — four four-second races in sequence is a share button that hangs for
  sixteen. Whatever has arrived when the budget expires is drawn.

**Recap windows — offered, never prompted** (owner). Three exist: last 7 days, last 30 days, **this
year** (not "last year", empty for every current user). **At most two offered at once, deduped on the
figures rather than the sentence.** **A window is offered only when it holds substance:** a finished
book, 3+ days read, or an hour of reading. Nothing goes looking for the user — a recap arriving
unbidden in a week they read nothing has no honest phrasing that is not guilt framing. Deliberately
*not* hung on the milestone mechanism, which is celebrate-once with spent flags where a recap is
always available. Those three numbers are the lever if it needs tightening.

**The sheet opens composed, not as a form** (owner) — editable behind one "Change what's on it" tap,
book heroes capped at 2. **The toggle has two states and is never removed**: it first shipped deleting
itself on open, which left no way back, and on a phone an open editor pushes the preview off screen.
**In collage mode the second editor section is the cover picker, not the stat toggles** — `drawCard`
drops the supporting lines there, so offering those toggles was the silent failure §1.5 forbids. At
capacity a fifth tick drops the longest-standing choice rather than being ignored, so the trade is
visible.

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
feel calm, not alarming: jarring visuals work against §8.1.

## 16. i18n (permanent)

Every UI string uses `t('key')` — never hardcoded English. Add keys to `en.json` and `hi.json`
**together**; the owner supplies Hindi. **`i18n.js` has no English fallback**, so a missing key
renders the raw key to a Hindi user. Dynamic strings use `{placeholder}`. Kept in English/Roman
regardless of language: WPM, PDF, DOCX, TXT, OCR, RSVP, and all engine names (RSVP, Chunk, Focus
Bold, Scroll, Page).

---

## 17. What Already Exists

Phases 0–15 are shipped; the code is the authority on details. In brief: PDF/DOCX/TXT/URL import, the
five engines, cleaning engine, bidirectional bridge, chapter detection, auto-resume, wake lock ·
Android device file sync (MediaStore, after a Play rejection over `MANAGE_EXTERNAL_STORAGE`),
share-sheet URL intent, error boundaries · on-device OCR (ML Kit, Latin + Devanagari), 82k-word
offline dictionary, Pro dashboard, "Open with PDF", Paste Text, camera/gallery import · store-launch
polish, real Play Billing, legacy Indic font detection, danda pause, hardware back handling · Hindi
i18n (~240 keys), settings restructure, extra fonts, word-tap setting, notifications v1, Page mode,
Free Books.

**Still open from Phase 14:** `MANAGE_EXTERNAL_STORAGE` re-application, background-OCR foreground
service, SAF folder-picker fallback.

**Phase 15's India CSL copy is superseded** — written under the speed-reading identity. The library,
Hindi localisation and CSL plan all remain relevant; the *copy* must lead with the habit angle. Do not
treat old CSL drafts as final.

**Two notes that outlived their tasks:**
- **H4's real defect was the error taxonomy**, not the symptom: every non-OK `BillingResponseCode`
  collapsed into one string, so a customer who *owned* Pro was told their purchase failed. The
  subscription work is built on the taxonomy that replaced it — keep it.
- **H3's original diagnosis was wrong.** Capacitor 8's LocalNotifications degrades exact → inexact on
  its own, so `SCHEDULE_EXACT_ALARM` was *removed* rather than requested. **Don't re-add it.**

---

## 18. Phase 16 — Reading Habit Pivot

**This table is the authoritative list of *what* Phase 16 contains. `Tasks.md` tracks *where each item
stands***; completed detail is in `Tasks-archive.md`.

| Task | What it is | § |
|---|---|---|
| 16.0a/b | API 36 bump + toolchain; Billing 7.1.1 → 9.1.0 | 2.1 |
| 16.1 | Subscription IAP (`flowread_plus`) + repriced lifetime | 3 |
| 16.2 | Habit interception — the pivot mechanic | 8 |
| 16.3 | Onboarding redesign onto the habit pitch | 9 |
| 16.4 | Monthly curated book drops | 3, 12 |
| 16.5 | Opt-in leaderboard & badges | 13 |
| 16.6 | Share stats card | 14 |
| 16.7 | Offline-triggered reading notification | 10 |
| 16.8 | Home screen widget | 11 |
| 16.9 | Home screen reorder (in-progress first) | — |
| 16.10 | Store listing rewrite onto the habit framing; art and promo video | 0, 27 |
| 16.12–16.17 | Page-mode pagination rewrite · paragraph structure + Page as default · chapter detection · styled headings · catalogue covers on the card · last-page completion | 4.1, 5, 14 |
| 16.18–16.20 | Reading plans (daily page target) · streak freeze · reclaim a lost streak | 3 |
| 16.21–16.22 | Nudge opened the wrong book + three miscounted pages · reading stats | 8.2, 8.5, 19 |
| 16.23–16.28 | Reader profile + peer triggers in onboarding · discovery tips · paywall placement · debug free-tier flag · unlock celebration · share moments | 9, 22–25, 14 |
| 16.29 | Highlights — the investment phase | 26.3 |
| 16.30 | Engine order — Page first | 4 |
| 16.31 | Saved words + dictionary morphology; the dead `HighlightEngine` removed | 26.1, 26.2 |
| 16.36 | Hindi promo video — Hindi screen recording and screenshots, both orientations | 27 |
| 16.37 | English promo — re-shoot the library beat for the drops; caption the book-a-month | 27, 12 |

**Phase 17 is §28** — international markets, the price ladder, the website and EPUB. It does not
supersede this table: 16.5, 16.8, 16.36 and 16.37 stay open and unscheduled.

**Open items needing product-owner input:**
- **Streak freeze — when is it granted, and is it a subscription perk?** (16.19.) §3's value stack is
  closed, so adding it there is a decision. Either way **a freeze is never purchasable on its own**:
  sold in the moment of losing a streak it is a pressure sale against an anxiety the app created
  (§1.3).
- **Reading-plan page targets** — 2 / 10 / 20 is the owner's sketch, not signed off (16.18).
- Leaderboard backend (Q5) · widget classic vs Glance (Q7) · exact copy for the offline notification.
- ~~**Hindi copy sign-off** for the 16.1 and 16.3 strings~~ — signed off 2026-11-23, provisionally,
  to be revisited on user feedback (§21). The §27 end-card copy is still drafted, not signed.

---

## 19. Reading Stats — what a session records

One recorder, `_flushSessionIfActive()` in `views/reader.js`, writing
`{ date, wordsRead, durationMs, wpm, fileId }`. Built around RSVP's play/pause, and all three numbers
were wrong once Page mode became the default, because Page mode has no pause.

1. **Words read is the furthest point reached, not where they stopped.** End-minus-start meant paging
   back subtracted what had been read, and a backward jump past the opening position clamped to zero
   and fell under the 10-word floor — discarding the session outright, including **the streak day**.
   Tracked from `_syncReaderPosition`, the seam every engine calls.
2. **Duration is time spent moving through the book** — per gap between position changes, each capped
   at 3 minutes, not wall clock from open to close. A phone put down otherwise banked the absence.
3. **WPM is measured** (`wordsRead / durationMs`), never stamped from the slider — the dashboard was
   averaging a *slider position*, and in Page mode the bar is hidden. An impossible implied rate
   stores `0`, which `last7DaysAvgWpm` filters, so a forward jump cannot own the average.

**Duration and WPM must keep using the same figure**, or `wpm × time ≠ words`. **Sessions recorded
before this hold slider values**, so the 7-day average is a blend until they age out. **A forward seek
still credits the distance as words read** — pre-existing; the *rate* is dropped but the count is not.

---

## 20. Code Rules

**Architecture.** Vanilla JS only. No frameworks, no build step. No runtime dependencies beyond
pdf.js, mammoth.js and the §2 Capacitor plugins. No npm utility packages. No CSS frameworks.

**Storage.** Never localStorage for purchase/subscription state — always Capacitor Preferences.
localStorage is fine for position, WPM, theme, UI state, nudge target list, nudge thresholds. All keys
prefixed `fr_`.

**Performance.** No layout thrashing during playback; the word stage must repaint at 600+ WPM. Lazy
PDF canvas pages. `requestAnimationFrame` for scroll/page animation. Build spans once, manipulate
classes during playback. **Nudge detection must be battery-conscious** — no tight polling, no wake
locks outside reading views. **Widget updates are event-driven**, pushed on position-save.

**UX.** Reading position is sacred — every navigation calls `savePosition()`. Never more than one
modal at a time. Always show a loading state over 200ms. Never show raw exception text.
**A control offered because something went wrong may not wait on that thing to come right** — it
has to act on its own, immediately. 16.40's Stop button was checked after the next chunk of a
stalled download arrived, so on the dead source it exists for it took the tap and did nothing; the
§1.5 failure being fixed, reintroduced inside the fix. Found on a device, not by the tests that
covered the resumable case. **Nudge
screens always show the escape hatch (§8.1)** — a product/legal rule, not a style preference; no
future task overrides it without an explicit logged owner decision.

**Style.** Functions are verbs, state are nouns, files single-purpose. Comments explain *why*.

**Stop and ask before:** uploading any release build (run §24's check) · any new dependency ·
changing palette or typography · adding a file format · changing pricing · adding a feature not
listed here · extending §8.6's event allowlist · sourcing book content from outside §12.1 · widening
the §8.4 accessibility scope.

---

## 21. Project Status

**Day-to-day tracking is in `Tasks.md`. Verify anything here against Play Console before assuming it
is current.**

- **The pivot is released.** 1.5.4 / versionCode 42 went to production 2026-11-02 at a **full 100%
  rollout from day one** (owner, corrected 2026-12-01 — this section previously recorded a 20%
  staged rollout, which never happened; no release has been staged), clearing builds 33–42.
  Privacy policy rewritten, version-controlled as `privacy_policy.html`, published.
- **Play has received at least up to versionCode 46**, which is further than this section tracked — 45 and 46 are both spent, and what reached which track is only knowable in the Console. **Verify there before trusting anything below.** 1.5.8 now ships as **47**.
- **Latest build this document can vouch for: 1.5.6 / 44** (2026-11-17). **The first build in which §8.6's pings
  actually send** (`ENDPOINT` is filled). **Play Data safety was re-filed as *Optional* 2026-11-21.**
  **The matching policy re-publish was recorded but never happened** — the hosted copy was still
  the 2026-11-02 text when it was checked on 2026-11-24, so production had been pinging against an
  understated policy since 1.5.6. Amended, re-dated and **published 2026-11-24**, verified by
  fetching the live page back byte-identical to `privacy_policy.html`. **Record a publish against
  the hosted file, never against the commit** — that is what went wrong, and a commit is not a
  publish. **Re-publishing is a manual step that committing the file does not perform** — §8.6's two
  allowlist copies and the published policy must keep changing together, so any future amendment
  owes it again.
- **1.5.7 / 45 is built and signed, not yet uploaded** (2026-11-23, `master`). Carries tasks
  16.21–16.31: the investment phase (highlights, saved words, dictionary morphology), the
  celebration, discovery tips, paywall placements, the reader profile, and the two device-reported
  defects — a highlight opening its book at the end instead of at the quote, and a streak reading
  zero before the day's first page. Verified from the artifact, not the config: versionCode 45,
  targetSdk 36, `jar verified`, **no `application-debuggable` flag**, so §24's Debug section cannot
  render in it. Notes in `release-notes-1.5.7.txt`.
  - **⚠️ Never reuse a versionCode. Always bump.** This bullet used to say the opposite — that a
    number built but never uploaded may be rebuilt at the same one, because Play only refuses a
    versionCode it has already received. The second half is true and the rule built on it is still
    wrong, because **the repo cannot tell you whether Play received one.** Play reserves a
    versionCode permanently on *any* upload to *any* track, including an internal or closed test
    and a draft release that was later discarded, and none of that leaves a trace here. 1.5.8 was
    rebuilt at 46 on this reasoning and rejected with *"Version code 46 has already been used"*,
    against a document that recorded 44 as the latest upload. **A number is free only if Play says
    so, and the cost of bumping is nothing.**
  - **A rejected upload can leave the release draft with no artifact**, which Play reports as
    *"You cannot remove all production APKs and Android App Bundles"* — a second, confusing error
    about the draft's state rather than about the build. Discard the draft release and start it
    again with the new bundle; nothing is wrong with the artifact.
  - **Play's "What's new" is 500 characters per language.** The 1.5.6 notes ran 547–602 in every
    locale but Japanese, so they were truncated or hand-trimmed in the console. Check the count
    before writing the file, not after.
- **1.5.5 / 43** carried the Page-mode rewrite, paragraph structure with **Page as the default
  engine**, chapter detection, styled headings, catalogue covers, last-page completion, and the
  catalogue's growth to 150 books. Two of those changes touch state that outlives a session: the
  layout grid went v2 → v3 (every book re-measures once), and `_savePos` decides whether a book
  counts as **read**. Device-verified by the owner; no longer a watch item.
- **Device verification is current as of 2026-11-23** (owner). The branches that were outstanding —
  `nudge-book-selection-fix`, `reader-type-preset`, `feature-discovery-tips`, `paywall-placements` —
  are verified, along with the nudge gate's page counting and the session recorder.
- **Hindi is signed off as of 2026-11-30** (owner) — the 38 investment keys, the 16.1 / 16.3
  strings, and the ~18 usage-access strings 16.38 added. Signed off **provisionally — revisit on
  user feedback**, which is a copy judgement and not a licence to let a key go missing: §16 still
  means an absent key renders raw.
- **1.5.10 / versionCode 49 is the release carrying 16.38's detection swap** (2026-11-30, `master`).
  Notes in `release-notes-1.5.10.txt`, measured against Play's 500-character limit per locale before
  writing rather than after. **The privacy policy was rewritten and re-published with it, and that
  was a correctness fix, not housekeeping**: the hosted copy still described an accessibility
  service the app no longer uses and called usage access *optional* when §8.4 now makes it required,
  so it went false the moment the swap merged. A permissions change is therefore a policy change —
  the two travel together exactly as §8.6's allowlist does. **Published 2026-11-30 and verified by
  fetching the live page back byte-identical** to `privacy_policy.html`, against the hosted file and
  not the commit. **Verified from the artifact, not the config:** versionCode 49, versionName
  1.5.10, targetSdk 36, `jar verified`, **no `application-debuggable`**, and the permission set is
  now `SYSTEM_ALERT_WINDOW` · `PACKAGE_USAGE_STATS` · `FOREGROUND_SERVICE_SPECIAL_USE` ·
  `RECEIVE_BOOT_COMPLETED`, with no accessibility permission and no `SCHEDULE_EXACT_ALARM` (§17).
- **1.6.0 / versionCode 50 is uploaded** (2026-12-15, `master`; confirmed by the owner 2026-12-16). The first
  build to carry EPUB (17.5/17.6), the nudge screen's app icon, 17.12's review ask and the ten-page
  OCR prefix. **A minor-version bump, because a new book format is not a patch.** Notes in
  `release-notes-1.6.0.txt`, measured against Play's 500-character limit per locale before writing.
  **Verified from the artifact, not the config:** versionCode 50, versionName 1.6.0, targetSdk 36,
  minSdk 24, `jar verified`, **no `application-debuggable`**, and the permission set is unchanged
  from 1.5.10 — `com.google.android.play:review` adds only `PlayCoreDialogWrapperActivity` and no
  permission, so **no privacy-policy republish and no Data safety change is owed** (§28.3 rule 7).
  R8 was checked rather than assumed: `FlowReadReviewPlugin`, `requestReview` and `getAppIcons`
  survive under their real names, since a stripped plugin would make the ask fail silently forever.
  **Carries ~12 Hindi EPUB strings that are not signed off** (§16).
- **1.6.1 / versionCode 51 is uploaded** (2026-12-16, `master`; confirmed by the owner the same day). It carries
  **one correctness fix and nothing else**, and that fix is a §1.5 failure that has been shipping
  since Phase 3: `[hidden]` did not hide. `.btn { display: inline-flex }` outranks the user agent's
  `[hidden] { display: none }`, so the home Share button, the "Your words" row and the "Highlights"
  row all rendered while the code believed it had hidden them, and all three took taps and did
  nothing — on the first screen onboarding delivers a new reader to. One global
  `[hidden] { display: none !important }` in `components.css` fixed all three, which is why the rule
  belongs there and not at three call sites; `.share-editor[hidden]` further down that file is the
  same fix applied locally once before, and that near-miss is what makes the general form the right
  one. Also carries the `/read` sample card's badge overflowing its border on a phone-width screen.
  **Verified from the artifact, not the config:** versionCode 51, versionName 1.6.1, targetSdk 36,
  minSdk 24, **no `application-debuggable`**, permission set byte-for-byte 1.6.0's — so no
  privacy-policy republish and no Data safety change is owed (§28.3 rule 7). Notes in
  `release-notes-1.6.1.txt`, longest locale 208 of Play's 500 characters. **Next versionCode is
  52** — 51 is spent, and a number is free only when Play says so. **Owed on it:** a release-build
  pass (everything was checked with R8 off, §24) and the Pro-tier paths, which are unverified on
  this build.
- **17.7 and 17.8 are done and `/read` is live** (2026-12-16) — `platform.js` seams the app from the
  browser, and `useflowread.com/read/` is generated from `www/` at every deploy, never hand-copied
  (§28.5). Deployed byte-verified against the hosted files after a cache purge (§21). The device run
  that signed off 17.7 is what found the `[hidden]` defect above, which is the argument for §28.5's
  rule that the seam commit is device-verified on its own.
- **The listing's art is uploaded** (16.10): 8 screenshots and the 1024×500 feature graphic, built
  by `scripts/store-art/build.py`. The promo video is four cuts, English and Hindi in both
  orientations (§27).
- **16.4 has shipped end to end, and the drops are live** (owner, 2026-12-01): Phase C's remote
  catalogue and Phase D's monthly drops reached production with 1.5.9/1.5.10, and the monthly
  cadence has started running. **It did not close §3's gap** — the drops went to *both* paid tiers
  on 2026-11-24, so shipping them gave the subscription nothing the lifetime tier lacks. §3's gap
  is still open and is now the project's central product question.
- **Tier 1 is filed and the listing is live — 2026-12-16 (owner).** 17.1's prices were filed across
  all four objects (app availability, `pro_lifetime`, and **both base plans separately**, which is
  §28.3 rule 1's silent failure), 17.3's one global listing was entered with both rebuilt
  screenshots, the Privacy policy URL and the accessibility declaration withdrawn, and 1.6.1 was
  uploaded. **What is not closed is the part that is not paperwork: filing is not storing.** Play
  rounds to its own price points — ₹2,999/₹999/₹149 came back as ₹3,000/₹1,000/₹150 on 2026-11-01 —
  so what Play stored must be re-read per country. **It did round the US, exactly as it rounded
  India: `$69.99 → $70`, `$29.99 → $30`, `$4.99 → $5`.** `site/index.html` hardcoded all three and
  was corrected and byte-verified the same day — the app needed nothing, because `purchase.js` holds
  no price and renders only what Play reports. **The ladder survives the rounding** and that was
  re-checked rather than assumed (§1.3): annual is 50% of twelve monthly, lifetime 2.33× annual.
  **Still owed: diff each base plan's country list against the app's**, because a base plan does not
  inherit it and a market missing from one sells nothing and reports no error (§28.3 rule 1).
- **Hindi is signed off as of 2026-12-16** (owner) — the ~12 EPUB strings from 1.6.0, 17.8's ~5 web
  strings, `onboarding.ready.body`, and the five drops strings that post-dated the 2026-12-16
  sign-off. Provisional and revisited on user feedback, as before, which §16 makes a copy judgement
  and never a licence to let a key go missing.
- **1.6.2 / versionCode 52 is uploaded** (2026-12-16, `master`; confirmed by the owner). It carries
  **16.40's stall notice** — a download that goes quiet now says the book's server is slow rather
  than the reader's connection, keeps running, and offers to stop — and the drops copy rewrite
  (§12's *one book a month*, no count named anywhere). **Verified from the artifact, not the
  config:** versionCode 52, versionName 1.6.2, targetSdk 36, minSdk 24, `apksigner` **Verifies**
  under the v2 scheme with the FlowRead certificate (SHA-256 `4a5a5e5c…509d0361`), and **no
  `application-debuggable`**, so §24's Debug section cannot render. **No `usesCleartextTraffic`** —
  16.40's device rig needed a debug-only manifest and it is confirmed absent here. The permission
  set is unchanged since 1.6.0 (the manifest's last edit was 17.6), so **no privacy-policy republish
  and no Data safety change is owed** (§28.3 rule 7). R8 was checked rather than assumed: every
  native plugin entry point survives under its real name, and 16.40's own code is JavaScript in
  `assets/public`, which R8 does not touch. Notes in `release-notes-1.6.2.txt`, longest locale 269
  of Play's 500, measured before writing. **`jarsigner -verify` reports "jar is unsigned" on these
  builds and that is not a fault** — AGP signs v2 with no v1 JAR signature; `apksigner` is the tool.
  **The Pro tier is device-verified on this build** (owner, 2026-12-16) — OCR, device sync, the URL
  reader, DOCX/TXT import, the drops and the Pro library grid — which is the half of §24's matrix
  that only exists because the debug build keeps the real `applicationId`. **Still owed: a run on a
  release build**, since everything else here is static verification of the artifact.
- **Immediate priority is now Phase 17 (§28)** — Tier 1 international, decided 2026-12-10. The
  annual at `$29.99` is the rung below ₹2,999 that this line used to ask for; the recurring
  exclusive for the subscription (§3) is **not** solved by it and stays open, now at a price where
  it matters more. **16.8 (widget) is deferred by the owner** until there is traction; **16.5
  (leaderboard)** needs Q5 and a backend.
- **Platforms:** Android first. iOS store setup not started; no iOS path planned for the nudge system
  or the widget.
- **Distribution context (for product decisions):** the bottleneck is **distribution**, not retention
  or monetisation. That is why the share card is prioritised partly for reach, and why Phase 16
  favours mechanics with plausible organic spread.

---

## 22. Feature Discovery — Rotating Tips

A user can read for weeks without learning that their own PDFs work, that long-pressing a word looks
it up, or that a PDF can be read against its original pages. None of those earns a permanent place in
the UI, and nobody opens a help screen. `features/tips.js` owns the pool, the cursor and the
bookkeeping. Two surfaces: the **nudge unlock modal** (after every completed nudge-read, inert text)
and the **home strip** (one a day, tappable when the tip has a destination).

1. **Nothing goes on the nudge screen itself.** That screen has two deliberate peers — Start reading
   and the escape hatch §8.1 and §20 make a product rule. A third thing to tap makes the escape hatch
   one of three, which is how a nudge starts reading as a wall. **The unlock modal is the nudge path's
   slot:** the threshold is met, nothing is withheld or interrupted, the user has just succeeded, and
   it needs no throttle because a completed nudge-read is rare and earned. Weighed and rejected, not
   overlooked; re-adding needs a logged decision.
2. **Relevance is a gate, and it is not a cap.** `when()` asks whether *this user* has any use for the
   tip. Separately **every tip is spent after three shows**, acted on or not, because a tip that keeps
   arriving after being understood and declined is the nagging §1.6 rules out. Capability tips also
   retire the first time the user does the thing — `TipsFeature.markDone()`, called from the feature
   itself (`dictionary.js`, `bridge.js`, `share-handler.js`), never from the strip.
3. **Tappable only where nothing else is pending.** On the strip a tap does the thing the sentence
   describes. In the unlock modal it is inert: that modal exists for the choice between the book and
   the app just earned, and navigating off it would discard what they read for.
4. **A tip is never truncated** (owner) — not on the strip, not in the modal. A Hindi tip is routinely
   longer than its English twin, and a slot whose whole job is to explain something cannot clip the
   explanation. Both wrap to as many lines as needed.
5. **A tip must never teach a locked feature.** DOCX/TXT import and Scan are Pro, so the import tip
   names PDF **and EPUB**, both free (§28.6), and the scan tip is gated on Pro; the `url` tip is gated the same way. A tip for
   something the user cannot do is an advert, and §3 rules those out. (The `url` tip covers the least
   discoverable thing the app does — **that FlowRead appears in the browser's own share sheet** — so
   its `go` focuses the URL card, since no in-app tap can open another app's share menu.)
6. **Rotation is round-robin from a stored cursor, not random.** Random is right for the nudge's six
   interchangeable subtitles and wrong for a dozen distinct tips: it repeats one three times before
   another is seen. One tip per calendar day, the same one all day — picking per render reshuffles it
   every time the user backs out of a reader, which reads as a glitch and spends the cap in an
   afternoon.

**No analytics event** — `tip_shown` is not in §8.6's allowlist and was deliberately not added;
retirement-on-action already shows up in `import_completed` and `book_opened`.

**The dictionary is free in code, as §3 has always said.** `showDictionaryModal()` gated the lookup on
`AppState.isPro` and sent every free user to a paywall — a contradiction that shipped unnoticed
because nothing advertised the feature to the users it was withheld from. **The gate was the bug, not
the table.**

---

## 23. Paywall Placement

One modal — `showPaywall()` in `features/purchase.js` — lifetime row first and preselected (§1.3).
`showOcrPaywall()` is an alias, since §3 folded OCR into lifetime. Every call site passes a `source`,
carried by `paywall_shown`, so placements are rankable rather than argued about.

**The stance (owner):** show what Pro adds without apology, but never unnecessarily and never
repeatedly. **The test is whether the user is, at that moment, looking at the thing they would be
buying.** If they are, naming the price is service. If not, it is an advert, and §3 rules those out.

Sources: `url-reader` · `docx-import` · `txt-import` · `image-scan` · `scanned-pdf` · `share` ·
`nudge-apps` · `font` · `theme` · `device-sync` · `dashboard` · `settings`. `source` is free-text in
both client and Worker, so a new placement needs no allowlist change — but it must stay a *feature*
name, and §8.6's third receiver rule holds: **no dimension may ever carry a package name.**

**Settings → Unlock FlowRead is the only non-reactive placement.** Every other fires because the user
hit a wall; without it there is no way to *decide* to pay, and §1.3 requires lifetime stay
"prominently offered and genuinely purchasable". Shown only to a non-purchaser, on a screen they
navigated to themselves. **Not on home, not a banner, nothing that follows them.** **It is one button
— "Unlock the full power of FlowRead" — and nothing else** (owner): **a purchase entry point names
itself and gets out of the way. The pitch belongs in the paywall, once.**

**Two rules that produced the rest of this work:**
1. **A locked control must do something when tapped.** A `disabled` lock icon is a silent failure
   (§1.5) *and* the best-timed paywall in the app discarded — the user has just pointed at exactly
   what they would buy. **Any future Pro gate inherits this:** mark it, let it be tapped, say what it
   costs.
2. **A gated screen should show itself before it asks.** The dashboard opens for real with the user's
   **own** top-line figures and one card naming what Pro adds. **Nothing may be fabricated** — the KPI
   tiles are the real ones and the withheld parts are *named* rather than blurred. `paywall_shown`
   fires when the user taps the card's button, not on arriving, so the event keeps meaning "was
   offered a price".

**Where a paywall must not go:**
- **The nudge screen and the unlock modal** (§8.1, §22). A sales pitch at an interception is the dark
  pattern §1.3 forbids, and the escape hatch may never share a screen with a price. §22's tip slot is
  not a loophole: a tip names a feature, never a price.
- **Book completion and streak milestones** — the emotional peak, and §14 already owns it with the
  share prompt, the distribution play in a distribution-bound product. Do not trade a share for a
  paywall impression.
- **The Free Books library** — the 150-book catalogue is free by §3 and **no part of it may ever
  be gated**. **The monthly drops are the one exception** (owner, 2026-11-24), because they are not
  the catalogue: net-new, subscription-only content in its own labelled section, where rule 1 above
  applies in full — the cards are real, tappable, and name the price. The exception is **that
  section only**; it does not reach the 150 below it, and a drop card may never be mixed into the
  catalogue grid, or §3's "the **entire** library" stops being true on the one screen that proves
  it. See §12.
- **Reading itself** — engines, Page mode, the bridge, the dictionary, own-PDF **and own-EPUB**
  import. Free by §3, and not to be gated later. **EPUB sits with PDF and not with DOCX/TXT on
  purpose** (owner, 2026-12-10): outside India it is *the* book format, so gating it would gate
  reading in the markets §28 exists to win. The asymmetry with DOCX/TXT is deliberate — those are
  document formats someone converts into, not what a book arrives as.

**Sequencing:** new placements come from `paywall_shown` data, not guesses. One caution that is not
optional: §3 records that the **subscription carries no recurring value** until the drops ship, so
every new surface sells that harder. New copy leads with the one-time purchase, as the modal does.

---

## 24. The Debug Flag — and the release check it needs

**Settings → Debug → "Simulate the free tier"** makes every entitlement gate answer *free*, so §23's
free-tier surfaces can be checked on a device whose account owns `pro_lifetime` — without it they
cannot be, since `refreshEntitlements()` queries Play every launch and a one-time purchase is owned
forever.

**Second action in the same section: "Reset share prompts"** (added 2026-11-20), which forgets
which books and streaks have been celebrated. §14 makes a completion prompt one-shot — an offer is
spent when it is *shown*, and first-run seeding marks every already-finished book as history rather
than news — so finishing one book across five engines spends the offer on whichever engine reached
the end first, and a book finished before the build was installed never offers at all. Both are
correct in production and make the feature impossible to re-check on a device, which is this
section's whole reason to exist. Two details that are not optional: **`fr_share_seeded` is left
set**, because clearing it makes the next home render re-seed everything straight back in; and the
reset arms a **one-render skip** of `checkMilestones()`, because home is §14's backstop and the walk
from Settings to a book goes through it, which would otherwise spend the offer before the reader
could raise it. It clears only this bookkeeping — no position, no library, no session — so the worst
it can do is re-offer a share.

**Before building any release: confirm the Debug section is absent from Settings.** If it is visible
that build is debuggable and must not be uploaded — for reasons unrelated to this flag.

**That check is the backstop, not the mechanism**, because a release checklist is the weakest
guarantee available and this project has already been burned by one (§2.1). The flag is
*structurally* unshippable: **the row cannot render in a release build** (`window.Capacitor.DEBUG` is
injected from `FLAG_DEBUGGABLE` before `index.html` loads, and `minifyEnabled true` means a release
build is not debuggable; `isDebugBuild()` reads it, the section is gated on it, and
`setDebugForcedFree()` refuses to write without it) · **the flag is inert in release even if the key
is set** (`debugForcedFree()` checks the build before the key) · and Play refuses an upload marked
`android:debuggable="true"` regardless.

**Two properties that must not be weakened:**
- **It can only withhold, never grant.** Every gate returns `false` under the flag; nothing reads it
  to turn anything *on*. Worst case if it escaped is a paying user whose features are hidden —
  visible and instantly reversible. **A "simulate Pro" toggle would be an unlock vector and must not
  be added**; a developer's own purchase supplies that half of the matrix.
- **The key lives in `localStorage`, not Preferences.** §20 forbids localStorage for *purchase state*;
  this is a dev-only lens that cannot carry an entitlement, and in Preferences it would survive an
  app-data clear. **Do not "correct" it.**

`hasOcrAccess()` checks the flag before the `ocr_vision` purchase, or a legacy owner would keep OCR
while simulating free. `refreshEntitlements()` still writes the real entitlements (they are true — the
flag is a lens, not a revocation) and resets the in-memory flags afterwards, since `hasProAccess()`
short-circuits before `hasSubscription()`.

**A debug build is not a release rehearsal.** R8 is off (`minifyEnabled` applies to `release` only),
so anything verified this way still needs a pass on a release build. Debug and release share
`applicationId com.flowread.app` with different keys, so swapping requires an uninstall, which wipes
the library, positions and streak. The purchase comes back; the reading history does not.

**The debug build must keep the real `applicationId`, and that is this section's precondition
rather than a build detail** (2026-12-16). `applicationIdSuffix ".debug"` was added so a test build
could sit beside a Play install without the uninstall above — and it silently removed the half of
the matrix this whole section exists for. A suffixed package is a *different app* to Play Billing:
`refreshEntitlements()` finds no purchase, every gate answers free whatever the flag says, and
"Simulate the free tier" has nothing to simulate against. **The flag can only ever withhold, so the
Pro half has to come from a real purchase against the real package name.** Verified on the owner's
device on 2026-12-16: at `com.flowread.app`, debug-signed, Play resolves `pro_lifetime` and
`isDebugBuild()` is true, so both tiers are reachable on one install. The suffix survives behind
`-PsideBySide` for the narrow case it was right for — comparing UI against a store build — and the
cost is written beside it in `android/app/build.gradle`.

---

## 25. The Unlock Celebration — variable reward

The unlock modal is the only moment where the user has unambiguously done the thing this product
exists for: they were on their way into Instagram and read instead. `features/celebration.js` owns the
pools, counters and tier decision; `nudge.js` draws the modal.

**The mechanic is variable *magnitude*, not variable decoration.** If every unlock celebrates equally
hard the user calibrates inside a week however many skins it has. So the great majority are quiet (a
rotating line, the credit, the count) and a small minority are genuinely bigger, carrying a real
milestone and the only animation this feature draws. **What makes that honest rather than a dice
roll:** milestones fire on measured thresholds the user actually crossed — 1, 5, 10, 25, 50, 100, 250
nudge-reads, and day runs of 3, 7, 14, 30 — each **once ever**. Unpredictable to the user,
deterministic in code. A day run beats a count when both cross on the same read, because a run cannot
be caught up on; the count milestone is left unspent rather than stacked.

**The modal is four lines:** a rotating title, a rotating plain-language sentence carrying the benefit,
one small DM Mono **receipt** carrying every figure, and the rotating count line. The figures were
originally *in* the sentence, and five variants of a number-dump is still a number-dump, because the
numbers are the shape of the sentence and the wording around them is noise. **§8.2 asks for the reset
to be visible, never for it to be the headline. Do not put them back.**

1. **Nothing may be invented.** §23's bar on fabricated figures applies here. *"You saved 15 minutes
   of scrolling"* is unmeasurable and therefore unsayable, however motivating it reads. What **is**
   measured is how many times they chose the book. **"Invested", never "saved".**
2. **Counters are derived from an append-only list, never stored beside it.** `fr_nudge_reads` is
   dates; total, week and day run are computed — the same discipline as `computeStreak()`, because a
   stored total and a stored list drift and then the modal congratulates the user on a number nothing
   can substantiate. The week is **Monday-to-today, not a rolling seven days**, because the copy says
   "this week".
3. **The visual stays inside §15:** three variants (bloom, sweep, ring), under a second, ease-out,
   accent palette only, no bounce, one pseudo-element, no extra DOM. Confetti was **rejected** — this
   screen is two taps from the nudge, where the brief is explicitly calm, not alarming. Copy rotation
   is random; the **visual** is round-robin, because a milestone is rare enough that a random pick
   would plausibly repeat, and at that frequency the repeat is what gets noticed.
4. **A pool never repeats its previous pick** — excluded, not merely made unlikely, and remembered in
   storage rather than memory, because consecutive unlocks are usually separate app sessions.
5. **Reduced motion is honoured in both layers** — the JS withholds the variant class and the CSS
   hides the pseudo-element. The first rule in the stylesheet to respect the preference; anything
   animated added later should.

**Haptics are deliberately an empty function with the call site in place** (owner). A haptic is
confirmation, not reinforcement: vibration has no perceptible dynamic range, so it cannot carry the
variable-magnitude job, and turning it on costs `android.permission.VIBRATE` permanently. Where it
would earn that is as punctuation on the milestone alone — **judge it on a device once the milestone
visual is real.**

**No analytics event** — `nudge_read_completed` already fires at this moment and §8.6's allowlist
stays closed. `CelebrationFeature.stats()` is exposed for the dashboard and §14's future "time
reclaimed" line, which these are the only honest figures for.

---

## 26. Investment — saved words and highlights (both built)

§25 gave the loop its variable reward; this is the fourth phase of the same model — the user puts
something *in*, which makes the app better for them than it was yesterday and loads the next trigger
without the app having to nag.

**Why an investment of this kind at all:** it is the only candidate that creates **content the user
made** — it accrues, it is theirs, it exists nowhere else — and the only one that makes a *finished*
book worth reopening, where §4.2 otherwise treats finishing as the end of a book's life.

### 26.1 Saved words — built 2026-11-20

Every word looked up is kept, grouped by the book it was met in, on a Words screen reached from the
home header with its count on the button. Taken first because it is the same investment at a
fraction of the cost: the dictionary already exists, is already free, is already bound in all five
engines, and lookups were already happening — the app simply discarded the result. No new gesture,
no text selection, no new storage model, and **unlike highlights it works in RSVP and Chunk**, where
there is nothing on screen to select.

- **A word is kept only when the lookup was worth something** — a definition was found, or the user
  chose Google. The list therefore cannot fill with OCR noise or "no definition found" rows, so it is
  honest by construction rather than filtered at render time (§1.5).
- **Identity is the resolved base form** (§26.2), so `books`, `book` and `book's` are one entry, not
  three. **First save wins:** a word met again in a second book stays attributed to where it was
  first met, which is the read the reader will remember.
- **The count is on the home screen, not just inside the words screen.** An investment nobody can
  watch accumulating is not felt — that is the whole mechanic, not decoration. It is **its own row
  below the library, not a header button**: that row is navigation, is built for three buttons each
  at `flex: 1`, and a fourth wrapped and split its own label on a phone. A word collection is
  *content*, so it sits with the books. Full width also shows the count better than a badge in a
  crowded row, and unlike a chip inside the library section it does not vanish when the library is
  empty. **A row, never a card** — a card here reads as an unanswered to-do, which is why §22's tip
  is one line too.
- **`localStorage` under `fr_saved_words`**, consistent with `fr_library` and for the same reason:
  small records, not file data, and §20 reserves Preferences for purchase state alone. Capped at
  1,000 (~100 KB) dropping the oldest, as a quota guard rather than a product limit.
- **Free, never Pro** — §23 puts reading on the never-gate list, and this is reading.

### 26.2 The dictionary was not missing words — it was missing morphology

Reported as "missing a lot of words, even simple ones". The asset was never the problem: **82,559
entries**, essentially all of WordNet's lemma space. `lookupWord()` did an exact key match, so every
*inflected* form missed — `books`, `went`, `houses`, `walked`, `children`, `cities`, `women`,
`taught` all reported no definition while `book`, `go` and `child` sat in the file. Ten of eighteen
ordinary words tested. That is also why it felt arbitrary: whether a word worked depended on an
invisible property of the data.

`features/morphology.js` is WordNet's own answer (Morphy) — try the word as given, then an
irregular-forms table, then suffix rules, first dictionary hit wins. The same 46-word sample goes
from 36 hits to 43; the three that still miss are `the`, `of` and `and`, function words WordNet has
no entry for at all. Three rules on it:

1. **The word as typed is always tried first.** `bus` must not become `bu`, and `better` must keep
   its own entry rather than being redirected to `good`. Order is the entire guarantee — a rule can
   only ever apply to a word the dictionary does not already hold.
2. **One letter before two.** The bare `-s` rule runs *before* `-es`, because when both stems are
   real words whichever is tried first wins — with `-es` ahead, `castes` resolved to `cast`, `notes`
   to `not` and `rates` to `rat`. Found in testing, and it is silent: every one of those returns a
   real definition for the wrong word.
3. **A rule may only shorten, never guess at meaning.** Everything is orthographic; the irregular
   table is the one place a word maps to a different stem, and it is a fixed list.

**When the entry shown is not the word tapped, the modal says so** (`shown for: book`). Without it a
dictionary that resolves inflections looks like one answering a different question (§1.5).

**Known and accepted:** a few plurals are their own WordNet entries with their own meanings —
`names` is "verbal abuse", `rates` is "a local tax". A direct hit wins, so that is what shows. Fixing
it would mean overriding a direct hit with a guess, which is what rule 1 forbids.

**A non-Latin word now fails honestly.** The lookup key strips to ASCII, so a Devanagari word
produced an empty string and `showDictionaryModal()` returned *before showing anything* — no modal,
no message, no response to the long-press, while §22's tip told Hindi readers the feature existed.
It now names the limitation and still offers Google, which handles Devanagari fine.

### 26.3 Highlights — built 2026-11-20

`features/highlights.js` owns the store, the mode and the range lookup. The engines own the tint,
the reader owns the chrome and the list — those surfaces have nothing in common beyond asking this
module a question.

**No notes, highlights only** (owner, 2026-11-20) — which removes the text input and the keyboard in
the reader. The data model keeps room for a note field without showing one.

**Native text selection is not used, and that is the decision everything else rests on.** The
gesture conflict is three-way, not the two-way one first assumed: `user-select: none` is global on
`body`, `word-tap.js` owns long-press for the dictionary, and **Page mode's horizontal drag is the
page turn — drag-to-select and swipe-to-turn are the same gesture**, in the default engine where
every nudged read lands (§8.5). Also, the §6 Normal view renders PDF pages to `<canvas>` with no
text layer, so there is no text there to select at all.

**So: tap the first word, tap the last word.** Entered from a glyph button in the reader header —
that row does not wrap and its filename truncates, so one compact button costs filename width rather
than breaking the layout the way a fourth home-header button did (§26.1). The bar under the header
carries the instruction, the second tap commits, and the mode exits itself, so there is never a mode
left on and never a mode plus a modal (§20). Same word twice is a one-word highlight; a backwards
second tap normalises, because catching the start of a sentence often means swiping back first.

**The commit is the second tap, so Undo has to be real.** There is no confirm step — that is what
keeps a highlight at two taps instead of four — so a mis-tap must cost one action. The bar stays for
five seconds as "Highlighted · Undo" rather than firing a toast, because `showToast()` carries no
action and an Undo nobody can press is not one.

**In RSVP and Chunk the same button marks the sentence the reader is on** — one tap, no selection,
the same word-range model, bounded by the punctuation those engines already pause on (§4). One
feature to explain rather than two, and §1.5 is satisfied without introducing notes. Neither engine
tints, since neither shows the surrounding text; the mark appears in the panel list and on the
library row.

**Tap handling is one capture listener per surface, never per word.** It has to beat both the
word-tap dictionary binding and the chrome toggle underneath, and a leaf released by Page mode's LRU
must not take the handler with it. Page matches a span to a word by position (the one-span-per-word
correspondence `_bindLeaf` already relies on); Focus Bold and Scroll carry `data-index` already, so
one delegated listener on the reader serves both. **Page's handler is cleared in `_createShell`** —
the listener dies with its shell, and the attach guard would otherwise keep the next shell from ever
getting one.

**A highlight is two word indices**, which is what makes it survive a page turn mid-highlight (a
quote routinely straddles a break, so swipe stays live during the mode), the §4.1 rule 3 renumber, a
font-scale change and a different device width. Each leaf tints whichever of its own words fall in
the range, so neither page knows the other exists.

**A highlight is a background tint on existing spans and nothing structural.** Anything occupying
vertical space reflows pagination and forces a `fr_page_layout` v3 → v4 bump, re-measuring every
book on upgrade (§4.1 rule 4).

**Highlights survive a delete and re-import of the same book** (owner, 2026-11-20). `generateFileId()`
is content-derived, so they return by themselves — intended, not incidental.

**Four places, four reasons:** in the reader as a list **inside the index panel**, which jumps to
the word index (the seam the §6 bridge and chapter nav already use) — it shares that panel rather
than earning a sixth chrome button, because it is the same kind of thing and the panel exists for
exactly that; above the chapter search, or a book with 65 chapters buries it — and **capped and
scrolled on its own**, because the panel is a column flex box whose only scroller is the chapter
list, so an uncapped section there cannot shrink below its content and pushed the search field and
the whole index past the bottom edge where nothing could reach them (the list also needs
`min-height: 0`, without which its own `overflow-y` cannot take effect) · **the global screen above**
· **on the home library row as a
count** — on **all four** render paths, because Pro renders the library as a grid of cards and the
count first went onto the two row paths only, making it invisible to exactly the users who have Pro
· **on the
share card**, second in hero priority under a named finished book — a quoted line is the strongest
share material this app could have, and §21 puts it in a distribution bottleneck. Two rules on the
quote: **length is capped at share time, not at highlight time** (people highlight paragraphs, and
§14 forbids truncating the thing a slot exists to show, so long highlights are left out of the picker
rather than ellipsised), and **the card must name the book**, which doubles as attribution for
quoting copyrighted text.

**The quote's budget covers the attribution, not just the quote** (`QUOTE_BUDGET_CHARS`, 150). A
quote hero always carries its book's cover, so it wraps into a 496px column at six lines, and
`_fitHero` ellipsises the **last** line when even 30px overflows — which in this hero is the
attribution. Testing caught it: 140 characters plus "Hind Swaraj" fits, the same quote plus "The
Wealth of Nations, Volume One" runs to seven lines and loses the credit. So a long title means a
shorter quote qualifies, and an unattributed quotation is unreachable rather than unlikely.
`_wrap()` also learned to honour `\n`, because canvas `fillText` does not and the attribution would
otherwise have drawn as a stray glyph mid-sentence.

**There is a global highlights screen, and it is grouped by book** (owner, 2026-11-20, reversing
the original "no global screen"). The concern that produced that rule stands and is now a
*condition*: an **ungrouped** stream of quotes from six books is a feed, not a collection. Under a
book title, with its own count, it is what the reader kept from that read — and one entry point
instead of six, which is what was actually asked for. Two consequences that are load-bearing:
**tapping a quote opens its book at that word**, through `resumeFromLibrary`'s `startIndex`, which
must beat the completed-book reset to word zero — a finished book is exactly the one a highlight
sends you back into (§4.2), and landing on page one instead of the quote is the silent failure §1.5
forbids. And **book order is recency while order inside a book is reading order**, the store's own,
which is also what the reader's panel list shows. Saved words keep the single ungrouped list
(§26.1) because a vocabulary genuinely is one list; a book's marks are not.

**The home row is the same control as §26.1's, and the class is shared** (`.home-collection-row`) —
two investments of the same kind, so a second typography scale for the second one would break §15
for nothing. Each row hides itself at zero. **Free, never Pro** — §23 puts reading itself on the never-gate list and
a highlight is reading; gating it later would be the dictionary mistake again.

**The button is drawn, not a font glyph.** Unicode has no highlighter: U+25AE read as a cursor or a
stop button, a pencil would promise the notes this section leaves out, and a marker emoji breaks
§15's monochrome palette and cannot be relied on to exist in a minSdk 24 WebView. Inline SVG is what
`dictionary.js`'s `_searchGlyph()` already does for the same reasons — it inherits `currentColor`, so
the `.active` accent state needs no extra rule. **The band beneath the nib is load-bearing**: it is
what separates a highlighter from a pen at 18px, and §22's tip copy already says "tap the
highlighter". **No string may name the glyph** — `highlights.empty.body` said "tap the ▮ button" in
both languages and was wrong the moment the icon changed. Copy describes the control, never the
character.

**Discoverability is §22's job, not a help screen.** **Two tips, not one** — `highlights` teaches
the gesture and retires on the first commit; `highlights_screen` reveals that the marks are
collected somewhere and retires on the first visit. They are separate because §22.3 makes a strip
tap do what its sentence describes, and sending "tap the highlighter" to a list is a non-sequitur. And a highlight is the one thing here that gives a
notification something true and specific to say, which is exactly how it becomes nagging: §10's
discipline applies, and "revisit your highlights" must never fire on a book touched an hour ago.

---

## 27. The store promo video

`video/` is a Remotion project, outside the app bundle. **Four renders come off two compositions:**
orientation is layout, locale is copy, and the edit is not duplicated. Beats, timings, clips and the
bed live in `Promo.tsx`; `PromoVertical.tsx` imports them and changes only position; **every word on
screen lives in `strings.ts`.** A caption changed in one place must not need changing in four.

1. **Nothing zooms or pans the footage.** A screen recording already moves, and a zoom inside a
   fixed phone crops the app's own chrome — the engine tab row went missing that way. Where a screen
   needs to be bigger, the camera **scales the whole device**, so the layout is never cropped and
   never reflows, and it holds still for the beat rather than drifting through it.
2. **The push stops where the escape hatch does.** At 1.40 landscape it cut off "Continue to
   Instagram anyway" while the next caption claimed *"Always your choice"*. §8.1 is a product rule
   and a promo whose footage contradicts its caption is worse than one with small text.
3. **The vertical cut's bottom fifth belongs to the platform.** Reels and Shorts cover it with
   captions, the handle and the audio bar. **No call to action may sit below 1536px.** Every one of
   them did, once.
4. **The feed is drawn, never recorded.** A real capture put a stranger's account, their post and
   their engagement counts into a store listing, which is not ours to publish, and drawing it keeps
   the video clear of another company's marks.
5. **The bed is normalised in `public/audio`, not attenuated in the composition**, and fades are in
   frames against `durationInFrames` so a runtime change cannot strand them.
6. **Frames render as PNG at CRF 15.** JPEG frames spent a lossy generation on small app text before
   the encoder saw it, and the default CRF handed the vertical cut fewer bits than the landscape one
   while it carried 2.2× the fine detail.
7. **Noto Sans Devanagari is bundled, not fetched** — appended to the font stack as a per-glyph
   fallback the way `css/base.css` does it, so Latin words keep the Latin face inside a Hindi line.
8. **Caption staggers scale to the time available.** Fixed per-word offsets put a long line's exit
   after its own end; Hindi found it first only because the same sentence takes more words.

**Remotion is not MIT.** Free for companies of three people or fewer, including commercial use; four
or more needs a paid licence, and the terms change in 5.0. The plugin is MIT; the library is not.

**Owed, and both are *footage* debts rather than edit debts** (owner, 2026-11-24 — tracked as
16.36 and 16.37 in `Tasks.md`):

1. **The Hindi cut needs Hindi footage.** Every word on screen is already Hindi, but the recording
   underneath is an English device — so a Hindi viewer is read Hindi captions over English chrome,
   which is worse than an honest English cut. Needs a device in Hindi, re-recorded for **both**
   orientations, and the screenshots re-taken the same way. The Hindi end-card copy (tagline, the
   three features, the store line) is still **drafted, not signed off** — the script stopped at
   "FlowRead".
2. **The English cut's library beat is now wrong.** It was shot before §12's remote catalogue and
   the monthly drops, so it shows a library that never changes and says nothing about a book a
   month. The beat must show the drops section and new arrivals, and its caption must carry the
   one-book-a-month promise. **The caption may not name a count** — §12 binds the video exactly as
   it binds the app, because a promo is the one place a wrong number cannot be corrected without a
   re-render.

**A footage change is not a re-edit** (§27): beats, timings and `strings.ts` are shared, so new
clips drop into the existing compositions and four renders come off two of them. Re-recording is
the work; re-cutting is not.

---

## 28. Phase 17 — International (decided 2026-12-10)

> **The field reasoning — the competitor price table, the market shortlist, and what was rejected —
> is in notes §28. Read it before changing a price or adding a market.**

**The move.** FlowRead's prices were set for India. The international friction-app category — one
sec, Jomo, Clearspace, Opal, Unpluq — charges **$18–100/year**, its buyers are subscription-native,
and none of it offers a credible lifetime. Phase 17 takes the app as it stands into four
English-speaking markets at category prices, makes EPUB a first-class format, and builds
`useflowread.com` as the top of the funnel. **India is untouched**: same prices, same catalogue
ordering, same Hindi, same nudge.

**What this phase is not.** Not a rewrite, not a second app, not an iOS port, and not a change to
any §1 principle. Offline-first, no accounts, no reading-content tracking and the nudge's escape
hatch all hold exactly as written — a new market does not buy an exception to any of them.

### 28.1 Markets

**Tier 1 is now US · Canada · Australia · New Zealand** — the English listing already exists and no
new copy is owed for any of them. Chosen on spend-per-user against localisation debt.

**The UK and Ireland are out, and that is the direct consequence of §28.3's trader decision**
(owner, 2026-12-16: **declared non-trader**). Play's rule is that non-trader is available only to a
developer who **does not distribute in the EEA or the UK**, and monetisation — paid apps, IAP or
subscriptions — is itself what makes a developer a trader. So the two options §28.3 named were
real, and the owner took the second one: no registered business address, no home address published
to the world, and **no UK or Ireland**. Two things follow and neither is optional:
- **No release track may list an EEA country or the UK** while non-trader stands, India's tracks
  included. A declaration that is accurate on the day it is filed and false a week later is the same
  false declaration, and Google re-asks developers whose account activity looks like trading.
- **Adding the UK, Ireland or any EEA market later is not a country checkbox** — it is a trader
  declaration first, with the address question answered, and §28.3 rule 4's dates apply to it.

- **Tier 2 is named so it is not re-argued, and it is not scheduled:** Netherlands, Sweden, Norway,
  Denmark, Switzerland, Singapore, UAE, then Germany with a `de-DE` listing. **Nothing in Phase 17
  may assume Tier 2.**
- **Japan and South Korea are deliberately deferred.** They spend more per user than Tier 1 and need
  a native listing, native catalogue and their own competitive read. That is a project, not a country
  checkbox.
- **India stays its own price tier.** Every §28 price is an addition, never a replacement.
- **iOS remains unplanned (§21), and the cost of that is stated once:** in Tier 1 the high-intent
  digital-wellbeing buyer skews iOS, so Android-only is a less contested niche with a smaller funnel.
  Record it as a known ceiling, not a surprise.
- **One tailwind worth keeping in mind:** §8.4's OEM battery problem is milder in Tier 1
  (Samsung/Pixel rather than Xiaomi/Realme/Vivo), and the GPay/UPI block that forced the detection
  swap is India-only. §8.4's "a dead service is an expected state" still holds — it is merely less
  often true.

### 28.2 Pricing

**`$4.99/mo · $29.99/yr · $69.99 lifetime` in the US** — **filed 2026-12-16 and stored by Play as
`$5 · $30 · $70`**, which is its own rounding and not a repricing; the ratios below are unchanged by
it. Scaled per market in notes §28. Annual is
half of twelve months; lifetime is ~2.3× annual, so **lifetime still looks the better buy** (§1.3).
The annual undercuts Opal's *yearly* price and sits beside Jomo's lifetime.

- **Every market gets an explicit price. Never accept Play's auto-conversion** — it yields `$71.43`,
  and the ladder's whole job is to read as deliberate rather than converted.
- **Prices are gross and tax-inclusive**, because Google is merchant of record and that is the number
  the user sees. Net is ~15% below the VAT-exclusive figure; do not reason about margin off the
  sticker.
- **No free trial at launch** (owner). The free tier is generous enough to *be* the trial, and a
  trial is where §1.3's no-hidden-conversion rule gets expensive to police. It may be revisited on
  data; it may never be added quietly.
- **The rung below ₹2,999 that §21 asked for is the annual, not a new product.** No fourth SKU.
- **§3's gap is carried into Tier 1 by decision** (owner, 2026-12-10 — the drops stay in both paid
  tiers). At these prices the subscription has **no** exclusive against the lifetime, so the binding
  consequence is copy: **international store and paywall copy must present the subscription as a way
  to pay over time, not as a tier**, and must lead with lifetime as §23 already requires everywhere.
  A listing that sold `flowread_plus` as a richer tier would be a false claim, which §1.5 forbids
  whatever the conversion data says.
- **Per-market conversion is read in Play Console, never in §8.6's pings.** See §8.6: no dimension
  may carry geography. Play's financial and subscription reports answer it per market and per
  product already.
- **Price changes after launch are not free.** Play's rules for an existing subscriber's price
  increase, and §1.3's no-degradation rule, both apply — a raise is a decision with notice attached,
  not a field edit.

### 28.3 Play Console obligations

1. **Country availability on the production track *and* regional availability plus explicit prices on
   each subscription base plan.** A base plan does **not** inherit the app's country list; a market
   enabled on the app but missing from a base plan sells nothing and reports no error.
2. **A pricing template for `pro_lifetime`**, per-country prices on both base plans.
3. **Tax info complete** for the new regions. Google collects and remits; the profile still has to be
   filed.
4. **DSA trader status — settled 2026-12-16: declared non-trader** (owner), which is the second of
   the two honest options this rule named and takes the UK and Ireland out of Tier 1 (§28.1).
   Every active developer account must declare by **2027-02-01** *regardless of where it
   distributes*; what distribution decides is only whether **non-trader** is an available answer.
   It is available only to a developer who does not distribute in the **EEA or the UK** — and
   monetisation is itself the thing that makes a developer a trader, so the declaration is only true
   for as long as the country lists stay off those markets. **The declaration and the country list
   are one decision, not two**: whoever adds a market adds a trader obligation with it. Declaring as
   a trader instead would publish name, address, phone and D-U-N-S to users worldwide from
   **2027-03-01**, which on a personal account is a home address — that is what this choice avoids,
   and it is why it is not a setting to flip back casually. Failing to declare at all blocks updates
   and risks removal **globally**, India included.
5. **Store listing: one listing for every market, and only the price varies** (owner,
   2026-12-16 — this rule previously called for an `en-US` listing written off the India framing,
   which is now explicitly not the plan). There is no US listing and no India listing: **the
   English listing is the listing, in every market**, and `hi-IN` stays as a *language*, not as a
   market. Two consequences bind the copy. **It must be true in Mumbai and in Toronto at the same
   time**, so regional *framing* is out of it — not the facts that happen to matter more in one
   place (Hindi books and a Hindi interface are true everywhere and stay), but anything that
   addresses one market as though it were the only one. And **a listing defect is now a defect in
   every market at once**, which makes §1.5's accuracy rules a release gate here rather than a copy
   preference: a sentence describing a permission the app no longer asks for, or a format it did
   not have last release, is wrong four times over. Screenshot text is localised **art**, not a
   listing field — a render pass, not a copy pass (§27 owns how it is produced) — and it stays
   per-locale, because art is not copy.
6. **The privacy policy needs a GDPR / UK-GDPR section before the UK ships** — **no longer a Phase 17
   gate**, since §28.1's non-trader decision removes the UK and the EEA from Tier 1. It is owed again
   the day either is added, and it is cheap to write early while §8.6's architecture is fresh;
   what it stops being is a blocker on shipping.
   The original requirement stands as written: — controller identity,
   the legal basis for §8.6's counters, data-subject rights, a contact address. §8.6's architecture
   makes this easy to state truthfully. §21's rule holds without exception: **a publish is recorded
   against the hosted file, verified byte-identical, never against the commit**, and the two
   allowlist copies travel with it.
7. **No new declarations.** The `specialUse` FGS declaration, Data safety ("App functionality only,
   no sensitive data") and the age rating are all unaffected by adding countries.

### 28.4 The website — `useflowread.com`

```
useflowread.com/            custom landing            — hand-built, §15 palette, no build step
              /read         the web reader            — §28.5
              /tools/...    custom funnel pages       — the calculators
              /blog         WordPress, in a subdirectory
              /privacy      the canonical policy
```

- **One token file is what keeps the site and the app one brand.** `site/flowread-tokens.css` holds
  §15's palette and type scale verbatim; the custom pages import it and WordPress's theme imports the
  **same file**. One palette, two renderers. **§15 forbids a second design system, and a WordPress
  theme is exactly how one arrives.**
- **WordPress owns content and nothing else.** No conversion page, no pricing, no reader. It is a PHP
  app and the only attack surface this project has ever had: minimal plugins (SEO and caching),
  auto-updates on, Cloudflare in front — DNS lives beside §8.6's Worker, which is already there.
- **The tools are the top of the funnel and each must be honest on its own** — screen-time-to-books,
  a reading-speed test, how-long-is-this-book. §1.5 governs them exactly as it governs the app: a
  calculator that invents a number is the same failure as a confident wrong page count, and these
  pages are the first thing a stranger sees.
- **A site newsletter is not an account** (§1.2) and is fine, **but it may never be joined to app
  data** (§1.4). The app does not know the site exists.
- **Two things do not move to this domain**: §12's catalogue URL, and the GitHub-hosted privacy
  policy that shipped builds link. Both are compiled into releases that will still be running years
  from now.
- **Hostinger for three years is accepted** (owner), with the renewal price understood to be higher
  than the term price and DNS delegated to Cloudflare.
- **The static pages stamp `?v=YYYYMMDD` by hand, and a changed stylesheet is not deployed until
  that stamp moves** (2026-12-16). The theme derives its version from `filemtime`; the hand-built
  pages cannot, so `site.css`, `landing.css` and `site.js` carry one date across every page and the
  `@import` inside `landing.css`. A deploy that uploads the file and leaves the stamp alone
  byte-verifies perfectly and changes nothing a returning visitor sees — which is how it was found.
  **Byte-verification proves the file is on the server, never that a browser will fetch it.**
  **A date cannot carry two deploys in one day, so the stamp takes a letter when it has to**
  (`20261216b`, added by 17.11 the same day 17.21 set the date). The rule is that the stamp must
  *move*, and on the second change of a day the date has not: anyone who loaded the first version
  keeps it. The letter is not cosmetic and not optional — without it the second deploy of a day is
  exactly the silent no-op this bullet exists to stop. **It caught its own author the day it was
  written**: 17.11's `[hidden]` fix redeployed `site.css` under an unchanged `20261216b`, reached
  the server, byte-verified perfectly and changed nothing in the browser.
- **`[hidden]` must be forced to hide, in `site.css`, once** (17.11, 2026-12-16). The user agent's
  `[hidden] { display: none }` is a plain element rule, so any class rule setting `display` beats
  it — `.btn { display: inline-flex }` left the speed test's "Try again" button on the page at
  118×55px before the test was taken. **This is §21's 1.6.1 app defect in the other codebase**, and
  it takes the same general form for the same reason: the next element given `hidden` inherits the
  fix for free.
- **§21's byte-identical check holds for text and cannot hold for images on this host** (measured
  2026-12-16). The server re-encodes an uploaded PNG and stamps EXIF into it, so the hosted bytes
  are never the bytes sent — `icon-512.png` came back 204,641 bytes against 186,831 uploaded. The
  rule is not waived, it is **restated for binaries: verify the decoded image** — same dimensions,
  same pixels — which is the property that actually matters and which was confirmed for all four
  icons. A size difference alone is not evidence of a failed upload here; a pixel difference is.

### 28.5 The web reader

`/read` is the existing `www/` **minus the nudge**, not a second reader.

**What it is for — settled 2026-12-16 (owner), and it is a change of shape.** This section used to
say the job was to *prove the engines to a stranger*. That is now the weaker half of the page, for
two measured reasons: 17.10's landing page **already runs live engine demos** where the traffic
lands, and no one searches for someone else's library in a browser. So `/read` is a
**bring-your-own-file utility — open your own PDF or EPUB in the browser, nothing uploaded** — which
has its own search demand, matches §28.4's tools-as-funnel pattern, and rests on the one claim no
competing web reader can make honestly: **there is no server for the file to go to** (§1.4, and it
is architecture rather than marketing). The purpose is unchanged and is still §21's: **downloads**,
not a revenue line.

- **`/read` is exactly what the free tier is, minus what a browser cannot do** (owner, 2026-12-16).
  PDF and EPUB, all five engines, the dictionary, highlights. **DOCX, TXT, the URL reader and OCR
  stay absent** — they are Pro in the app, and giving them away on the web would undercut the tier
  the store listing describes. Nudge, IAP and device sync are absent too. **Absent, never stubbed to
  look present.**
- **The catalogue is not on `/read`, and the reason is not taste.** Measured 2026-12-16: neither
  `gutenberg.org` (127 of 150 entries) nor `castefreeindia.com` (18) sends an
  `Access-Control-Allow-Origin` header, so a browser on `useflowread.com` **cannot fetch any
  catalogue file at all**. The app never meets this because native HTTP has no CORS. Carrying the
  catalogue would therefore mean proxying or re-hosting ~132 files, which §28.4 forbids as a
  default and §12.1 makes a publishing decision rather than a hosting convenience.
- **Instead: a few complete short public-domain books, bundled in the web build**, so there is no
  fetch, no CORS and no proxy — and no empty import screen, which §9 names as the drop-off to
  avoid. **Complete books, not excerpts**: pagination, chapter detection and paragraph structure are
  what is worth demonstrating and an excerpt exercises none of them. They are served from our domain,
  so **§12.1 applies to each one** — public-domain plain text is clean, but it is a recorded decision,
  never a convenience. **English only for now** (owner, 2026-12-16); the Hindi UI is still reachable
  through the language switch.
- **The whole decision is one seam: `www/js/platform.js`.** Filesystem→IndexedDB,
  Preferences→localStorage, keep-awake→Screen Wake Lock API, Share→Web Share API.
- **The seam asks what the device can do, never where it is running.** `Platform.has('nudge')`,
  never `if (isWeb())`. On native every capability is a constant `true`, so app behaviour is
  literally unchanged, and app source keeps reading as a question about the device rather than as
  web concerns leaking into it.
- **A hand-maintained copy of `www/` is forbidden; a generated one is the mechanism.** The rule
  exists because two readers diverge inside a month and every §4.1 pagination rule would then exist
  twice. **A copy regenerated from `www/` at every deploy cannot diverge**, which is the opposite
  failure, so the ban is on maintaining a second reader by hand — not on the build step that makes
  the first one reachable from a browser.
- **Two guarantees, and they are asymmetric by construction** (owner, 2026-12-16 — the question that
  produced this shape). **Site work may never affect the app:** which code exists is decided entirely
  by `index.html`'s script list (§20 bans a build step, which is what makes this exact), so the web
  build simply omits the files it must not have; **web-only code lives outside `www/`** and the app
  never parses it, so a mistake in it cannot reach a release. **App work must always reach the
  reader:** the entire reading surface — all five engines, `reader.js`, `normal.js`, `cleaning.js`,
  `paragraphs.js`, `chapter-detection.js`, `highlights.js`, `dictionary.js`, `word-tap.js`,
  `bridge.js`, every parser but `ocr.js`, and all of `css/` — **contains no platform reference at
  all**, so a §15 or §4.1 change is the same file on both and there is nothing to port.
- **The drift runs the other way, and the build catches it.** The danger is not web breaking the
  app; it is an app change quietly breaking web — a `Capacitor` call added inside `reader.js` a year
  from now. The web build **fails** on a platform reference outside the seam. It runs only at web
  deploy, so it can never block an Android release; it turns a silent breakage into a loud one
  (§1.5).
- **Only one commit in this phase can regress the app**: the one that introduces `platform.js` into
  `www/` and routes existing call sites through it. It must be behaviour-preserving and
  **device-verified on its own**, before any web code is built on it. Everything after it is additive.
- **The web reader is free and sells nothing.** No paywall, no price, no account — §21's
  distribution bottleneck, not a revenue line.
- **It must say what it cannot do** (§1.5): the nudge is the pivot and the web cannot do it, so `/read`
  states that plainly instead of hiding the feature the app is actually about.

### 28.6 EPUB — a new format, asked for and granted (§20)

**Free for everyone, with PDF** (owner, 2026-12-10). Outside India, EPUB is what a book *is*;
gating it would gate reading in the markets this phase exists to win. The asymmetry with Pro
DOCX/TXT import is deliberate — see §23.

The parsing rules live in §5. The rest:

- **Both targets, one parser.** Android and `/read` use the same `parser/epub.js` and the same
  vendored `vendor/unzip.js`; the format does not know which shell it is in.
- **Catalogue EPUBs are free like every other catalogue book** (§3, §23) — the entire library stays
  free whatever format an entry ships in, and `free-books.js`'s two-format branch (§12) grows a
  third rather than being widened to anything that arrives.
- **The share-sheet and "Open with" intents gain `application/epub+zip`**, or the app is the one
  reader on the device that cannot be handed an EPUB.
- **A §4.1 `fr_page_layout` bump is not owed** by the format itself: an EPUB produces the same word
  array and the same paragraph starts. It **is** owed if chapter *ranges* from a declared nav change
  what occupies vertical space differently from the detector's (§4.1 rule 5).

### 28.7 Ratings — the in-app review ask (owner, 2026-12-10)

**Why it belongs to this phase: Play ratings are per-country.** Tier 1 opens at zero stars however
well India is rated, and in this category the rating is the listing.

Play's In-App Review API, behind a thin native method. Six rules, and the first two are the ones
that will be argued with:

1. **It never takes a moment §14 already owns.** Book completion and the 7/30/100-day streaks belong
   to the share offer, and §21 says distribution is the bottleneck: **do not trade a share for a
   rating.** The review ask rides **after** the share offer resolves — shown, declined or completed —
   never instead of it, and never on the same render.
2. **Not on the nudge screen, and not on the unlock modal.** §8.1's escape hatch may not share a
   screen with anything that asks the user for something, and §22 rule 1 already refused a third
   tappable thing there. The nudge path's moment is **after §25's celebration modal is dismissed**,
   on a milestone the user actually crossed — the 10th completed nudge-read is the intended first
   one.
3. **The API tells you nothing and must be treated like §8.6's pings.** Play throttles the dialog on
   its own quota, returns no rating, and may show nothing at all. So: fire-and-forget, never
   blocking, never retried, and **nothing in the UI may claim it was shown**. On a sideloaded or
   debug build it does nothing, which is correct.
4. **Our own bookkeeping, because Play's quota is invisible.** `fr_review_asked` under §20's
   `localStorage` rules: at most one ask per 90 days and **two in a lifetime**, spent when the ask is
   *made* — the same discipline §14 uses for a milestone, for the same reason.
5. **No sentiment gate, no incentive, no pre-prompt.** A "do you like FlowRead?" screen that routes
   happy users to Play and unhappy ones elsewhere is against Play policy and is the dark pattern
   §1.3 forbids. Nothing is offered in exchange for a rating, ever.
6. **No analytics event.** §8.6's allowlist stays closed, and the API gives nothing worth recording
   anyway.

**One new dependency, and it is the §20 ask:** `com.google.android.play:review`. First-party, small,
Play-only (**2.0.2**; its `Task` lives in `com.google.android.gms.tasks`, not the
`com.google.android.play.core.tasks` the 1.x docs name — Play Core was split and the old package does
not exist). Nothing else in §28 adds a runtime dependency.

**Built 2026-12-15 (owner), and the moments are these two.** The first ask is the **10th completed
nudge-read**, fired as §25's celebration modal closes — the moment the product has proven its own
thesis ten times. The second route is a **finished book, spent on the next app open**: §14 keeps the
instant itself, so `offerBookFinished` and `openSheetForBook` only *arm* a flag and home spends it.
Arming from inside `share-stats.js` rather than from the five engines is deliberate — those two
functions are where the offer resolves, and six call sites would be six chances to forget one.
**Three guards beyond rule 4's bookkeeping**, each because the ask is unfalsifiable once made:
a **7-day tenure floor** (the nudge route cannot be reached that fast, but a short book finished on
day one can) · **never while one of our own modals is open**, since Play's dialog is a modal we do
not draw and cannot dismiss (§20) · and **never in a session where the error card appeared**
(`window.__frErrorShown`, set by `app.js`'s boundary) — sentiment cannot be measured, but an app that
visibly broke ten minutes ago can be. **The ask is spent before the call, never after:** Play may
show nothing, and a flag spent only on success would retry forever against a quota that is invisible
by design. `tests/review/run.js` covers all of it, because nothing here can be checked by hand.

### 28.8 The task table

| Task | What it is | § |
|---|---|---|
| 17.1 | Tier 1 country availability + per-country prices on the lifetime product and both base plans | 28.2, 28.3 |
| 17.2 | DSA trader status: decide the address, declare, then ship | 28.3 |
| 17.3 | The one global listing brought up to date — one listing for every market, price the only variable; screenshot art re-rendered | 28.3, 27 |
| 17.4 | Privacy policy: GDPR / UK-GDPR section, published and verified against the hosted file | 28.3, 21 |
| 17.5 | EPUB parser + vendored zip reader; DRM and fixed-layout failing by name | 28.6, 5 |
| 17.6 | EPUB intents (`application/epub+zip`) and the catalogue's third format | 28.6, 12 |
| 17.7 | `platform.js` seam | 28.5 |
| 17.8 | `/read` web reader on that seam, stating what it cannot do | 28.5 |
| 17.9 | Domain, Cloudflare, WordPress in `/blog`, `flowread-tokens.css` | 28.4 |
| 17.10 | Landing page | 28.4 |
| 17.11 | The funnel tools | 28.4 |
| 17.12 | In-app review ask, sequenced behind §14's share offer | 28.7 |
| 17.13 | Drop curation for Tier 1 readers — curation only, never a regional re-ordering | 28.1, 12 |
| 17.14 | The WordPress plugin set — decided against §28.4's budget, installed, auto-updating | 28.4 |
| 17.15 | Sample content deleted; at least one real post published | 28.4 |
| 17.16 | `/tools/` and the calculators brought onto the landing page's design | 28.4, 15 |
| 17.17 | Domain email, and the personal address out of the policy, the listing and the trader record | 28.3, 28.4 |

---

*This document is the contract. Update it before changing direction, not after.*
