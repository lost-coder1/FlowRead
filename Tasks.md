# FlowRead — Phase 16 Task Board

> Working document. `Claude.md` is the contract; this file is how we execute it.
> Every task references its governing `Claude.md` section. If the two disagree, `Claude.md` wins — and `Claude.md` gets updated *before* we change direction, not after.

**Layout:** this file is the **live board** — what is open, what it is waiting on, and every
decision taken. Completed work and resolved device findings live in
**[Tasks-archive.md](Tasks-archive.md)**. The split rule: anything that would change a future
decision stays here or in `Claude.md`; a record of an action already taken goes to the archive.

**Last updated:** 2026-12-30 — **blog posts are now scored before upload** (branch `blog-seo`).
AIOSEO is the Yoast engine bundled in the plugin; `scripts/blog-seo-check.mjs` runs the same
assessments offline over `site/blog-posts/<slug>.html` + `<slug>.seo.json`, gate **80** (`Claude.md`
§28.4). Calibrated on the two live posts: 81 vs AIOSEO's 82 (one sec), 82 vs 88 (reading speed) —
it reads low, the safe side. **Both repo copies were stale** (the owner's wp-admin edits: the nudge
image, the keyphrase edits) and are now pulled back md5-identical to the live post content.
**`/read` is not rebuilt (owner, 2026-12-30):** the old drops strings are in its `en.json` but no
code that renders them ships (`free-books.js` and `purchase.js` are omitted), and the stall notice
belongs to the catalogue download `/read` does not have. The owner accepts the excerpt as the one sec
post's AIOSEO description.
Three things found on the live posts, **not changed, owner's call**:
- **The one sec post's image says "Nudge 1 of 10 today"** beside a list saying *three nudges per app
  per day by default* — §28.4: an image must make the same claim as the words beside it. Its alt
  text is `nudge_image`, which describes nothing to a screen reader.
- ~~The reading-speed post's first sentence and meta description~~ ✅ **fixed 2027-01-02 (owner):**
  "the average reading speed is 300 words a minute", and a new description leading with 238. Score
  unchanged at 82; live content verified byte-identical to the repo. Prompted by Search Console: ~60
  impressions, 0 clicks.

**Previously:** 2026-12-28 — **1.6.3 / versionCode 53 is UPLOADED** (owner, 2026-12-28); 54 is next. It
carries one change: Settings' chosen nudge apps are icon chips with a one-tap × instead of a
comma-joined line (branch `nudge-app-chips`). **Device-verified on a side-by-side debug build**
(SM-S711B): chips render with real icons and wrap; × removes in place; removing the last app stops
the service (`running: false`); the picker still adds. One new key, `settings.nudge.apps_remove`,
Hindi approved by the owner. **Verified from the artifact:** 53 / 1.6.3, targetSdk 36, minSdk 24,
`apksigner` v2 **Verifies** with the same cert as 52 (`4a5a5e5c…509d0361`), no
`application-debuggable`, no `usesCleartextTraffic`; **no native or manifest change since 52**, so
the permission set and R8 entry points are unchanged and no policy republish is owed.
`release-notes-1.6.3.txt`, longest locale 260 of 500. **✅ Run on device as the store release build
(owner, 2026-12-28)** — the first R8-on run since 1.6.0, which also covers the "device run owed"
items it carries (17.12's review ask, the 10-page OCR prefix). **✅ 17.1's last verification done
(owner, 2026-12-28): subscriptions are live in all four Tier 1 markets.**

**Site audit, 2026-12-28 — every file in `site/` fetched back and compared:** 86 byte-identical,
so **17.11's third tool and the scroll-to-books second pass are both deployed** (the "deploy owed"
notes below are stale). The four icon PNGs differ only because the host re-encodes (§28.4).
Two things are wrong on the live site:
- **`/read` is behind `www/`.** The live copy predates 1.6.2: no stall notice (16.40) and the old
  *"Three curated books every month"* drops strings (§12). `site/read/` in the repo has both, but
  was never deployed, and it now also predates 1.6.3's chips. Owed: regenerate with
  `scripts/build-web-reader.py`, deploy, verify byte-identical.
- **`/blog/privacy-policy/` is WordPress's sample policy, published.** "Suggested text:" headings,
  and it says comments collect **the visitor's IP address** — a second, false privacy policy on the
  domain whose real one says the IP is never read (§8.6). 17.15 removed the sample post and missed
  this page. ✅ **Fixed 2026-12-28:** page 3 trashed (recoverable from wp-admin's Trash),
  `wp_page_for_privacy_policy` set to 0, and `blog/.htaccess` gained a `# BEGIN FlowRead` block
  above WordPress's, 301-ing `/blog/privacy-policy` to `/privacy/` (backup:
  `.htaccess.bak-20261228`). Verified from outside: both spellings 301, the pages API is empty.
- **AIOSEO is installed (owner) and doubled every head tag** — two descriptions, two og:title.
  ✅ **Fixed 2026-12-28:** `flowread_head_meta()` stands down while AIOSEO is loaded; server copy
  verified md5-identical to the repo, live page now carries each tag once.
- **Play listing contact email** is `hello@useflowread.com` (owner, 2026-12-28). 17.17 is closed.
- ✅ **17.14 closed 2026-12-28 (owner's set): AIOSEO + Site Kit, nothing else chosen.** Deleted:
  Yoast (inactive), `hostinger-easy-onboarding`, `hostinger-ai-assistant`, `hostinger-reach`, and
  four unused themes (`twentytwentyfive` kept as WordPress's fallback). AIOSEO auto-updates turned
  on (it was off, against §28.4). Remaining: `hostinger` (host settings) and two must-use host
  plugins. Live blog, post, sitemap and root re-checked 200 afterwards. **Still open:**
  ~~`default_comment_status` is `open`~~ — ✅ **closed 2026-12-28** (and `default_ping_status`),
  so no new post takes comments and WordPress never stores a commenter's IP.
- ✅ **Second post live 2026-12-28: `/blog/one-sec-alternative/`** (post 24, comments and pings
  closed). Source `site/blog-posts/one-sec-alternative.html`, uploaded md5-identical. Chosen over
  Opal because one sec's users already want a *pause*, not a wall (§8.1) and it is on Android.
  Every one sec fact is from its own FAQ or the PNAS paper; **its Android detection mechanism is
  not stated first-party, so the post makes no claim about it**. No FlowRead price (§28.4). Live
  page: 200, one description, no comment form, in the blog index and `post-sitemap.xml`.
  **Owed (owner): a hand-written AIOSEO description** — the excerpt stands in until then.

**Previously:** 2026-12-16 — **Tier 1 is filed and 1.6.1 is uploaded.** The owner
cleared the whole Console critical path in one sitting: **1.6.1 / versionCode 51 uploaded**, **17.3's
listing entered** (copy, both rebuilt screenshots, the Privacy policy URL, the accessibility
declaration withdrawn), and **17.1's prices filed** across all four objects — app availability,
`pro_lifetime`, and both base plans separately. **Hindi is signed off** for everything that was
outstanding (the ~12 EPUB strings, 17.8's ~5, `onboarding.ready.body`, and the five drops strings
that post-dated the earlier sign-off). **Two verifications remain owed on 17.1, and they are not
paperwork** — Play rounds to its own price points, and `site/index.html` hardcodes `$69.99`,
`$29.99` and `$4.99`, so a rounded US figure makes the landing page false (§1.5). See 17.1 below.

**Previously:** 2026-12-16 — **17.7 and 17.8 are done, `/read` is live, and the device run
that signed them off found a live defect in 1.6.0.** `[hidden]` did not hide: the home Share button,
"Your words" and "Highlights" all rendered when the code had hidden them, and all three took taps and
did nothing. Fixed globally in `components.css`; **1.6.1 / versionCode 51 is built and signed and
owes only its upload.** `web-reader` is merged to `master` (`e0d77c1`). Also corrected the same day:
the debug build had been given a suffixed `applicationId`, which took Play Billing — and so §24's
whole Pro/free test matrix — away from the owner's device. Reverted; `Claude.md` §24 now binds it.

**1.6.2 / versionCode 52 is UPLOADED** (2026-12-16, owner). It carries **16.40's
stall notice** and the **drops copy rewrite** (§12's *one book a month*). Verified from the
artifact: 52 / 1.6.2, targetSdk 36, minSdk 24, `apksigner` **Verifies** (v2, cert SHA-256
`4a5a5e5c…509d0361`), no `application-debuggable`, no `usesCleartextTraffic`, permission set
unchanged since 1.6.0 — so no policy republish and no Data safety re-file (§28.3 rule 7). R8
checked: every native entry point survives, and 16.40 is JavaScript in `assets/public` that R8 never
sees. `release-notes-1.6.2.txt`, longest locale 269 of 500. **`FlowReadWidgetProvider` is absent
from the dex and that is correct** — 16.8 is deferred, the class is not declared in the manifest and
**its source file does not exist at all**; `Claude.md` §2's tree listed it and has been corrected to
name `NudgeGate.java`, which does.

**✅ The Pro tier is verified on this build (owner, 2026-12-16)** — OCR, device sync, the URL
reader, DOCX/TXT import, the drops and the Pro library grid all working. That closes the gap that
had been open since 1.6.0 and covers §24's other half, which only exists because the debug build
kept its real `applicationId`.

**Still owed on 1.6.2: a run on the release build itself.** Everything above is static verification
of the artifact; nothing has been *run* with R8 on. The cost is §24's: debug and release share
`com.flowread.app` with different keys, so the swap needs an uninstall. **Worth recording from
2026-12-16: the reading history came back** — the device had no app installed, a debug build was
installed fresh, and Android restored BAWS at 3% from 30 Nov out of `allowBackup`. §24 says the
history does not survive; on this device, with backup on, it did. One observation, not a rule.

**In flight:** **16.40 — the stalled download** is built and **device-verified** on
`download-stall-detection`, against a staged trickling server rather than a real outage. The run
found two defects, one of them the fix undoing itself — Stop was inert on a source that never sends
another byte, which is the §1.5 failure being fixed, reintroduced inside the fix. Both fixed and
covered. **It owes only a merge and a versionCode (52).**
It matters more this week than it did in November: four markets just opened onto a library whose
**127 of 150 entries point at one host**, and a new reader whose first download hangs has no reason
to suspect Gutenberg rather than us.

**Still owed and unscheduled, each a small thing that is nobody's task yet:**
- ~~**~5 new Hindi keys from 17.8** (`upload.card.sample.*`, `settings.web.nudge.*`,
  `upload.web.note*`) joining the **~12 EPUB strings from 1.6.0**, and now `onboarding.ready.body`
  as well — all unsigned~~ — **signed off 2026-12-16 (owner)**, together with the five drops strings
  that post-dated the earlier sign-off. Signed off *provisionally, revisit on user feedback*, which
  §16 makes a copy judgement and never a licence to let a key go missing.
- ~~**Onboarding's closing copy says "import your own PDFs any time"**~~ — **fixed 2026-12-16**, in
  1.6.1 before upload. It now reads *"your own PDFs and EPUBs"*, matching `tip.import`'s phrasing,
  with the Hindi amended the same way (`अपनी PDF या EPUB`) and PDF/EPUB kept in Roman per §16. Both
  files stay at 824 keys and in sync. It was never *wrong*, only incomplete, which is exactly why it
  survived a release: the welcome screen is the one place a new reader is told what they can import,
  and EPUB had been free beside PDF since §28.6 without it being said there.
- ~~**`paywall.drops.subtitle` / `.feature` hardcode "Three curated books every month"**~~ —
  **settled 2026-12-16 by the owner, and the first fix was the wrong branch.** §12 allowed either
  *derive the figure* or *omit it*; I derived it, and the owner's answer is that **no copy names
  the choice count at all — the offer is one new book a month.** Three to pick from is a mechanic,
  visible in the cards; selling "three curated books" oversells what anyone receives, which is one.
  §27 already bound the promo video to exactly this wording (*"a new book every month", never "one
  of three"*), so the app's copy was the half that had not caught up — and the repo said so before
  I touched it. **Five strings rewritten** in both languages, including `paywall.drops.title`
  (*"This month's books"* → *"Your book this month"*), and the `dropCount()`/`withCount()`
  machinery **deleted**: nothing can state a figure wrongly once nothing states one. `Claude.md`
  §12 rewritten to say *omit, always*. **Hindi here is mine and post-dates the 2026-12-16
  sign-off** — it is five lines and needs a look.
- ~~**Pro-tier paths are unverified on 1.6.1**~~ — ✅ **verified 2026-12-16 (owner) on 1.6.2**:
  OCR, device sync, the URL reader, DOCX/TXT import, the drops and the Pro library grid all work.

**Previously:** 2026-12-16 — **three confirmations from the owner, and one of them changes
direction.** 1.6.0 / versionCode 50 **is uploaded**; FlowRead is **not** available in any EEA
country or the UK, so 17.2's non-trader declaration is consistent with the country lists; and
**there is one store listing for every market — only the price varies.** `Claude.md` §28.3 rule 5
was rewritten before the copy was touched. **17.3 is the live task**, and it is not a repositioning
pass: the listing describes an `AccessibilityService` the app stopped using in 1.5.10 and calls
usage access optional when §8.4 makes it required.

**Previously:** 2026-12-14 — **17.5 and 17.6 are both done and device-verified.** EPUB is a free
format beside PDF: imported, handed over by another app, and now a catalogue format too — which
matters because the remote catalogue can add an entry to a build already on someone's phone. **17.5
and 17.6 merged to `master`**: FlowRead is now offered for an EPUB wherever it is offered for a PDF. The device found what
the desktop could not — an "Open with" refusal drawn below the fold, where nobody could read it.

**Previously:** 2026-12-14 — **17.5 is built** (branch `epub-support`, device run owed): EPUB is
a free format beside PDF, parsed off its own markup rather than inferred, with the book's declared
chapter index replacing the detector. Four defects were found by running it — one of which lost
3,873 paragraphs of Crime and Punishment without anything looking wrong. `Claude.md` §5 and §4.1
rule 5 were amended before the code was finished.

**Previously:** 2026-12-14 — **17.18**: the site's header was a dead end on a phone and now
carries a menu button driven by the site's first shared script; the workings phone is centred and
sticky; the Reddit mark is redrawn; and **every asset the site and the theme serve is versioned**,
after two correct deploys looked unchanged on the owner's device. Merged to `master` (`db8354a`).

**Previously:** 2026-12-10 — **Phase 17 (international) is opened and the contract's §28 is
written.** Tier 1 is **US · Canada · Australia · New Zealand** — the UK and Ireland came out on
2026-12-16 with the non-trader declaration (17.2) — the ladder is
`$4.99 / $29.99 / $69.99` US-scaled, EPUB becomes a free format, `useflowread.com` becomes the
funnel, and an in-app rating ask is added **behind** §14's share offer. **India is unchanged.** The
one hard prerequisite is not code: the DSA trader declaration publishes a trader's address
worldwide from 2027-03-01, so Tier 1 needs a business address or loses the UK and Ireland — see
the Phase 17 board below.

**Previously:** 2026-11-30 — **16.38 merged to `master` (`4dd1347`), and 1.5.10 / versionCode 49
is the release that carries it.** FlowRead's `AccessibilityService` makes Google Pay refuse UPI
payments; detection is now a `specialUse` foreground service over `UsageStatsManager`, and §8.4,
§8.3, §8.2 rule 8, §9 and §2 were amended before the code. **Hindi for the ~18 new strings is
signed off** (owner, 2026-11-30). **16.39's demo video is built** (`9b24799`) — see that task.
**The privacy policy had to be rewritten and re-published with this release**: the hosted copy
described an accessibility service the app no longer uses and called usage access optional when it
is now required, so it was false the moment 16.38 merged. **Still gating, and neither is code:**
the Play Console `specialUse` declaration itself (16.39, roughly a coin flip) and an overnight OEM
survival test on a battery-managing phone — the latter is a *watch item on the release*, not a
blocker, since §8.4 already treats a dead service as an expected state the app must report.
**Also open from the same run:** Project Gutenberg returned 503 site-wide maintenance on
2026-11-30, and since **127 of the 150 catalogue entries point at `gutenberg.org`**, most of the
free library could not be downloaded; the app's mirror fallback worked but `gutenberg.pglaf.org`
was trickling at ~1.6 KB/s, which showed as a progress bar frozen at "0.1 MB" — see 16.40.

**Previously:** 2026-11-23 — **1.5.7 / 45 built and signed, awaiting upload.** **`ocr-progressive-read`
carries ten commits, all device-verified, and is ready to merge:** 16.32's three phases, 16.34, and
16.35. **Merged to `master` 2026-11-23** (`41ec41b`), with 16.33 following in `71f92ec`. **Hindi signed
off by the owner 2026-11-23** for the 22 strings of the first branch; `reader.placeholder.table`
came later with 16.33 and rides the same sign-off.

**2026-11-23 — build 1.5.8 / versionCode 46 built and signed, NOT uploaded.** It supersedes 45,
which was never uploaded and which contained none of this. Verified from the artifacts rather than
the config: `versionCode='46' versionName='1.5.8'`, `targetSdkVersion:'36'`, **no
`application-debuggable` flag** so §24's Debug section cannot render, and `apksigner` reports
**Verifies** under the v2 scheme with the FlowRead certificate (SHA-256
`4a5a5e5c…509d0361`). **Note for the record: `jarsigner -verify` reports "jar is unsigned" on this
build and that is not a fault** — AGP signs with APK Signature Scheme v2 and no v1 JAR signature,
which `jarsigner` cannot read. `apksigner` is the tool to use; the "jar verified" line in the 1.5.7
entry below was checking something weaker.
`release-notes-1.5.8.txt` written in all six listing locales, **every one inside Play's
500-character limit** (longest: de-DE at 467), counted before the file was finalised rather than
after, as the 1.5.6 overrun taught. Device
verification, Hindi sign-off and the listing art are all cleared by the owner, which closes
everything that was blocking this build. **Merged since:** the OCR speed/cleaning work and
paragraph structure in Focus Bold and Simple Scroll (`reader-paragraphs`), device-verified on an
English PDF and two Hindi books. **Opened by the owner from that run:** 16.32 (read a scan while it
is still being OCR'd) and 16.33 (table detection firing on single words).
**Opened 2026-11-23 from a later device run:** 16.34 (the index panel has no close
affordance) — **built and device-verified the same day** — and 16.35, whose report has since been
corrected by the owner: *वीजा का इंतजार* is **not** an OCR book at all. It is a normal text-layer
PDF, so the stray characters come from `pdf.js` extraction, not from ML Kit. Diagnosed and fixed
2026-11-23; see the task.
**16.32 is on `ocr-progressive-read`, all three phases built and device-verified** — the wait
screen, the 20-page prefix read, and the progressive extension the owner asked for after testing
Phase 2.

**2026-11-23 — build 1.5.7 / versionCode 45** (`master`, from `store-promo-video` merged in).
Carries 16.21–16.31. Verified from the artifact rather than the config: versionCode 45,
targetSdk 36, `jar verified`, and **no `application-debuggable` flag**, so §24's Debug section
cannot render in it. `release-notes-1.5.7.txt` written in the listing's six locales, every one
inside Play's **500-character** limit — the 1.5.6 notes ran 547–602 in all but Japanese, so they
were truncated or hand-trimmed in the console. Two things worth keeping:
- **45 was built once before, at `c5c7bc0`, and left to go stale** while the investment phase landed
  on top of it. A versionCode that was built but never *uploaded* may be rebuilt at the same number;
  Play only refuses one it has already received.
- **The §24 check has a structural half and a literal half.** The structural half is provable from
  the artifact and was: `Capacitor.DEBUG` comes from the native debuggable flag, `minifyEnabled true`
  makes a release build non-debuggable, `settings.js:480` gates on `isDebugBuild()`, and `aapt2`
  reports no debuggable flag. The literal half — opening Settings on the installed APK — still needs
  a device.

**2026-11-23 — cleared by the owner.** Device verification is current, including the four branches
that had never had a pass (`nudge-book-selection-fix`, `reader-type-preset`,
`feature-discovery-tips`, `paywall-placements`) plus the nudge gate's page counting and the session
recorder. **Hindi is signed off**, all 38 investment keys and the 16.1 / 16.3 strings — provisionally,
to be revisited on user feedback. **The listing art is uploaded**: 8 screenshots and the 1024×500
feature graphic. The device's recording-session leftovers are fine as they are.

**2026-11-22/23 — the store promo video** (`video/`, branch `store-promo-video`, merged). Four
renders off two compositions: English and Hindi, landscape and vertical. New §27 in `Claude.md`
holds the rules; the short version is that the edit is never duplicated (orientation is layout,
locale is copy, every on-screen word lives in `strings.ts`) and nothing zooms the footage. Five
things the work established that would otherwise be re-learned:
- **A zoom inside a fixed phone crops the app's own chrome.** The engine tab row disappeared that
  way. Where a screen must be bigger the camera scales the *whole device*.
- **The push is capped by §8.1, not by taste.** At 1.40 it cut off "Continue to Instagram anyway"
  while the next caption said *"Always your choice"*.
- **Reels and Shorts own the bottom fifth.** Every call to action sat below the 1536px line until it
  was measured; all three are above it now.
- **The feed is drawn.** A live capture pulled in a stranger's account, their post about a divorce
  and their engagement counts — not ours to publish, and drawing it avoids another company's marks.
- **Encoding, not resolution, was what made the vertical look soft.** JPEG frames at quality 80 were
  spending a lossy generation on small app text, and the default CRF gave the vertical cut *fewer*
  bits while it carried 2.2× the fine detail. PNG frames at CRF 15; both cuts gained ~80% bitrate.

**Owed on the video:** the Hindi end-card copy (tagline, three features, store line) is drafted, not
signed — the script stopped at "FlowRead". The highlight beat wants re-shooting on a Hindi book,
since the footage under the Hindi captions is English. Google asks for its own Play badge unaltered;
ours is drawn, and swapping it is a one-line change once the official PNG is in `video/public/`.

**2026-11-21 — two device-reported defects, fixed** (`95df08d`, merged). (1) A highlight opened its
book at the *end*: `resumeFromLibrary` forwarded only `forceEngine`, so `renderReader` fell back to
`loadPosition()`, and §4.2 makes a finished book's position its word count. The fix forwards
`startIndex` **only when the caller supplied one** — carrying the completed-book reset through as
well would open a finished book at word zero, and `pause()` saves on exit, so merely opening one and
backing out would write position 0 and strip the book of its Read status. That remaining defect is
documented in place and left alone: it is a product decision about re-reading, not part of this fix.
(2) `computeStreak` returned 0 for anyone who had not read *yet today*, because the walk started at
today and stopped on the first miss. It starts at yesterday when today is absent — a day in progress
is not a broken streak. Device-verified: streak 0 → 2 on real data, and a highlight landing at word
5,000 instead of 350,665.

**2026-11-20 — 16.29 + 16.31: the investment phase, merged to `master`** (branch
`investment-highlights`, two device passes, owner-verified). `features/highlights.js` holds the
store, the mode and the range lookup; the engines tint, the reader owns the chrome and the list.
Tap the first word, tap the last — no native selection, because the gesture conflict is three-way
(global `user-select: none`, `word-tap.js` owns long-press, and in Page mode the horizontal drag
*is* the page turn), and the §6 Normal view is canvas with no text layer at all. Swipe stays live
during the mode, so a quote can straddle a page break. RSVP and Chunk mark the sentence instead.
The list shares the index panel rather than taking a sixth chrome button; the count is on the
library row; the share card gains a quote hero ranked under a named finished book. Three things
testing caught: Page's capture listener died with its shell and had to be cleared in
`_createShell`, the promised Undo was only a toast until the bar grew a second state, and the quote
budget had to charge for the book title or a long one pushed the attribution off the card.
**Device-verified and Hindi-signed-off 2026-11-23; shipping in 1.5.7 / 45.**

**Device pass 1, 2026-11-20 — three findings, all fixed.** (1) The highlights section in the index
panel was an uncapped flex item, and a flex item will not shrink below its content, so the search
field and the entire chapter index were pushed past the panel's bottom edge with nothing able to
reach them; it is now capped at a third of the panel and scrolls itself, and `.reader-index-list`
gained the `min-height: 0` its own `overflow-y` needed. (2) The library count was added to the two
*row* render paths and neither *card* path — Pro renders the library as a grid of cards, so the
count was invisible to exactly the users who have Pro; all four paths carry it now. (3) **Owner
reversed "no global highlights screen"**: there is one, grouped by book, reached from its own home
row beside saved words, and tapping a quote opens that book at that word through a new
`startIndex` option on `resumeFromLibrary` which beats the completed-book reset to word zero.
Confirmed working by the owner: the tint in Page/Scroll/Focus Bold, the share card's quote hero,
and (after the fix) the scrollable index panel.

**Device pass 2, 2026-11-20.** The header button was U+25AE, which the owner read as a pipe and not
as anything to do with highlighting — correctly, and the tip copy already said "tap the
highlighter". Replaced with an inline SVG marker over a band, the approach `_searchGlyph()` already
uses. Also added `tip.highlights_screen`, since the `highlights` tip teaches the gesture and had no
destination, so nothing revealed the new screen. **21 Hindi keys now awaiting sign-off.**

Also 2026-11-20 — **16.31: saved words, and the dictionary's real defect**
(branch `investment-highlights`). The Hooked *investment* phase, taken at its cheapest point first:
every word looked up is now kept, grouped by book, on a Words screen reached from the home header
with its count on the button. Chosen over highlights for the first pass because it needs no gesture
decision, no text selection and no new storage model, and it works in RSVP and Chunk where
highlights never will. **The dictionary was never missing vocabulary** — 82,559 entries, all of
WordNet's lemma space; `lookupWord()` did an exact key match, so every inflected form missed
(`books`, `went`, `children`, `cities`, `women`). `features/morphology.js` adds Morphy resolution:
36 → 43 hits on a 46-word sample, the remaining three being function words WordNet has no entry
for. Also fixed: a Devanagari word produced **no response at all** from the long-press (silent
return, §1.5), two dead i18n keys from the removed Pro gate, two hardcoded English strings, and the
orphan `engines/highlight.js` + its `.gh-*` CSS is deleted. `Claude.md` §26 rewritten — §26.1
saved words, §26.2 morphology, §26.3 the highlights decisions. **Device pass owed, and Hindi
sign-off on 15 new keys.**

Also 2026-11-20 — **a 13th discovery tip**: that FlowRead is in the browser's share
sheet (§23). It was the one capability with no surface teaching it at all — the URL card on home
is stumble-on-able, the share-intent route is not. Pro-gated like `scan`, and retired by
`share-handler.js` on a real shared link. Also **16.30 done**: Page leads the engine row, and the seven stale
`|| 'rsvp'` fallbacks that still contradicted the shipped `defaultMode: 'page'` are gone. Also
**16.28 merged to master** (`bbb694e`). One task added and not started:
**16.29**, highlights and notes as the Hooked *investment* phase — a design note only,
with the gesture conflict against `word-tap.js` named as the decision everything else waits on
(`Claude.md` §27).

Also 2026-11-20 — **16.28 reworks the share moments** (branch `share-moments`): the
sheet opens as a composed card with the options behind one tap, a finished book is offered for
sharing *when it is finished* rather than on the next app launch, and three recap windows (last 7
days, last 30 days, this year) give the card something to say on an ordinary week. `Claude.md`
§15 carries the new rule — a completion prompt may interrupt only where the engine can prove the
reading is done.

Also 2026-11-20 — **16.27 gives the unlock modal a variable reward** (branch
`nudge-celebration`): `features/celebration.js` holds the copy pools, an append-only count of
nudge-reads, and the tier decision. Most unlocks stay quiet with a rotating line and a measured
count ("that's 4 times this week you've picked the book first"); milestones — 1/5/10/25/50/100/250
reads, day runs of 3/7/14/30 — fire once ever and carry the only animation. Confetti was rejected
and haptics deliberately stubbed. `Claude.md` §26 has the reasoning.

Also 2026-11-20 — **16.25 reworks paywall placement, and 16.26 adds the debug flag
that makes it testable** (branch
`paywall-placements`, stacked on `feature-discovery-tips`): Settings gains the only deliberate
purchase path in the app, the locked font/theme chips and the device-sync note stop being dead
ends, and the dashboard shows a real preview instead of a modal. The audit's other half — the four
places a paywall must *not* go — is recorded in `Claude.md` §24.

Also 2026-11-20 — **16.24 adds rotating feature-discovery tips** (branch
`feature-discovery-tips`): twelve tips in `features/tips.js`, drawn by two surfaces — a one-line
strip on home and a line in the nudge unlock modal. Deliberately *not* on the nudge screen itself
— see the decisions log. **It also fixed a live §4-vs-code contradiction: the offline dictionary
was Pro-gated in code while §4 lists it as free, and the gate is now removed.** Device run and
Hindi sign-off owed.

Previously, 2026-11-19 — **three unreleased task groups sit on top of 1.5.6 / 44**, on
branches `nudge-book-selection-fix` (16.21, 16.22) and `reader-type-preset` (16.23). All found or
directed from real use: the nudge resumed the wrong book and the gate miscounted a page three ways
(a backward swipe unlocked the app outright); the reading-session recorder discarded a session, and
its streak day, on a backward jump, and reported the WPM slider's position as a reading rate; and
onboarding now asks what kind of reader someone is instead of shipping four presets nobody saw,
offers both nudge triggers, and tells the user which of the day's nudges this is. **None is device
verified, and the Hindi on the onboarding strings is drafted, not signed off.** `Claude.md` gained
§10.3 and §20 for the parts that bind future work.

Previously, 2026-11-02 — **16.2's device checklist is done**: all sixteen items run and
passed on device against **1.5.3 / versionCode 41**, with R8 active for the first time. Item 9
(battery) showed no measurable idle drain. The nudge system now has no open engineering or
verification work — only promotion. Earlier the same day, **1.5.2 / versionCode 40** was built, carrying **16.1 (subscription
IAP)** and **16.3 (onboarding redesign)**. A subscription purchase completed on a clean
license-tester account; onboarding's O1 (a dead *Browse books* button, caused by awaiting a
notification promise that never settled) is fixed. Taglines across splash, home and onboarding
now read *"Read more. Scroll less."* — the launch screen was still selling the pre-pivot speed
reader. Usage access is now offered as an explicitly optional row on onboarding's permission
screen, because `triggers()` defaults to the threshold and without that grant §9.3a's timed
check cannot run at all, so a new user was landing in the degraded mode unasked.

**✅ 1.5.4 / versionCode 42 IS IN PRODUCTION (2026-11-02).** The pivot is released. Production had
been on 1.4.5 / 32 since September with builds 33–42 stuck in Internal testing; that backlog is
cleared in one promotion. Release notes in `release-notes-1.5.4.txt` (six locales, all within
Play's 500-char limit). **Still owed on the listing: 8 screenshots and the 1024×500 feature
graphic** — planned in `screenshots-and-books-plan.md`, and not a gate, which is why they did not
hold the release.

**Release order, decided 2026-11-02:** **promote the build and publish the listing text in the
same sitting; screenshots follow within the week.** Screenshots are conversion surface, not a
correctness gate — stale ones cost installs, they do not make the listing false — and they can
only honestly be captured from the build being shipped, so waiting inverts the order. The text,
however, **must not go live ahead of the build**: a listing describing the nudge while production
is 1.4.5 promises a feature the installed app does not have. ~~**Promote at a 20% staged rollout**~~ — proposed
because this was the first time R8 and the accessibility service reached production at all and the
battery checklist had passed on one device rather than a fleet. **Not what happened: 1.5.4 went out
at 100% on day one** (owner, corrected 2026-12-01), and no release since has been staged.

**The three things between here and production, none of them engineering:**
1. ~~The **16.2 device checklist**~~ — ✅ **run and passed 2026-11-02** against 1.5.3 / 41, with
   R8 active. All sixteen items, battery included. No longer a gate.
2. **Store listing** must describe the subscription and the habit framing (Task 16.10). Hard gate
   on selling `flowread_plus`. The **privacy policy is done** — rewritten 2026-11-02, version-
   controlled as `privacy_policy.html`. ~~re-published to the hosted URL 2026-11-21~~ —
   **this was recorded but never happened; see 2026-11-24 below.**
   **Play Console Data safety re-filed as *Optional* 2026-11-21** (a separate form; editing the
   policy does not touch it).
3. **Production promotion.** Production is still on **1.4.5 / 32** — builds 33, 34, 36, 37, 38,
   39 and 40 have never left Internal testing, which includes the entire pivot.

**2026-11-03 — Q4 resolved and 16.4 Phase A shipped.** `Claude.md` §13.2 now exists, and the 6
unlabelled category chips are fixed. The catalogue work is re-scoped into four phases (see Task
16.4): growth for free users, drops for subscribers, deliberately not the same job.
**16.8 (home screen widget) is deferred by the owner until the app has traction.** Next product
task: **16.10**'s remaining screenshots + feature graphic.

**2026-11-24 — The published privacy policy was six weeks stale, and 16.4 Phase C's first part
is done.** Checked the hosted copy before amending it, and
`lost-coder1/flowread-privacy/index.html` was last changed **2026-11-02** — so the amendment this
board and `Claude.md` §21 both recorded as "re-published 2026-11-21" **never reached the host**.
The published text therefore omitted everything that landed with the pings actually switching on in
1.5.6 / 44: the `tenure` buckets, the `first` flag, the IP-is-never-read guarantee, the
totals-only storage, the opt-out, and six of the events (`book_opened`, `read_session_ended`,
`import_completed`, `paywall_shown`, `book_finished`, plus the session detail). **Production users
have been sending pings against a policy that understated them since 1.5.6 went up.** Nothing in
the app was wrong; only the publish step was missed, which is exactly the manual-step failure
`Claude.md` §21 warns about — **and the lesson is that "committed" was read as "published" by the
board itself, so the record has to be made against the host, never against the repo.** Verify the
hosted file, not the commit.

- **`privacy_policy.html` amended** for 16.4 Phase C: a **Book catalogue** bullet under Network
  requests (one fetch on opening the library, sends nothing, silent fallback to the bundled list),
  and a new paragraph owning the thing none of the old bullets admitted — **that every outbound
  request lets the far server see an IP address**, Google and GitHub and whoever hosts a book
  included, while the one server this project runs does not read or log it (§9.6). The old
  per-bullet "no data about you is sent" was true about payload and quietly wrong about IP; stating
  it once for all five requests is both honest and consistent (§1.5). Dated **24 November 2026**,
  since the Changes section promises a new date.
- **Phase C's URL is decided (owner):**
  `raw.githubusercontent.com/lost-coder1/flowread-privacy/main/catalog/v1/catalog.json` — the same
  public repo that hosts the policy, which already exists and already publishes. Recorded in
  `Claude.md` §12 as a path that **may never move**, with `v1/` as the only escape hatch.
- **Published 2026-11-24, verified against the host.** `lost-coder1/flowread-privacy@01cd514`
  → `https://lost-coder1.github.io/flowread-privacy/` fetched back cache-busted at **10,515 bytes,
  byte-identical to `privacy_policy.html`**, with every amended passage present: the date, the
  catalogue bullet, the IP paragraph, the tenure buckets, the `first` flag, the totals-only
  storage, the opt-out and all six previously-unlisted events. That closes the six-week gap as
  well as Phase C's own requirement. **This is what a publish record looks like** — the live
  bytes, not the commit.
- **`catalog/v1/catalog.json` now exists and serves `{"books": []}`** (HTTP 200 over the raw URL).
  Empty is the correct starting state: the bundled 150 are the offline floor and the remote file
  only ever adds. It exists already so the first device test meets a real file rather than a 404 —
  the fallback path is still owed a deliberate test of its own, which a 404 cannot be mistaken for.
- **Still owed for Phase C:** the loader (`_loadCatalog()` merge, dedupe on `id`, remote wins,
  cache-bust, silent fallback), the validator and the editor.

**2026-11-16 — Paragraphs restored, and Page mode is now the default (Tasks 16.13, 16.14).**
Page mode was rendering books as one unbroken wall of words with chapter titles run into
the prose. The cause was not Page mode: **every parser found paragraphs and then threw them
away** (`txt.js` flattened its blank-line blocks into lines), so all five engines got a flat
word array. Wealth of Nations: 2,250 paragraphs in the source, **all 2,249 boundaries
discarded**. `rawLines[]` now carries `paraStart` and `features/paragraphs.js` turns it into
word indices; Page mode renders an indent, no blank line. Books already in the library cannot
be re-parsed (only PDFs keep raw bytes) so they get an inferred fallback at 94.6% precision.
**Page mode is now the default engine for new installs** — and could not be chosen at all
before, the Settings dropdown having never listed it. **Chapter detection turns out to be
broken by the same root cause and is now Task 16.14**, **fixed the same day** — 910 detections
across nine real books became 466, with the prose fragments going from 131 to zero and no
`CHAPTER`-opening paragraph missed on *Wealth of Nations*.

**2026-11-16 — Page mode rewritten (Task 16.12).** Opening a book in Page mode no longer scales
with its length: 150k words went from **14.7s to 434ms**, first paint is one slab regardless of
size, and a re-open from the persisted grid is instant. The cause was a forced layout per word
plus a span and four listeners per word built for the whole corpus up front. **This closes N7 and
restores §9.5** — a nudged read lands in Page mode again, which it had not since 2026-09-21.
Device run still owed.

**2026-11-16 — 16.4 Phase B shipped.** The catalogue is **150 books**, grown by a curated batch of
62 weighted toward the genres the first 88 barely had. The 1.5.4 release state was also committed
(it had been sitting staged on the branch, never committed), and the **privacy policy is now
published to its hosted URL**. **Next engineering task: 16.4 Phase C** — the remote catalogue.
Earlier status entries are in the archive.

**2026-11-16 — 1.5.5 / versionCode 43 built, signed, R8 active.** The eight commits that landed
after the 1.5.4 release are now in a build: 16.12 (Page-mode pagination), 16.13 (paragraphs, and
**Page mode becomes the default engine**), 16.14 (chapter detection), 16.15 (styled headings),
16.16 (catalogue covers on the share card), 16.17 (last-page completion), plus 16.4 Phase B's
growth to 150 books and the Gutenberg mirror retry. `release-notes-1.5.5.txt` written, six
locales, all within Play's 500-char limit. **Not uploaded, not promoted — the device checklist
below comes first.** `Claude.md` §22 was corrected in the same sitting: it still claimed
production was 1.4.5 / 32 and the pivot unreleased.

### 1.5.5 device checklist — run before uploading

**Why this build needs one more than most.** 16.13 made Page mode the **default engine**, so
every reader now lands in the surface six of these commits rewrote; §9.5 already sent every
nudged read there. And two changes touch state that outlives a session — see items 1 and 7,
which are the two to run first if time is short.

- [ ] **1. Upgrade path, not a fresh install.** Install over an existing 1.5.4 with books already
      in the library. The persisted layout grid went **v2 → v3**, so every book re-measures once:
      confirm the first open of an existing book is still fast and lands on the saved position,
      not page one.
- [ ] **2. A long book** (Wealth of Nations, 384k words): opens without a wait, paragraphs are
      indented, chapter titles render as headings, no heading sits alone at the foot of a page.
- [ ] **3. The chapter index** finds real chapters, and tapping an entry lands on that heading.
      Check a **PDF**, a **DOCX** and a **Devanagari** book — the three the TXT test corpus
      cannot reach.
- [ ] **4. Devanagari headings** at the largest font scale: Noto Sans Devanagari's taller glyphs
      must not clip at the larger heading sizes.
- [ ] **5. Both font scales and a rotation**: pagination re-derives, position holds, headings
      still sized sensibly.
- [ ] **6. §7 bridge both ways from Page mode**, including from the last page — `_index` stays the
      honest word there, and this is what proves it.
- [ ] **7. Completion.** Read to the last page: the toast appears, and the home screen moves the
      book to **Read** without leaving the reader. Then page back and confirm it returns to
      in-progress. **This is the one that can misfire on existing data** — `_savePos` is what
      decides whether a book counts as read, so watch that no *other* book changes section, and
      that §15's "You finished X — share it?" prompt does not fire for something unread.
- [ ] **8. Share cards.** Download a Free Books **TXT** and a **PDF**, share each, confirm the
      real catalogue cover appears. On a device whose WebView cannot decode AVIF it must fall back
      to the typographic cover rather than showing a gap.
- [ ] **9. The 150-book library opens at all** — never yet exercised in the app, on device or in a
      browser (16.4 Phase B). Check the category chips all carry labels rather than raw slugs, and
      that a book from the new batch downloads and reads.
- [ ] **10. A nudged read** lands in Page mode with no visible wait, and the unlock counter still
      advances (`NudgeFeature.onPageTurn`).
- [ ] **11. Hindi throughout**, including the new `reader.page.finished` toast.

**Then:** upload the AAB and publish `release-notes-1.5.5.txt`. ~~Decide whether to advance
1.5.4's staged rollout~~ — moot: releases go out at 100%, so 43 simply supersedes 42.

---

**Status legend:** `Not started` · `In progress` · `Blocked` · `Done`
**Checkbox markers:** `[x]` done · `[~]` partly done · `[→]` **not done, deliberately deferred to release and owned by the product owner** — these are release gates, not finished work.

---

## Phase 18 — The first 500 downloads (opened 2026-12-30, owner)

> **Supersedes `GTM_Strategy.md` and `launch-day-plan.md`**, both written in June for the
> speed-reading app ("Read anything faster", r/speedreading, r/GradSchool). Their positioning is
> pre-pivot; the habit pitch of `Claude.md` §0 is the only story now.

**Why 500:** it is the threshold the owner set for deciding the widget (Q7) and the leaderboard
(Q5) on data. **The goal is installs that read**, not installs; Play Console's retained-installer
figure is read beside the raw count.

**Where we start (owner, 2026-12-30):**
- **Store listing conversion 26.6%.** That is within the normal range for the category, and ASO is
  done (`store_listing.md`). **The bottleneck is traffic, not the listing** — so this phase is about
  sending people to it, and the listing is not reopened unless conversion drops.
- **No spend before the first sale.** A paid test (Google App Campaigns, India) is revisited only
  after one.
- **The owner posts as the maker on Reddit, and nowhere else.** Everything elsewhere is faceless,
  under the FlowRead name.

**Measured without touching the app:** every link we post to the store carries a Play referrer —
`https://play.google.com/store/apps/details?id=com.flowread.app&referrer=utm_source%3D<source>%26utm_medium%3D<medium>%26utm_campaign%3D<campaign>`
— and Play Console's acquisition report counts installs per tag. **§8.6 is not extended**: no new
event, no install id, no geography. Read weekly. **A channel that brings under 10 installs from two
honest attempts is dropped.**

### 18.1 Reddit — the owner, in the maker's voice
The highest-intent free channel, and the one where a real person is the asset. **One subreddit a
week, never two at once**, so each one's referrer count means something. Each post: the problem
first, the nudge clip inline, the escape hatch stated (§8.1 is the thing this audience fears most —
a wall), "free for one app", the link last, and the owner replying to every comment for the first
two hours. **Read each subreddit's self-promotion rules before drafting**; several allow it only in
a weekly thread, and a removed post is worse than none.

| Week | Subreddit | Angle |
|---|---|---|
| 1 | ~~r/nosurf~~ | **Closed to us (owner, 2027-01-02): rule 1 bans apps, self-promotion and studies.** A lessons-only post with no app is still allowed there; the draft in `docs/growth/reddit-01-nosurf.md` minus its FlowRead paragraph |
| 2 | r/digitalminimalism | The nudge-not-wall design: why it never blocks, and the usage-access-not-accessibility choice |
| 3 | r/androidapps | Maker post: what it does, what it does not (no iPhone, no hard blocking), free tier |
| 4 | an Indian books/reading community | Hindi books and a Hindi interface; the one angle no competitor has |

**Drafts are mine to write and the owner's to post** — and to edit into their own voice, since a
post that reads as written by a marketer is what this audience downvotes.

### 18.2 Shorts — faceless, animated, built in `video/`
**Built by Claude in the existing Remotion project, one new vertical composition reused across the
series.** §27 binds every one of them: nothing zooms or pans the footage, the push stops where the
escape hatch does, **no call to action below 1536px**, the feed is drawn not recorded, every word
lives in `strings.ts`, and **no caption names a count of drops**. 15–30 seconds, captions readable
without sound (most are watched muted), the Play link in the description with its referrer.

| # | Short | Built from | Needs footage? |
|---|---|---|---|
| S1 | **"Page 12"** — rebuilt 2026-12-31 as a character story (owner: the first cut "looks like a feature list"). Script `video/scripts/S1-page-12.md`: someone wants to read more, loses the evening to the phone, deleting and blocking did not stick, the nudge leaves the choice, most nights a few pages, the book off page 12. ✅ **four cuts rendered**: `ShortS1-{Emily,Jake}-{A,B}` — A (42s) carries the Thaler/*Nudge* beat, B (36s) does not; **owner to pick**. Illustrations and clips generated on Runware (`scripts/runware*.mjs`, $2.57, logged per call in `public/scenes/s1/cost.log`; images gitignored). English only: shorts target Tier 1 (owner, 2026-12-31). Open: the nudge footage shows "1 of 10 today" (owner's cap), the default is 3 | `Feed.tsx`, clip 01, Runware scenes | Runware credits |
| S2 | **"20 minutes of scrolling a day is ~21 books a year"** — the arithmetic animated, line by line | the scroll-to-books tool's figures (238 wpm, 275 words/page) | none |
| S3 | **"The average reader does 238 words a minute, not 300"** — the myth and the source | the reading-speed post (Brysbaert 2019) | none |
| S4 | **"Five ways to read the same page"** — Page, RSVP, Chunk, Focus Bold, Scroll, one beat each | clip 02 + drawn stages | partly |
| S5 | **"A nudge, not a wall"** — the escape hatch held on screen, every time | clip 01 | existing |
| S6 | **"A breath, or a page?"** — the one sec post as 20 seconds, fair to one sec | the one sec post | none |

**Hindi first where no footage is needed** — S2, S3 and S6 are animation and type only, so a Hindi
cut costs strings, not a shoot. That sidesteps 16.36's footage debt rather than waiting on it. The
owner approves every Hindi line (§16). **Every number on screen is one already published with its
source** (§1.5); a short is not where a new figure is introduced.

**Decided 2026-12-30 (owner): a faceless FlowRead account** on YouTube Shorts and Instagram,
under the brand name. **The shorts tell a story of the app's benefit, not a feature list** (owner).
**YouTube channel kit (2027-01-02):** name, handle, description and links in
`video/scripts/youtube-channel.md`; banner `video/out/youtube-banner.png` from the `YouTubeBanner`
still. **The site footer links both channels** (every static page and the WordPress `footer.php`,
2027-01-02; ✅ deployed the same day, 7 static pages verified byte-identical against the hosted copy, blog footer checked rendered). Its link tag is `utm_source=youtube&utm_medium=channel`. Shorts descriptions do not make links
clickable, so the About page and a pinned comment carry the link. ✅ **Channel created 2027-01-02 (owner).**
**S1 posted 2027-01-02 (owner): `ShortS1-Jake-A`** as a YouTube Short, an Instagram Reel and an Instagram story. Its link tag is `utm_campaign=s1`; title and description are in `youtube-channel.md`.

### 18.3 The blog — one post a week, each with its short

**The content is about reading more, not about the app (owner, 2027-01-02).** A post earns its place
by helping someone read more, whether or not they install anything; the app is mentioned where it
genuinely helps, once, near the end, and some posts will not mention it at all. The pillars:
**the habit** (getting back into reading, reading instead of scrolling at night, finishing books),
**reading itself** (speed, focus, comprehension, how long a book takes: the cluster Search Console
already shows Google trusting us with), **finding books** (free and legal; the Z-Library post's
promised companion) and **the phone** (doomscrolling, screen time). The tools are this pillar's
non-app helpers. **First signal, 2027-01-02:** 67 queries, nearly all reading-speed variants on
`/blog/average-reading-speed/`, 0 clicks.
Comparison and how-to searches with intent: *Opal alternative for Android*, *ScreenZen
alternative*, *how to read more books*, *how to stop doomscrolling*. **Each scores 80+ on
`scripts/blog-seo-check.mjs` before upload** (`Claude.md` §28.4). **No video on the site — not the
landing page, not the blog** (owner, 2027-01-02): the shorts live on YouTube and Instagram only. It
compounds over months; it runs beside 18.1, never instead of it.

**Z-Library post (drafted 2027-01-02, owner's idea): `site/blog-posts/download-books-from-z-library.html`**,
scored 89. A deadpan "complete guide" whose four steps are honest about what happens (the 2022
seizure, copycat sites harvesting logins), then turns to reading an EPUB or PDF in FlowRead.
**Binding on it and any edit to it:** no real address, mirror or workaround, ever (§12.1 — a guide
that works is a piracy guide whatever its tone), and **the reading half never says where the file
came from** (Play's IP policy; this page, the app and the account share one owner). Facts are
sourced to the DOJ release and TorrentFreak. The legal free-books list is its own post (owner).
✅ **Uploaded as a WordPress draft 2027-01-02: post 28**, content verified byte-identical to the repo
file; comments closed, category `blog`, excerpt = the meta description, AIOSEO focus keyphrase set.
✅ **Published 2027-01-02** at `/blog/download-books-from-z-library/`, unedited from the repo copy (hash-checked); title, meta description, canonical, images and sitemap entry verified live. After any wp-admin edit, pull the content back into the repo (§28.4).

### 18.4 Free listings, once
- **AlternativeTo**: FlowRead as an alternative to one sec, Opal and ScreenZen — people on those
  pages are already looking. Honest about Android-only. (Owner account.) ✅ **listed 2027-01-02 (owner).**
- **`castefreeindia.com`**: 18 catalogue books are published there by the owner; a "read these in
  FlowRead" link on those pages is the cheapest install path we have.

### The 30 days
| Week | Reddit (owner) | Shorts (Claude) | Blog |
|---|---|---|---|
| 1 | r/nosurf | composition + S1, S5 | — |
| 2 | r/digitalminimalism | S2 (en + hi), S3 | Opal alternative |
| 3 | r/androidapps | S4, S6 | how to read more books |
| 4 | Indian community | Hindi S3, S6 | ScreenZen alternative |

AlternativeTo in week 1 (✅). **`castefreeindia.com` is on hold (owner, 2027-01-02).** Week 1's
r/nosurf draft: `docs/growth/reddit-01-nosurf.md`. **Review on day 30 against the referrer counts**
and keep only what worked.

## Phase 17 — International (opened 2026-12-10)

> **Contract: `Claude.md` §28. Reasoning, competitor prices and the per-market ladder: notes §28.**
> Phase 16 is not closed by this — 16.5, 16.8, 16.36, 16.37 and 16.40 stay open and unscheduled.

**The shape of it.** Four English-speaking markets at category prices, EPUB as a first-class
format, `useflowread.com` as the top of the funnel, and an in-app rating ask that does not steal
§14's share moment. India unchanged throughout.

**Amended 2026-12-16 (owner): the UK and Ireland are out** — see 17.2 below. Tier 1 is now
**US · Canada · Australia · New Zealand**, and the rest of this section stands as written.

**Decided 2026-12-10 (owner):** Tier 1 = **US · UK · Canada · Australia** (+ Ireland, New Zealand
free) · ladder **$4.99 / $29.99 / $69.99** US-scaled · **the drops stay in both paid tiers** ·
**EPUB free for everyone, with PDF**.

**The one hard prerequisite is not code.** 17.2 — DSA trader status. Shipping the UK and Ireland
removes the non-trader option, and a trader's name, address, phone and D-U-N-S go public worldwide
on 2027-03-01. On a personal account that is the owner's home address. **Either a registered
business address exists before Tier 1 ships, or the UK and Ireland come out of Tier 1.** Declaring
late is the worst of the three: non-declaration after 2027-02-01 blocks updates and risks removal
globally, India included.

| Task | What it is | Blocks on | § |
|---|---|---|---|
| 17.1 | Tier 1 country availability; per-country prices on `pro_lifetime` and **both base plans** (a base plan does not inherit the app's country list) | ~~17.2~~ unblocked | 28.2, 28.3 | ✅ **filed 2026-12-16 (owner)** — all four objects. **Two verifications still owed**: re-read what Play actually stored per country against the table below, and diff each base plan's country list against the app's. Play rounded ₹2,999/₹999/₹149 to ₹3,000/₹1,000/₹150 on 2026-11-01, and `site/index.html` hardcodes the three US figures |
| 17.2 | **DSA trader status** — decide the address, then declare | owner decision | 28.3 | ✅ **declared non-trader 2026-12-16** — **UK and Ireland out of Tier 1**; EEA/UK must be off every release track |
| 17.3 | **The one global listing brought up to date** — one listing everywhere, price the only variable; screenshot art re-rendered | — | 28.3, 27 | ✅ **done 2026-12-16** — copy rewritten, both stale screenshots rebuilt, and **entered in Console by the owner** along with the Privacy policy URL and the withdrawal of the accessibility declaration |
| 17.4 | Privacy policy: GDPR / UK-GDPR section, published and verified byte-identical against the **hosted** file | 17.3 | 28.3, 21 | **no longer a launch gate** — 17.2's non-trader decision takes the UK and the EEA out of Tier 1; owed again the day either is added |
| 17.5 | EPUB parser + vendored `unzip.js`; DRM and fixed-layout refused **by name** | — | 28.6, 5 | ✅ **built 2026-12-14** — branch `epub-support`, device run owed |
| 17.6 | `application/epub+zip` intents; the catalogue's third format | 17.5 | 28.6, 12 | ✅ **done 2026-12-14**, both halves device-verified |
| 17.7 | `platform.js` — the Capacitor/browser seam | — | 28.5 | ✅ **built 2026-12-16** — branch `web-reader`; behaviour-preserving by construction (native returns the identical plugin objects), `tests/platform/run.js` 14 checks. ✅ **device-verified 2026-12-16** (Galaxy S23 FE, Android 16): catalogue download, Filesystem write, cover cache, hardware back, Settings unchanged on native. Verified from a debug build installed BESIDE the Play copy via `applicationIdSuffix`, so no reading history was destroyed — **and that was the wrong default, reverted 2026-12-16** (see the build section below): a suffixed package is a different app to Play Billing, so it took the Pro half of §24's test matrix away. The suffix now lives behind `-PsideBySide` |
| 17.8 | `/read` on that seam, stating plainly that the nudge is Android-only | 17.7, 17.5 | 28.5 | ✅ **built 2026-12-16** — generated from `www/` by `scripts/build-web-reader.py`; PDF, EPUB, all five engines, three sample books, no dead controls. ✅ **deployed 2026-12-16** to `useflowread.com/read/`, 53 files verified byte-identical against the hosted copy after a cache purge (§21). Device-verified the same day on a Galaxy S23 FE (Android 16). **Owner-reported 2026-12-16:** on a phone-width screen the `Sample` badge sat outside the card's right border. Measured at a 348px grid: the badge's right edge was 24–30px past the border on all three cards, including the one-word *Meditations*, because a flex item will not shrink below its longest word unless told to. Fixed in shared `components.css` (`min-width: 0` + `overflow-wrap: break-word` on the title, `flex-wrap` on the head row) and the sample cards take the 20px step `.import-card-featured` already defines (§15). Re-deployed and re-verified byte-identical; re-measured at 107px inside the border |
| 17.19 | **The site header on `/read`** — the reader was the one page of the site with no way off it | 17.8, 17.18 | 28.4, 15, 1.5 | ✅ **done 2026-12-16** — owner-reported. The header is **lifted from `site/index.html` at build time, never retyped**: markup from the page, rules extracted from `site/css/site.css` and scoped to `.fr-chrome`, burger behaviour from `/js/site.js` loaded same-origin, so all three are the files every other page uses and cannot drift. Scoping is what makes linking `site.css` outright impossible — it also styles `body`, headings, `.btn` and `.wrap`, which would restyle the whole app. The app owns the viewport (`html, body { height: 100% }`, every `.view` fixed `inset: 0`), so the bar is fixed over the top and `.view { top: var(--fr-chrome-h) }` makes room; the height is **measured, not assumed**, because the bar wraps on a narrow screen. **Hidden while reading** via `:has()`, so it never takes 57px off a phone's reading area mid-chapter — and where `:has()` is unsupported the bar simply stays, which is the smaller fault (§1.5). Deployed and byte-verified; the build fails if the extraction stops matching the real stylesheet |
| 17.20 | **The bar's button, and a tab icon for every page** | 17.19 | 28.4, 15, 1.5 | ✅ **done 2026-12-16** — owner-reported, both found by looking at the real page. **(1)** Scoping stops `site.css` reaching the app; it does not stop the app's `components.css` reaching the bar, and `.btn` matches the Get-the-app button too. Every property the site's own `.btn` does not re-declare simply landed — `min-height: 44px` wrapped 35px of content in a 44px touch target that `display: block` could not centre, so the label sat at the top. Neutralised inside `.fr-chrome`, and **the build now fails if that set of leaked properties ever grows**, with shorthands expanded so `font: inherit` counts as answering `font-family`. Measured after: 37px tall, 9px clear above and below in a 56px bar. **(2)** `/read` was the only page on the domain with a blank tab, and the icon links everywhere else were **WebP**, which Safari does not reliably render as a favicon, with **no `/favicon.ico`** for browsers that just ask for one. A PNG set (32/180/192/512) and a 16/32/48 `.ico` are generated from `play-store-icon-512.png`; every static page now links them, and `/read` **lifts those links from `site/index.html`** at build time rather than declaring its own. WordPress already had its own site icon and is untouched |
| 17.21 | **A way into `/read` from the site** — it was linked from the footer and nowhere else | 17.19 | 28.4, 28.5, 21 | ✅ **done 2026-12-16** — owner-reported. Two placements, chosen against §21's bottleneck: `/read` is a funnel to the store, never a second product, so it may never outrank the Play button. **(1) Under the five mode cards in `#reading`** — the visitor has just looked at five static mock-ups, so *"Those are pictures. The reader itself runs in a browser"* turns the section into something they can do, on a **secondary** `.btn`. **(2) `Web reader` in the nav** on every static page and in the WordPress fallback nav, which is the one the live blog renders (no `primary` menu is assigned). `/read` marks its own entry `aria-current`, done in the build since it lifts the nav wholesale. **Rejected:** the hero (its job is the store button), and the *"never touch a server"* statement beat (true, and turning a calm statement into a CTA is a §15 cost for a link that already exists twice above it). **Caught on the way:** the first deploy changed nothing visible — the static pages stamp `?v=` by hand and the stamp had not moved, so every browser kept the cached stylesheet. Now in `Claude.md` §28.4 |
| 17.9 | Domain, Cloudflare DNS, WordPress in `/blog`, `flowread-tokens.css` | — | 28.4 | ✅ **mostly done 2026-12-10** — see below; **Cloudflare deferred** |
| 17.10 | Landing page | 17.9 | 28.4 | ✅ **redesigned and live 2026-12-10** (branch `site-landing-redesign`) |
| 17.11 | The funnel tools (screen-time→books, reading-speed test, how-long-is-this-book) | 17.9 | 28.4 | ✅ **all three built 2026-12-16 and deployed** (confirmed by the 2026-12-28 audit) |
| 17.12 | In-app review ask, sequenced **behind** §14's share offer | — | 28.7 | ✅ **built 2026-12-15** (branch `nudge-app-icon`) — **device run owed** |
| 17.13 | Drop curation for Tier 1 readers — curation only, never a regional re-ordering of the shelf | — | 28.1, 12 |
| 17.14 | WordPress plugins: decide the set, install and activate | 17.9 | 28.4 | ✅ **closed 2026-12-28** — AIOSEO + Site Kit (owner's set), the rest deleted |
| 17.15 | Delete the WordPress sample content; publish at least one real post | 17.9, 17.14 | 28.4 | ✅ **done 2026-12-10** — sample post deleted, `/blog/average-reading-speed/` live |
| 17.16 | Bring `/tools/` and both calculators onto the landing page's design | 17.10 | 28.4, 15 | ✅ **done 2026-12-10** — deployed and merged to `master` |
| 17.17 | Domain email: pick Zoho or Hostinger, decide the mailboxes, cut the personal address out of the policy and the listing | 17.9 | 28.3, 28.4, 12.1 | ✅ **closed 2026-12-28** — `hello@useflowread.com`, on the listing too |
| 17.18 | The header on a phone (a menu, not a dead end), the workings phone, the Reddit mark, and asset versioning across the site **and** the theme | 17.16 | 28.4, 15, 1.5 | ✅ **done 2026-12-14** — deployed and merged to `master` (`db8354a`) |

### 17.14–17.16 — opened 2026-12-10 (owner)

**17.14 — decide the WordPress plugin set, then install and activate it.** §28.4 allows *minimal
plugins (SEO and caching), auto-updates on*, and that sentence is the budget, not a starting point:
WordPress is the only attack surface this project has, and every plugin is code running as root of
the blog beside a site that otherwise has no server-side execution at all. **Caching is the one to
question first** — the host already runs LiteSpeed and the CDN in front, so a caching plugin may be
duplicating what the stack does, and the duplication is what breaks a deploy (it is already a
separate purge: `wordpress_litespeed-cache_purge-lite-speed`). Decide SEO on what it actually buys:
titles, descriptions, canonical tags and a sitemap, all of which the static pages hand-write today.
**Each plugin needs a sentence saying what it does that nothing already does.** Deliverable: the
chosen set, installed, activated, auto-updates confirmed on, and the live blog checked afterwards.
**Also still owed from 17.9: five unused themes are installed** and should go with it — an inactive
theme is unupdated code in the webroot.

**The installed set, read off the live site 2026-12-10** (so the decision has facts under it rather
than guesses): `google-site-kit` · `hostinger-ai-assistant` · `hostinger-easy-onboarding` ·
`hostinger-reach` · `hostinger` — **five, none of them chosen by this project.** Four arrived with
the host's own onboarding. Each still owes §28.4's sentence saying what it does that nothing
already does, and `hostinger-easy-onboarding` is the obvious first question, since onboarding is
finished. **Site Kit is the one with an argument for staying**: it connects Search Console from
inside wp-admin, which is the easiest route for the blog half of indexing. **No SEO plugin is
needed for titles, descriptions, canonical tags or a sitemap** — WordPress emits the canonical and
the sitemap itself, and 17.15 added the description and Open Graph tags to the theme in a dozen
lines. That removes the usual reason to install one at all.

**17.15 — delete the sample content and publish a real post. ✅ done 2026-12-10** — see the
section below for what was published and why that post. The brief as written: `/blog/hello-world/` is live right
now, as is the WordPress sample page, and a stranger who follows the footer link lands on it. The
post itself matters beyond tidiness: **the blog is the top of the funnel §28.4 built it for**, and
it currently proves only that a blog exists. One real post, on the habit framing of §28.1, linked
from somewhere on the site. **It is content, not conversion** — §28.4 bars pricing and the reader
from WordPress, and that still holds for a post.

### 17.16 — one chrome for the whole site ✅ **done 2026-12-10 — deployed and merged to `master`**

Branch `site-chrome-consistency`. The complaint was that pages away from the landing page looked
like a different site, and they did: **the chrome existed twice.** The landing page's sticky
translucent header, the app mark, the Get-the-app button, the section rhythm, the device frame and
the three-column footer all lived in `css/landing.css`, so `/tools/`, both calculators, `/read/`,
`/privacy/` and `/404.html` ran on the plainer earlier chrome in `css/site.css` — and `/blog`
restated a third copy of the same rules inside the WordPress theme's own `style.css`.

**The fix is a move, not a reskin.** Those rules are now in `css/site.css`, which every page already
loads and which `landing.css` imports; `landing.css` keeps only what is genuinely the landing page
(hero, modes, steps, statement, reviews, FAQ). The theme now enqueues `/css/site.css` between the
tokens and its own stylesheet, so **the blog gets the site's chrome from the same file the static
pages do** and `style.css` dropped from ~160 lines to 85 — it carries posts, pagination, search and
the app strip, and nothing that is already defined elsewhere.

**What that buys, stated so it is not undone:** a header change is now one edit in one file. The
reason /blog drifted is that it took two and got one.

Also done in the pass:
- **Every page's nav is the same five links** (How it works · Reading · Pricing · Tools · Blog) plus
  the store button. The landing page was the odd one out — it had no Tools link, which is the page
  a stranger arrives on from search.
- **Each selling page closes by offering the app** (`.closer`), with the nudge screen in a device
  frame beside it. `/privacy/` and `/404.html` deliberately do not: a policy page that closes with a
  pitch is the wrong register, and the 404 is a signpost.
- **The `/tools/` meta description promised three calculators** and there are two (§1.5). Corrected
  to what exists; the third tool is still unbuilt.
- **No arithmetic or assumption text was touched**, per this task's own rule.

**Measured, not squinted at.** All seven static pages rendered headless at a true 390px and at
1440px: no horizontal overflow at either width, identical header height, nav-hidden/CTA-visible
behaviour and section padding on every page. **A true 390px needs an iframe** — headless Chrome
clamps `--window-size` to a 500px minimum and silently measures the wrong layout, which is the same
class of trap as `--force-device-scale-factor` in 17.10.

**Second pass — the calculator itself (owner, 2026-12-10).** Three things, all on
`/tools/scroll-to-books/`:
- **Two columns read as two competing pages.** The sliders and the workings sat side by side. It
  is now one column in the order a reader asks the questions: my numbers, what that comes to, how
  it was worked out. The arithmetic gets a section of its own.
- **A book is measured in pages, not words** (owner). The length slider is 150–500 pages, default
  300. The speed is still in words a minute, because that is what the speed test produces and what
  the research is stated in, so **the conversion is now an assumption on the page**: 275 words a
  page, named as the one number the reader cannot change, with the range a dense or large-print
  page runs to. §1.5 — the conversion exists either way; hiding it is what would be dishonest.
- **The answer is drawn as a shelf.** One spine per finished book, plus a faded one for the book
  part-read when the year ends. **The count is the arithmetic, not an illustration of it.** Three
  rules it is built on: spine heights come from a fixed cycle, never random, or the shelf
  reshuffles on every slider move and reads as a glitch; **no spine may be a surface colour**, or
  it reads as a gap and the row stops being countable, which is its only job; and past 90 spines
  the shelf **says it is a sampler** and the figure above stays exact (the same rule §14 uses for
  the share card's cover collage).

Checked by driving the sliders headless, not by reading the code: defaults, both extremes and a
part-book case all produce figures matching the stated formula, and the shelf's spine count tracks
them. At 390px the fields go to one column and the shelf wraps to two rows with no overflow.

**✅ Deployed 2026-12-10.** 13 files over TUS — 9 static pages and `css/site.css` /
`css/landing.css`, plus the theme's `header.php`, `footer.php`, `functions.php` and `style.css` into
`blog/wp-content/themes/flowread/`. `hosting_cache_clear` run twice, once at the root and once with
`directory: blog`, since the WordPress install in the subdirectory has its own cache entry.

**Verified against the hosted files, not the upload responses** (§21's rule, applied to the site):
all nine static pages fetched back **sha256-identical** to the local copies, and the blog's three
stylesheets resolve with the right byte counts — `/css/site.css` 18,977, `/flowread-tokens.css`
1,858, the theme's `style.css` 4,542. That last check is the one that matters: **a 404 on
`/css/site.css` would leave `/blog` styled by tokens alone and still look plausible**, which is how
the `/blog/flowread-tokens.css` trap behaved. `/blog` renders with the mark, the five-link nav, the
store button and the three-column footer.

**Third pass — the inputs stopped interrogating the reader (owner, 2026-12-10).** Deployed the
same day, `tools/scroll-to-books/index.html` and `css/site.css`, verified sha256-identical against
the hosted files.
- **The percentage slider is gone.** "The share you would swap" asked for a proportion of a number
  the reader had just invented, which is two guesses stacked. It is now **minutes a day you would
  read instead**, an absolute figure. **It is capped at the feed time and the cap moves with it** —
  a page claiming you read 40 minutes out of 20 is a confident wrong number (§1.5), so the reading
  slider's `max` is rewritten on every render and the value clamps with it.
- **Every slider now carries a muted line saying what its value means** (`.gauge`). The speed one
  is the point of them: a bare wpm slider reads as a test you can fail. **The copy compares only
  to the 238 wpm average this page can actually source, never to other readers**, and the top band
  says comprehension varies at that pace rather than congratulating anyone — §1.5 again, and the
  same rule as the assumptions block. **An emoji was asked for and not built**: §15 is monochrome
  and §26.3 already refused a marker emoji on that ground, so the muted line (the other option the
  owner offered) does the work.
- **Book length runs to 3,000 pages** (owner), for the collected editions where one book is a
  year's reading.
- **The workings section has the feed drawn beside it.** It was a column of prose against empty
  space. **Drawn, never recorded** — §27 rule 4, for the reason it was written: a capture would
  publish a stranger's account and another company's marks. It is the shape of a short-video app
  in §15 tokens, with the posts creeping and the furniture still, and it honours
  `prefers-reduced-motion`. The column leads with the words and the phone follows, or the right
  column starts a third of the way down the section while the left starts at the top.

Driven headless again across six cases including the clamp: the figures, the shelf and the formula
agree at every one, and 390px stays single-column with no overflow.

**Fourth pass, same day (owner, on the live page).** The two columns of the workings section
started together and **ended apart** — the phone ran well past the foot of the assumptions, which
on a page about an arithmetic trade reads as a layout fault. `.trade-media` is now a flex column
with the device on `margin-top: auto`, so the right column stretches and the phone's foot lands on
the assumptions' foot: **measured at a 0px gap**, not eyeballed. Also: the *"Drawn, not recorded"*
caption removed, the feed creep from 18s to 7s (18s read as a slideshow, not a feed), and the
trading copy cut to two lines. **Removing the caption does not touch §27 rule 4** — the rule is
that the feed is *drawn rather than captured*, which is still true; the caption was a note about
the drawing, not the thing that made it legitimate.

### 17.18 — the header was a dead end on a phone ✅ **done 2026-12-14 — deployed and merged to `master` (`db8354a`)**

Branch `site-mobile-nav-and-phone-align`, three defects the owner found on the live site, plus the
cache failure that hid two of the fixes for a day.

**1. Under 46rem the nav was `display: none` and nothing replaced it.** The reasoning on record was
that the footer repeats every link — it does, and reaching it meant scrolling past the entire page,
so the only route to the navigation went through the thing the reader was trying to leave. §1.5: a
control that is silently dropped is not a simplification.

The links now fold behind a button. **The first build was a hidden checkbox and a label**, chosen
to avoid putting a script on seven static pages plus the theme; **the owner rejected it the same
day and it is not coming back.** The objection was how it looked, and the technical case against it
is stronger: a checkbox carries no `aria-expanded`, cannot be closed by Escape or by a tap outside
it, and cannot close itself when a same-page anchor is followed — so `#pricing` left the panel
sitting over the heading it had just scrolled to.

`site/js/site.js` is the first shared script the site has had. One file, loaded by every static
page and enqueued by the theme **from the site root**, so `/blog`'s header behaves like every other
page's rather than acquiring a second copy — the drift 17.16 exists to have ended. `aria-expanded`
on the button is the single source of truth: the stylesheet reads it and so does a screen reader.
The button is shown only once the document carries `js`, set synchronously in each head — **the
same flag `landing.css`'s reveals already used**, so there is one such flag and not two. A browser
that runs no script therefore shows **no** control rather than a dead one.

**2. The phone in the workings section — a reversal of the fourth pass recorded just above.** That
entry records `margin-top: auto` as deliberate, with the two columns' feet measured at a 0px gap.
**The owner reversed it on 2026-12-14**, looking at the live page: beside a long column of prose
the device sat a screen and a half below its own heading, with the rest of the column empty, and
`margin-inline: 0` pinned it to the column's left edge. It is centred and `position: sticky` under
the header now, so it travels with the text it illustrates. **Aligned feet was a sound rule for a
short column and the wrong one here** — the point was never the alignment, it was that the right
column should not look abandoned.

**3. The Reddit glyph read as a smiley with a balloon** — no ears, and the antenna coming off the
right side of the head. Redrawn with the antenna at top centre and two tangent ears. Still a drawn
abstraction and not anyone's logo file, per the rule above the sprite.

**4. The cache failure, which is the part worth keeping.** Fixes 1 and 2 shipped correct, verified
sha256-identical against the hosted files, and **still looked unchanged on the owner's phone** —
twice. A browser holds a stylesheet on its own terms; `hosting_cache_clear` cannot reach it. This
file already records that a deploy ends with a purge and a byte-comparison. **That is necessary and
not sufficient: it proves what the server sends, not what a returning visitor renders.**

The failure is not a blank page, which is what made it hard to read: the pages served today's
markup against an older `site.css`, so the header arrived **half-applied** — the checkbox the new
CSS hides had no rule to hide it, and the button that replaced it had no rule to show it. On
`/blog` that is exactly what the owner saw and reported as "still checkbox and no burger", when the
checkbox had been gone from the markup for hours.

Two fixes, because the two halves of the site ask differently:
- **The static pages carry a hand-written `?v=20261214`** on every local stylesheet and on
  `site.js`. **Including `landing.css`'s `@import url("site.css")`** — that import is a separate
  cache entry, and busting only the file that contains it would have left the landing page on the
  old chrome.
- **The theme versions from each file's own mtime** (`flowread_asset_ver()`). Its four enqueues
  carried a hand-written `'1.0.0'` that had not changed since the theme was written, so `/blog`
  served every returning visitor the stylesheet they cached weeks ago. **A literal gets forgotten;
  an mtime cannot be.** The static pages keep a hand-written version because they have no PHP to
  ask — so **a future CSS change owes that bump**, and it is the one step of this that a checklist
  still guards.

**Verified by driving it, not by reading it.** At a true 390px (the iframe, per 17.16): the button
computes to `flex`, a real click flips `aria-expanded` to `true` and the panel to `block` with the
icon crossing to an X, and `scrollWidth === clientWidth`, so the header adds no overflow. Live: all
ten static files fetch back sha256-identical; `/blog/` and `/blog/average-reading-speed/` serve
three stylesheets at three real mtimes, no `nav-check` in the markup, and a capture of the post at
a phone width shows the button in the header.

### The engine demo on `/tools/reading-speed/` — built and deployed 2026-12-10

**The question was whether the test should let people read in the other modes. It must not**, and
the reason is §1.5: RSVP, Chunk and Scroll are **played at a rate you set**, so timing someone in
them measures the slider, not the reader. Only Focus Bold and Page are self-paced enough to time
honestly, and those are the two that look least unlike plain prose. A mode-switchable *test* would
hand back a confident wrong number.

**So the modes arrive after the result instead, driven at the speed just measured.** The test stays
one honest self-paced reading; once it produces a wpm, a section offers the same passage in **RSVP,
Chunk, Focus Bold and Simple Scroll**. **Page mode is deliberately absent** (owner): the passage
they just read *was* a page of text, so Page is the one mode they have already seen, and the copy
says exactly that.

**It follows §4's timing rules rather than approximating them**, because a demo that behaves
differently from the app is a false claim about the app: `60000/wpm` a word, 1.8× on `.!?` and the
danda, 1.6× on `,;:`, the ORP about a third in and held on a fixed centre, chunks of 3 scanned for
the strongest pause in the chunk, the first 40% of each word bolded — **never called Bionic
Reading** — and **Simple Scroll's rate measured off the built DOM**, content height over word
count, never the hardcoded line that §4 records as a defect.

**This is not a second reader** (§28.5): one fixed passage, no position, no settings, no library,
no `platform.js`. **Revisit it when 17.8 ships** — `/read` will define engine behaviour properly
and this becomes either a link or the lighter top-of-funnel version.

**Three findings worth keeping:**
- **A hidden ancestor makes every box measure 0**, so Simple Scroll's measured rate came out zero
  and the engine animated nothing. `show()` unhides before measuring, and `stepScroll` re-measures
  if the rate is ever zero rather than animating nothing — a stalled engine looks exactly like a
  broken one.
- **At desktop width the passage fits inside the stage, so there is nothing to scroll.** The engine
  was right and the column was wrong: the flow is capped at 30rem, which is also what these modes
  look like on a phone. Verified at 390px, where the column is 846–902px against a 278px stage.
- **`requestAnimationFrame` fires once and stops in headless Chrome**, because no frames are
  produced. A scroll that "does not move" there is a harness artefact. Shim rAF with timers to
  exercise the real code: the observed rate came out at **97% of the measured formula**, the
  remainder being the first frame's zero delta.

### 17.11's third tool — how long is this book? ✅ **built 2026-12-16, deploy owed**

`site/tools/how-long-is-this-book/`. The remainder of 17.11, written in 17.16's design from the
start rather than retrofitted, and it makes `/tools/` the three-card index that section was kept
for.

**No sliders (owner, 2026-12-16), and the reason generalises.** A slider is right for a quantity
the reader is *guessing at* — minutes lost to a feed, a book length they half-remember — which is
why both earlier calculators are right to use them. It is wrong for a choice between **named
things**: it hides the options behind a drag and shows one at a time. Every input here is a real
choice, so every input is a button that says what it is: four book picks, four pace bands, six
sitting lengths, all `aria-pressed`. The one genuine quantity — a page count for a book of your
own — gets a typed field with a stepper, revealed by the pick rather than sitting there asking the
reader to answer twice.

**The three word counts are measured, which is the whole claim of the page.** 26,525 / 71,957 /
104,506 are the exact counts of `site/read/samples/{alice,meditations,sherlock}.txt` — the same
files `/read` serves, with the Gutenberg header and licence already stripped by the build, and with
provenance recorded in `read-src/samples/PROVENANCE.md` (§12.1). **A visitor can open any of the
three in the browser and check**, which is a stronger §1.5 position than any sourced estimate: the
figure is not cited, it is verifiable. `tests/tools/run.js` **re-counts them from the files** and
asserts each appears on the page, so a changed sample cannot quietly leave a stale number behind.
*Meditations* includes its introduction and notes, and the page says so, because the copy on this
site does.

**The two tools now talk to each other, on-device.** `/tools/reading-speed/` writes its result to
`fr_tool_wpm` in the visitor's own browser; this page offers it as a preselected **"Your measured
speed"** band ahead of the sourced average, and `scroll-to-books` adopts it as its slider's
starting position. Nothing leaves the device — there is nowhere for it to go — which is what lets
all three pages keep saying so. The speed test's verdict line used to point at "the books
calculator"; it now says both will use the figure, **and that sentence is why `scroll-to-books` was
wired at the same time** rather than later: shipping the copy ahead of the behaviour would have
made it false (§1.5).

**Two guards on that stored figure, both because a measurement is unfalsifiable once shown:**
a value outside what the test can physically produce (60–1200 wpm) is ignored rather than trusted;
and in `scroll-to-books` a figure above the slider's own ceiling **raises the ceiling** instead of
being clamped to it — `els.wpm.value = 520` past `max="450"` silently snaps back to 450, which would
show someone 450 wpm and call it their own measurement.

**The answer is drawn as days, one square a day, seven to a row**, so eleven days reads as a week
and a half without anyone counting, with the closing square accented and the finishing date beside
it. Capped at 91 (a quarter): past that the grid says it is a sampler and **claims no date at all**,
rather than drawing a horizon nobody can act on.

**Found by the harness, not by eye — a real defect, fixed before any deploy.** The stored-speed read
was unguarded, and `localStorage.getItem` does not merely return null when site data is blocked, it
**throws**: Safari in private mode and a browser with storage disabled both raise on access. That
killed `buildPaces()` and with it every pick on the page — a privacy setting turning the whole
calculator into a dead card, which is §1.5's failure arriving through the feature that exists to
respect privacy. The check failed against the old code and passes against the new.

**`tests/tools/run.js` — 60 checks, plain node, no browser.** Same discipline as
`tests/download/run.js`: it reads the shipped page, pulls the IIFE out **in memory**, and runs it
against a DOM stub, asserting every anchor so a renamed id or a moved file fails loudly. Three
things in here cannot be checked by clicking: the day count is a ceiling over a division and is
wrong by one at exactly the boundaries nobody tries; the date is today-plus-days-minus-one, which
is off by one if reasoned about rather than run; and the carried-over-speed branch only exists for
someone who has already taken the speed test. **One harness bug worth recording**: the stub kept
`innerHTML` and `textContent` as separate fields where a real node keeps them in step, so three
assertions read an empty string off a line the page had in fact written — a test failing for a
reason that was not in the page, which is its own kind of false negative.

**Also carried:** `/tools/` goes to `grid-3`, and its "Two small calculators" lede and meta
description become "Three" — a count in copy is a §1.5 liability the moment a third thing ships.
The sitemap gains the new tool **and `/read/`, which had been missing since 17.8**.

**The headline is DAYS, not hours (owner, 2026-12-16) — and the old version was a real design
error, not a preference.** Hours are a property of the *book*: they do not move when the reader
changes how long a sitting is, so question 3 appeared to do nothing and the control read as broken.
Days is the one figure all three questions move, and it is the figure anybody acts on — *"eleven
days"* is a decision, *"five hours"* is a fact. The hours are kept and demoted to the line beneath,
because they are still the honest total and the formula needs them. Verified live: 10 min → 12
days, 90 min → 2 days, Unhurried → 6, Very quick → 3, Sherlock → 15. The ids were renamed with it
(`hours` → `days`), since an id that names the wrong quantity is how the next person reintroduces
this.

**A call to action now sits inside the answer card** (owner). Not a section further down: the
reader has the number in front of them and the ask is about that number. It names the figure they
just produced — *"30 min a day for 4 days is the hard part, not the arithmetic"* — which is also
exactly FlowRead's pitch, so the CTA is the product's argument rather than a banner. **The second
button is a real offer, and that is what makes it honest: three of the four picks are the books
`/read` actually serves**, the same files these word counts were measured from, so *"Start Alice
now, free"* is true this second with nothing to install. **Play stays primary** — `/read` is a
funnel to the store and may never outrank it (17.21), and §21 makes downloads the point.
A missing `data-short` falls back to *"this book"* rather than printing `Start null now, free`,
which the harness caught before deploy (§1.5).

**✅ Deployed and browser-verified 2026-12-16.** `useflowread.com/tools/how-long-is-this-book/`
is live; ten files byte-verified against the hosted copies after a cache purge (§21). Uploaded with
`hosting_files_generate-upload-url` + TUS rather than by passing file contents through the
assistant — **the bytes go straight from disk to the server**, so a transcription slip is not among
the things that can go wrong.

**The browser pass found two defects, and they are the same defect.** `[hidden]` did not hide. The
user agent's `[hidden] { display: none }` is a plain element rule, so **any** class rule setting
`display` outranks it:
- **New**: `.own { display: flex }` showed this page's page-count field while the code believed it
  was hidden — visible on the first render, before any book had been picked.
- **Pre-existing and live**: `.btn { display: inline-flex }` left the speed test's **"Try again"
  button sitting on the page at 118×55px** before the test had been taken. Measured, not inferred.
  Now 0×0.

**This is the 1.6.1 app defect, in the other codebase** (`Claude.md` §21) — the one where the home
Share button, "Your words" and "Highlights" all rendered while the code believed them hidden. Found
the same way both times: by looking at it, not by reading the diff. The fix is the same general
form, one rule in `site.css`, for the same reason the app's went in `components.css` rather than at
three call sites — **the next element given `hidden` inherits it for free.**
`tests/tools/run.js` now asserts the rule exists, because it is one line that is easy to drop and
impossible to notice going.

**And the stamp rule caught its author.** The `[hidden]` fix meant deploying `site.css` a second
time, and the first redeploy went out under the **same** `?v=20261216b` — so the fix reached the
server and not the browser, which is precisely the silent no-op §28.4 exists to stop. Caught
because the live page still showed the bug after a deploy that byte-verified perfectly. Bumped to
`20261216c` across all 15 references and redeployed. **Byte-verification proves the file is on the
server, never that a browser will fetch it** — the rule was already written down, and it still had
to be learned twice.

**Verified on a fresh tab with no cache of ours:** the field is hidden at rest and reveals on the
pick; Alice 1 h 51 min / 4 days / Sat 19 Dec, Meditations 5 h 2 min / 11 days / Sat 26 Dec,
Sherlock 7 h 19 min; the stepper steps in tens; `/tools/` serves three cards.

**Three owner notes on the built page — 2026-12-17, built, not yet deployed.** All three are about
the questions rather than the arithmetic, which is unchanged.

1. **The speed test is now offered beside question 2, not only in the small print.** Hardly anyone
   knows their own words per minute, and the figure moves every number on the page, so the one page
   that measures it belongs where the question is asked. A `.step-cta` line sits under the heading
   and above the bands — above, because a reader who has already picked a band has stopped asking.
   The note beneath the bands stopped repeating the offer and now carries only the sourcing.
2. **A sitting is shown against the size of a day.** Six lengths in a row read as six equal chips,
   which is exactly what half an hour is not. Each pick now carries the share of a waking day it
   costs — 1 / 2 / 3 / 5 / 6 / 9% — and a strip under the row divides a 16-hour day into sixteen
   hour-blocks with the sitting filled in to scale. **The percentages are derived from `data-mins`,
   never typed into the markup**, which is the same rule as the word counts: a figure written by
   hand is the one that goes stale when a length changes (§1.5). **The 16-hour waking day is an
   assumption, so it is named in the assumptions block** — eight hours asleep, a yardstick for the
   size of a sitting and not a claim about anyone's day. No guilt framing: the strip states a
   proportion and stops (§1.6).
3. **The second CTA no longer names the browser.** *"Open your own book in the browser"* described
   the mechanism; *"Read your own book, free"* describes the offer, and it is parallel with the
   *"Start Alice now, free"* branch beside it.

`tests/tools/run.js` grew to **70 checks**: the percentages and the strip's unrounded width, the
editorial label (`1½ hours`, kept rather than derived from 90 minutes), the speed-test offer sitting
above the bands, and the new CTA string. The stub gained a `style` object and `innerHTML` on the
sitting picks, because a proportion drawn as a width is invisible to node otherwise. **Verified in a
browser at desktop width**, and the row measured at a 358px container: two picks per row, 172px
each, the share line on one line, and the fill an 11px sliver that is still visible.

**The stamp moved to `?v=20261217` across all 15 references**, since `site.css` changed — §28.4's
rule, and the one that has already caught its own author twice.

**✅ Deployed and live 2026-12-17.** Nine files over TUS (the page, `site.css`, `landing.css` and
the six pages whose stamp moved), cache purged, all nine fetched back **byte-identical** (§21).

**The live pass found one defect, and it is the kind only a browser shows.** `setOwnWords()` wrote
`state.words` unconditionally, and the typed field's own **blur** handler calls it — so leaving that
field, which is exactly what picking one of the three measured books does, could rewrite the word
count to the typed book's. The page would then show *Alice* against 82,500 words, with which answer
you got depending on nothing more than whether blur or click landed first. Guarded on `state.own`,
which removes the ordering dependency rather than ordering the handlers; `tests/tools/run.js` is at
**72 checks** with that sequence covered. Re-uploaded, re-purged, re-verified byte-identical.

**Three more owner notes off the live page — built, deployed and verified 2026-12-17
(`?v=20261217b`).**

1. **The question-2 line ran to the reading measure and left half the card empty.** `--measure` is
   right over prose and wrong here: the line sits above a four-across row of picks, not above a
   column of text, so it takes the card's width. 544 → 990px of a 1040px card, two lines instead
   of three.
2. **A pace band now says what it is worth.** A band on its own is a number nobody has a feel for,
   so each is quoted against **the same 300-page book, counted in the sitting the reader chose** —
   *"238 wpm is the sourced average for silent reading of non-fiction. At this pace a 300-page book
   is about 12 days at 30 min a day."* The line therefore moves with question 3 as well as
   question 2, which is why it is drawn from `render()` rather than written once when the row is
   built. **No characterisation of the reader** — *"you are a chill reader"* is a claim about a
   person made from one number, where the days are arithmetic from figures already on the page
   (§1.5). The yardstick is the one book here that is not the reader's pick, so it is **named in
   the assumptions block** with the words it works out to, the same way the 16-hour day is. The
   measured band keeps its own provenance line even if the figure lands on one of the round
   numbers beside it.
3. **The finishing line names the sitting instead of scolding.** *"…if you start today and read
   30 min every day"* replaces *"…and miss none"*: the same honesty, carried by the reader's own
   choice rather than by an instruction.

`tests/tools/run.js` is at **78 checks**. Nine files redeployed, purged, all byte-identical.
**The stamp took a letter** — `20261217` → `20261217b` — because a date cannot carry two deploys
in one day (§28.4), and the first live read after the deploy came back as the *old* page from the
browser's own cache of the HTML, which is exactly what the letter is for.


### scroll-to-books, second pass — six owner notes, 2026-12-17 (built, deploy owed)

Branch `tool-scroll-to-books-v2`. The arithmetic is untouched; every change is about whether the
questions land.

1. **Question 1 had no weight, and its default was a guess.** Minutes are weightless — everybody
   has an hour. It now carries the same minutes as **whole days of a year** (a 24-hour day) over a
   **strip of the waking day** they come out of, which is the arithmetic nobody has done: 2 h 40 min
   is 41 whole days and 973 hours a year. **The weight is in the figures, with no sentence telling
   the reader how to feel about them** (§1.6 in spirit — this page may not flatter and may not
   scold). **The default is now sourced**: DataReportal's *Digital 2026* gives **18 h 36 min a
   week** for social plus video, and 160 min is that divided by seven on the slider's 5-minute step.
   The source, the division and the two denominators are all named in the assumptions, because a
   default that looks authoritative had better be. **Verified against the report itself, not
   recalled** — the first read came back as a model summary and was re-fetched until the sentence
   was verbatim, which is the same bar `blog/average-reading-speed` set.
2. **Question 2 now leads with the share, both ways round.** *"19% of the time above, and the other
   81% is untouched."* The old copy named the share in two bands out of five, so the reader had to
   work it out exactly where it mattered.
3. **The speed test is offered beside the speed slider**, as it now is on the third tool. It was
   only in the assumptions block, which is the last place a reader looks and the one place they are
   not asking the question.
4. **A book length is drawn.** The book lies flat and its **thickness is the height**, which is the
   dimension the question asks about: 150 pages is 9px, 3,000 is 174. Spine-on it drew as a sliver
   taller than it was wide, which reads as anything but a book. **Relative, never millimetres** —
   real thickness is a property of paper, which this page cannot know, and it says so twice.
5. **The trade block was a fifth control.** Standing under all four sliders it read as another
   input and said nothing about how small the slice is. It now sits **under the slider that creates
   it** — the proportion *is* the answer to question 2 — taller (14px), and its key names what is
   **kept** rather than only what is given up.
6. **A call to action inside the answer card**, as on the third tool, naming the two figures the
   reader just made: *"32 books a year is 30 min a day, every day."* Play primary, `/read` second
   (17.21).

**Three more off a look at it — same day.**

- **The book stands up and faces you, and only its spine moves.** Lying flat it was a stack of
  rules that read as leading, not as a book, and nothing about it said *pages*. Front on, the
  cover is constant and the **spine width is the page count** — which is what a page count
  physically is: 150 pages 9px, 300 17px, 900 52px, 3,000 174px. No title text on the drawn cover:
  a book named there would be one this page did not choose.
- **A bar alone cannot say whether a figure is a lot.** Six hours is 38% of a waking day, and 38%
  of a bar reads as *fine, less than half* — the visual was quietly reassuring where the number is
  not. The strip now carries a **notch at the sourced average**, and the sentence leads with the
  comparison: *"6 h a day is 2.3× the global average, and 38% of a 16-hour waking day — 2,190
  hours a year."* Below the average it compares the other way rather than flattering. **No
  adjective is attached to the multiple** — whether that is a lot is the reader's call, and the
  page's job is to put it beside something (§1.5). The notch and the sentence come from one
  constant, so they cannot disagree.
- **The filled part of this page's strip is the scrolling, so it is `--accent-2`**, not the
  reading accent the third tool fills it with. Same component, opposite meaning.

**And a fourth round, the same day — the denominator was the problem.**

- **Six hours stopped looking fine, by changing what it is measured against.** Against sixteen
  waking hours it drew as 38%: a bar a third full, which reads as *fine*. But the hours scrolling
  comes out of are not the working, commuting and cooking ones — they are the **free** ones, and
  against those six hours is **more than all of them**. The strip is now **five free hours**
  (the US time-use survey's 5.07 h of leisure a day, rounded down and cited), one block an hour,
  and past the fifth the fill goes **hatched rather than merely full**, because *full* and *over*
  must not look the same. The default now reads *"53% of a typical day's free time"*. **The
  slider's range was not cut** — a tool that refuses a reader's real six hours is worse than one
  whose bar overflows, and overflowing is the honest picture.
  **The third tool keeps the 16-hour waking day on purpose**, and the divergence is deliberate
  rather than drift: there the question is how small a reading sitting is against a whole day,
  here it is where the free hours actually go. Each page names its own yardstick.
- **The two short questions now answer themselves per day**, which is also what closed the dead
  space beside their tall neighbours — though the figures earn their place rather than balancing a
  grid. Question 2: **26 pages a day** (7,140 words, "every day, not on a good day"). Question 3:
  **1 min 9 s a page**, and a ten-page chapter in about twelve minutes. A year of reading is an
  abstraction; a page is not.
- **A shelf spine is as wide as its book is thick.** At a fixed 13px, three doorstops looked like
  a worse year than thirty paperbacks — the same reading, and the shelf was measuring the binding.
  Width linear in the page count makes the shelf's **total length the words read**, so it no
  longer moves when the only thing that changed is how those words are bound. Floored at 3px, and
  the harness asserts the invariant by comparing total width at 300 pages against 600.

**A fifth, small round.** The two captions explaining the drawings came out — *"drawn at the
thickness you chose"* under the shelf and *"drawn to scale… not life size"* under the book. The
drawings now say it themselves, which is what a drawing is for, and **the honesty is not lost: it
moved to one line in the assumptions**, covering the shelf spines as well as the book (§1.5 asks
for the limit to be stated, not for it to be stated three times). And **`.answer-cta p` loses its
`--measure` cap** — the reading measure is for prose, and one line above a button row in a
full-width card wrapped to three ragged rows against an empty half. 990px, two rows. It is shared
CSS, so the third tool's CTA gains the same.

**`tests/tools/scroll.js` — 49 checks, plain node.** This page had shipped with none, and it has
three figures that cannot be read off the screen: whole-days-a-year (a 24-hour denominator beside a
16-hour one), the share, and the drawn thickness with its floor. It also pins the sourced default to
the quoted weekly figure, so the two cannot drift apart. The stamp is `?v=20261217c`.

### `/tools/` kept, and given a job — 2026-12-10

**The question was whether a tools index earns a page at all.** At 170 words against the
calculators' 425 and 526 it was a menu and nothing more. **Kept** (owner) for three reasons: the
nav carries a *Tools* item on every page including the blog and needs a destination that is not one
specific calculator; 17.11's third tool is still to come, and two tools make an index thin where
three make it right; and it is already in the sitemap, so removing it costs a redirect and comes
back shortly.

**What changed is the thinness.** It now routes by the *question* a visitor arrived with rather
than by tool name, and carries the one thing no tool page can say — why these show their workings,
which is §1.5 stated for a stranger who has never seen the app. 170 → 323 words. **Cross-linking
was already there** (each calculator's closer points at the other), so the index is not the only
path between them.

**A cascade bug worth remembering:** `margin-top: auto` was inserted *before* the existing
`.sum` rule, which sets `margin-top: var(--space-2)` at the same specificity, so the later rule won
and the summary lines stayed unaligned. Folded into the one rule instead. Measured: three cards,
one sum bottom.

### Indexing signals — checked 2026-12-10

**`/read/` was both `Disallow`ed in `robots.txt` and `noindex`ed in the page.** Those fight each
other: a disallowed page is never crawled, so the `noindex` is never read, and a URL linked from
every footer can still be listed as a bare link with no description. The `Disallow` is removed and
the `noindex` left to do the work, with the reason written into `robots.txt` so it is not
"tidied" back. `robots.txt` now also declares the blog's own `wp-sitemap.xml`.

Verified live, every page: the five in `sitemap.xml` carry no `noindex`, and the one page carrying
`noindex` is absent from the sitemap. **Search Console submission is the owner's step** — it needs
a Google account and a DNS TXT record at Cloudflare. **Do not submit the blog sitemap until 17.15
is done**, or the first thing Google sees of `/blog/` is the "Hello world!" sample post.

### 17.15 — the sample post is gone, and the first real post is live (2026-12-10)

**Published:** `useflowread.com/blog/average-reading-speed/` — *"Average reading speed: how fast do
you actually read?"*, ~1,040 words. WordPress's `hello-world` post is deleted outright. The source
is committed at `site/blog-posts/average-reading-speed.html` as Gutenberg blocks, so the post is
version-controlled rather than existing only in a database.

**Why this post and not the positioning piece.** The obvious first post was "why we did not build
an app blocker" — on-brand, but nobody searches for it, so it is a share, not an asset. *Average
reading speed* has durable search intent, an on-site tool to send readers to, and a thesis that
lands on the product: **the lever is minutes, not words per minute.** Speed is the thing readers
want to fix and mostly cannot; minutes are the thing they can, which is the whole premise of the
nudge.

**The credibility move is admitting a limit of our own product.** The 2016 *Psychological Science
in the Public Interest* review found that one-word-at-a-time presentation impairs recall at faster
speeds — and FlowRead ships RSVP. The post says so, and reframes RSVP as attention rather than
speed. An app that claimed it would double your reading speed would be making a claim the evidence
does not support, which is §1.5 applied to marketing copy rather than to a page count.

**Both citations were verified before publishing, not recalled:** Brysbaert 2019 (190 studies;
238 wpm non-fiction, 260 fiction, 183 aloud) and Rayner et al. 2016. The Brysbaert link is the
**DOI**, not a publisher URL, because DOIs do not rot. **The arithmetic matches the calculator's
own constants** (238 wpm, 275 words a page → 21 books a year at 20 minutes a day) — the post and
the tool must never disagree.

**Two things the publish turned up:**
- **The theme emitted no meta description and no Open Graph tags at all.** Added to
  `functions.php` in a dozen lines rather than by installing an SEO plugin, since §28.4 keeps the
  plugin set minimal. The description is the post's **hand-written excerpt**, never an
  auto-generated one: a post without an excerpt gets no tag rather than a bad one.
- **The blog's own tagline is empty**, so the `/blog/` index still has no description. It is a
  WordPress setting, not code.

**The author account is `flowread_admin`** — no personal name on the byline, which is what 17.17
wants. Active plugins are Site Kit plus four Hostinger ones.

**What 17.16 leaves behind, now that it is closed:**
- ~~**The third tool, how-long-is-this-book, is still unbuilt**~~ — ✅ **built 2026-12-16** on
  branch `tool-how-long-is-this-book`. See its own section below.
- ~~`/blog` still shows the `Hello world!` sample post~~ — **closed by 17.15 the same day.**

**17.16 — bring `/tools/` and both calculators onto the landing page's design. ✅ done
2026-12-10.** The brief as written, kept because the constraint in its last three sentences binds
the third tool too:

They were built
before the redesign and still wear the plain earlier chrome: no device framing, no app imagery, no
icon in the header, the older type rhythm. They are **the top of the funnel** — a stranger arriving
from a search for *"how much am I scrolling"* sees a tool page first and the landing page second, so
the weaker of the two pages is the first impression. They already inherit `--text-2` and the
corrected wordmark through `site.css`. What is owed is the rest: the landing page's section rhythm,
the header with the mark, the benefit framing, and a closing CTA that actually offers the app.
**What must not change is the arithmetic or the assumptions block** (§1.5, §28.4) — a calculator that
starts flattering the reader to convert better is the one thing these pages cannot do. **The third
tool, how-long-is-this-book, is still unbuilt** and should be written in the new design rather than
the old.

### 17.5 — EPUB ✅ **built 2026-12-14, branch `epub-support` — device run owed**

`js/vendor/unzip.js` + `js/parser/epub.js`, wired into the import path, the library, the reader's
index and §14's covers. **Free, with PDF** (§3): one card now reads *PDF or EPUB*, one file input
accepts both, and `openLocalBook()` routes on what the file is rather than on which button was
pressed — a reader with a book on their phone should not have to know which of two entry points
their copy needs.

**What the format buys, which is the whole reason §5 puts it on the DOCX-grade path:**
`paraStart` is **exact**, one per block element, with nothing inferred from geometry; the nav
document's **declared chapter titles** replace the detector outright; and the OPF's cover gives a
real cover with no page-one render (`BookCover.cacheImageBytes`, which cannot touch the network
even in principle — the stronger version of the guarantee `cacheRemote` makes).

**Four defects found by running it rather than by reading it**, which is the part worth keeping:

1. **An `<a id="x"/>` swallowed a chapter.** Content documents were parsed with `text/html`. In
   XHTML that tag is a complete empty element; in HTML it is unclosed, and the parser's recovery
   wraps every following paragraph inside it. Crime and Punishment arrived with **201 paragraphs
   instead of 4,074** — every word present, in the right order, with the paragraph structure
   silently gone. Nothing looked wrong. Content documents are parsed as XHTML now, with HTML as the
   fallback for files that do not parse, and §5 records why.
2. **`saveFileData()` is an allowlist, so the declared index was dropped on resume.** The book
   opened with its real chapter titles and, the second time, with the detector's guesses at them —
   the same book quietly getting worse (§1.5). `chapters` is persisted, `resumeFromLibrary` restores
   it, and the harness now covers the resume path because that is where this lived.
3. **A nav entry that points at prose must not be styled as a heading.** §4.1 rule 5 styles the
   chapter index's ranges, so a book whose nav targets documents with no heading element would have
   set its own opening paragraphs in heading type. Such entries carry `noHeadingText`: they
   navigate, and `page.js` skips them when building ranges. §4.1 rule 5 and §5 are amended.
4. **Font obfuscation is not DRM.** `META-INF/encryption.xml` is present for both, so its mere
   existence cannot be the test — what decides it is whether a *content* document is encrypted.
   Refusing a readable book "by name" would be its own confident wrong answer.

**Amended in `Claude.md` before the code was finished, not after** (§5, §4.1 rule 5, §2's tree):
the heading-element rung between a declared nav and the detector is new. An `<h1>` is the author's
markup, not a guess made from capitalisation, so the rule that excludes the detector also ranks the
markup above it — a book with no nav gets its real headings rather than §5's five shape rules.

**The device floor is stated once, in `vendor/unzip.js`.** `DecompressionStream` is Chrome 80
(Feb 2020); minSdk 24 does not guarantee it, though WebView updates through Play independently of
the OS and Chrome supported Android 7 to v119, so it binds on nothing in practice. Where it does,
the reader is told the **device** cannot open EPUBs — never a parse error, which would blame the
book for the browser. Store and deflate only, and Zip64 refused by name rather than half-read.

**Tested in a browser, because the parser needs a real DOM** (`tests/epub/`, three pages, not a test
runner and not in the app bundle):
- **37 checks on 10 built fixtures** — EPUB 3 nav with nested entries and fragments · EPUB 2 NCX
  with `../` paths and a `linear="no"` item · DRM · font obfuscation · fixed layout · no index at
  all · a nav whose targets are prose · **Devanagari** (§16) · nested `<section>`s with
  self-closing anchors · a file that is not a zip · a file with almost no text.
- **60 checks on five real Project Gutenberg books** (Pride and Prejudice at 23.7 MB, Moby Dick,
  Frankenstein, Crime and Punishment, Alice) — 29k to 216k words, 16 to 145 declared chapters,
  **parsed in 0–10 ms each**. Gutenberg is the population that matters: 127 of §12's 150 entries.
- **23 checks through the app itself** — the real import call, the reader opening in Page mode on
  the declared index, the library row, and the resume.
- Eyes on it too: Page mode renders a real EPUB with §4.1 rule 4's indent-no-blank-line and
  "CHAPTER III" styled as a depth-1 heading from the book's own nav.

**One faithful ugliness, recorded so it is not "fixed".** Gutenberg's own generated ToC for Pride
and Prejudice contains entries like *"I hope Mr. Bingley will like it. CHAPTER II."* — an
illustration caption swept into the heading. That is what the file declares, and every other reader
shows the same thing. §5's rule is that a declared title beats a guessed one, not that a declared
title is always good.

**Still owed, and deliberately not in this branch:** 17.6 — the `application/epub+zip` share-sheet
and "Open with" intents, and the catalogue's third format in `free-books.js`. And a device run:
everything above is Chrome on a desktop, where §8.4's OEM realities and a phone's own WebView are
not in evidence.

### 17.6 — EPUB intents 🟡 **half built 2026-12-14** (branch `epub-support`)

**Built and device-verified:** FlowRead is offered for an EPUB wherever it is offered for a PDF.
`application/epub+zip` joins the VIEW filter, and a second filter matches `.epub` by path for the
many senders that use `application/octet-stream` or no type at all. `isPdfViewIntent` became
`bookExtension()`, which returns what arrived and lets one copy-and-hand-off path serve both
formats; the JS side routes through `openLocalBook`'s rule, so the format is decided in one place.

**The catalogue's third format, done the same day.** `free-books.js` now validates and imports
`epub` beside `pdf` and `txt`, through the same `parseEPUB` the import path uses — the format does
not know which shell it is in (§28.6). **This is not speculative work for a shelf that has none
today:** §12's remote catalogue adds entries to builds that are already on phones, so a build
shipped now that cannot read an `epub` entry would refuse a book added to the shelf years later,
with no way to tell it otherwise. The entry is rejected by validation today and would simply never
appear — silently (§1.5).

Three details that are not incidental:
- **A refusal is named, not called a failed download.** A DRM or fixed-layout entry should never
  pass §12.1, so this case means *we* shipped a bad entry; "download failed" would send the reader
  to retry it forever. It reuses the import screen's own strings rather than translating the same
  wrong answer twice (§16).
- **The catalogue's artwork still wins**, exactly as for a PDF (§14). An EPUB that declares its own
  cover and whose entry has no `coverImage` uses that rather than a typographic placeholder — the
  one format that can answer this question for itself.
- **`free_book_downloaded` was dropping `category` on the TXT path.** §8.6 asks which *kinds* of
  free book get taken, and with a shelf part TXT it was answering for part of the shelf. Fixed
  while here.

**Verified on the device with a temporary catalogue entry** (a real Gutenberg EPUB, reverted
afterwards — `free-books.json` is back to its 150 entries, none of them `epub`): the card rendered
and downloaded, the book parsed to 220 pages, and the reader's index carried the *declared*
chapters — "CHAPTER I. Down the Rabbit-Hole" — rather than the detector's guesses.

**Two defects the device found that a desktop browser could not:**

1. **An "Open with" refusal was being drawn where nobody could see it.** `showUploadError` renders
   into a container inside the home/import view, so a DRM-protected EPUB tapped in a file manager
   left the user on the home screen with the message three screens below the fold. Two fixes,
   because either alone is incomplete: the intent path switches to the import view before
   importing, and `showUploadError` now scrolls itself into view for **every** caller. This was
   always true of the PDF intent path; EPUB made it matter, because a refusal *is* the feature for
   a protected or fixed-layout file (§1.5).
2. **A raw `file://` path fails under scoped storage**, as it should. Worth recording because the
   log looks alarming: the copy throws `EACCES` by name rather than crashing, and no real file
   manager sends one — they send a `content://` URI with a grant, which is the path that works.

**Verified on a Samsung SM-S711B, Android 16 (SDK 36), WebView 158** — far above `unzip.js`'s
Chrome 80 floor, so `DecompressionStream` is not in question on this device:
- a real book of the owner's own (The Hunger Games Trilogy) imported and read in Page mode
- the Hindi fixture handed over by intent, opened with `अध्याय १` styled as a heading and the body
  indented — §4.1 rule 4 and rule 5 both correct in Devanagari
- Crime and Punishment's declared index in the reader's panel
- **the obfuscated-font fixture opened**, which is the distinction §5 insists on
- DRM, fixed-layout and a damaged file each refused **by name**, each scrolling into view

### 17.17 — domain email (opened 2026-12-10, owner)

**Leaning Zoho; Hostinger's own mail is the alternative and comes with the plan.** Decide, then
create the mailboxes. **Verify both offers against the providers' current terms before committing** —
free tiers and their limits change, and the one that matters here is whether IMAP/SMTP is included
or webmail-only, because a mailbox nobody can reach from a phone mail app will quietly go unread.
Weigh: Zoho is independent of the hosting plan, so **the mail survives a host change** and the
hosting renewal does not hold the mail hostage; Hostinger's is one account, one bill, zero DNS work.
Whichever wins, **DNS is the real work** — MX, SPF, DKIM and DMARC — and it has to be redone if
Cloudflare is adopted later, which is a second reason to settle Cloudflare (still deferred from
17.9) before or alongside this.

**This is not cosmetic, and it is on the critical path for three other tasks:**
- **The published privacy policy gives the owner's personal Gmail as the contact address**, on the
  GitHub copy, on the Play listing and now on `/privacy/`. 17.4's GDPR section has to name a
  contact for data-subject requests, and that must not be a personal mailbox.
- **§28.3's DSA trader declaration publishes a contact**, and from **2027-03-01** it is shown to
  users worldwide. A personal Gmail beside a home address is exactly what that section warns about.
- **Play's listing email is public** on the store page in every market.

**How many mailboxes — the question to answer, with a starting proposal:**

| Address | Why | Real mailbox or alias |
|---|---|---|
| `hello@` | the public one: Play listing, site footer, replies to users | mailbox |
| `support@` | what people type whether or not it is advertised | alias → `hello@` |
| `privacy@` | named in the policy for GDPR / UK-GDPR requests; separable later if volume ever needs it | alias → `hello@` |
| `legal@` | the DSA trader contact and takedown notices under §12.1 | alias → `hello@` |
| *(teammate)* | the second person already has blog access; a named address only if she corresponds with users | decide with her |

**That is one paid seat plus aliases, not five seats** — the usual mistake is buying a mailbox per
word. **Decide `hello@` versus `support@` as the single public one and use it everywhere**; two
public addresses means one goes unwatched, which is worse than having one.

**Nothing is finished until the address is actually changed in all four places** — the repo's
`privacy_policy.html`, the GitHub publish, `site/privacy/`, and the Play Console listing — and the
policy change travels under §21's rule: published, then verified byte-identical against the hosted
file.

### 17.9–17.11 — what is actually live, as of 2026-12-10

`useflowread.com` is registered at Hostinger (2026-12-09 → 2029-12-09, the three-year term) and
serving over HTTPS. The website was created on the **Premium** order (`1006753596`, account
`u249111966`) — the plan that already hosts `castefreeindia.com` — deliberately, to keep the
FlowRead assets on one plan and away from the unrelated `videoblogify.com` starter plan.

Live: `/` (landing), `/tools/`, `/tools/scroll-to-books/`, `/tools/reading-speed/`, `/read/`
(placeholder, `noindex`), `/404.html`, `robots.txt`, `sitemap.xml`, and **WordPress at `/blog`**
(install id `31985176`, core auto-updates `all`, installed via the API's `directory` parameter so
the static root is untouched). Files live in the repo under `site/` and were uploaded over TUS.

**17.10's redesign — 2026-12-10, branch `site-landing-redesign`.** The first landing page was
text on a dark background and read as one. The rebuild uses the store assets: four of §27's
`video/public/clips/en` clips re-encoded to 540px-wide muted loops (17–200 KB each, `preload="none"`,
fetched and played only when scrolled into view) inside CSS device frames, plus the raw home
screenshot as a still. Total media weight **784 KB**. Sections: hero · proof strip · three-step
"a nudge, not a wall" · three alternating feature rows · a privacy statement · the habit ·
lifetime-first pricing · FAQ · closing CTA. Copy is habit-first for Tier 1 (§28.1) and names no
figure that is not real.

**✅ Resolved finding — every privacy-policy link on the site was dead (2026-12-10).**
A crawl of all 35 link targets across the eight live pages found one broken URL, repeated in the
footer of **every page including the blog**:
`https://lost-coder1.github.io/flowread-privacy/privacy_policy.html` → **404**.

**The policy itself was never missing.** It is served at the *directory* root,
`https://lost-coder1.github.io/flowread-privacy/` (GitHub Pages serves `index.html`), and that copy
is still **byte-identical to the repo's `privacy_policy.html`**, so §21's verification holds. What
was wrong was the URL this project wrote into the site — it assumed the repo's filename was the
served path, and GitHub Pages does not work that way.

**⚠️ The same wrong URL may be filed in Play Console, and that is not checkable from here.** The
listing's *Privacy policy URL* field is a release gate (16.10) and a dead one is a policy violation.
**Open it and confirm it reads `https://lost-coder1.github.io/flowread-privacy/`** — with the
trailing slash and no filename — or point it at `https://useflowread.com/privacy/`.

**New: `/privacy/` on the site** (§28.4's canonical slot). The page reproduces the published policy
**verbatim** — restyled, not rewritten, and verified sentence by sentence against the source — with
a note naming the GitHub copy as the one Play and installed builds link. **There are now two copies
and they must never drift**: §21's rule already binds the GitHub one, and this page joins it. An
amendment is three steps, not one: the repo file, the GitHub publish, and `site/privacy/`.

**17.4 is still open and this page does not close it.** The policy has no GDPR / UK-GDPR section —
controller identity, the legal basis for §8.6's counters, data-subject rights, a contact address —
and §28.3 makes that a gate on shipping the UK. When it is written it lands in all three places at
once.

**17.10 second pass — 2026-12-10, owner review.** The page was rebuilt again on the owner's
notes: every catalogue count and the dictionary's entry count removed (“the market we chose does not
care — that was for India”), the app icon and the real brand marks of the apps the nudge watches
brought in, the numbers strip after the hero replaced by three benefit cards, each of the three
nudge steps given the screen it describes, all five reading modes shown instead of one, and the
library section reframed as *bring your own, or start with ours* plus the monthly book.

**Three decisions inside it that bind later work:**
- **The site may not claim EPUB, and it did.** §28.6 is a *plan*: there is no `www/js/parser/epub.js`
  and the shipped app cannot open one. The page said “your own PDFs and EPUBs” three times and `/read`
  said it twice. All removed; the FAQ now says plainly that EPUB is being built and is not in the app
  yet. **17.5 ships first, the copy follows — never the other way round** (§1.5).
- **Four of the five reading modes are drawn, not screenshotted.** There is no capture of RSVP, Chunk,
  Focus or Scroll that is anything but a wall of body text at card size, and two of them are motion.
  The demos are built from real text in the app's own measurements, the word-at-a-time ones actually
  run, and nothing on the page claims they are screenshots — §27 rule 4 already prefers drawing a
  thing to filming it.
- **A screenshot of the app is also a claim about the app.** The nudge-settings shot is cropped above
  the *Usage access (optional)* row rather than retouched, because 16.38 made it required (§8.4).
  Cropping is honest; editing the words in a screenshot would not be.

**The reviews section is live as of the owner's second review**, after the concern below was put
to him and he asked for it again. The quotes are written placeholders and are **deliberately not
attributed to the Play Store or any other checkable source** — a first name and an initial, nothing
that can be looked up and found not to exist. **They come out the moment there are real ones**:
Play reviews once Tier 1 has them, or named beta feedback with permission. Until then this is the
one block on the site that is not a statement of fact about the product, and it should not be left
standing any longer than it has to be.

**The concern, recorded because it does not go away by being overruled:**

**Why it was held back first time:** The owner asked for one with generic
reviews for now. It is built and styled, and sits in `site/index.html` inside an HTML comment with
three written cards ready to swap. **Invented customer reviews with invented names are deceptive
advertising in every Tier 1 market** — the FTC's endorsement rule (16 CFR 465, in force since
2024-10) makes a fabricated consumer review an unfair practice in its own right, with the UK's DMCC
Act and the EU's UCPD saying the same thing — and it is §1.5's confident-wrong-claim failure pointed
at a stranger deciding whether to install. **It shipped on the owner's call, with the Play Store attribution removed.**

**Three things worth keeping from building it:**
- **A store screenshot can go stale and become a false claim.** `FlowReadSettingsNudge.jpeg` shows
  *"Usage access (optional)"*, which 16.38 made **required** (§8.4). It is excluded from the site, and
  **17.3 must re-shoot it before the `en-US` listing ships** — the same image is a candidate for the
  Play listing, where it would contradict both the app and the privacy policy.
- **The CDN serves stale HTML after an upload.** Files uploaded over TUS are on disk immediately but
  `hcdn` kept serving the previous `index.html`; `hosting_cache_clear` (scope `all`) fixes it. **Any
  future deploy ends with a purge and a byte-comparison against the local file**, or "it's live" is a
  guess.
- **`--force-device-scale-factor` lies about mobile.** A headless capture at `--window-size=390` with
  DPR 2 renders a **195 CSS px** viewport and clips everything, which looks exactly like a real
  overflow bug. Measuring `scrollWidth` against `clientWidth` at 390/768/1440 showed no overflow at
  any width. Measure, don't squint.

**Design decision recorded, because it bends §15 slightly:** body copy on the site uses
`--text-2`, mixed in `site/css/site.css` from `--text` and `--bg`. `--text-muted` is ~3.5:1 on the
page background, which fails WCAG AA for normal-size text on a website read at desk distance. No new
palette entry was added — the tone is derived from two existing tokens — and labels, captions and
meta still use `--text-muted`, where the size earns it.

**Still owed on these three:**
- **Cloudflare is deliberately not in front yet.** The domain is on Hostinger nameservers, SSL is
  issued and the site works; moving nameservers would re-do DNS and SSL on a one-day-old site.
  §28.4 still wants it (DNS beside §8.6's Worker) — do it once `/blog` has content and nothing is
  in flux, and expect to re-check SSL and the HTTPS redirect afterwards.
- ~~The WordPress theme does not import `flowread-tokens.css` yet~~ — **done 2026-12-10.** `/blog`
  runs the `flowread` theme (`site/wp-theme/flowread/`, classic, no build step), which enqueues
  `/flowread-tokens.css` from the document root ahead of its own stylesheet. **Classic rather than a
  block theme deliberately:** the block editor's styling layer would be a second home for brand
  decisions, which §15 forbids. **One trap worth remembering:** WordPress is installed in `/blog`,
  so `home_url()` carries that path and a root-relative enqueue src resolves to
  `/blog/flowread-tokens.css` — a 404 that leaves every token undefined while the page still looks
  plausible. `flowread_site_root_url()` derives scheme+host instead, so nothing hardcodes the domain.
  Five unused themes are still installed (`hostinger-ai-theme`, `ipsum`, three Twenty-*) — removable
  attack surface, not urgent.
- **The third tool** (how-long-is-this-book) is not built.
- **`/privacy` is not published**, so every footer still points at the GitHub-hosted policy. That is
  correct for now — shipped builds link that copy forever (§12) — but 17.4 is where the canonical
  GDPR version lands.
- **No analytics on the site**, by default rather than by omission. §8.6 governs the *app*; a site
  tracker is a separate decision and nothing has been added.

---

## ✅ Resolved finding — §12.1 claimed the referrer position for books we publish ourselves

Found 2026-12-10 while setting up the website, by reading the Hostinger account: **`castefreeindia.com`
is the owner's own WordPress site**, on the same Premium plan as the new one. §12.1 and notes §13.1
both listed it among "off-site entries … references to someone else's server — FlowRead is not the
distributor".

Counted from `free-books.json`: of the 23 non-Gutenberg entries, **18 are `castefreeindia.com`
(self-published)** and **5 are third-party** — `mkgandhi.org` 3, `tipitaka.org` 1, `archive.org` 1.
So FlowRead is the publisher for 78% of the group the rule said it was not.

**Sourcing was never the problem** — those 18 are public-domain or permissively licensed, and Q4
already recorded the WordPress media library as the home for drop files. The *reasoning* was wrong,
which is worse in a document written to be leaned on: a paragraph that tells you you are not the
distributor, when you are, answers a question you would otherwise check. **Both documents corrected
2026-12-10**, with the real 18/5 split, the consequence for §12.1's no-provenance decision, and a
line that `useflowread.com` does not become a book host without a decision under §12.1.

---

**Sequencing that matters.** 17.2 gates the money (17.1), so it starts first even though it is
paperwork. 17.5 and 17.7 are independent of every Play item and can run in parallel with the
address decision. 17.9–17.11 need nothing from Play at all. **Nothing ships to a Tier 1 user before
17.4**, because the policy as hosted does not yet speak GDPR.

**Verification this phase owes, beyond the usual device pass:**
- A **sandbox purchase in a non-INR currency** on each product, or the ladder is unproven. A base
  plan missing a region reports no error; it simply sells nothing.
- An EPUB set that is deliberately nasty: a Gutenberg EPUB, a DRM'd bookshop file, a fixed-layout
  children's book, and one with an empty nav document (which must fall back to §5's detector, not to
  no chapters).
- `/read` on a desktop browser **and** on an Android Chrome, since `DecompressionStream` and the
  Wake Lock API are the two places the seam can quietly differ.

**Open, and owed to the owner:** the US-scaled ladder is recorded in notes §28 but the **competitor
prices behind it come from affiliate comparison sites and disagree by up to 2×** — verify each on
its own store listing before filing prices in Console. Also unresolved: whether the subscription
ever gets a recurring exclusive (§3), which this phase raises the price of rather than answering.

---

## Task 17.12 — the in-app review ask ✅ **built 2026-12-15, branch `nudge-app-icon` — device run owed**

**The owner's question was *when*,** and the two obvious answers are both wrong: a finished book and
a streak day are §14's, where a share reaches a non-user and a rating only reaches a ranking (§21).
§8.1 and §22 rule 1 rule out the nudge screen and the unlock modal outright. What is left is the
moment just *after* a success has been acknowledged, and there are two of them.

**Route 1 — the 10th completed nudge-read**, as §25's celebration modal closes. The intended first
ask: the user has chosen the book over the app ten times, so the product has proven its own thesis
to exactly the person being asked. §25 already fires a milestone there, so no new threshold was
invented. Asked *before* `_unlockAndReturn()` on the "go to the app" button — that call backgrounds
the WebView, and a dialog raised into a backgrounded WebView is one nobody sees.

**Route 2 — a finished book, spent on the next app open.** `offerBookFinished` and
`openSheetForBook` arm a flag; `renderUpload()` spends it, after `checkMilestones()`. So a share and
a rating are never on the same render. **Armed from inside `share-stats.js`, not from the engines** —
those two functions are where the offer resolves, and the five engine call sites would have been five
chances to forget one.

**Three guards beyond §28.7 rule 4's one-per-90-days and two-per-lifetime:**
- **A 7-day tenure floor.** Route 1 cannot be reached faster, but a short book finished on install
  day can.
- **Never while one of our own modals is open.** Play's dialog is a modal we do not draw and cannot
  dismiss, and §20 allows one at a time.
- **Never in a session where the error card appeared** (`window.__frErrorShown`, set in `app.js`'s
  boundary). Sentiment cannot be measured; an app that visibly broke ten minutes ago can be. Found
  the hard way the same afternoon — see the nudge-icon entry below.

**The ask is spent before the call, never after.** Play may show nothing at all, and a flag spent
only on success would retry forever against a quota that is invisible by design.

**`tests/review/run.js`, 18 checks, all passing.** Not optional: two asks in a lifetime 90 days apart
cannot be checked by hand, and every gate fails silently in the same direction — it asks nobody, or
it asks everybody. Covers the 89/91-day boundary, the lifetime cap, the tenure floor, both guards,
and the armed flag being spent even when the ask is refused.

**The dependency is `com.google.android.play:review:2.0.2`** — §28.7's pre-approved §20 ask. One
trap: its `Task` is `com.google.android.gms.tasks.Task`. The 1.x docs name
`com.google.android.play.core.tasks`, which no longer exists since Play Core was split.

**What a device run cannot prove:** whether the dialog appears. Play throttles it on an unexposed
quota and a debug build does nothing, which is correct (§28.7 rule 3). What *is* checkable is that
the celebration still closes cleanly, home still renders, and nothing in the UI claims a dialog was
shown.

---

## OCR prefix lowered to 10 pages ✅ **built 2026-12-15 (owner) — device run owed**

**Asked for plainly:** a scan should be readable sooner. `OCR_PREFIX_PAGES` was 20, and §16.32's
Phase 2 note says why — it is where both cleaning passes start working, not a number chosen for
feel. So each pass was checked rather than overruled:

- **Running heads are safe at 10 unchanged.** `_ocrRunningLines`' threshold is
  `max(3, pages × 0.12)`, which is 3 at ten pages exactly as it was at twenty, so a head repeating
  on every page still clears it.
- **Page numbers were not.** `_ocrPageNumberLines` needs one constant offset repeating
  `OCR_PAGENO_MIN_RUN` (10) times, and ten pages cannot produce ten hits once front matter and
  chapter openings omit their folio. Page numbers would have survived into the prefix and vanished
  on the swap — text changing under the reader, which §1.5 forbids.

**The fix is to scale the run with the sample, exactly as the running-head rule already does:**
`_ocrPageNoRun()` = half the pages, floored at 5, **capped at the full-book figure**. Verified:
≤10 pages → 5, 12 → 6, 15 → 8, and **20 or more → 10, so every full book is cleaned bit-for-bit as
before.** Only the prefix changed.

**Why 5 is a safe floor, and the honest limit of that claim.** A constant offset repeating five
times means five bare numerals rising in step with the page they sit on. Chapter markers cannot do
that — pages advance faster than chapters, so each marker sits at its own offset — *unless* a book
numbers something once per page for five consecutive pages. A poem or plate number does exactly
that, and is indistinguishable from a folio at ten repeats too. **The risk is widened slightly, not
created.**

**Device run owed on a real scan**, and the specific thing to look at is the first ten pages: no
stray page numbers in the reading text, running heads gone, and the chapter list still sane.

---

## Build 1.6.1 / versionCode 51 — ✅ **uploaded 2026-12-16** (owner)

`master`, after merging `web-reader` (`e0d77c1`). **It carries one correctness fix and nothing
else**, and that fix is a §1.5 failure that shipped in every build since Phase 3 (2026-05-12,
confirmed with `git log -L`, so it is not a regression from this phase's work).

**What was wrong: `[hidden]` did not hide.** `components.css:8` sets `.btn { display: inline-flex }`,
which outranks the user agent's `[hidden] { display: none }`. So the home Share button, the
"Your words" row and the "Highlights" row — all three of which the code hides when there is nothing
behind them (§26.1, §26.3) — rendered anyway, took taps, and did nothing. **On the home screen,
which is where §9's onboarding leaves a brand-new reader**, so the users most likely to meet it are
the ones with nothing saved yet.

**Fixed once, globally:** `[hidden] { display: none !important }` ahead of `.btn`. Three dead
controls died with one rule, which is the argument for putting it there rather than at three call
sites — and `.share-editor[hidden]` further down the same file is this exact fix applied locally
once before, a near-miss that shows the hole was general.

**Found by the 17.7 device run**, not by a test and not by review, which is §28.5's reason for
requiring that commit be device-verified on its own.

Also carries the `/read` sample badge overflow (17.8 row above). Both fixes are in shared
`www/css/`, so one file served the app and the web reader — §28.5's asymmetry working as written.

**Verified from the artifact** (§21): versionCode 51, versionName 1.6.1, targetSdk 36, minSdk 24,
no `application-debuggable`. **The permission set is byte-for-byte 1.6.0's**, so no privacy-policy
republish and no Data safety re-file is owed (§28.3 rule 7).

Also carries **onboarding's closing line naming EPUB** — see the owed list at the top of this file.

**Release notes:** `release-notes-1.6.1.txt`, the same five locales, longest 305 of Play's 500.

~~**Owed:** the upload itself~~ — **uploaded 2026-12-16 (owner)**. **Still owed: a release-build
pass**, because everything above was checked on a debug build, where R8 is off (§24) — and **the Pro
tier is unverified on this build** (OCR, device sync, the URL reader, DOCX/TXT import, the drops, the
Pro library grid). The rig for that is back on the device now that the `applicationIdSuffix` is
reverted. **Next versionCode is 52** — 51 is spent, and §21's rule is that a number is free only when
Play says so.

### The debug build's package name — found and fixed the same day

`applicationIdSuffix ".debug"` was added on 2026-12-16 so a test build could sit beside the Play
install without §24's uninstall. **It silently removed half of §24's test matrix**, which the owner
reported: a suffixed package is a different app to Play Billing, so `refreshEntitlements()` finds no
purchase, every gate answers free regardless of the flag, and *"Simulate the free tier"* has nothing
to simulate against — the flag can only ever withhold, so the Pro half has to come from a real
purchase against the real package name. Reverted the same day; the suffix survives behind
`-PsideBySide` with its cost written beside it. **Verified on the device**: `com.flowread.app`,
`1.6.1-debug`, `AppState.isPro` true and `isDebugBuild()` true on one install. §24 now states the
constraint so it cannot be re-introduced as a convenience.

---

## Build 1.6.0 / versionCode 50 — ✅ **uploaded 2026-12-15** (owner, confirmed 2026-12-16)

**Confirmed by the owner 2026-12-16.** This section read *"not uploaded"* while the site section
below it said the FAQ was corrected *because* 1.6.0 had shipped — the two could not both be true,
and the upload is the half that was right. **EPUB is live in production**, which is why 17.3's copy
can name it (§1.5: the app ships first, the copy follows).

`master`, after merging `nudge-app-icon` (`c323d11`). Carries EPUB (17.5, 17.6), the nudge screen's
app icon, 17.12's review ask and the ten-page OCR prefix.

**Why 1.6.0 and not 1.5.11:** a new book format, free for everyone, is not a patch. Easy to change
before upload if the owner prefers the patch line.

**Verified from the artifact** (§21's rule — the config is not the build): versionCode 50,
versionName 1.6.0, targetSdk 36, minSdk 24, `jar verified`, no `application-debuggable`, so §24's
Debug section cannot render.

**Nothing in Play Console changes beyond the upload.** The permission set is identical to 1.5.10 —
`com.google.android.play:review` contributes only `PlayCoreDialogWrapperActivity` and no permission
— §8.6's allowlist is untouched, and no new data is collected. **So no privacy-policy republish and
no Data safety re-file is owed** (§28.3 rule 7). The `android.permission.DUMP` string in the merged
manifest is a *receiver guard* declared by `androidx.profileinstaller`, not a permission the app
requests; it was in earlier builds too.

**R8 checked, not assumed.** `FlowReadReviewPlugin` and both new `@PluginMethod` names survive
minification. Worth checking because the failure is invisible: the JS tests `typeof` and simply
never asks, so a stripped plugin would mean the rating ask never fires in production and nobody
would ever see an error.

**Known, and the owner's call:** the ~12 Hindi EPUB strings shipped here are mine and **not signed
off** (§16). Hindi is otherwise signed off as of 2026-11-30.

**Release notes:** `release-notes-1.6.0.txt`, five locales, each measured against Play's
500-character limit before writing (401 / 373 / 400 / 388 / 207).

---

## Site — the FAQ caught up with 1.6.0, and the root domain is verified (2026-12-16)

**The FAQ was the one place the site still said EPUB was unbuilt**, and it had promised in writing
that *"this page will say so the day it ships"*. 1.6.0 was uploaded on 2026-12-15, so the sentence
went from honest to false overnight — §1.5 runs in both directions, and the understatement was the
live one. Now: *"PDF and EPUB, both free for everyone — EPUB arrived in version 1.6.0."* The hero
and the feature rows were **deliberately left alone** (owner) — EPUB belongs in the Tier 1 pitch per
§28.6, but that is a copy pass of its own, not a one-line fix.

Deployed with `hosting_files_edit` rather than a 34 KB re-upload, then `hosting_cache_clear` (scope
`all`), then **verified byte-identical against the hosted file** — 34,199 bytes both sides, which is
this file's own deploy rule and the thing that caught the stale-CDN problem before.

**Search Console: the root domain is verified, the blog already was.** Google asked for a TXT record
at `@`. Added with `dns_records_add`, **which only appends** — the zone's single root TXT is
`v=spf1 -all` and `dns_records_update` or a delete-and-recreate would have taken the SPF record with
it. Both authoritative servers (`helios`/`aster.dns-parking.com`) serve both values; Google's own
resolver saw the new one within a minute, while Cloudflare's public resolver still had the old
answer cached, which is TTL and not a fault.

**Carried note for 17.17:** that `v=spf1 -all` is a *reject-all* SPF record, which is correct for a
domain that sends no mail and **must be replaced when domain email is set up**, or everything sent
from `@useflowread.com` fails SPF. Hostinger also removes its placeholder anti-spoofing records
automatically the first time a real `MX` or mail `TXT` is added, so that part needs no manual undo.

---

## 17.2 — trader status ✅ **declared non-trader 2026-12-16 (owner)**

**The decision avoids publishing a home address**, which §28.3 rule 4 named as the cost of the
trader route: from 2027-03-01 a trader's name, address, phone and D-U-N-S are shown to users
worldwide, and on a personal account that is where the owner lives. Non-trader was the second of the
two honest options that section allowed, and it is now taken.

**What it costs, and it is not nothing: the UK and Ireland leave Tier 1.** Play's rule is that
non-trader is available only to a developer who does **not** distribute in the EEA or the UK, and
monetisation — a paid app, IAP or a subscription — is itself what makes a developer a trader. Tier 1
is therefore **US · Canada · Australia · New Zealand**: four English-language markets, the listing
unchanged, and no new copy owed. India is unaffected; it is neither EEA nor UK.

**✅ Checked and confirmed by the owner, 2026-12-16: FlowRead is not available in any EEA country
or the UK, on any track.** The non-trader declaration and the country lists therefore agree, which
is the condition that keeps the declaration true rather than merely true on the day it was filed.
The original note is kept below because the condition is standing, not spent — it has to hold at
every future country change, and §28.1 makes adding an EEA or UK market a trader declaration first.

**⚠️ The one thing to check in the Console, because this file cannot see it.** The declaration is
only true while the country lists agree with it. **If FlowRead is currently available in any EEA
country or the UK on any track — production, internal, closed or open — that availability has to come
off.** A declaration that is accurate the day it is filed and false a week later is the same false
declaration, and Google re-asks developers whose account activity looks like trading. The pivot
shipped at 100% to whatever country list was set then, and nobody here knows what that list was.

**Two consequences that are gains, and worth banking:**
- **17.4 (the GDPR / UK-GDPR policy section) stops being a launch gate.** It is owed the day the UK
  or any EEA market is added, and it is still cheap to write while §8.6's architecture is fresh —
  but it no longer blocks shipping. 17.1 and 17.3 are now the whole critical path to selling.
- **No D-U-N-S, no registered business address, no company formation on the critical path.** That
  was the long-lead item in the chain and it is gone.

**And one that is a liability:** adding the UK, Ireland or any EEA market later is **not** a country
checkbox. It is a trader declaration with the address question answered first, on Play's dates. The
declaration and the country list are one decision from here on.

---

## 17.17 — domain email ✅ **`hello@useflowread.com` is live, 2026-12-16**

Order `OR32736b3ecde6d1ba1913e9f16d88`, free `hostinger_free`, expires 2029-05-17 alongside the
hosting term. One mailbox, `hello@`, with **IMAP, POP3 and SMTP in and out all enabled** — the
criterion this task was decided on — and three aliases onto it: `support@`, `privacy@`, `legal@`.
One seat, not five.

Hostinger wrote the mail DNS itself, as expected: `MX` 5/10 to `mx1`/`mx2.hostinger.com`, three
`hostingermail-{a,b,c}._domainkey` DKIM CNAMEs, `autoconfig` and `autodiscover`, `_dmarc` at
`p=none`, and **the reject-all `v=spf1 -all` replaced** with
`v=spf1 include:_spf.mail.hostinger.com ~all`. That is the whole reason this went to Hostinger
rather than Zoho, and it held.

**⚠️ Finding, and it cost a verification: claiming the mail plan wiped the root `TXT` set.** The
Google Search Console record added hours earlier
(`google-site-verification=2tEhNMIsE-…`) was **gone** from the zone afterwards — Hostinger's
provisioning replaced `@ TXT` wholesale with its own SPF rather than appending to it. Caught by
reading the zone back; Google's resolver was already serving the new set without the verification,
while the authoritative servers still had the old one, so **the two disagreed and neither was right
on its own.** Re-added with `dns_records_add`.

**The rule this gives, and it is not specific to mail:** *a Hostinger provisioning action can rewrite
a record set it has an opinion about.* So **any provisioning step — mail, SSL, a new website, a
migration — ends by reading the zone back and checking that records this project added by hand are
still there.** `v=spf1 -all` going is correct; a verification record going with it is not, and
nothing announces it. The site deploy rule already ends in a byte-comparison for the same reason
(§21): the upload response is not the evidence.

**✅ The personal address is out of the policy — all three copies, published and verified
2026-12-16.** The contact is now `privacy@useflowread.com`, and the policy is dated **16 December
2026**, because its own text promises that a changed version is posted with a new date — leaving the
old date on amended text would make the page lie about itself.

Done in the order §21 requires, with the evidence rather than the upload responses:
- `privacy_policy.html` (the repo's canonical copy) → GitHub `flowread-privacy/index.html`
  (`ee9ecde`), the copy **shipped builds and the Play listing link**. Fetched back:
  **11,880 bytes, byte-identical.**
- `site/privacy/index.html` → edited on the server, cache purged, fetched back: **15,002 bytes,
  byte-identical.**
- Neither hosted page contains the personal address any more (grep: 0 occurrences on both).

**Still owed, and only the owner can do it: the Play listing's contact email.** It is a Console
field, still the personal Gmail, and it is public on the store page in every market.

**Also live: forwarding to the owner's personal Gmail**, with *keep a copy* enabled, so mail lands
in both places rather than only in Gmail — the mailbox stays the record and replies can still come
from the right address. **It covers all three aliases** without separate forwarders, because
`support@`, `privacy@` and `legal@` all deliver into `hello@` first. Hostinger holds it inactive
until the destination confirms by email (`is_confirmed: false` at creation).

---

## 17.17 — the decision: **Hostinger over Zoho, 2026-12-16**

**Decided on the criterion this task already named** — whether IMAP/SMTP is included, because a
mailbox nobody can reach from a phone mail app quietly goes unread. Not decided on a blog post:
the account's own `castefreeindia.com` mailbox reports
`is_imap_enabled: true`, `is_pop3_enabled: true`, `is_smtp_in_enabled: true`,
`is_smtp_out_enabled: true` on the **free** `hostinger_free` plan, with forwarders and aliases in
use on it already (1 GB, 15,000 messages).

**Zoho's free tier does not include IMAP, POP or ActiveSync** — webmail and Zoho's own apps only,
with forwarding also paid. The Zoho configuration that matches what Hostinger gives away is **Mail
Lite at about $1/user/month annually**, so the straight comparison is *free with IMAP* against *paid
for IMAP*.

**The one real argument for Zoho was portability** — mail independent of the hosting plan, surviving
a host change. It loses on arithmetic rather than principle: the hosting is paid to 2029-12 and the
mail order to 2029-05, the addresses are on a domain this project owns either way, so a move is a
DNS change and a mailbox export, not a change of address. **Recorded as the accepted risk**, not as
a thing that was overlooked.

**A second, practical win:** on a domain already on Hostinger nameservers, claiming the mail plan
sets MX, SPF and DKIM itself and clears the placeholder anti-spoofing records — including the
`v=spf1 -all` that would otherwise fail every message the domain sends. On Zoho all of that is
hand-built DNS, and it would have to be rebuilt again if Cloudflare is adopted (still deferred from
17.9).

**Blocked on one hPanel action that has no API.** `mail_orders_list` shows orders on
`castefreeindia.com` (100 seats) and `videoblogify.com` (2), **none on `useflowread.com`**, and its
MX is still the null `0 .` placeholder. There is no operation to create a mail order — only to
manage mailboxes on one that exists — so the free plan has to be claimed once in hPanel. The
mailbox and the three aliases can be created over the API the moment it is.

**The shape, unchanged from the proposal above:** `hello@` as the one real mailbox and the single
public address, with `support@`, `privacy@` and `legal@` as aliases onto it. One seat, not five.

---

## 17.3 — the one global listing ✅ **done 2026-12-16 — copy, art and the Console entry all in**

**Decided 2026-12-16 (owner): one listing for every market, and only the price varies.** There is
no `en-US` listing and no India listing — the English listing is the listing everywhere, `hi-IN`
stays as a *language*, and the per-market work is §28.2's price ladder alone. `Claude.md` §28.3
rule 5 was rewritten before the copy was touched; it previously called for a US listing written off
the India framing, which is now explicitly not the plan.

**The India framing turned out to be the smaller half of this task. Two sections of the draft
described an app that has not existed since 1.5.10, and one global listing meant they would have
shipped into four markets at once.**

1. **The permissions section described an `AccessibilityService`** — removed by 16.38 because it
   made Google Pay refuse UPI payments (§8.4). Worse, it said *"Usage access is optional and
   improves the timing. Declining it keeps nudges working."* §8.4 **reversed** that: usage access is
   the only detection input and without it there is no feature. The sentence was a confident wrong
   claim (§1.5) that also contradicted the privacy policy, which was rewritten on 2026-11-30 for
   exactly this reason — **a permissions change is a listing change too, and nothing had said so.**
   The new block names both permissions, says nudges do not work without usage access, states that
   FlowRead does **not** use an accessibility service, and describes the foreground service and its
   dismissable notification (§8.4 forbids `setOngoing(true)`, so "dismissable" is true and worth
   saying).
2. **EPUB was absent**, though 1.6.0 shipped it free beside PDF (§28.6) and it is *the* book format
   in Tier 1. The free-tier line said "your own PDFs" — correct in 1.5.10, understated now. EPUB
   also brought two real limits with it, and both are in the honest-limits block: fixed-layout files
   are out of scope, and EPUB needs an up-to-date Android System WebView (the WebView 80 floor
   minSdk 24 does not guarantee, §5).

**Three changes that follow from one listing rather than from a stale app:**
- **The catalogue count is out** — "150 complete books" → "a library of complete books". The owner's
  note on the site redesign was that catalogue counts were for India; with one listing that reaches
  the listing. It is also §12's drop-count problem: the remote catalogue only ever adds, so a burned
  -in number goes stale toward understatement, and the FAQ incident on 2026-12-16 is the proof that
  §1.5 runs in that direction too. **Reversible** — if the count earns its place, it comes back as a
  number this file measures.
- **The author spine no longer opens on India.** Ambedkar and Phule led it; it now reads "Austen,
  Tolstoy, Tagore, Ambedkar, in English and in Hindi". **Nothing was ranked down** — 141 of 150
  entries are English (§12) — and the Hindi titles and the full Hindi interface both stay, because
  they are true everywhere and decisive in one market.
- **Highlights and saved words are named in the free tier**, which they never were. They shipped in
  1.5.7 and §26 makes them free, never Pro.

**Measured, not estimated: title 28/30, short 71/80, full 3983/4000.** The title and short
description are unchanged — the habit framing needs no regional edit. **17 characters of headroom is
tight**; the limits grew because §1.5 demanded it, and the file now says to re-measure before an
edit rather than after, which is what the 1.5.6 overrun taught.

**✅ Both stale screenshots replaced, 2026-12-16** (owner supplied the captures). Rebuilt through
`scripts/store-art/build.py`, which is where the art has to come from — the listing goes stale every
time the UI moves, so it must be re-runnable rather than rebuilt by hand.
- **`06_control`** — was `FlowReadSettingsNudge.jpeg`, showing *"Usage access (optional)"*, the claim
  16.38 made false. Now `FlowReadSettingsNudgeRequired.jpeg`: *"Usage access · On · Lets FlowRead
  notice when an app you chose is open. **Required.**"*, with *Display over other apps* and
  *Reading watch · Running* in the same frame. The screenshot, the description's permissions block
  and the privacy policy now agree, which they did not on 2026-12-15.
- **`08_ownbooks`** — now `FlowReadImportEpub.jpeg`, leading with the **"PDF or EPUB"** card.
- **Captions unchanged on both** (owner). The captions were never what went stale.
- **The doc's screenshot table was describing a planned order the build never matched** — eight
  shots in a different sequence from `shots.json`. The table now mirrors the file that actually
  builds, and says so.
- **One builder change fell out of it.** `strip_status_bar()` reads "status bar" off a busy band at
  the top of a capture and cannot tell it from a card heading at y=0 — on the import shot it ate the
  *"Free Books"* title and stranded its subtitle inside the frame. `shots.json` now takes
  **`"strip_bar": false`** for an already-cropped capture; set for `ownbooks` only, since on
  `control` the same crop correctly removes a half-cut heading.

**Entered in Console 2026-12-16 (owner)** — the copy, both rebuilt screenshots, **the Privacy
policy URL** (`https://lost-coder1.github.io/flowread-privacy/`, trailing slash, no filename) and
**the withdrawal of the accessibility declaration**, with the `specialUse` FGS declaration standing
in its place (`docs/fgs-specialuse-declaration.md`).

**One thing left open deliberately, and it is art rather than copy:** the built set still has **no
Hindi screenshot at all**. Play allows per-locale *graphics* even where the copy is identical, and
§28.3 rule 5 keeps art per-locale precisely because art is not copy. **Recommendation stands:
localise the art** — `hi-IN` leads with a Hindi shot, the other locales spend the slot on something
they can read. Not a launch gate; a legibility one.

**Found while mirroring the cost block, not fixed here:** `paywall.drops.subtitle` and
`paywall.drops.feature` both hardcode *"Three curated books every month"* in `en.json`. §12 says the
figure is sayable only *because* `dropChoices.length` says it, and that a number written into
`en.json`/`hi.json` is a confident wrong number the first month a drop ships short — and a
translated one cannot be corrected without a release. **The listing was written to §12's rule
(it names no count); the in-app strings were not.** Worth its own small task.

---

## 17.1 — Tier 1 pricing ✅ **filed 2026-12-16 (owner); two verifications owed**

**Filed across all four objects** — app country availability on production, `pro_lifetime`, and
**both base plans separately**, which is the failure mode this sheet exists to prevent. **None of it
was code** — the app was audited on 2026-12-16 and needed no change (see the bottom of this section).

**⚠️ Filing is not storing — and it rounded.** Play rounds to its own price points: ₹2,999 / ₹999 /
₹149 came back as ₹3,000 / ₹1,000 / ₹150 on 2026-11-01, and **the US did the same on 2026-12-16 —
$70 / $30 / $5**. `site/index.html` hardcoded the `.99` figures and was corrected the same day; see
*After filing* below. The app needed nothing: `purchase.js` holds no price and renders only what
Play reports.

### Three objects, not one — and the second trap is the expensive one

Play treats these as independent, and **a market enabled on one and missing from another sells
nothing and reports no error** (contract §28.3 rule 1):

1. **App country availability**, production track.
2. **`pro_lifetime`** — one-time product, per-country prices (a pricing template is the sane way).
3. **`flowread_plus` → base plan `P1M`** — *its own* regional availability **and** per-country price.
4. **`flowread_plus` → base plan `P1Y`** — the same again, separately.

**A base plan does not inherit the app's country list.** That is the failure that looks like a
working launch: the listing is live in Canada, the paywall opens, the lifetime row has a price, and
the subscription rows are silently blank because nobody ticked Canada on the base plans.

### The numbers

Tax-inclusive, gross, as the user sees them. Scaled to local price points, **never converted**
(§28.2: Play's auto-conversion yields `$71.43`, and the ladder's job is to read as deliberate).

| Market | Monthly (`P1M`) | Annual (`P1Y`) | Lifetime (`pro_lifetime`) |
|---|---|---|---|
| United States | $4.99 → **$5** | $29.99 → **$30** | $69.99 → **$70** |
| Canada | C$6.99 | C$39.99 | C$94.99 |
| Australia | A$7.99 | A$44.99 | A$104.99 |
| New Zealand | NZ$8.49 | NZ$47.99 | NZ$109.99 |
| **India — unchanged** | ₹149 | ₹999 | ₹2,999 |

**The shape holds in every market, which is the point** (§1.3 — lifetime may never be degraded to
push the subscription): annual is ~47–50% of twelve monthly payments, so annual beats monthly
obviously; lifetime is ~2.3× annual in all four, so lifetime beats annual obviously. If a figure
gets rounded and those ratios move, the ladder stops arguing for itself.

### ⛔ Do not file the UK or Ireland

They are **out of Tier 1** (17.2). The costed rows still sit in notes §28, struck through, and the
danger is that they read as a plan. Filing a GBP/EUR price is harmless; **ticking either country is
what makes the non-trader declaration false**, and in Play Console price and availability are the
same screen. Same for every other EEA country, on **every** track — internal and closed included.

### After filing — two verifications, because filing is not storing — 🟡 **one done, one owed**

**✅ Play's rounding confirmed and the site corrected, 2026-12-16 (owner).** Play rounded exactly as
it did in India: **$69.99 → $70, $29.99 → $30, $4.99 → $5**, the same shape as
₹2,999 → ₹3,000. `site/index.html` hardcoded all three, so the landing page was false the moment
the prices were filed — the first page a stranger sees, which is why §28.4 puts §1.5 over it. Fixed
and deployed with `hosting_files_edit`, `hosting_cache_clear` (scope `all`), then **verified
byte-identical against the hosted file** — 34,619 bytes and the same SHA-256 both sides, with the
three figures re-read off the live page and **zero `.99` left anywhere on it**. No `?v=` stamp move
was owed: the change is in the HTML, not in `site.css`/`landing.css`/`site.js` (§28.4).

**The ladder still argues for itself at the rounded figures**, which is the thing that had to be
re-checked rather than assumed (§1.3): annual is **50%** of twelve monthly payments and lifetime is
**2.33×** annual, so annual still beats monthly obviously and lifetime still beats annual
obviously. Had the rounding moved those ratios, the ladder would have needed re-pricing rather than
a copy edit. **The app needed no change at all** — `purchase.js` holds no price and renders only
what Play reports, which is exactly why this landed on the website and nowhere else.

**🟡 Still owed: diff each base plan's country list against the app's.** Not "did I tick them" —
open both and compare, because a base plan does not inherit the app's countries and a market
missing from one sells nothing and reports no error.

- **Re-read what Play actually stored, per country, and compare it to the table above.** Play rounds
  to its own price points: on 2026-11-01 ₹2,999 / ₹999 / ₹149 came back as **₹3,000 / ₹1,000 / ₹150**.
  The app is safe from this by construction — `purchase.js` keeps no hardcoded price and renders
  only what Play reports — but **`site/index.html` hardcodes `$69.99`, `$29.99` and `$4.99`**, so a
  rounded US figure makes the landing page false the moment it is filed. That page is the first
  thing a stranger sees, and §28.4 puts §1.5 over it explicitly.
- **Diff each base plan's country list against the app's.** Not "did I tick them" — open both and
  compare, because the failure is silent.

### The app needs no change — audited 2026-12-16

Checked rather than assumed, since the cost of being wrong is a paywall quoting a price Play will
not charge:
- **No hardcoded currency anywhere** — `en.json` and `hi.json` contain no price, symbol or numeral;
  `paywall.period.year` / `.month` interpolate `{price}` from Play.
- **`_prices` starts empty with no fallback, by design**, and the comment above it records the
  2026-11-01 rounding incident as the reason. A row whose price has not arrived renders **without**
  one and the modal re-renders when it does.
- **No price arithmetic at all** — no micros, no parsing, no "save 50%" badge. Nothing to get wrong
  in a currency with different decimal conventions.
- **Base plans are matched on the ISO-8601 billing period**, not on plan id, so renaming a base plan
  in Console while filing prices cannot break the paywall (decision log, 2026-11-01).
- **A product Play cannot fetch is logged as a configuration problem** rather than rendering as a
  working row — which is the thing that will surface a base plan missing a country.

### Owed alongside, not blocking

- ~~**`site/index.html` hardcodes `$69.99`, `$29.99` and `$4.99`**~~ — ✅ **corrected to $70 / $30 /
  $5 and deployed 2026-12-16**, byte-verified. See *After filing* above.
- ~~**`site/index.html`'s free column still says "Your own PDFs"**~~ — ✅ **fixed and deployed
  2026-12-16.** EPUB has been free since 1.6.0, so the free column understated it, the same way
  §1.5 caught the FAQ earlier the same day. Deployed with `hosting_files_edit`, then
  `hosting_cache_clear` (scope `all`), then **verified byte-identical against the hosted file** —
  34,209 bytes both sides, up exactly the ten characters of " and EPUBs". The hero and feature rows
  are still the EPUB copy pass the owner scoped separately; this line sat inside the *pricing*
  block, which is where the listing's free-tier wording has to agree with it.
- **The competitor table in notes §28 is still third-party data** and says so: *"verify each
  competitor's own store listing before filing a price."* It informed the ladder rather than any one
  figure in it, so it does not block filing — but the band it claims ($30–100/year) is what the
  $69.99 lifetime is argued against, and it is cheap to spot-check one or two.

---

## Decisions log

| Date | Decision | Reasoning |
|---|---|---|
| 2026-12-16 | **Tier 1 shipped: 1.6.1 uploaded, the listing entered, the prices filed.** 17.1 across all four objects, 17.3 with both rebuilt screenshots, and Hindi signed off for every outstanding key. | The whole remaining critical path was Console work, and none of it was code — the app was audited on 2026-12-16 and needed no change, because `purchase.js` holds no price and renders only what Play reports. **What is deliberately left open is the half that filing cannot prove:** Play rounds to its own price points (₹2,999 → ₹3,000 on 2026-11-01), and a base plan's country list does not inherit the app's and fails silently when it is missing one. Both have to be read back rather than assumed, and `site/index.html` hardcodes the three US figures, so a rounding makes the landing page false (§1.5). |
| 2026-12-16 | **One store listing for every market; only the price varies.** No `en-US` listing, no India listing; `hi-IN` is a language, not a market. | The English listing already serves all four Tier 1 markets (§28.1) and no new copy is owed for any of them, so a second listing would be a second place for the same facts to go stale — and §8.4's permissions change had already made the existing copy false once without anything flagging it. One listing means one place to be right, at the cost that a defect is now a defect in four markets at once, which `Claude.md` §28.3 rule 5 now states as a release gate. Prices stay per-market: §28.2's ladder is unaffected, and §28.3 rule 1's base-plan availability still has to be set per country. |
| 2026-12-16 | **The catalogue count comes out of the listing** ("150 complete books" → "a library of complete books"). | Owner's note on the site redesign was that catalogue counts were written for India and the chosen market does not care; with one global listing that reaches the listing. It is also §12's drop-count rule applied in the one place a wrong number cannot be corrected without a resubmit — the remote catalogue only ever *adds*, so the number goes stale toward understatement, which the 2026-12-16 FAQ incident proved §1.5 also covers. Reversible: it returns as a measured number if it earns its place. |
| 2026-09-16 | **API 36 via full Capacitor 6 → 8 upgrade**, not a hand-bump of AGP/Gradle on Capacitor 6. | compileSdk 36 needs AGP ≥8.9 + Gradle ≥8.11; Capacitor 6.2.1 ships AGP 8.2.1. The hand-bump is a smaller diff but an unsupported combination we'd own the breakage for, and it has to be redone at the next Capacitor upgrade anyway. The deadline blocks *all* releases, so we take the supported path once. |
| 2026-09-16 | **`@capacitor/network` approved** as a new dependency (Task 16.7). | Official Capacitor plugin, read-only connectivity listener. The only alternative is writing a native plugin for something Capacitor already ships. Satisfies the §21 new-dependency gate. |
| 2026-09-16 | **`@capacitor/share` approved** as a new dependency (Task 16.6). | Official Capacitor plugin for the native share sheet. `Claude.md` §15 assumes it exists; it was never installed. Satisfies the §21 gate. |
| 2026-09-20 | **Q8 resolved: `AccessibilityService` approved** for nudge detection, superseding §9.4's `UsageStatsManager` default. | `UsageStatsManager` answers *how long*, not *when* — and nothing keeps the app alive to poll. A plain background thread is killed; WorkManager's floor is 15 min. Polling needs a foreground service, whose notification Android 8+ makes undismissable by the app, and the product owner ruled a permanent notification out. Accessibility is the only mechanism left, and it is what One Sec/Opal/ScreenZen use. Scoped to the absolute minimum: `canRetrieveWindowContent="false"`, `typeWindowStateChanged` only, `packageNames` narrowed at runtime to the user's picks. `Claude.md` §9.4a records the full reasoning. |
| 2026-09-20 | **`<queries>` MAIN/LAUNCHER, never `QUERY_ALL_PACKAGES`**, for the app picker. | Same list of apps, but `QUERY_ALL_PACKAGES` is Play-policy-sensitive and needs a declaration form. This app already carries one rejection (§18). |
| 2026-09-20 | **`PACKAGE_USAGE_STATS` is optional**, not required. | Three settings-page grants before the feature does anything would be brutal onboarding. Granted it upgrades the trigger to real minutes-in-app; denied it falls back to "3rd open today" and Settings says so (§1.5). |
| 2026-09-20 | **Q2 defaults: 15 min → nudge, 2 pages → unlock**, cap 3/app/day, back off after 3 dismissals. | Starting values, all exposed as settings. Q9 copy review still outstanding. |
| 2026-09-25 | **Q12: `FREE_APP_LIMIT` temporarily raised 1 → 2**, to be restored to 1 by Task 16.1. | §4 says free = 1 app and unlimited is subscriber-only, but `hasSubscription()` is hardcoded false until 16.1, which is blocked on Q1 pricing. At a limit of 1, *no user could ever select a second app* — so §9.7's scoped unlock was unreachable in production and checklist item 5 was untestable. Leaving it would have meant shipping an advertised feature nobody could get to. The limit is one constant with a revert note on it, and `syncToNative()` already truncates an over-limit selection so lowering it later degrades cleanly. |
| 2026-11-01 | **`AppState.isPro` now means "has paid", not "owns lifetime"**; the lifetime purchase gets its own flag, `ownsLifetime`. | 16.1 kept the two *stored* entitlements independent as §4 requires, but every one of the 24 Pro gates in the app reads `AppState.isPro` — so leaving that as the lifetime flag would have locked a subscriber out of the very features they had just paid for. Making the *gate* a derived third thing keeps the Preferences keys separate (what the rule actually protects — the drops can gate on `isSubscriber` alone) without needing all 24 call sites to be found and changed correctly. |
| 2026-11-01 | **A subscription is revoked only from a query Play answered**, never from a failed one. | The first entitlement in this app that can stop being true. `queryPurchases` reports `checkedTypes` so "Play says no subscription" is distinguishable from "we could not ask" — revoking on the second would cut a paying subscriber off for having poor signal, the §1.5 failure mode at its most expensive. One-time purchases are still never revoked. |
| 2026-11-01 | **Subscription base plans are matched by billing period, not by base plan ID.** | A hardcoded plan ID is a silent breakage waiting for whoever renames it in Play Console. `P1M`/`P1Y` is what the user is actually choosing between. Offer tokens are never persisted (valid only for the query that produced them) and the native side re-resolves them against current details rather than trusting JS — charging the annual price to someone who tapped monthly is not a recoverable mistake. |
| 2026-11-20 | **A completion prompt may interrupt only where the engine can prove the reading is done** (16.28), superseding §15's "home screen only". | The old rule produced a share offer on the *next app launch* — moment gone, and reading as a bug. RSVP/Chunk/Scroll/Focus Bold can prove it: `_handleEnd()` means playback ran past the last word, the engine is idle, nothing is left to interrupt. Page mode cannot — arriving on the last page is not reading it, and how long it takes is unknowable — so it offers a tappable line instead of asking. Streak milestones stay on home, which is what the original rule was actually protecting. |
| 2026-11-20 | **Recap windows are offered, never prompted** (16.28). | A recap renews weekly, which no other share occasion here does, and §22 puts the product in a distribution bottleneck. But the owner declined a prompt, and that is the right call: a recap arriving unbidden in a week the user read nothing has no honest phrasing that is not the guilt framing §9.1 rules out. "This year" rather than "last year" for the same reason — last year is empty for every current user and would ship broken until December. |
| 2026-11-20 | **The share sheet opens composed; editing goes behind one tap** (16.28). | It opened as up to seven hero radios and four checkboxes — reported as "too many choices" — which asked the user to decide something §15 already ranks (a named book, then the streak, then the numbers). §15's editability requirement is met by one tap, not by putting the form in front of the card. |
| 2026-11-20 | **The unlock reward varies by *magnitude*, not by decoration** (16.27). | Rotating copy and a choice of animations are skins: if every unlock celebrates equally hard the user calibrates to it inside a week however many skins it has. So most unlocks are quiet and a rare minority carry a real milestone — which is Hooked's variable-ratio mechanic rather than a cosmetic reading of it. Honest because the milestones are measured thresholds granted once ever, not a dice roll: unpredictable to the user, deterministic in the code. |
| 2026-12-10 | **§12.1's hosting claim corrected: 18 of the 23 off-site books are ours** (resolved finding below). | `castefreeindia.com` is the owner's own server, so the referrer protection the rule claimed for all 23 applies to only 5. Licensing is unaffected; the reasoning was not. Verified against the Hostinger account and `free-books.json` rather than against the document. |
| 2026-12-10 | **The site went on the Premium plan, not the starter plan** (17.9). | Keeps `useflowread.com` and `castefreeindia.com` — both FlowRead assets, one of which serves 18 catalogue books — on one plan, and away from the unrelated `videoblogify.com`. Premium also carries the higher resource allowances of the two. |
| 2026-12-10 | **WordPress is installed into `/blog` via the API's `directory` parameter; Cloudflare deferred** (17.9). | The subdirectory install leaves the static root and its `.htaccess` alone, which is what §28.4 asks for. Cloudflare waits because moving nameservers would re-do DNS and SSL on a site that went live the same day — it is a sequencing choice, not a reversal. |
| 2026-12-16 | **Trader status: non-trader — so the UK and Ireland leave Tier 1** (17.2). | The trader route publishes name, address and phone to users worldwide from 2027-03-01, and on a personal account that is a home address. Play allows non-trader only to a developer who does not distribute in the EEA or the UK, and monetisation is itself what makes one a trader. Tier 1 becomes US · Canada · Australia · New Zealand — still four English markets with no new copy owed. Removes the D-U-N-S, the business address and 17.4's GDPR section from the critical path; adds a standing obligation that no release track may list an EEA country or the UK. |
| 2026-12-16 | **Domain email goes to Hostinger, not Zoho** (17.17). | Decided on the criterion the task set: IMAP. The account's existing free `hostinger_free` mailbox reports IMAP, POP3 and SMTP in and out all enabled, with aliases and forwarders; Zoho's free tier has none of them and the matching paid rung is ~$1/user/month. Hostinger also writes MX, SPF and DKIM itself on a domain already on its nameservers, which is what clears the reject-all SPF. Portability was Zoho's one real argument and is accepted as a risk: the addresses are on a domain this project owns, so a host change is a DNS change, not a change of address. |
| 2026-12-10 | **Tier 1 is four English markets, not "international"** (17.1). | Spend-per-user against localisation debt, and nothing else. US/UK/CA/AU need no new copy and Ireland and New Zealand ride along free. Japan and South Korea spend more per user and are the tempting mistake: a translated listing does not reach them, because the catalogue, the nudge register and the competitive set would all have to be native. Germany, the Nordics, Netherlands, Switzerland, Singapore and UAE are Tier 2 purely so one market set proves the ladder before more variables are added. |
| 2026-12-10 | **Ladder `$4.99 / $29.99 / $69.99`, every market priced explicitly.** | The friction-app category — one sec, Jomo, Clearspace, Opal, Unpluq — charges $18–100/year and nobody owns the lifetime slot; ₹149/mo is $1.70 and reads as broken rather than cheap. Annual at exactly half of twelve months and lifetime at ~2.3× annual keeps §1.3 true in the price and not merely on paper. Auto-conversion is refused because `$71.43` reads as converted. No trial at launch: the free tier is the trial, and §1.3's no-hidden-conversion rule is cheapest to keep when there is nothing to convert. |
| 2026-12-10 | **The drops stay in both paid tiers, internationally too** (owner). | Lifetime funds the project and must look like the better buy. The cost is that a `$4.99/mo` subscription has no exclusive against a `$69.99` lifetime — §3's gap, carried into a market where a subscriber is more likely to notice. Paid in copy, not code: international store and paywall copy describes the subscription as a way to pay over time rather than as a tier, which is what it is. |
| 2026-12-10 | **EPUB is free, with PDF — not Pro with DOCX/TXT** (owner). | Outside India, EPUB is what a book *is*, so gating it gates reading in the markets §28 exists to win, and §23 already puts reading on the never-gate list. The asymmetry with DOCX/TXT is deliberate and invisible to the user: those are document formats someone converts into, not what a book arrives as. |
| 2026-12-10 | **No `epub.js`, no JSZip — a vendored ~200-line zip reader instead** (17.5). | epub.js needs JSZip beside it and lands ~465 KB minified for a bundle whose main contribution, a renderer, is thrown away: FlowRead renders from a word array. §20 forbids npm utility packages, and this would be the app's largest dependency for the part of the job already done. Store+deflate through the platform's own `DecompressionStream('deflate-raw')` is the only missing piece, and one file serves Android and `/read`. |
| 2026-12-10 | **The web reader is a `platform.js` seam, never a fork of `www/`** (17.7). | A fork loses on the first §4.1 change — fifteen pagination rules would then exist in two places. Storage, wake lock and share map to browser equivalents; nudge, OCR, IAP and device sync are **absent rather than stubbed**, because a stub that looks present is the §1.5 failure. |
| 2026-12-10 | **WordPress is confined to `/blog`; the root and the tools are hand-built** (17.9–17.11). | Conversion pages and a content engine want opposite things, and a theme is how a second design system arrives — §15 is one palette and one type scale. `flowread-tokens.css` is the single shared artefact, imported by both renderers. WordPress is also the only attack surface this project has ever had, so it gets minimal plugins, auto-updates and Cloudflare in front. |
| 2026-12-15 | **The rating ask's two moments: the 10th completed nudge-read, and a finished book spent on the next app open** (17.12, built). | §28.7 fixed the rules and left the trigger open. The 10th nudge-read is the moment the product's own thesis has been proven to that user ten times, it is rare and earned, and §25 already fires a milestone there. A finished book is the strongest positive signal available but the instant belongs to §14, so it arms a flag and home spends it — a share and a rating are never on the same screen. Three guards added beyond the spec: a 7-day tenure floor, never over one of our own modals, and never in a session where the error card appeared. |
| 2026-12-15 | **The OCR prefix is 10 pages, not 20** (owner). | A scan should be readable sooner. The 20 was sized for two cleaning passes: running heads still clear their threshold at ten, page numbers did not, so the page-number run now scales with the sample and is capped so a full book is cleaned exactly as before. Only the prefix changed. |
| 2026-12-10 | **The rating ask is sequenced behind §14's share offer, never substituted for it** (17.12). | Play ratings are per-country, so Tier 1 opens at zero stars — worth asking for. But §21 puts the product in a distribution bottleneck: a share reaches a non-user, a rating reaches a ranking, and book completion and the streaks are already §14's. So the ask fires after the share offer resolves, and on the nudge path only after §25's celebration modal closes. The API is opaque — throttled on an unexposed quota, no rating returned, possibly never shown — so it is treated like §8.6's pings and the app keeps its own spent-flag bookkeeping. No sentiment gate: against Play policy and the dark pattern §1.3 forbids. |
| 2026-11-20 | **No confetti; three restrained variants instead** (16.27). | The unlock sits two taps from the nudge screen, where §16's brief is explicitly "calm, not alarming", and §16 caps animation character at no-bounce and sub-second. A party-coloured burst is a different product's voice. Bloom/sweep/ring at §700–900ms in accent palette only carry the variability without the register change. |
| 2026-11-20 | **"Invested", never "saved" — and the motivating line is a count, not minutes** (16.27). | "You saved 15 minutes of scrolling" is unmeasurable: nothing knows what the user would have scrolled, so it is the fabricated figure §24 forbids, however well it reads. Minutes *with the book* are measured, and so is how many times the user picked the book — which is the strongest true sentence available here. |
| 2026-11-20 | **Haptics left as an empty function with the call site in place** (16.27). | A haptic is confirmation, not reinforcement — vibration has no perceptible dynamic range, so it cannot carry the variable-magnitude job, and it costs `android.permission.VIBRATE` in the merged manifest permanently. Where it would earn that is punctuation on the milestone alone. Deferred to a device judgement once the milestone visual is real; switching it on is one function body plus the manifest line. |
| 2026-11-01 | **The subscription's paywall copy does not mention monthly book drops.** | They are unbuilt — the §4 gap the owner accepted on 2026-10-30. The anchor strategy is ordinary pricing, but §1.3 only holds if the copy describes what a subscriber actually receives; promising unshipped content is where it would become a dark pattern. The line says what is true today (same tools, paid over time) and is flagged for rewrite when the drops ship. |
| 2026-09-25 | **Q11: sharing emits `stats_shared`**, carrying the entry point and nothing else. | §22 puts the product in a distribution bottleneck, and how often a card is actually shared is the direct measure of whether 16.6 addresses it. Widening the §9.6 allowlist was a privacy decision, so it was asked rather than assumed. No book, stat, or destination app is sent (§1.4). |
| 2026-09-25 | **Onboarding (16.3) becomes its own design task**; Q3 is answered inside it rather than ahead of it. | Q3 (inline vs deferred permission ask) is a design question, not an implementation flag, and answering it in the abstract before the onboarding narrative exists would have decided it backwards. N14's per-choice ask is the interim behaviour and is working. |
| 2026-09-25 | **The share card is free for everyone**, with a home-header entry point alongside the Pro dashboard one. | §15 puts Share on the dashboard, which is Pro-gated — so the feature prioritized *for distribution* (§22) would have been invisible to exactly the users whose shares reach non-users. `Claude.md` §15 updated to match. |
| 2026-09-25 | **Share hero = finished book, then streak, then total words**; milestones on book completion and on 7/30/100-day streaks. | A named book is the most shareable and most on-brand stat; streak milestones kept sparse so the prompt never becomes nagging (§9.1's tone applies here too). |
| 2026-10-06 | **The nudge may fire from inside a session** (N22), via navigation re-checks plus one pending timed check. | The minutes threshold could only ever be evaluated at the start of a session, so it reported time already spent instead of interrupting it. `every_open` is excluded — firing it mid-session makes it the wall §9.1 forbids. `Claude.md` §9.3a records the mechanism. |
| 2026-10-06 | **`UsageStatsManager.queryEvents` may be read to confirm the target app is still in front.** | The timed check must not interrupt someone who already left, and the accessibility service — correctly narrowed to the user's own picks — cannot tell it. The query can name an app the user never selected; it is compared and discarded, never stored or sent. A widening of what usage access is *used for*, not of the accessibility scope, and logged in `Claude.md` §9.4a precisely because it is a widening. |
| 2026-10-06 | **The minutes threshold counts the current sitting, not the day** (N26), superseding §9.3's original "15–20 minutes already spent that day". | The setting is labelled "After a while in the app"; at a 5-minute limit a daily total means you are permanently over, so the threshold trigger silently became "every time I open it"; and a daily total belongs to Android, so neither Reset nor the read credit could clear it — which is how a user who had just pressed Reset was greeted with "you have been on Reddit for 120 minutes". The two toggles are now orthogonal: one is the open, the other is the stretch. |
| 2026-10-06 | **The current sitting is timed by the wall clock, never by a usage-stats delta** (N28). | `getTotalTimeInForeground()` is built from daily buckets and does not include the session in progress, so it stands still for the whole time the user is inside the app and jumps when they leave. Timing a live sitting against it guarantees the thing it was meant to prevent: nothing fires inside, the nudge lands on the next open. The wall clock over-counts a brief switch away inside the session gap, which is the far smaller error. |
| 2026-10-06 | **Keep the "Nth open today" fallback** even though the minutes trigger now works without usage access. | The wall clock can time a sitting the user is navigating around in, but nothing can confirm they are still present when they are not, so the timed check still needs the grant — and an ungranted setup still needs something that fires at the moment of opening. |
| 2026-10-13 | **The prominent disclosure gates every route to the accessibility grant**, not just the master toggle (N29). | Play's declaration asserts it, so one unguarded path makes the declaration false — and the unguarded paths were the ones only a brand-new user could reach, which is to say exactly the reviewer. The guarantee now lives at the choke point (`openAccessibilitySettings` guards itself) rather than at each call site, because call sites get added and forgotten. |
| 2026-10-13 | **`isAccessibilityTool` stays unset (false), and the declaration says "App functionality" with no sensitive data collected.** | FlowRead is not an assistive tool for users with disabilities and claiming otherwise is a fast rejection. "No sensitive data" is defensible on the facts: the only input is a package name the user picked, it never leaves the device, and §9.6's closed allowlist keeps package names out of analytics. **That last clause is load-bearing — an event carrying a target package name would make the declaration wrong.** |
| 2026-10-06 | **A completed read refunds one nudge against the daily cap** (N23), on top of zeroing the clock. | Asked and answered by the product owner. Resetting a clock the gate has no nudges left to act on is theatre — the user would read, earn their fresh minutes, and never be interrupted again that day. The cap still holds between reads, so the only way past it is to have read. |
| 2026-10-06 | **Share-card covers are offline-only** (N25): PDF page one, else a typographic cover. | 65 of 88 catalogue books have a real cover, but as a remote Gutenberg URL with no CORS headers — fetching it would taint the canvas and fail the export outright, and the workaround adds a network path to a feature that has none. §1.1 and the §15 "works on a plane" promise both point the same way. |
| 2026-11-03 | **`Claude.md` §13.2 written**, and **per-book provenance declined** with the cost recorded in it. | The section was cited by §4, §14 and §21 — including the rule that governs book sourcing — and was not in the document. Writing it before the catalogue grows is the whole point; after a book is added it is an audit, not a constraint. Provenance was proposed as a field and declined by the owner for both the bundled 88 and the drops, which makes §13.2's allowlist the only thing standing between the project and a legal question about one book. That is a narrower margin, so the margin is written down. |
| 2026-11-03 | **Catalogue growth and monthly drops are separate tasks**, not one rotation mechanism. | §4 grants the free tier the *full catalog*, so a drop can never be one of the bundled 88 moved behind the paywall. Different audience, different source, different file. Merging them would have made the paywall boundary arbitrary and taken books off free users to populate it. |
| 2026-11-03 | **Q4: 3 drops/month; `catalog.json` hand-edited on public GitHub; book files in the WP media library; the existing 23 stay where they are.** | The owner's requirement was that a monthly drop never need an app release, and that the editing surface not be code. WordPress blocks `.json` uploads but accepts `.txt`/`.pdf`, so splitting the two puts each file where it can actually live. GitHub additionally gives version history, so a broken edit is diffable — which matters because the app's only safe response to malformed JSON is to fall back silently and say nothing. |
| 2026-11-03 | **No `generateFileId` change, and the previously-proposed fix must not be applied.** | It was correct only while the 23 off-site books were expected to move. With them staying put, dropping `sourceUrl` from the seed would re-key all 88 and orphan the position of every current reader — causing precisely the damage it was written to prevent. Replaced by two rules: never edit an existing entry's `sourceUrl`, and give each new self-hosted book its final URL on day one. |
| 2026-11-03 | **A drop's rotation hides the card, never the downloaded file** — and a lapsed subscription keeps what it downloaded. | The file is on the user's device and they paid for the month in which they got it. Reclaiming it would be the clearest §1.3 violation available to this product. The cost is that "rotating, not cumulative" is true of the catalogue and not of any individual user's library, which is the right way round. |
| 2026-11-18 | **Nudge progress is counted as movement, never as distance from an anchor** (16.21). | Both counters asked "where are you now, minus where you started", and a jump looks exactly like a position from there. Swiping *back* on arrival credited a page and unlocked the app; "last page" cleared any threshold in one tap, with `onPageTurn` refusing the jump and the word counter crediting it a line later. Counting turns also needs no anchor, which matters because §5.1 rule 3 renumbers pages under a live read. Page mode is now excluded from `onReadProgress` outright, which is what makes §9.5's "exact page count" true rather than intended. |
| 2026-11-18 | **A nudge resumes the most recently opened unfinished book, not the furthest along** (16.21). | The old rule was borrowed from `notifications.js`, where it is right — a *reminder* asks which book is closest to done. A nudge intercepts a moment, and the moment belongs to whatever the reader has open. `notifications.js` keeps its rule, now with a comment saying it is deliberately not the nudge's. |
| 2026-11-18 | **A reading session records the furthest point reached, with measured WPM and active duration** (16.22, `Claude.md` §20). | Every number was built around RSVP's play/pause and wrong once Page mode became the default (16.13), because Page mode has no pause. Words read was end-minus-start, so a backward jump past the opening position discarded the session *and its streak day*; WPM was the slider setting, making the dashboard an average of a slider position. Measured WPM forced the duration fix too — wall clock would have turned a phone left face-up into a visibly wrong rate. Old sessions keep slider values, so the 7-day average is a blend until they age out. |
| 2026-11-19 | **Onboarding asks what kind of reader you are, and sets the thresholds from it** — light 20 min/2 pages, medium 15/4, heavy 10/7 (16.23, §10.3). | The thresholds were presets nobody saw, and asking directly asks the user to decide what they have no basis for yet. The owner's sketch was 2/5/10 pages; 7 replaced 10 because a ~12–15 min gate is one most people escape, and a gate that is escaped teaches the escape hatch. `dailyCap` and the back-off deliberately do not vary — §1.6 guardrails are not taste. Stored as `fr_reader_profile`, not a nudge key, so 16.18's reading plans seed from the same answer. |
| 2026-11-19 | **Both nudge triggers are offered in onboarding, as peers, added rather than exclusive** (16.23). | They were unreachable from onboarding, so every new user left on threshold-only — which misses the reflexive opener entirely: twenty 30-second opens never accumulate the threshold in one sitting, so that user would never be nudged and would conclude the feature is broken. Peer checkboxes over a secondary opt-in was the owner's call. Keeping both on rather than swapping matters because §9.3a makes them orthogonal, so the profile's minutes still govern long sittings. |
| 2026-11-19 | **The nudge screen states which of the day's nudges it is**, and that the cap is a setting with a Reset (16.23). | The daily cap is §9.3's main guard against the mechanic becoming nagging, and it was invisible — no way to tell a first interruption from a last, nor that the number was the user's. Painted asynchronously and left blank on any failure: `renderNudge` must stay synchronous over another app, and a nudge with a wrong counter is worse than one with none. |
| 2026-11-19 | **Settings' "with both on" note is rewritten, and dropped from onboarding entirely.** | The claim was stale: it said every-open already covers the threshold, which held under §9.3's original framing and stopped being true when §9.3a let the threshold fire mid-session. So it told the user one of their own choices did nothing when it did (§1.5). It now says they get both moments — the open, and again on a long sitting. Dropped from onboarding regardless, where on a first run any note there reads as a correction to a choice just made. The same stale claim was carried in two code comments (`nudge.js`, `settings.js`) and both are corrected. |
| 2026-11-19 | **`_pushSettings()` returns a promise, and anything that reads the nudge state back must await it.** | `getNudgeStatus` is served from the same native prefs `_pushSettings` writes, so Settings was racing its own write: moving the daily-cap slider left the status line below quoting the previous cap until the screen was left and re-entered. Reported from use. Individual key writes still swallow their own failures, so one failing key cannot reject the whole push and strand the caller. |
| 2026-11-20 | **Feature-discovery tips go on the nudge *unlock modal*, never the nudge screen.** | The nudge screen's two actions are deliberate peers and the escape hatch is a product rule (§9.1, §21). A third thing to read makes it one of three. The unlock modal is after the threshold is met: nothing withheld, nothing interrupted, and the user has just succeeded. |
| 2026-11-20 | **A debug-only "simulate the free tier" toggle, gated on `window.Capacitor.DEBUG` rather than on remembering to remove it.** | §24's free-tier surfaces were untestable on a device whose account owns the lifetime purchase, and Play re-grants it every launch. The toggle only ever *withholds* — a "simulate pro" switch would be an unlock vector — and `FLAG_DEBUGGABLE` makes the row impossible to render in a release build, so the release check in `Claude.md` §25 is a backstop rather than the guarantee. §3's missed deadline is why a checklist alone was not considered enough. |
| 2026-11-20 | **Settings gets the one deliberate purchase path**, shown only to a user who has not paid. | Every other paywall is reactive, so someone who simply wanted to pay had nowhere to go — and §1.3's "prominently offered and genuinely purchasable" cannot hold when the only route to the lifetime option is bumping into a locked feature. One section, one screen the user navigated to themselves; explicitly not home and not a banner. |
| 2026-11-20 | **A locked control must do something when tapped** — it opens the paywall rather than being `disabled`. | A dead lock icon is a silent failure (§1.5) and discards the best-timed paywall in the app: the user has just pointed at what they would buy. Applied to the font/theme chips and the device-sync note, and inherited by any future Pro gate. |
| 2026-11-20 | **The dashboard shows itself before it asks**, with the user's real KPIs and the charts behind one named lock card. | A modal in front of a closed door never showed anyone what they would be buying. Nothing is fabricated — invented preview numbers would be §1.5's silent lie — so `paywall_shown` moves to the card's button and keeps meaning "was offered a price". |
| 2026-11-20 | **No paywall at a nudge, a finished book or a streak milestone.** | §9.1: the escape hatch may never share a screen with a price. §15 already owns the completion moment with the share prompt, which is the distribution play §22 prioritises — trading a share for a paywall impression is the wrong trade in a distribution-bound product. |
| 2026-11-20 | **Both surfaces ship: the home strip *and* the unlock-modal line.** | Owner's call, reversing a brief decision to keep only the modal. The modal reaches a user who completed a nudge-read; the strip reaches everyone else, which is most people, and is the only one of the two that can close the loop with a tap. |
| 2026-11-20 | **A tip is never truncated, on either surface.** | A Hindi tip is routinely longer than its English twin, and a slot whose whole job is to explain something cannot clip the explanation. Both wrap; the strip grows to two or three lines. |
| 2026-11-20 | **The offline dictionary is free in code, matching §4** — the Pro gate in `DictionaryFeature.showDictionaryModal()` is removed. | §4 has listed the dictionary under the free tier since the pivot's pricing was settled, while the code sent every free user to a paywall. It had been shipping unnoticed because nothing advertised the feature to the users it was withheld from — writing a tip for it is what exposed it. The gate was the bug, not the table. |
| 2026-11-20 | **No `tip_shown` analytics event.** | §9.6's allowlist is closed on purpose so a caller cannot widen collection quietly, and this is not a core action. Retirement-on-action already shows up in `import_completed` / `book_opened`. Revisit if the pool needs tuning. |
| 2026-11-20 | **Every tip is capped at 3 shows, including ones never acted on.** | Relevance gating answers "is this useful to you"; it cannot answer "you have understood and declined this". Without a cap a tip the user keeps ignoring keeps arriving, which is §1.6's nagging. |
| 2026-09-16 | **Strict `Claude.md` order** — compliance block fully verified on a real device before any feature work starts. No parallel nudge development. | §3.3 sequencing. Avoids re-testing feature work against a shifting toolchain. |

---

## Open questions — product owner

Each is tagged with whether it blocks *starting* the task or only *finishing* it.

| # | Question | Blocks | Start/Finish | Ref |
|---|---|---|---|---|
| ~~Q1~~ | ~~Subscription price (monthly / annual)~~ | — | **Resolved 2026-10-30: ₹149/mo, ₹999/yr as `flowread_plus`; lifetime `pro_lifetime` repriced to ₹2,999 and widened to include OCR; `ocr_vision` retired from sale but honoured forever.** See 16.1. | §4 |
| ~~Q2~~ | ~~Nudge default thresholds~~ | — | **Resolved 2026-09-20: 15 min / 2 pages, both settings** | §9.2, §9.3 |
| ~~Q3~~ | ~~Is the nudge permission ask inline in onboarding or deferred?~~ | — | **Resolved 2026-11-01: inline**, and placed *after* the user names an app so the ask is concrete. Skippable throughout; N4's home card stays as the second chance for skippers. See Task 16.3. | §10.2 |
| ~~Q4~~ | ~~Monthly book-drop count, and bundled vs. remote-fetched catalog~~ | — | **Mechanic revised 2026-11-17 — see Task 16.4 Phase D: ten curated books a month, the subscriber claims one, free users get none.** Original answer, still current for everything else — **Resolved 2026-11-03: 3 books/month, rotating. `catalog.json` hand-edited on a public GitHub repo (raw URL); book files uploaded to the WP media library. The existing 23 off-site books do not move.** No per-book provenance. See Task 16.4. | §4, §13 |
| Q5 | Leaderboard backend — reuse the analytics Worker with a new endpoint, or something more structured? | 16.5 | **Start** — **deferred 2026-12-30 (owner) until 500 downloads**, decided on that data | §14 |
| Q6 | Exact copy/tone for the offline-triggered notification | 16.7 | Finish | §11 |
| Q7 | Widget: classic `AppWidgetProvider` vs. Jetpack Glance | 16.8 | Finish — default to classic. **16.8 deferred 2026-12-30 (owner) until 500 downloads** | §12 |
| ~~Q8~~ | ~~Is `AccessibilityService` escalation ever pursued?~~ | — | **Resolved 2026-09-20: yes, signed off. `UsageStatsManager` cannot do it without a permanent notification** | §9.4a |
| ~~Q9~~ | ~~Nudge screen copy/tone sign-off~~ | — | **Signed off 2026-09-25.** | §19 |
| ~~Q10~~ | ~~Share card / sheet / milestone copy + Hindi sign-off~~ | — | **Accepted as-is 2026-09-25 ("okay for now").** Owner-written Hindi may still replace the current Hinglish-register draft later; not a blocker. | §15 |
| ~~Q12~~ | ~~Should the one-app limit stand while the subscription does not exist?~~ | — | **Resolved 2026-09-25: (b) — `FREE_APP_LIMIT` temporarily raised to 2.** ✅ **Restored to 1 by Task 16.1 on 2026-11-01**, with the truncation now surfaced rather than silent. | §4, §9.7 |
| ~~Q13~~ | ~~**Trader status: register a business (and its address), or drop the UK and Ireland from Tier 1?**~~ | — | **Resolved 2026-12-16: non-trader declared; the UK and Ireland leave Tier 1.** EEA/UK absence confirmed by the owner on 2026-12-16 against the Console, which is what keeps the declaration true. See 17.2. | §28.3 |
| Q14 | Does the subscription ever get a recurring exclusive, or is `flowread_plus` sold permanently as instalments? | §3, store copy | Finish — **kept as is 2026-12-30 (owner):** sold as a way to pay over time; no exclusive for now | §3, §28.2 |
| Q15 | Hostinger three-year term confirmed, with DNS delegated to Cloudflare? | 17.9 | Start | §28.4 |
| ~~Q16~~ | ~~`/read` — does it carry the catalogue?~~ | — | **Answered 2026-12-16, by measurement rather than preference:** neither `gutenberg.org` nor `castefreeindia.com` sends `Access-Control-Allow-Origin`, so a browser on `useflowread.com` cannot fetch any catalogue file at all. Carrying it would mean proxying or re-hosting ~132 files, which §12.1 makes a publishing decision. Three complete public-domain books are bundled instead (`site/read-src/samples/PROVENANCE.md`). | §28.5, §12 |
| ~~Q11~~ | ~~Should sharing emit an analytics event?~~ | — | **Resolved 2026-09-25: yes.** `stats_shared` added to the `analytics-ping.js` allowlist, carrying the entry point only (`home` / `dashboard` / `milestone`) — never the book, the stat, or the app shared to. Inert until the Worker endpoint exists. | §9.6, §15 |

---

## ✅ Resolved finding — `Claude.md` §13.2 was missing

Found 2026-11-02 while planning the WordPress book hosting; **§13.2 written 2026-11-03**.

`Claude.md` cites **"the verified-legal sources in Section 13.2"** three times — §4's tier table,
§14's rejected list, and **§21's stop-and-ask rule**, which is the rule that governs book sourcing.
The section is absent: the document goes 13.1 → 13.3. So the one constraint meant to keep this
project away from legal exposure on book content **points at nothing**.

This was harmless while every book was a link to someone else's server. It stops being harmless
the moment books are served from a domain the project controls, because that makes the project the
**publisher** rather than a referrer.

**Written 2026-11-03.** Two allowed source types (public domain verified on the *edition*, not the
work's age; licences that permit redistribution), the load-bearing distinction that **"free to
read" is not "free to re-host"**, linking and hosting recorded as different legal positions that
are both fine but **not interchangeable**, shadow libraries out with no exception, and an explicit
line binding the monthly drops to the same rule. **Per-book provenance was proposed and declined**
(owner, 2026-11-03) for both the bundled 88 and the drops; §13.2 records what that costs — a
challenge on one book must be answered by re-deriving why that edition was clear — so the
allowlist is now the only thing doing that job.

Related, and also found 2026-11-02: **`generateFileId('freebook', book.id, book.sourceUrl)` hashes
the source URL**, so a book's identity is its location. Re-hosting any existing book orphans every
reader's copy and position and leaves a duplicate in their library.

**Closed by decision, not by code (owner, 2026-11-03): the existing 88 are not moving.** So
nothing to fix — and the fix originally proposed here (drop `sourceUrl` from the seed) would now
*cause* the damage it was meant to prevent, since re-keying all 88 orphans the positions of every
current reader. **Do not apply it.** Two rules replace it: never edit the `sourceUrl` of an
existing entry, and give every new self-hosted book its final URL on the day it is added. The trap
only bites when a URL *changes*.

---

## Codebase corrections found during planning

**Status:** ✅ Historical, folded into `Claude.md` by H2.

Describes the pre-1.4.5 state. **Every version in it is out of date by design** — do not read it as current.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

# Block A — Compliance ✅ shipped (16.1 code complete 2026-11-01)

The **2026-08-31** deadline had already passed when this work started, leaving the app unable to publish any update. A Play Console extension (valid to 2026-11-01) covered the gap, and 1.4.5 cleared both notices on 2026-09-16. 16.1 (Subscription IAP) remains open but gates nothing.

---

## Task 16.32 — Read a scanned book while it is still being OCR'd

**Split into phases 2026-11-23, on `ocr-progressive-read`. All three are built and device-verified
(Phase 3 was added by the owner after testing Phase 2).** The split is not bookkeeping: Phase 1 touches no word index and is
shippable on its own, while Phase 2 changes six systems that all key off one, and holding the
cheap half hostage to the device round the expensive half needs would be a choice to ship
neither.

**Why the wait is worth attacking at all, which the task did not record:** `free-books.js` runs
OCR with **no paid-access check** — "the OCR add-on gates user-uploaded documents, not curated
catalog books". So all **23 catalogue PDFs** OCR for every free user, and those 23 are the
flagship half of the library: *Annihilation of Caste*, *Riddles in Hinduism*, *The Buddha and His
Dhamma*, Phule's *Gulamgiri*, Gandhi's *Hind Swaraj* and the autobiography, Nehru, the
*Dhammapada*, and nine Hindi translations. This is a first-run experience on the main free path,
not an edge case, in a product §21 says is bottlenecked on distribution.

### Phase 1 — rotating tips on the wait screen. ✅ built 2026-11-23, device-verified

`features/ocr-wait.js` owns the rotation; `TipsFeature.poolForWait()` owns which tip comes next,
per §22's split. The reasoning that matters later:

- **It is the one caller allowed past `MAX_SHOWS`, and it spends no cap.** A three-minute wait
  rotates fifteen or more tips; charged against the three-show limit, a single import would retire
  most of the pool and silently empty the home strip for a user who had merely imported a book.
  The cap exists to stop a tip returning *after it was understood and declined* on a surface seen
  daily — which this is not. `isDone` and `when` still hold; §22.5's bar on teaching a locked
  feature is not negotiable for a surface's convenience.
- **Its cursor advances past the tip actually shown, not past the slot it started from.** Stepping
  the raw index by one looks equivalent and is not: when the next slot is ineligible both waits
  fall through to the same first eligible tip, and two imports in a row open on the same sentence.
  Caught by the harness, not on device.
- **Inert, like the unlock modal** (§22.3) — the one thing that screen is for is the import
  finishing, and a tap that navigated away would abandon it.
- **A latent copy defect fell out of the rewrite:** `tip.words` and `tip.highlights_screen` ended
  in "Tap to see them", and both already appear in the inert unlock modal. An instruction to tap
  something that will not answer is §1.5's silent failure, and it was shipped. The sentences now
  teach without commanding a tap, so they read correctly on all three surfaces.
- **The copy is wittier in both languages** (owner, 2026-11-23). No new keys, so nothing can render
  raw — but ⚠️ **the Hindi tip strings have changed and the 2026-11-23 sign-off no longer covers
  them.** They want re-reading before the next build.

**Device-verified 2026-11-23** on a Galaxy S23 FE against a real 322-page Hindi scan: the tip
renders, wraps to three lines without truncation, rotates, and samples at exactly `#6b6660`
(`--text-muted`) — the same value as the page counter above it, so §15 holds. It reads brighter
only because it is 14px Roboto against 13px DM Mono at weight 300.

### Phase 2 — the 20-page prefix read. ✅ built 2026-11-23, device-verified

**Asked for by the owner 2026-11-23**, and the original question behind the whole OCR speed
branch: *"say I have a scanned PDF of 100 pages, it first converts every page 100/100 then only we
can read them."* Speed work took a 435-page Hindi scan from ~4.1 min to ~3.1 min and made the wait
legible (a real progress bar, a smoothed `~m:ss`, resumable checkpoints every 20 pages), **but the
reader still cannot open the book until the last page is recognised.** For a 435-page book that is
three minutes of spinner before a single word can be read.

**What makes it possible:** the reader's arrays are append-only, so a prefix of them is a valid
book. `words[]`, `pageWordIndex[]` and `rawLines[]` for pages 1..N describe exactly what pages 1..N
contain.

**What makes it awkward, and must be designed before any code:**
- **Cleaning is a whole-book question.** §5: "does this line recur across the book?" has no answer
  mid-run, which is why `_ocrBuild` deliberately runs once after the last page. A progressively
  opened book would be read *uncleaned* — running heads, footers and page numbers in the reading
  text — and would then have to change under the reader when the real build lands.
- **So would chapter detection and paragraph geometry**, both measured document-wide.
- **Page-mode pagination renumbers** as the book grows, which §4.1 rule 3 already handles with the
  tilde estimate — the same mechanism, over a book whose length is genuinely still changing.
- **Position is sacred (§20).** A position saved against the partial build must still mean the same
  word after the final build replaces the arrays.

~~**Open question for the owner:** a reader that grows, or a stable prefix?~~ — **answered
2026-11-23: the stable 20-page prefix, with OCR continuing behind the reader.**

**The prefix shape dissolves the cleaning objection above, which is why it wins.** `_ocrBuild` is
already a pure function of a page array, so pages 1..20 are a valid *whole book* to it — cleaned,
paragraphed and chapter-detected, not raw. And both cleaning passes genuinely work at that size:
the running-head threshold is `max(3, pages × 0.12)` = **3** over 20 pages, and
`OCR_PAGENO_MIN_RUN` is 10 against the ~20 numerals a numbered 20-page stretch yields.

**What it cannot dissolve: a 20-page build and a 435-page build disagree, in four places.** All
four resolve at the swap, which is why the swap must be a deliberate tap and never silent (§1.5):
1. **Furniture.** A line recurring 3–5 times in the first 20 pages is furniture at threshold 3 and
   is *kept* by the full build at 52. Front matter is exactly where near-repeating lines cluster.
2. **Page numbers.** Scanned books usually begin numbering after front matter, so the first 20
   pages may hold only 6–9 numerals at a constant offset — below the run. Page numbers then
   survive into the prefix and vanish on the swap. **Do not lower `OCR_PAGENO_MIN_RUN` for the
   prefix to patch this**: §5 records that loosening numeral rules turned an 86-page book into 61
   chapters.
3. **Paragraph geometry**, if the opening pages are title and contents rather than body type.
4. **Chapter headings** — §5 rule 5 needs a run of 3+ markers, and rule 4's "drop the shape
   guesses when numbered structure dominates" *flips* with more evidence. Since §4.1 rule 5 styles
   text from these ranges, a heading can appear or disappear on the swap.

**The six systems that key off a word index or `wordCount`, and what each needs:**
| System | What breaks | Fix |
|---|---|---|
| §4.2 completion + §8.6 `book_finished` | Reaching prefix page 20 trips `_savePos`'s end floor — `_pagesExact` is *true*, the book genuinely is 20 pages — marking a 435-page book read and firing an event §8.6 gates **once per book, sticky forever**. Permanent and unwalkable-back | `metadata.ocrPartial` suppresses the floor, which is sufficient on its own: the last word's index is `wordCount - 1`, so ordinary paging can never reach the threshold. Guard the event too, and **hide Mark read while partial** |
| §4.1 layout grid | `fr_page_layout_*` keys on file + font + scale + viewport, **not length** — so the 20-page grid is reused for the 435-page book | Add the word count to the key. Self-healing, LRU evicts the prefix's, and **no version bump is owed**: nothing about what occupies vertical space changes |
| §26.3 highlights | Two word indices, pointing at the wrong words after the swap | Translate by page, as position is |
| §19 session stats | One session straddling two numbering schemes breaks `wpm × time ≠ words` | `_flushSessionIfActive()` before the arrays are replaced |
| §6 bridge / Normal view | Normal view reads `pdfDoc.numPages` (435) while the bridge reads `pageWordIndex.length` (20) and clamps — so "▶ Read from here" on page 300 **drops you at page 20 with no explanation** (§1.5) | While partial, Normal view takes its count from `metadata.pageCount` |
| §7 wake lock | `_wakeLockActive` is a boolean, not a refcount, so whichever of OCR and the reader releases first kills the other's. **Worse: `startIdleReleaseTimer()` releases after 5 min of `!AppState.isPlaying`, and Page mode has no playing state (§19)** — the screen sleeps five minutes into a prefix read while OCR runs behind it | Refcount it, and exempt the OCR holder from the idle release. Pre-existing latent bug that this task turns into a real one |

**Position travels by page, never by word index**, because the two builds disagree on indices but
`pageWordIndex` is stable — page 7 is page 7 in both. Map `page + offset-within-page`, clamped.
Residual error is the furniture lines cleaning changed its mind about on that one page: usually
zero, and always the right page.

**A killed process must not leave a 20-page book claiming to be whole.** `ocrPartial`
`{ pagesDone, pageCount }` rides in the saved metadata; a book carrying it plus a live checkpoint
offers "20 of 435 pages · finish reading this book", which resumes OCR through the machinery that
already exists.

**Who wins the race, for scoping:** ~430ms/page measured, so 435 pages is ~3.1 min against 15–20
minutes of actual reading for 20 pages. **OCR almost always finishes first** — reaching the prefix
end is the skimmer and the 1,000-page scan, not the common path. It still has to be right.

### Phase 3 — the prefix grows, and running out of pages says so. ✅ built 2026-11-23, device-verified

**Asked for by the owner after testing Phase 2**, on a point the design had missed: the first
twenty pages of a scan are mostly title, acknowledgements, contents and foreword, so they are
skimmed in a minute and the reader is back to waiting for the whole book. The prediction above —
that reaching the prefix end is the skimmer and not the common path — was **wrong for exactly that
reason**, and it was wrong in the design, not in the measurement.

- **The offer is a live handle, not a one-shot thunk.** `pagesDone()` reports where the run has
  reached and `build(n)` takes any prefix of it; each is a whole book to `_ocrBuild` exactly as the
  first was, which is the same property Phase 2 rests on.
- **An extension keeps `ocrPartial`, with a new `pagesDone`.** A longer partial book is still
  partial. Clearing the flag there would re-enable completion, `book_finished` and Normal view's
  full page range over forty pages of four hundred — the defect Phase 2 exists to prevent,
  reintroduced by the feature that extends it.
- **Arriving at the end of the batch and trying to move past it are two different moments.** They
  were one call at first. Arriving only *opens* the offer; a forward turn, swipe or playback end is
  what adds pages. Merged, the offer sat in the reader's peripheral vision mid-chapter.
- **Nothing is added under a reader who did not ask.** Adding reflows the book, and the two builds
  disagree about furniture, page numbers, paragraph starts and headings.
- **Progress is recorded and never drawn** (owner, after seeing it on device). A counter climbing
  at the top of the page is movement in the reader's peripheral vision, about a background job they
  had already chosen to ignore. The bar changes state when the *reader* arrives somewhere, not when
  the run does; mid-book it is one static line.

**Two defects found by the work rather than reported:**
- **The four playback engines marked a partial book Read.** `_handleEnd` writes
  `savePosition(id, _words.length)`, which *is* the threshold `isFileFullyRead()` tests, so playing
  a partial book to the end of its twenty pages marked a 400-page book finished in the library.
  Page mode's floor was guarded in Phase 2; these four were the same defect behind four more doors.
  Fixed via `OcrProgressive.interceptEnd()`.
- **The background run kept writing to the shared loading overlay.** That label has **seven
  writers** — the OCR counter, free-books' download percentage and page-parse counter, and four in
  `upload.js` — and before Phase 2 only one could ever run at a time. The owner saw "page 19",
  "page 235", "page 20" alternating and reported it as a Hindi page-numbering bug; it was neither
  Hindi nor page numbering, just two counters in one label. The run now reports to the reader's own
  bar once the prefix is taken.

**One report investigated and closed without a fix:** the reader appearing to jump a few pages on
an extension or swap. Two suspects were measured and both cleared — the builds' cleaning difference
is **six words** (reproduced offline against the real `_ocrBuild`), and Page mode's in-memory layout
grid cannot be reused on `init` because `_buildComplete` is set false before the check that reads
it, while the *stored* grid is already word-count guarded. A temporary `[OCR-JUMP]` diagnostic was
shipped to the device, the owner accepted the behaviour, and it was removed (405d909, aaa72af). The
likely explanation is benign: a larger build detects more chapter headings, each an `em`-sized block,
so the same word legitimately sits on a different page *number*.

---

## Task 16.33 — Table detection destroys prose. ✅ fixed 2026-11-23, device-verified

**Reported on device by the owner 2026-11-23** as "detecting simple words as tables sometimes".
**Measurement found it far worse than the report.** Hooking the shipping `detectTableRanges`
inside the shipping `parsePDF` over the catalogue's own PDFs:

| book | ranges flagged | what they were |
|---|---|---|
| *भारत में जातिप्रथा* (Hindi) | **41** | every one prose, including runs of **29 and 28 lines** |
| *Annihilation of Caste* (English) | 2 | both prose, two lines each |

Because every line in a range was `continue`d, the text was **replaced** by the chip, not annotated
with it. *भारत में जातिप्रथा* parsed to **1,524 words where the book holds 9,132 — 83% of it
deleted**, whole pages of Ambedkar gone with nothing to tell the reader anything had been there.

**The task's hypothesis was wrong, and in a useful way.** It guessed a single line was being taken
for a table; `runCount >= 2` was already required. The real cause is two per-line rules that fire on
ordinary prose and cannot be rescued by a threshold:
- `isWideHorizontalRow && hasMixedHeaderAndValues` — any full-measure line containing **one**
  number. *"Since my arrival from Bombay, on the 12th, I have been indisposed"*.
- `hasMultiColumnSpacing && hasShortCellLikeWords` — any line with three items and two wide gaps,
  which is what justified Devanagari looks like in **every line of every book**.

`tableScore >= 4` could not save it either, being a sum across rows: a long prose run clears it
trivially.

**The fix: a table's columns line up, and prose's do not.** The per-line rules now only *nominate*;
the gate moved to the run, where the evidence is. `finishLine` carries `cellX` (the x of every item
starting after a wide gap) and `countAlignedColumns()` asks how many of those positions hold across
the run.

**Two measurements decided the definition, and the first attempt failed.** Counting *any* recurring
cell edge scored prose at **1.00** — justified text shares its left and right margin on every line,
so the measure itself satisfied the test. Restricted to **interior** edges (ignoring anything within
20 units of a line's own `x0`/`x1`), tolerance 2.5, a column needing 80% of rows:

| | aligned interior columns |
|---|---|
| all 43 known-prose runs | **0** (worst single column share 0.67) |
| a real table | 1.00 by construction |

**Gap width was measured and rejected as the discriminator:** justified Devanagari runs p50 = 3.0
char widths, p99 = 6.3, max = 10.1, so there is no clean line between a stretched space and a column
void. Also now **three rows minimum** — both English false positives were exactly two, and a two-row
table is indistinguishable from a coincidence, the same conclusion §5's chapter rules reached about a
bare numeral needing a sequence.

**Second half of the fix, and a judgement call the owner can reverse in one line:** the lines are
**kept** and the chip is added above them, rather than replacing them. The four outcomes are not
symmetric — a false positive that keeps the text costs a stray chip, one that deletes it costs the
page, and a true positive that keeps the text costs a chip above some run-together columns, which is
exactly what the reader saw before this feature existed. Only one of the four is unrecoverable.
Reverting is restoring one `continue`, now that false positives are rare.

The label was also hardcoded English (`[Table detected — Tap to View]`), a §16 violation hiding in a
parser; it is now `reader.placeholder.table` in both locales.

**Verified:** 11 checks — a real five-row table still detected, a two-row one refused, eight rows of
deliberately ragged columns refused, and both catalogue books flagging **zero** ranges while keeping
their text (1,524 → 9,132 words, and 37,512 → 37,579). Run against the shipping `parsePDF`, with the
before/after word counts taken by stashing the fix rather than trusting an earlier run.

**Device-verified by the owner 2026-11-23.** **Still owed: a real table in a real PDF** — the
negative cases are now confirmed on a device, but the *positive* case is verified only against
synthetic line objects — the detector's actual input type — because no catalogue PDF to hand contains
a table. `free-books.json`'s `requiresOcr` has no equivalent here, so if a book's table is missed
there is no per-book escape hatch.

---

## Task 16.34 — The index panel has no way to close itself. ✅ built 2026-11-23, device-verified

**Reported by the owner 2026-11-23:** tapping the index button opens the right-hand panel,
but the panel carries no close control — the only way out is to find the index button again and
tap it a second time. The button *is* a toggle, so nothing is broken; what is missing is any sign
that it is one.

**The fix the owner asked for:** when the panel is open, the index button becomes a cross, so the
control that opened it visibly becomes the control that closes it. Cheaper than a second button
and it teaches the toggle rather than working around it.

Two constraints it inherits:
- **The reader header does not wrap and its filename truncates** (§26.3). A *new* close button in
  that row costs filename width; swapping the existing glyph costs nothing, which is the reason to
  prefer it over adding an X inside the panel.
- **The glyph is drawn, not a font character** — same rule as the highlighter (§26.3): `×` as text
  sits wrong at small sizes and no string may name the character. Inline SVG that inherits
  `currentColor`, so the open/`.active` state needs no extra colour rule.

**Built as specified.** `reader.index.close` in both locales; Hindi follows the file's existing
register, which already keeps "Index" in English next to "Chapters खोजें". Two things the
implementation turned up:

- **The label is hidden, never removed.** It is what gives the button its width, and since the
  reader header does not wrap, a button that resized on a tap would shift the filename and the
  highlighter beside it on every open. The cross is absolutely positioned *over* the label, so the
  box is identical in both states — the same constraint the task anticipated, but it bites on the
  swap too, not only on a new button.
- **The sync belongs in `_toggleIndexPanel`, not the click handler.** Every open and close already
  funnels through that function, including the two callers that close the panel on a chapter or
  highlight jump. In the click handler, those two would have left a cross on a closed panel.

---

## Task 16.35 — *वीजा का इंतजार* shows CJK characters between the Hindi words. ✅ fixed 2026-11-23, device-verified

**Reported on device by the owner 2026-11-23, and the report was corrected by them the next
message: the book does *not* go through OCR.** It is a normal text-layer PDF in the catalogue, read
by `pdf.js` on the ordinary parsing path. That correction is what made the task tractable — the
original note reasoned about ML Kit recognizers, and ML Kit is not involved at all.

**The distinguishing test the task demanded was run first, and it answered in one go.** Logging
codepoints rather than glyphs over all 15 pages:

| block | count | sample |
|---|---|---|
| Devanagari | 26,994 | correct |
| ASCII | 25,518 | correct |
| **CJK Unified** | **3,883** | 摯 U+646F · 戠 U+6220 · 摡 U+6461 |
| arrows, Kana, U+FFFF, U+10000 | ~1,000 | ⤧ U+2927 · え U+3048 |

**It is not a font fallback, and the codepoints say which.** U+646F is the two bytes `0x64 0x6F`;
U+6220 is `0x62 0x20`; U+3048 is `0x30 0x48`. Every stray value is **two bytes glued into one
UTF-16 unit** — the signature of a glyph with no `ToUnicode` entry, whose raw code `pdf.js` emits
as-is. So candidate (2) in the original note is dead: the text layer genuinely holds these
codepoints, and no font stack can rescue it.

**What is actually broken is one glyph class: the conjuncts.** `मुद्रण` extracts as `मु摯戠ण` — the
`द्र` ligature is the missing mapping. Hindi conjuncts are everywhere, which is why ~12% of the
Devanagari is destroyed while the surrounding letters are perfect.

**Why nothing already in the parser caught it:** `junkRatio` counts a token as a real word when it
holds two or more Devanagari letters, and `मु摯戠ण` holds three. That rule is *correct* — it is what
stopped clean Hindi PDFs being declared scanned (§5) — and loosening it to catch this would undo
that fix. `hasLegacyEncoding` is also right to say no: the encoding is Unicode, not KrutiDev.

**Recovery was considered and rejected.** The two-byte values are glyph codes in the font's own
encoding (`0x64 0x6F` = `do` for `द्र`), which differs per PDF, so there is nothing general to map
back through.

**The fix:** a `strayGlyphRatio` next to the existing scoring in `pdf.js`, as an **allowlist** of
the scripts this catalogue is written in — Devanagari and its extension, printable ASCII, Latin-1
and Latin Extended A/B, common punctuation, a few currency marks, zero-width joiners. Never a CJK
blocklist: this one book also emits Kana, arrows and U+FFFF, and a blocklist would leave all of it.

**The threshold is 2%, chosen from measurement across six catalogue PDFs, not from taste:**

| book | stray ratio | `hasBrokenGlyphs` |
|---|---|---|
| वीजा का इंतजार | **14.83%** | **true** |
| भारत में जातिप्रथा (clean Hindi text layer) | 0.0000% | false |
| *Annihilation of Caste* (English) | 0.0000% | false |
| three Hindi scans with no text layer | 0.0000% | false |

The separation is total, so 2% sits an order of magnitude below the defect with room for a book
carrying a few legitimate stray symbols. **Whole-document, not worst-page:** one corrupt page in
five hundred is not worth re-OCR'ing a book over.

**Where it routes:** `free-books.js` already auto-OCRs on `hasLegacyEncoding`, with no paid-access
check, so the new flag joins that condition and this book now reads through OCR — which recognises
the *printed* glyphs, and those are correct. For a self-imported PDF it raises the existing
dismissible banner with its own message, following the decision recorded in `pdf.js` that a flag
like this must **not** force `hasTextLayer` false: a 500-page English PDF should not be re-OCR'd
behind the user's back. `showLegacyEncodingBanner()` became `showGarbledTextBanner(msgKey)` — two
faults, one remedy, one banner, and the message says which fault you have.

**Verified against the shipping `parsePDF`**, not a reimplementation of the rule: `strayGlyphRatio
=0.1483 hasBrokenGlyphs=true` for the book, `0.0000`/`false` for the other five. **Device-verified
by the owner 2026-11-23** — the book now routes to OCR from the catalogue and reads correctly,
which also puts it on 16.32's prefix path.

**Worth knowing for the catalogue:** `free-books.json` has a `requiresOcr` flag for exactly this
situation — "PDFs whose encoding evades the heuristics". It was not used here because the heuristic
now catches the book generically, which is better, but any future book with a *different*
extraction fault can be pinned with that flag without code.

---

## Build 1.5.8 / versionCode 46 — rebuilt 2026-11-24, signed, **not uploaded**

`catalog-remote-privacy` merged to `master` as a fast-forward (14 commits) and rebuilt at the
**same versionCode**. 46 was built once before and never uploaded, and §21's rule is that Play only
refuses a versionCode it has already *received* — so this is a rebuild, not a bump.

**Now carries, on top of what 46 held before** (OCR streaming, the table-detection fix, the Hindi
stray-character fix, the index close button): 16.4 Phase C and D — the remote catalogue, declared
categories, new-first ordering, one global ordering, the monthly drops with both paid tiers
claiming — plus §8.6's `category` dimension, and the modal overflow and paywall footer fixes.

**Verified from the artifact, not the config** (§24): versionCode 46, versionName 1.5.8,
targetSdk 36, **no `application-debuggable` flag**, so the Debug section cannot render in it. The
AAB is `jar verified`; the APK verifies under v2 only, which is why `jarsigner` calls it unsigned
and `apksigner` calls it Verified — **check the AAB with `jarsigner` and the APK with `apksigner`,
or the right answer looks like a failure.**

**Release notes rewritten and re-counted** (§21's 500-character limit, per language): en-US 393,
de-DE 425, es-ES 414, pt-BR 412, ja-JP 190. The library and the book-a-month lead; the smaller
fixes were cut to make room, because the notes had to describe two batches of work in one budget.
**The non-English notes are Claude's drafts and have not been signed off.**

**Owed before upload:** nothing technical — D1 is migrated, the Worker is deployed, the policy is
published and verified, the catalogue is live. Upload is the owner's call (§20).

---

## Task 16.36 — Hindi promo video needs Hindi footage — **open, owner 2026-11-24**

Every word on screen in the Hindi cut is already Hindi; the **recording underneath is an English
device**. So a Hindi viewer is read Hindi captions over English chrome, which is worse than an
honest English cut — the captions say the app speaks Hindi and the footage says it does not.

**Owed:** screen recordings on a device set to Hindi, in **both** orientations, and the store
screenshots re-taken the same way. The **Hindi end-card copy is still drafted, not signed off**
(tagline, the three features, the store line) — the script stopped at "FlowRead".

**Not a re-edit.** §27 keeps beats, timings and every on-screen word in `Promo.tsx` / `strings.ts`,
with `PromoVertical.tsx` changing only position, so new clips drop into the compositions already
built and four renders come off two of them. The work is the re-recording.

**Carry §27's own rules into the new footage**, since they were learned from the first cut: the
camera scales the whole device and never zooms into it (rule 1), and the nudge beat must keep
"Continue to Instagram anyway" fully in frame (rule 2) — a promo whose footage contradicts its
caption is worse than one with small text. The vertical cut's bottom fifth stays clear (rule 3).

---

## Task 16.37 — English promo's library beat predates the drops — **open, owner 2026-11-24**

The library beat was shot before §12's remote catalogue and the monthly drops, so it shows a
library that never changes and says nothing about a book a month — the single clearest reason to
pay, absent from the one asset whose job is to say why.

**Owed:** re-shoot the beat to show the drops section and new arrivals, and rewrite its caption to
carry the one-book-a-month promise.

**The caption may not name a count.** §12 binds the video exactly as it binds the app: the month's
set is whatever `dropChoices` holds (five in November, three by §3's settled mechanic), and a
hardcoded "one of three" is a confident wrong number (§1.5) the first month it ships otherwise.
In the app the figure is derived at render time; a video cannot derive anything, so it must phrase
the promise **without a number** — "a new book every month", never "one of three". A wrong number
in a promo cannot be corrected without a re-render, which is a harder fix than a release.

**Also now stale in the same footage:** the library opens on classics rather than the promo-era
caste titles (`_CATEGORY_ORDER`, 2026-11-24), so any shot of the first screen of the shelf shows an
ordering that no longer exists.

---

## Task 16.38 — Detection moves off `AccessibilityService` — **built 2026-11-30, device-verified; Play declaration owed**

**Branch `nudge-usagestats-backend`, commit `075f0fa`, pushed. Not merged, not released.**

**Why.** Google Pay refuses UPI payments on any device where FlowRead's accessibility service is
enabled, and names FlowRead on a security screen telling the user to uninstall unverified apps.
Reproduced by the owner on their own Galaxy S23 FE against a **Play Store install**
(`installer=com.android.vending`, 1.5.9 / 48), so it fires on Play Integrity's `KNOWN_CONTROLLING`
verdict and is not limited to sideloaded copies. Any bank or fintech can read the same signal.
Enforcement is India-only today; India is the primary market.

**No mitigation exists.** The documented exemption is Play's enhanced accessibility review, whose
policy page lists **monitoring apps** as ineligible — which is what this service is. §8.4 is
therefore reversed rather than defended, and the two alternatives are recorded there as rejected:
two backends split by region (both Play declarations, both review risks, and "is this user in
India" fails silently whichever way it guesses), and `disableSelf()` between nudges (a manual
re-grant every time).

**What shipped in the branch.** A `specialUse` foreground service polling `UsageStatsManager` at a
fixed 15s, screen-on only. Usage access becomes **required** (§8.4 rule 3 reversed, owner signed
off), the "Nth open today" fallback is removed rather than left unreachable, `SYSTEM_ALERT_WINDOW`
stays, and a boot receiver restores the watch after a reboot or an app update. Settings, onboarding
and the permission modal carry two required rows instead of three mixed ones.

**Four defects found only by running it on a device** — all four are written up on the commit and in
the code, because none would have been caught by a build:
- the poll must never stop looking (two cadences meant `every_open` fired once and never again);
- a sitting with no `sessionStart` never accumulates, so **Reset killed both triggers permanently**;
- the watch-stopped notification asked for an exact alarm, prompting for "Alarms & reminders" — the
  permission §17 removed deliberately;
- `restartWatch()` believed its own first answer and raised "your nudges have stopped" against a
  watch that was starting correctly.

**One change that is not about the swap.** A completed read bought the app a flat **60 minutes** of
silence, overriding the threshold the user set, and because the windows overlap it made the feature
look broken across two apps at once. §8.2 rule 8 already says the sitting restarts from zero, which
answers when the next nudge is due. The unlock now buys the user's own threshold, floored at the
every-open grace. Owner decision, 2026-11-30.

**Device-verified on Samsung SM-S711B / Android 16:** GPay works again; the threshold nudge fires at
the user's setting; two selected apps nudge **independently, 16 seconds apart**, confirming the
per-app clocks (`SESSION_GAP_MS` is read from `apps[package]`, so nothing crosses between apps).

**Open, and the first two gate a release:**
1. **Play Console declaration** — see Task 16.39.
2. **Overnight OEM survival test.** Samsung, Xiaomi, Realme, Oppo and Vivo battery managers stop
   foreground services while leaving every permission granted. The build is on the owner's device;
   the question is whether the watch notification is still in the drawer in the morning. §8.4 treats
   a dead watch as an expected state, which is why the home card, the Settings row and the
   notification exist — but if it dies nightly on mainstream Indian hardware, the trade is worse
   than the GPay block and the branch should not merge.
3. **Hindi sign-off** on ~18 new strings, drafted by Claude, 803/803 symmetric (§16).
4. **versionCode bump at build time.** §21: never reuse one, and the repo cannot tell you what Play
   has already received.

**Upgrade path still owed before merge.** Existing nudge users' accessibility grant dies on update
and they must grant usage access. Letting that happen silently is the §1.5 failure this whole branch
was written to avoid.

---

## Task 16.39 — Play Console: declare the foreground service, withdraw the accessibility declaration — **open, owner 2026-11-30**

Blocks the release of 16.38 and is the gate on whether that branch was worth building. **Assessed
honestly as about a coin flip** — the full scoring is in `docs/fgs-specialuse-declaration.md`, which
holds the justification text and the demo-video script.

**What changes in the Console, in the order it has to be done:**
1. **App content → Sensitive app permissions → Accessibility API.** The declaration is withdrawn.
   It is no longer true the moment this build uploads, and a filed declaration that does not match
   the APK is the kind of mismatch that costs an account, not a review.
2. **App content → Foreground service permissions.** New declaration for `specialUse`. Needs the
   justification text, the subtype value, and a **demo video showing the feature in use** — Play
   requires one, and the script's sixth beat (remove the last app, the notification disappears) is
   the beat a reviewer actually watches. It is true in code now, so it is honest to film.
3. **App content → Data safety.** Re-check it still answers *no sensitive data collected*. It does —
   §8.6's allowlist keeps target package names out of analytics, and that is what makes the answer
   true. The form was last re-filed 2026-11-21 as *Optional*.
4. **Privacy policy.** Re-read it for any sentence describing accessibility as the detection
   mechanism. **§21's rule applies: record a publish against the hosted file, never against the
   commit** — committing is not publishing, and that exact mistake left production pinging against
   an understated policy for two builds.

**Five criteria Play scores a `specialUse` grant against, and where we actually stand:** three clean
passes (no other FGS type fits; delivers user-visible value; does not run when not needed — now true
in code, not merely claimed), and **two weak**: "is initiated by the user or is user perceptible"
and "runs only as long as necessary". Our honest answer to both is *indefinitely, because the user
chose indefinitely, and can end it in one tap*.

**The strongest argument is the migration itself** — we are moving away from accessibility toward a
narrower API, which is the direction Play has pushed the whole ecosystem. That reads better than
arguing our use case is special, because it is not.

**If it is rejected, this does not revert to accessibility.** The GPay block is what made
accessibility unshippable, so a rejection means the nudge feature has no viable detection backend on
Play and the decision moves up a level — ship the honest-limitations disclosure and accept the
feature is degraded, or find a third mechanism. Decide that before filing, not after.

---

## Task 16.40 — A stalled download is indistinguishable from a broken app — ✅ **built and device-verified 2026-12-16**, branch `download-stall-detection`

**Found by the owner**, testing *The Brothers Karamazov* and *Frankenstein*: both sat at "0.1 MB"
indefinitely. **Not our bug, but our silent failure.**

**What was actually happening.** `www.gutenberg.org` returned **HTTP 503 with `retry-after: 21600`**
and a site-wide *"temporarily unavailable while we perform maintenance"* page. `_fetchBook()`
behaved correctly — it saw the non-OK response, set `_pgDown`, and fell back to
`gutenberg.pglaf.org`. The mirror was alive but crawling, presumably because every Gutenberg client
was failing over to it at once: **65 KB in 40s, then 0 bytes in 25s**. At that rate a 2 MB book is
twenty minutes. Measured the same evening: `aleph.gutenberg.org` served 8 KB/s but is **http-only**,
which Android blocks by default at targetSdk 36; `gutenberg.readingroo.ms` was dead.

**The defect is that none of that reached the user.** `_readWithProgress` has no stall detection:
once the stream opens it reports bytes and nothing else, so a source trickling at 1.6 KB/s looks
exactly like an app that has hung. The error taxonomy already distinguishes `network` from `server`
(§1.5, and the reason `_fetchBook` carries `reason` at all) — it simply is not consulted after the
first byte arrives. ~~**Owed:** a stall timeout in `_readWithProgress`~~ — **built
2026-12-16, see below.** It turns an evening's confusion into one honest sentence.

### What was built — 2026-12-16

**It warns; it never aborts, and that is the decision inside this fix.** A hard timeout has to be
short enough to catch a 1.6 KB/s trickle, and at that length it also kills a legitimately slow
download on a weak connection — the primary market's ordinary case, and a worse wrong than a long
wait. So after **20s with no bytes** the overlay states what is true (the book's server is slow,
*not* your connection — the same §1.5 distinction `freebooks.error.download_server` already draws),
leaves the download running, and offers **Stop the download**. If bytes resume the notice clears and
the progress figure comes back, because a warning that outlives its condition is the next confident
wrong answer.

- **Not a toast**, for §26.3's reason: `showToast()` carries no action, and an offer to stop that
  nobody can press is not one. It goes on the overlay the download already owns, as a quieter
  sibling of 16.32's `.loading-prefix` — no accent border and **not `--error`**, since nothing has
  failed yet.
- **Stopping says nothing afterwards.** The error carries `cancelled` and `_handleCardTap` returns
  before the toast: the user stopped it on purpose, from a notice that told them why, and reporting
  that back as a failure is the app arguing with a decision it just asked for. The card returns to
  Download, which is the whole answer.
- **The partial bytes are dropped whole**, and `reader.cancel()` runs on every exit — otherwise a
  stopped download keeps draining the mirror's bandwidth, which is the thing that was overloaded to
  begin with.
- **The subtle part is the held read promise.** A `reader.read()` cannot be withdrawn once started,
  so when the timer wins the race the *same* pending read is awaited again next time round. Racing
  a fresh `read()` would queue a second read on one stream and lose bytes — which presents as a
  corrupt book, not as a bug in a timeout.
- **No stall detection on the `arrayBuffer()` fallback**, deliberately. That path is one opaque
  await with nothing to measure, and the old WebViews that land there are the least likely to be on
  a fast link — but inventing a timeout around an unobservable wait is a guess, and §1.5 forbids a
  confident guess more than it forbids a gap.

**`tests/download/run.js` — 13 checks, plain node**, because a twenty-second silence from someone
else's server cannot be staged by hand; that it could not be is what made the original evening
confusing. It reaches a private function by transforming the source **in memory** and asserting
every anchor, so a moved file fails loudly rather than testing nothing, and it pins `_STALL_MS` at
20000 in the shipped file while running the logic at 40ms.

**Two new keys, `freebooks.stall.body` and `freebooks.stall.stop`**, both files at 826 and in sync.
**Hindi signed off 2026-12-16 (owner)**, with the rest of that day's outstanding strings.

**Blast radius, checked rather than assumed before merging:** `_readWithProgress` has exactly one
caller and no other download path goes through it · the `cancelled` marker is only ever set and read
here (`page.js`'s `_swipeState.cancelled` is an unrelated local object that is never thrown) · the
overlay gained new ids and classes only — no existing selector, element or `showLoading`/
`hideLoading` behaviour changed, and a `display: none` child creates no flex gap, so OCR's own
overlay furniture is untouched · **two concurrent downloads cannot contend for the single
`#loading-stall`**, because `#loading-overlay` is `position: fixed; inset: 0` with no
`pointer-events` override and so swallows the tap that would start a second · and **`free-books.js`
is one of the 19 scripts the web build omits**, so none of this code runs on `/read` (the markup and
CSS ship there inert, which costs nothing).

**It reaches `/read` too**, since the web reader is generated from `www/` and this is shared code
(§28.5's asymmetry) — though with the samples bundled there is nothing there to stall.

### The device run — 2026-12-16, Galaxy S23 FE (Android 16). **It found two defects, one of them the fix undoing itself.**

Staged rather than waited for: a local HTTP server trickling bytes on a schedule, reached over
`adb reverse tcp:8099`, with two temporary catalogue entries pointing at it. **The recipe, because
it will be wanted again and nothing in the repo holds it:** a server that writes a chunk, flushes,
sleeps 30s, writes again (one route that resumes, one that goes quiet for ten minutes); cleartext
to `localhost` needs `android/app/src/debug/AndroidManifest.xml` carrying
`<application android:usesCleartextTraffic="true" />`, which is **debug-only so the release
manifest and §21's verified permission set cannot change**. Both the debug manifest and the
catalogue entries were removed afterwards and the rebuilt debug APK re-checked for zero
`usesCleartextTraffic` occurrences.

**Confirmed working:** at 8s the overlay read *"Downloading… 0.0 MB"* — the original defect exactly
— and at ~22s the notice appeared and named the source rather than the connection; it cleared the
moment bytes resumed and reappeared on the second silence; the book then imported and opened, 89
pages, **paragraph 240 of 240 present and in order**, which is the device proof that the held
pending read loses nothing across a stall.

**Defect 1 — Stop took the tap and did nothing, on exactly the source it exists for.** The cancel
was checked *after* `reader.read()` resolved, and on a source that goes quiet and never returns it
never resolves. The first version's own comment reasoned this through and got it backwards. **The
unit test could not have caught it** — its cancel case eventually delivered a byte. Fixed by making
Stop a third party to the race (`cancelSignal`), so it wins immediately; the abandoned read is
`.catch()`-swallowed or `app.js`'s boundary shows an error card for a download the user chose to
stop. **`tests/download/run.js` grew a never-resolving stream** and the new checks were confirmed to
**fail against the old code and pass against the new** — 17 checks. `Claude.md` §20 now carries the
general rule.

**Defect 2 — the explanation was the hardest thing on screen to read.** `--text-dim` over the
overlay's 0.85 backdrop, with cards showing through, left the sentence barely legible. Now
`--text-muted`, matching `#loading-message`: quieter than the progress line is bought with size and
weight, not with contrast. §22 rule 4's reasoning — a slot whose job is to explain cannot clip the
explanation — applies to contrast as much as to truncation.

**Also observed, both correct:** §4.2 marked the book read on reaching page 89, and a stale
catalogue entry whose library row had been removed fell through to re-download rather than failing.

**The larger finding, which is a product decision and not a bug.** **127 of the 150 catalogue
entries point at `gutenberg.org`** (next: `castefreeindia.com` 18, `mkgandhi.org` 3, `tipitaka.org`
1, `archive.org` 1). So one host's bad day takes out 85% of the free library. §12.1 chose linking
over hosting deliberately and for good legal reasons, so this concentration is the accepted cost of
that decision rather than an oversight — but it is worth deciding knowingly rather than discovering
again. Options, none of them taken: a second mirror that actually works over https; a longer-lived
cache of the catalogue's most-opened titles; or accepting it and fixing only the honesty of the
failure. **Nothing in §12.1 changes either way** — a mirror of Project Gutenberg is the same
public-domain material from the same project.

---

## Task 16.0a — API 36 target bump + toolchain upgrade

**Status:** ✅ Shipped in 1.4.5 / versionCode 32 (2026-09-16).

compileSdk/targetSdk 35 → 36, which forced Capacitor 6.2.1 → 8.5.2, AGP → 8.13.0, Gradle → 8.13, Java 17 → 21, and minSdk 22 → 24. **Budget the same for the next SDK bump** — see `Claude.md` §3.2 and §3.3.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task 16.0b — Google Play Billing Library upgrade

**Status:** ✅ Shipped in 1.4.5 / versionCode 32 (2026-09-16).

Play Billing 7.1.1 → 9.1.0. See `Claude.md` §3.1.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task 16.1 — Subscription IAP

**Status:** **Code complete 2026-11-01.** Q1 answered 2026-10-30, Play Console setup done by the
owner. Remaining work is a device test against a license tester, Hindi copy sign-off, and the
privacy-policy/store copy for a subscription product. · **Ref:** §4 · **Size:** M

**Why:** The subscription tier's value is recurring by nature (monthly book drops, ongoing nudge personalization) and can't honestly be sold as a one-time purchase.

**Prices:** see `Claude.md` §4 — it is the authority. ₹2,999 lifetime, ₹149/mo, ₹999/yr. ⚠️ Play
returned **₹3,000 / ₹150 / ₹1,000** on device (its own rounding, accepted 2026-11-01); the app
displays only what Play reports, so §4's table and what a user is charged now differ by rounding.

**⚠️ The subscription still carries no recurring value** — the drops, badges, scheduling and
strict mode are unbuilt, so a subscriber pays monthly for what ₹2,999 buys outright. Accepted
for the anchor strategy; it is also what drives month-two cancellation. **Revisit when 16.4
ships**, and rewrite `paywall.plan.sub_extra`, which deliberately promises nothing today.

**Remaining — none of it is code:**
- [ ] The device checklist below, against a Play **license tester**.
- [ ] Hindi copy sign-off on the paywall strings (drafted, not owner-written).
- [~] Privacy policy + store copy describing a **subscription** product. Hard gate on production.
      **Policy done 2026-11-02** (`privacy_policy.html`, rewritten — see 16.2) and
      **published to the hosted URL 2026-11-16**. Still owed: the **store listing** copy
      (Task 16.10).

**Device checklist (never run):**
- [ ] Subscribe on the **monthly** base plan; Pro surfaces unlock, `fr_purchase_subscription` is `true`.
- [ ] Subscribe on the **annual** base plan — confirms the offer token is per-plan and the right one is charged.
- [ ] Cancel in Play; the entitlement **persists** to period end and the Manage row still works.
- [ ] Let it lapse (or revoke as a tester); access closes on the next resume and Pro surfaces re-render locked.
- [ ] **Airplane mode on a live subscriber** — access must survive, nothing revoked.
- [ ] Restore on a fresh install for: lifetime only, subscription only, both, legacy `ocr_vision` only.
- [ ] Lifetime regression: fresh purchase, already-owned, restore (the 16.0b/H4 flows).
- [ ] OCR reachable for a subscriber who never bought `ocr_vision`.
- [ ] Nudge picker at the limit of 1 → paywall opens, picker closes (never two modals, §21).
- [ ] An existing two-app free user on upgrade: one app dropped, and **told once** which.

**⚠️ Testing constraint:** on an account owning `pro_lifetime` *no paywall is reachable at all* —
every entry point is behind `if (!pro)` and `appLimit()` returns `Infinity`. Four items above are
unreachable from the owner's own account, and clearing app data does not help because
`refreshEntitlements()` re-grants from Play on the next launch. **Use a second license-tester
account.**

*Full history — pricing rationale, and what the implementation settled — in
[Tasks-archive.md](Tasks-archive.md).*

# Block B — Pivot core

## Task 16.2 — Habit Interception System ("Nudge")

**Status:** ✅ **Code complete and shipped to Internal testing** as 1.4.8 / versionCode 36 on
2026-10-13, with the Play accessibility declaration submitted and the privacy policy live — both
hard gates now cleared. Built 2026-09-20; hardened across four device rounds to 2026-09-25
(N1–N16), then a field round on 2026-10-06 after several weeks of real use (**N22–N24, N26–N28**),
then **N29** found while filling in the Play declaration itself. The field round changed what the
minutes threshold means: it fires *during* a sitting rather than reporting on the last one, and it
counts the sitting rather than the day. §9.3 was rewritten to match.
**Device checklist run and passed 2026-11-02** against 1.5.3 / 41, with R8 active — four
deferrals closed in one pass, including item 9 (battery), which had no data behind it at all.
**Nothing engineering-side is open. The only thing left on 16.2 is production promotion.**
Q2/Q8 resolved · **Ref:** §9, §9.3a, §9.4a, §1.6 · **Size:** XL — largest single feature in Phase 16

**Why:** The core mechanic of the pivot (§0.1). Redirects time in distracting apps toward reading.

**🚨 Non-negotiable:** Every nudge screen shows a one-tap "Continue to [App] anyway", always visible, never behind a timer or a second tap. §21 calls this a product/legal rule, not a style preference — no future task overrides it without a logged product-owner decision.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

### Still open before this ships

- [x] Device verification at API 36 — **four rounds plus the full checklist, 2026-09-21 to
      2026-11-02.** Detection,
      the nudge screen, the escape hatch, the unlock prompt and the scoped return are all
      confirmed working on hardware. Each round surfaced the next layer of behaviour, which is
      what N1–N16 are.
- [x] **Fix N1–N16** — all sixteen done, 2026-09-21 to 2026-09-25. `:app:compileDebugJavaWithJavac`
      and `assembleDebug` clean, JS syntax clean, en/hi **532 keys each, full parity**.
- [x] **Fix N22–N24, N26–N28** — field round 2026-10-06. `assembleDebug` clean, JS syntax clean,
      en/hi **566 keys each, full parity**. **Device-verified 2026-11-02** via checklist items 12–16.
- [x] **Device checklist (items 1–16) — RUN AND PASSED on device, 2026-11-02.** All sixteen
      items exercised end to end against **1.5.3 / versionCode 41**, after being deferred four
      times. This is also the first device run with **R8 active**, so the obfuscated native
      plugin surface (`FlowReadNudgePlugin`, the accessibility service, the IAP plugin) is
      confirmed working rather than assumed. The items that had never been exercised against any
      build — scoped unlock with two targets (5), cold start (6), **battery (9)**, Hindi (10),
      the Page-mode regression (11) — and all of 12–16 from the field round are now covered.
      **Item 9 finally has data behind it:** the timed in-session check and its ≤6-hour
      `queryEvents` show no measurable idle drain, which was the one risk with no evidence either
      way and the kind Play vitals would have surfaced before a developer did.
      **16.2 has no open engineering or verification work left — only production promotion.**
- [x] **Q9 — nudge copy and tone: signed off 2026-09-25.**
- [x] **Play Console Accessibility API declaration — submitted 2026-10-13** against 1.4.8
      (versionCode 36), with the prominent-disclosure video. Declared **App functionality** only
      and **no** sensitive data collected: the service receives a package name the user chose
      themselves, it never leaves the device, and the §9.6 allowlist deliberately keeps package
      names out of analytics. `isAccessibilityTool` is left unset (i.e. false), which is the
      honest answer — FlowRead is not an assistive tool. **If a future event ever carries a target
      package name, this declaration becomes wrong and has to be amended.**
      Note the form does not live in App content: it is triggered by uploading a build containing
      the service, which is why 35 had to go up before it could be filled in.
- [x] **Privacy policy — rewritten 2026-11-02, now in the repo as `privacy_policy.html`.**
      **The 2026-10-13 entry here was wrong and overstated what was live.** That version did not
      describe the §9.6 pings — it stated *"no analytics of any kind"* and *"no network requests
      except in two specific cases"*, which denied them outright and also omitted Free Books
      downloads. The claim that it would not need re-issuing when the Worker goes live was
      therefore false: the policy contradicted the shipped allowlist rather than merely omitting
      it. The accessibility section was also missing *"cannot read your screen"*, the single
      disclosure the Play declaration rests on.
      The rewrite covers: the accessibility service (what it receives, that screen reading is off
      **in the service's own configuration** so it is not a choice FlowRead could make, that the
      app list is user-chosen, that nothing is stored or transmitted); optional usage access and
      what declining costs; the pings in full (the fixed event list, date-without-time, the
      explicit never-included list, best-effort delivery); all five network cases; on-device OCR;
      launcher-only app listing; and **the subscription** — Google Play as sole processor, only
      yes/no entitlement flags stored locally, no receipts or tokens, cancellation via Play with
      no step in front of it (§1.3).
      **The policy now lives in the repo** so an amendment is a diff rather than archaeology, and
      so the text that shipped with a given build is recoverable. **Published to the hosted URL
      2026-11-16** — that is a manual step and is not done by committing the file, so any future
      amendment needs it done again. **Re-published 2026-11-21**, carrying the amended §8.6 event
      list; the live policy and the two allowlist copies now agree.
- [x] **Play Console Data safety — re-filed as *Optional* 2026-11-21.** The first filing
      (2026-11-02) had to answer *collection is required*, because no opt-out existed. An opt-out
      was built the same day (below), which left the filed form understating the user's control
      and reading badly on a privacy-positioned listing. Now corrected.
- [x] **Analytics opt-out — built 2026-11-02.** `fr_analytics_opt_out`, a toggle in Settings →
      About, checked inside `logEvent()` on every call so it takes effect immediately rather than
      at the next launch. Three properties worth keeping: the storage key is the opt-**out** while
      the control reads as *share*, so absent means opted in and the checkbox still matches the
      user's intent; a localStorage throw is treated as opted **out**, because a consent check is
      the one place failing closed is correct; and it is deliberately **not** routed through
      `updateSetting()`/`AppState`, because `AnalyticsPing` reads localStorage directly and a
      second copy of a consent flag is a way for the two to disagree.
      **Why it was built rather than filed around:** §1.1 calls the pings "opt-out-safe-by-design",
      but that only ever meant *fails silently when offline* — there was no user-facing choice, so
      Data safety had to say collection was required. For an app positioned on §1.4
      privacy-by-architecture, that line is conspicuous on the listing.
      Hindi is **drafted, not signed off** — same standing as the other 16.1/16.3 strings.
- [x] **Data safety, original note — acted on 2026-11-21.** Editing the policy does not touch it;
      it is a separate form. Two triggers now, not one: the subscription, and the pings. Recommended
      declaration: **App activity → App interactions**, *not* linked to identity, *not* used for
      tracking or advertising — filed **now**, while `ENDPOINT = ''` makes it over-declaration,
      because the alternative is a declaration that silently becomes false on a one-character code
      change nobody will connect to a compliance form. Declare **nothing** under financial info:
      Google receives payment data, FlowRead never does.
- [x] **Cloudflare Worker endpoint — deployed and live 2026-11-17.**
      `https://flowread-analytics.flowread-android.workers.dev/e`, account
      `bdf1a1bc473345a64ce54a543fd2ef49`, D1 `flowread-analytics` in **APAC**. `ENDPOINT` is
      filled, so **the app is no longer inert** — the next build sends pings. Emptying that one
      constant is the kill switch.
      Round trip verified end to end on the live endpoint: four valid pings stored, three bad ones
      (unlisted event carrying a package name, a date 7 years off, malformed JSON) stored nothing,
      the OPTIONS preflight answers 204, `/stats` 404s without the token, two read sessions
      aggregated into one row summing correctly, and both `first_time_*` counters read 1. Test rows
      were sent as `platform='web'` and then deleted, so the table is empty and real data starts
      clean.
      **Three things learned doing it, all in `worker/README.md`:** a new account has no
      workers.dev subdomain and the first deploy simply fails without one; the dashboard link
      Wrangler prints for that **404s**, and there is no CLI command, so it was registered over the
      API with the token Wrangler already holds; and TLS on a fresh subdomain takes a minute or two,
      during which `curl` fails with SSL error 35 — that is propagation, not misconfiguration.
      `preview_urls = false` was set: every deployment otherwise gets a second public URL that
      writes to the same database, and nothing needs it.
      Wrangler is a devDependency of `worker/` alone — the app's `package.json` is untouched (§21).
      **Still owed:** move to a custom domain when the domain is bought (a route plus one
      constant; nothing migrates). Data safety was re-filed as *Optional* and the amended privacy
      policy re-published, both 2026-11-21.
      **Design notes on the receiver, written 2026-11-16 and still binding.**
      **D1, not KV, and aggregate-only:** a row is a counter for one
      (day, event, dimensions) tuple, so the store physically cannot hold a sequence of one
      person's actions. That makes the privacy guarantee a property of the storage rather than of
      whoever writes the next query. Numeric meta is summed (`n` + `sum_*`) instead of becoming a
      dimension, which keeps the primary key from exploding on minutes/pages.
      **Four things not to undo:** the client IP is never read, stored or logged, and
      `[observability]` is off for the same reason (a Worker log line carries the IP in its own
      metadata); the event allowlist is enforced *again* server-side, because a client can be
      modified; `/stats` serves a fixed set of named questions behind `STATS_TOKEN` rather than
      arbitrary SQL; and every request answers 204 whether it was stored or dropped, so the
      response cannot be used to probe what the allowlist holds.
- [x] **Phase 1 events — added 2026-11-16, owner-selected.** `read_session_ended`, `book_finished`,
      `book_opened`, `paywall_shown`, `import_completed`, plus `tenure` on `app_opened` and a
      `first` flag. See
      Claude.md §9.6 for why each one is a denominator something already-collected was missing.
      Wiring notes worth keeping, each of which was a way to get the number wrong:
      `read_session_ended` fires from `_flushSessionIfActive()` on the *same* ≥10-word/≥3s
      threshold as the local recorder (so the ping and the dashboard cannot disagree) and reads
      `AppState.readerSource` there, because the back handler resets it one line later and a nudged
      read reported as a chosen one would make the pivot look like it was working when it was not.
      `book_opened` skips `bridgeReturn`, or the §7 round-trip inflates opens. `paywall_shown` is
      logged before `showPaywall()`'s late-price redraw can re-enter it, or a cold start double-counts
      and halves every conversion figure. `import_completed` fires from `saveFileToLibrary()` only
      when the entry is genuinely new and the origin is not `'catalogue'` — a re-open rewrites
      `lastOpened` through the same function, and a Free Books download already has
      `free_book_downloaded`. `book_finished` is gated once per book because §5.2 makes completion
      derived — paging back off the last page un-finishes a book, so an ungated event drifts
      upward on re-crossings; the gate is sticky across Mark unread and re-reads on purpose, and
      the opt-out is checked before it is consumed so opting in later still counts the next
      finish. Both the read-through path and the Mark read button share that gate, so a book read
      to the end and then marked is one event, not two.
- [x] **Privacy policy amended 2026-11-16** for the four events, `tenure`, `first`, the no-IP
      guarantee and the totals-only storage. **Needs publishing to the hosted URL again** — that
      is a manual step and committing the file does not do it.
- [ ] **"How many people have ever shared a card"** — answered without an identifier: the client
      flags a device's *first ever* `stats_shared` (`firstTag`), and `/stats` counts the flagged
      events. Two accepted limits: a reinstall counts as a new sharer, and a first share made
      while opted out is counted at the second instead. **Verify on device** once the endpoint is
      live — the flag is one-shot per install, so a bad first test cannot be repeated without
      clearing `fr_an_first_share`.
- [x] ~~Decide whether the nudge setup belongs in onboarding (Q3)~~ — **resolved 2026-09-25:
      answered inside Task 16.3's design, not ahead of it.** N14's per-choice ask is the interim
      behaviour.

### Device test checklist

1. Each of the three settings pages opens at the right screen; the grant is re-detected on return (handled by an `appStateChange` listener in settings.js). Denying any one degrades with a plain-language explanation.
2. Picker lists installed apps without `QUERY_ALL_PACKAGES`. Selecting a second app shows the paywall while `isSubscriber()` is false.
3. Below threshold: no nudge. Past it: nudge. Daily cap and the 3-dismissal back-off both hold.
4. **Escape hatch visible and working on first paint, every time, including hardware back.** Not waivable.
5. Scoped unlock: reading to threshold opens *that* app only; a second target still nudges on its own counters.
6. Cold start: force-stop FlowRead, open the target app — the nudge must still appear via `fr_pending_nudge`.
7. Engine preference preserved: set RSVP as default, take a nudge, confirm the reader is still RSVP afterwards.
8. Airplane mode: every analytics event fails silently, no user action blocks.
9. Battery: several hours idle, no measurable drain.
10. Hindi: walk the whole flow, no raw key names.
11. Regression: Page mode position round-trip; existing notifications still fire.
12. **N22 — mid-session, navigating.** Threshold 1 min, open a target app, tap around for two
    minutes without leaving. The nudge must arrive *during* the session, with the present-tense
    headline. `adb logcat -s FlowReadNudge` prints every decision either way.
12a. **N26 — the open itself is silent.** With only "After a while in the app" on, opening a target
    app must produce **no** nudge however long you spent in it earlier today, including straight
    after Reset. Settings must show the stretch at ~0 min alongside today's total.
12b. **N27 — both triggers on.** Open, get the open-nudge, escape, reopen within a minute: the
    second open must nudge again. Then stay in and confirm a separate threshold nudge arrives.
13. **N22 — mid-session, sitting still.** Same, but scroll one feed and touch nothing that changes
    a window. The timed check must fire. Then background the app before it is due and confirm
    nothing fires — the foreground check rejecting it is visible in logcat.
14. **N22 — no usage access.** Revoke it: the timed check must never schedule, the opens fallback
    must still work on a new open, and Settings must still say which trigger is in play.
15. **N23 — the credit.** Read past the threshold, take the unlock; the modal names pages, minutes
    and the fresh budget. Settings shows the clock near zero and one nudge refunded, and
    re-crossing the threshold produces another nudge. Then start a read, leave early, and confirm
    the clock is *not* credited.
16. **N24 — midnight.** Set the clock to 23:55, take an unlock, roll past midnight: the
    suppression survives; opens, nudges, dismissals and the credit are all clear.

**Re-test note:** §3.2 warns `UsageStatsManager` behavior shifts between API levels. Since this is built *after* the API 36 bump, test against 36 directly — but re-verify on any future SDK bump.
## Task R8 — DEX optimization / obfuscation (Play Console notice)

**Status:** ✅ Done (1.4.9 / versionCode 37), Play-side figure still unconfirmed.

Obfuscation 1% → 93% locally. Play computes the number itself, so it needs a build on a track to confirm. **Carried into 1.5.x** — every release since is minified.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task 16.3 — Onboarding redesign

**Status:** **Code complete 2026-11-01.** Designed first (as decided 2026-09-25), then built in
the same session once the design was signed off. **Q3 answered inside that design: inline.**
Remaining is a device run and Hindi copy sign-off. · **Ref:** §10 · **Size:** L

**Why:** Onboarding was RSVP-calibration-first, built entirely under the pre-pivot
speed-reading identity. Full-surface redesign, not a copy tweak.

**All steps done.** Extracted into its own view file; habit pitch leads; the nudge is explained
before any ask; ends in Free Books; limitations repositioned rather than removed; every string in
both locales from day one. **§10.2 answered: the ask is inline**, placed after the user names an
app so it reads "when you open Instagram" rather than something abstract, and nothing dead-ends.

**Remaining:**
- [ ] Device run: the accessibility round-trip *from inside onboarding* (screen 3 must re-render
      to `On` when you come back), the notification dialog, the optional usage-access row, and
      how screen 2 looks on a small screen with a long app label.
- [ ] Hindi copy sign-off — this is the screen a new Hindi user judges the app on.

**Files:** NEW `www/js/views/onboarding.js` · `www/js/views/settings.js` (remove onboarding) · `www/js/app.js` · `www/index.html` · `www/js/storage.js` · `www/i18n/*.json` · `www/css/components.css`

*Full history in [Tasks-archive.md](Tasks-archive.md).*

# Block C — Independent features (any order after Block A)

## Task 16.9 — Home screen reorder (friction fix)

**Status:** ✅ Code complete (2026-09-16), shipped in 1.4.7 · **Ref:** §19 · **Size:** S

**Why:** In-progress books sit below the import grid; resuming a read is the most common action and currently requires scrolling past import options.

**Steps**
- [x] `#library-section` moved directly below `</header>`, above `.import-grid` and the Free Books featured card.
- [x] `renderLibrary()` and all re-render call sites still resolve — they re-query `#library-section` each time, and the element only moved within the same template.
- [x] **Empty state fixed.** `.upload-screen` is a flex column with `gap: var(--space-xl)`, so an empty-but-present `#library-section` would have added a second gap under the header on a fresh install. The section now carries `hidden` in the template and `renderLibrary()` toggles `section.hidden` on both paths. No `[hidden]` override exists in the CSS, so the browser default applies.
- [ ] Eyeball spacing/safe-area on a small device, with and without a library.

**Files:** `www/js/views/upload.js` · `www/css/components.css`
**Done when:** Home opens with in-progress books first, both with and without a library, on a real device.

---

## Task 16.7 — Offline-triggered reading notification

**Status:** ✅ **Done — verified on device 2026-09-20** (1.4.7). Q6 copy still needs sign-off. · **Ref:** §11 · **Size:** S–M

**Why:** Going offline is a natural reading moment. Third notification type, connectivity-triggered rather than time-of-day.

**Steps**
- [x] `@capacitor/network@8.0.1` installed (major matches the Capacitor 8 line) and `npx cap sync android` run — 7 plugins now detected. Adds only `ACCESS_NETWORK_STATE` to the merged manifest.
- [x] Listens for the online→offline transition via `networkStatusChange`. Read-only, no other use (§2).
- [x] `NOTIF_OFFLINE = 1003` added alongside 1001 / 1002.
- [x] Reuses `_hasReadToday()`, `_hasPermission()`, `_pick()`, `CHANNEL_ID` and the same `isExactNotification:false` + `allowWhileIdle:true` scheduling shape H3 established.
- [x] Anti-spam, all four rules: 4h throttle (`fr_notif_offline_last`); suppressed when `_hasReadToday()`; suppressed when the app is foregrounded (via `App.getState().isActive`, defaulting to "foreground" so an unknown state suppresses rather than fires); brief blips ignored via a 30s confirm window that re-checks `getStatus()` before firing.
- [x] Only a genuine online→offline **transition** arms the timer — `_wasConnected` prevents repeat offline events from re-arming it.
- [x] Settings toggle `fr_notif_offline` (default on), with the same permission-denial handling as the daily reminder. Turning it off cancels 1003.
- [~] Copy is **Q6 — draft only, needs product-owner sign-off.** Three rotating bodies per locale, deliberately light and non-preachy (§1.6): "No signal? Good time for a few pages." / "Nothing to scroll right now. Your book is still here." / "Offline — a quiet moment to read."
- [x] New keys in `en.json` + `hi.json` (451 keys each, full parity).
- [x] Device-verified 2026-09-20 on 1.4.7 — going offline fires the nudge.

**Honest limitation to document (§1.5):** the connectivity listener only runs while the app process is alive, so this catches going offline with FlowRead backgrounded — not after Android has reclaimed the process. It is a bonus trigger, not a guarantee. Noted in a comment above the implementation.

**Files:** `package.json` · `www/js/features/notifications.js` · `www/js/views/settings.js` (toggle) · `www/i18n/*.json`
**Done when:** Airplane-mode toggling fires at most one notification per throttle window, never when already read today, never in foreground.

---

## Task 16.6 — Share stats feature

**Status:** ✅ **Code complete 2026-09-25.** Verified in a headless Chrome against the real app
CSS — card rendering (English + Hindi), the sheet, the home Share button and the book-completion
milestone all confirmed. **Not yet device-tested and not yet in a release.** · **Ref:** §15 ·
**Size:** M
Prioritized partly as a **distribution** mechanic — the product's current bottleneck is distribution, not retention (§22).

*Full history in [Tasks-archive.md](Tasks-archive.md).*

### Still open before this ships

- [ ] **N25 — the PDF cover on device.** Share a finished PDF and confirm page one actually
      renders, within a sensible wait, and that the cached copy is used on the second share.
- [ ] **Device test.** All verification so far is headless Chrome against the real CSS, which cannot exercise the one genuinely native path: `Filesystem.writeFile` → `getUri` → `Share.share`, the FileProvider grant, and what the receiving app actually does with the PNG. Test at least one chat app, one social app and Gmail.
- [ ] **Q10 — copy/tone sign-off and Hindi**, for the card, the sheet and both milestone prompts. Fold into the same pass as Q9 (nudge copy) — same register, same reviewer.
- [ ] **Q11 — should sharing emit an analytics event?** Not added; see above.
- [ ] Airplane mode: the whole feature is on-device, so it should work offline end to end. Worth confirming, since it is a genuine §1.1 selling point.

**Done when:** Both entry points produce a shareable image through the native sheet on a real device, on-brand, with working toggles.

---

## Task 16.11 — Settings + onboarding text reduction

**Status:** ✅ Code complete 2026-11-02 · **Ref:** §1.5, §16, §17, §21 · **Size:** S–M

**Why:** reported from use — every option on Settings carried a permanent explanatory paragraph,
six of them in the nudge section alone, and onboarding's permission screen opened with 196
characters of prose above three more notes. §1.5 asks for honest limitations, not for every
explanation to be open at once; availability is the requirement, not simultaneity.

**What was built**
- **Inline disclosure (ⓘ).** One short line stays on screen per option; the full text — *the same
  string that used to sit there permanently* — moves behind a tap. Nothing is deleted, so no
  Hindi is lost and the only new translation is the short lines. `infoHint()` in `settings.js`,
  `.settings-hint` / `.settings-info-btn` / `.settings-info-body` in `components.css`.
- **Not a modal, deliberately** (§21 allows one at a time, and Settings has real ones — the app
  picker, the paywall — this must not compete with). The button is a 2px-radius square, not the
  conventional circular badge, because §16 rules out pills.
- **Delegated handler on the view**, not per button: permissions, the reminder note and the mode
  note all re-render their own markup, and a handler bound to a replaced node is a dead control.
- **Applied settings-wide** (nudge, notifications, library, about) **plus onboarding screen 4**,
  rather than to the two surfaces reported, to avoid a half-converted page carrying two patterns.
- **All three permission surfaces now agree** — Settings, onboarding, and `nudge.js`'s prompt
  modal share the short lines, which is what the "should look like one feature" note in
  `onboarding.js` asked for. The long text's single home is the Settings ⓘ.

**Two things kept deliberately visible**
- **A denied or failed reminder permission.** That is the one case the user has to act on, so it
  stays fully expanded; only the healthy note folds away (§1.5).
- **The escape-hatch promise.** Its short line carries the guarantee itself ("every nudge has a
  one-tap way to carry on anyway") and only the no-penalty elaboration folds. §21 makes the
  hatch on the *nudge screen* non-negotiable; that screen is untouched by this task.

**Two stale strings fixed in passing, both factually wrong rather than merely long**
- `settings.nudge.intro` said *"already spent a while in it **today**"* — the day-cumulative model
  §9.3 explicitly reversed on 2026-10-06. Now reads as a sitting.
- `settings.about.privacy` said *"no analytics backend"*, which stopped being true when the
  §9.6 pings shipped — and after the opt-out work it sat directly above a *"Share anonymous
  usage counts"* toggle. Rewritten to describe what actually happens and point at the toggle.

`onboarding.perm.body` (196 chars) is **removed**, not folded: `body_short` carries its substance
and the accessibility specifics belong to the prominent disclosure (§10.2/N29), which is the one
place that text should live.

**i18n:** 599 keys, en/hi parity verified. **Hindi is drafted, not signed off** — 10 short lines
plus the two rewrites, same standing as the other 16.1/16.3 strings (§17).

**Second round, same day — both reported from the device:**

- **The gate status was three lines of prose to say "0 of 2".** It joined up to five full
  sentences, each written to be read on its own. Now one scannable line of counters —
  `Instagram · 0/2 nudges · 12/15 min` — with the full sentences, unchanged, behind the ⓘ.
  The day's total moves into the ⓘ rather than off the screen: §1.5 wants it available, because
  a sitting figure far below the phone's own screen-time number reads as a bug, but it is context
  and does not belong on the glance line. An **exceptional state stays visible** (`daily limit
  reached`, `paused ~4 min`, `stopped until tomorrow`) — that is news, not explanation. The row
  label dropped from *"Today so far"* to *"Today"*, since the line under it now says the rest.
- **`Reset` did not look pressable — and nor did any other inline row button.** The cause is
  that `.settings-inline-btn` is a `.btn-ghost`, which is `background: transparent` **and**
  `border-color: transparent`, so in a settings row it rendered as muted text with no edge.
  Reset, Grant, Change and Restore were all affected; Reset is simply the one next to a label
  that reads like a heading. Fixed by giving inline row actions a face and an edge
  (`--surface-2` / `--border`, accent on press), **scoped to `.settings-inline-btn.btn-ghost`**
  rather than changed on `.btn-ghost`, which modals and onboarding rely on being invisible.

**Device test owed:** the ⓘ expand/collapse on a real touch target, that a hint inside a `<label>`
does not toggle its setting when the ⓘ is tapped, the Hindi line lengths at 400px, and that the
compact status line does not wrap on a narrow screen in Hindi.

---

## Task 16.12 — Page-mode pagination rewrite  ✅ code complete, device run outstanding

**Governed by `Claude.md` §5.1** (written for this work), §9.5, §21 (performance).

**Why.** Page mode's open time scaled with the book and was bad even on short ones. It built a
span for every word in the corpus — four word-tap listeners each — and read `offsetHeight` after
every single `appendChild`, so a forced layout per word. Measured on a desktop: **15k words 1.3s,
60k words 5.2s, 150k words 14.7s**, and a phone is several times slower. This is the defect behind
N7, and it is why §9.5's rule that a nudged read lands in Page mode had been overridden since
2026-09-21 — the pivot's own entry point could not use the engine it specified.

**What changed.**
1. **Slab measurement.** ~3000 words laid out in one `innerHTML` assignment, one forced layout,
   then `offsetTop` read off each word while layout is clean. Same single-flush trick FocusBold
   already used (`focusbold.js:150`), but slab by slab so the book is never all in the document.
2. **Lazy leaves.** Pages are two integers until they enter the prev/current/next window; leaves
   are built on demand and released on an LRU of five. A 150k-word book went from ~150k spans and
   ~600k listeners to ~550 spans and ~2,200 listeners.
3. **Two-phase open.** One slab is measured at the reader's own position and painted; the grid
   for the whole book is measured behind it on a 12ms frame budget. First paint no longer depends
   on book length at all.
4. **Persisted boundaries.** `fr_page_layout_*` in localStorage — integers only, never content —
   keyed by file+font+scale+viewport, LRU-evicted at 10. A later open measures nothing.
5. **Page mode dropped `hasCache()`**, so reader.js no longer shows it a loading card: first paint
   is now inside the window where a card would only flash.

**Measured (desktop Chrome, 412×700 stage, full pass):**

| Book | Before | After | Forced layouts |
|---|---|---|---|
| 15k words | 1,317 ms | **43 ms** | 15,000 → 6 |
| 60k words | 5,165 ms | **171 ms** | 60,000 → 21 |
| 150k words | 14,720 ms | **434 ms** | 150,000 → 51 |

First paint is one slab — **10–60 ms regardless of size** — and a re-open from the persisted grid
is **synchronous, 0 ms**. Page sizes agree with the old algorithm to within 1.2%, erring toward
slightly fewer words per page, so nothing overflows.

**Also fixed while in here:**
- `_switchEngine` never called `hasCache()`, so switching into Focus or Scroll showed the loading
  card even on a warm cache, unlike `renderReader`. They agree now.
- `seekTo()` snapped `_index` to the page start, rounding away intra-page position on a §7 bridge
  round-trip. It keeps the exact word; only `_gotoPage` moves the position.
- `_pageForIndex` was a linear scan over every page; it binary-searches.
- A destroy mid-build threw away all measurement. Boundaries now survive it.
- The nav bar — and with it the §7 bridge button — used to appear only when pagination finished.
  It is up at first paint.

**Honest limitation, by design (§1.5).** Resuming deep into a book that has not been measured
before, the grid on screen starts at the reader's position and so cannot know its own page
numbers. The indicator reads `~274 / ~341` until the background pass lands (sub-second), and the
first/last-page buttons are disabled for that moment rather than jumping somewhere wrong.
Resuming at word 0, or from a persisted grid, is exact immediately.

**Verified:** 40-assertion headless-Chrome harness against the real `page.js`, `storage.js` and
app CSS — grid contiguity (every word covered exactly once, no gaps), the provisional→canonical
swap not moving the reader, LRU bounds, persistence round-trip, mid-build destroy leaving nothing
behind. All pass. Harness is not committed; it is a scratch file.

- [ ] **Device run.** Large book, cold cache: open time, swipe across 20+ pages, word-tap and
      long-press dictionary on a page reached after LRU eviction, a `[Table — Tap to View]`
      placeholder, §7 bridge both ways, rotation + font-scale change, engine round-trip to RSVP
      and back (16.2 checklist item 11), kill-and-reopen (persisted grid), and a nudged read now
      landing in Page mode with the unlock counter still advancing.
- [ ] **Hindi.** Open a Devanagari book in Page mode — pagination and word tap unaffected. No new
      user-facing strings were added, so there are no new i18n keys.

---

## Task 16.13 — Paragraph structure end to end  ✅ code complete, device run outstanding

**Governed by `Claude.md` §6.1** (written for this work), §5.1 rule 4, §17.

**Why.** Reported from use: Page mode "just shows all the text, like with just spaces
between words… no paragraphs, nothing", chapter names included. Confirmed against the real
Gutenberg *Wealth of Nations*: the source has **2,250 paragraphs**, hard-wrapped at 74
characters, and the parser kept 32,415 lines while discarding **all 2,249 paragraph
boundaries**. One line did it — `txt.js` split on blank lines to find paragraphs and then
`.flatMap`ped the blocks straight back into lines. **This was never a Page mode bug**; Page
mode is just the only engine that shows a page of prose at once, so it is where it shows.

**What changed.**
1. **Parsers keep it.** `rawLines[]` carries `paraStart` — exact for TXT (the blank-line
   block) and DOCX (mammoth already emits one paragraph per newline), inferred from
   geometry for PDF, for which `finishLine()` now keeps the line's `x0`/`x1`.
2. **`features/paragraphs.js`** turns `rawLines` into a Set of word indices, memoised per
   file.
3. **Page mode renders it** as a zero-height block plus a 1.5em indent on the first word —
   indent, no blank line, per the owner's choice. Costs no vertical space, so the page
   count barely moves.
4. **One renderer.** `_measureSlab` and `_ensureLeaf` both build their markup from
   `_wordsHtml` now. They were separate code paths that happened to agree; adding paragraph
   markers to both would have doubled the chance of them disagreeing, and when they
   disagree pages overflow. Word-tap binding moved to a second pass (`_bindLeaf`) over the
   spans, matched to words by position.
5. **Layout cache bumped to `v: 2`** — paragraphs move every page boundary, so a v1 grid
   describes a layout that no longer exists.

**Already-imported books.** Only PDFs keep their raw bytes (`saveRawPdf`), so a TXT in the
library is stored as parsed data with its source gone and cannot be re-parsed. Those get an
inferred fallback: a line that stops short of the wrap width **and ends a sentence** ended
its paragraph. Against the real book:

| Rule | Precision | Recall |
|---|---|---|
| previous line is short | 80.7% | 74.6% |
| previous line is short **and ends a sentence** | **94.6%** | **86.9%** |

The sentence-ending half is what carries it. A missed break merges two paragraphs, which is
exactly the old behaviour, so the failure mode degrades to today rather than to something
wrong. The danda `।` is in the sentence-ending set (§17). Free Books can be re-downloaded
for an exact result.

**Follow-up, reported from device: the bottom fifth of the page was blank.** Raising the
nav bar before measuring (below) exposed a double reservation that had been there all along.
`.page-engine-nav` is a normal flex item in the `#view-reader` column and already takes its
own ~65px out of the shell — calm mode only fades it, never removes it from layout — but
`.page-leaf` *also* reserved `96px` of bottom padding for the same bar. Measuring against the
unshrunk shell had been hiding half of it by letting the text run into the reserve. With the
measurement corrected, both reservations applied at once and the dead strip went from 31px
to 96px. The leaf's bottom padding is now an ordinary 24px reading margin, matching the top;
the safe-area inset belongs to the nav bar below, which handles its own.

| | usable height | blank below the text | share of the reader |
|---|---|---|---|
| before any of this | 580px (measured against a stage 65px too tall) | 31px + nav | 13.7% |
| nav-first alone | 515px | 96px + nav | 23.0% |
| **now** | **587px** | **29px + nav** | **13.4%** |

So the page holds ~14% more text than the measurement ever intended, and the only blank left
is the reading margin. 235 words on page one at the default scale.

**Fixed in passing — pages were sized for a stage that does not exist.**
`.page-engine-nav` is an ordinary flex item (`flex-shrink: 0`, no positioning), so putting
it up **shrinks the shell by its own height** — but `_ensureNavBar()` ran in
`_finalizeBuild`, *after* measurement. Every page was therefore measured against a stage
~65px taller than the one it would be rendered into, and the text ran about a line closer to
the nav bar than the 96px reserve intends. The bar now goes up before anything is measured,
which also puts the §7 bridge button on screen from the first frame.

**Page mode is now the default engine** for new installs (`settings.js`), and is listed in
the Default Mode dropdown, **which never offered it** — rsvp/chunk/focus/scroll only, so it
could not be chosen even deliberately. `settings.mode.page` added to `en.json` and
`hi.json` as "Page" (engine names stay Roman, §17). Existing users are untouched: their
`defaultMode` is already written into `fr_settings` and `fr_last_engine` overrides it
regardless — nobody's engine changes under them.

**Verified:** 12-assertion headless harness on a synthetic Gutenberg-shaped book (parser
marks exactly the real paragraphs; the fallback scores 100%/89.7% on it; every opener is
*measurably* indented; no blank line appears; no page spills into the nav-bar strip across
60 page turns; one span per word with the right word in it), the full real *Wealth of
Nations* end to end (**2,247 paragraphs recovered, 384,153 words, 2,924 pages**), a unit
test of the PDF geometry (60/60 on an indented book), and the 40-assertion 16.12 suite still
passing.

- [ ] **Device run.** A TXT from Free Books, a PDF, and a DOCX: paragraphs where they
      belong, indent reads right at both font scales, chapter titles no longer run into the
      prose. A book already in the library from before this build, to see the fallback.
      A Devanagari book for the danda. Page mode arriving as the default on a fresh install.
- [ ] **Re-download one Free Book** already in the library and confirm it comes back with
      exact paragraphs rather than inferred ones.

---

## Task 16.14 — Chapter detection is wrong on every file  ✅ code complete, device run owed

**Reported:** "Index of chapters is not detecting chapters correctly. It always mess up for
any file." Confirmed, and the cause is **the same flatten as 16.13**.

`classify ChapterLine` (`features/chapter-detection.js:23`) opens with
`/^(chapter|part)\s+([a-z0-9ivxlcdm]+)/i` — case-insensitive, **no word boundary and no
requirement that the line be standalone**. So *any wrapped line beginning with the word
"part"* is a chapter. On *Wealth of Nations* it returns **207 chapters where the book has
about 65**, and most of the extras are mid-sentence fragments:

```
rule1 chapter/part   part of the produce of his own labour, which is over and above his own
rule1 chapter/part   part of this superfluity. But if this latter should chance to have nothi
rule3 ALL-CAPS       THAT THE DIVISION OF LABOUR IS
```

Breakdown of the 207: 179 from the chapter/part rule, 24 all-caps, 4 title-case. The
all-caps hits are *fragments of wrapped headings* — the heading was hard-wrapped across
several lines and each piece was judged on its own.

**Why it is worth doing after 16.13 rather than before.** Both symptoms come from headings
being split across `rawLines` and prose fragments being indistinguishable from them. With
`paraStart` the detector can finally ask the right question: a heading is a **standalone
short paragraph**, not a line fragment. That one condition should remove most of the 142
false positives on its own, before touching the regexes.

### What was built (2026-11-16)

`detectChapters(file)` now classifies **paragraphs**, not lines — it takes the file rather
than `rawLines` so it can group through `ParagraphStructure`, the same boundaries Page mode
renders. The index therefore agrees with what is on screen. The classifier is the whole
file, rewritten:

- **A heading is a short, standalone paragraph.** Gates on every rule: starts with a capital
  or a Devanagari letter, opens with a word rather than punctuation, does not end
  mid-clause, and contains no sentence boundary. That last one needed care — a sentence
  boundary is *two or more letters* before the stop, so `Chapter I. The Twin-Verses` is a
  heading while `…his own labour. But if…` is prose. Testing the stop alone rejected every
  `CHAPTER I. TITLE` heading in the corpus.
- **The `chapter|part` rule is anchored**: a heading word followed by an ordinal — a numeral,
  a roman numeral, a spelled-out number (`CHAPTER ONE`), or `the First`. This is the single
  fix for the reported bug. It no longer `return null`s when the ordinal is absent but falls
  through to the later rules, which is what let `CHAPTER ONE PLAYING PILGRIMS` be found.
- **Two length gates, not one.** An anchored heading may run to 250 characters, because
  `CHAPTER V. OF THE REAL AND NOMINAL PRICE OF COMMODITIES, OR OF THEIR PRICE IN LABOUR, AND
  THEIR PRICE IN MONEY.` is unambiguous however long it is, and an 18th-century book is full
  of them. Every rule that merely *guesses* from capitalisation keeps the tight 110-character
  bound, where length is most of what separates a heading from a sentence.
- **Shape-based rules are dropped when the numbered structure dominates** (strong ≥ 5 and
  strong > weak). A book that numbers its chapters does not need the guesses, and they only
  add things that look like headings — an all-caps line inside a story, a name centred under
  a poem. *Little Women* has an in-fiction newspaper whose mastheads are all-caps; they go.
  A book of fairy tales or poems has nothing stronger, so there the guesses are the whole
  index and are kept. This single rule is what separates Grimms (78 tales kept) from Little
  Women (32 mastheads dropped).
- **Contents-page duplicates are dropped** when every earlier copy of a title sits in the
  opening tenth of the book — that is the listing, and the last one is the chapter. A title
  repeating deeper in (the roman numerals across a poetry collection) is left alone.
- `Credits:`/`Language:` label lines and `*** START OF THE PROJECT GUTENBERG EBOOK ***`
  markers are rejected.

### Measured over nine real books

Gutenberg TXT, fetched through the mirror `free-books.js` already defines. "junk" is a
detection that is a piece of prose rather than a heading, counted mechanically.

| book | words | before | junk | after | junk | ~real chapters |
|---|---:|---:|---:|---:|---:|---:|
| dhammapada | 15,247 | 60 | 0 | 38 | 0 | 26 |
| grimms | 104,156 | 140 | 3 | 78 | 0 | 62 |
| little women | 189,143 | 190 | 8 | 55 | 0 | 47 |
| looking backward | 80,897 | 45 | 8 | 33 | 0 | 28 |
| lyrical ballads | 31,468 | 19 | 5 | 68 | 0 | — |
| self help | 142,731 | 41 | 5 | 22 | 0 | 13 |
| tale of two cities | 138,931 | 130 | 2 | 55 | 0 | 45 |
| treasure island | 71,668 | 78 | 1 | 50 | 0 | 34 |
| **wealth of nations** | 384,153 | **207** | **99** | **67** | **0** | **65** |
| **total** | | **910** | **131** | **466** | **0** | |

**Zero prose fragments across all nine books**, and on *Wealth of Nations* — the book the
bug was reported on — **not one `CHAPTER`-opening paragraph is missed**. Counts sit above
the chapter count because books, parts and front matter are indexed too, which is what an
index should do.

**Verification.** A 17-assertion fixture suite covers what Gutenberg TXT cannot: Devanagari
(keyword and keyword-less), DOCX, a heading wrapped across two lines arriving as one entry,
the reported `part of the produce…` regression, output shape, empty input and contents-page
duplicates. The Latin corpus was cross-checked title-for-title against an independent Python
port — nine books, exact match — to confirm the port carried no drift.

**One JS-specific defect the port surfaced:** `\b` in a JavaScript regex is ASCII-only and
never matches against a Devanagari letter, so `/^(अध्याय|भाग)\b/` is dead code. Python's
`\b` is Unicode-aware, which is why the two agreed on every Latin book and silently diverged
on Hindi. It is a lookahead now. **Worth remembering for any future Devanagari regex in this
codebase** (§17).

**Device run owed:** a PDF, a DOCX and a Devanagari book — the three the TXT corpus cannot
reach — plus a tap through the index to confirm each entry lands on its heading.

**No longer deferred behind this:** headings styled as headings inside Page mode shipped the
same day, once the detector was quiet enough to style from — Task 16.15 below.

---

## Task 16.15 — Chapter headings styled as headings in Page mode  ✅ code complete, device run owed

**Asked for** after 16.14 landed, having been deliberately held behind it: styling off a
detector that returned 207 chapters for a 65-chapter book would have put headings in the
middle of paragraphs.

Page mode had no notion of a heading — a chapter title was body text with spaces around it,
which is what made *Wealth of Nations* read as an unbroken slab even after paragraphs came
back.

**How it works.** `AppState.chapters` gives a word index per heading and `_paraStarts` gives
where that paragraph ends, so a heading is a word **range**. `_wordsHtml` wraps that range in
a block — and it is the *same* `_wordsHtml` the measurement pass uses (§5.1 rule 4), so the
vertical space a heading takes is space the pagination has already counted. There is no second
markup path, which is the one thing that would let pages overflow.

Sizes are in `em` so the font-scale setting carries them. Depth 1 (a Book or Part) takes
`--accent`; everything below stays body colour, because four tinted sizes would be louder than
the §16 calm this screen holds. A heading takes neither the paragraph break nor the 1.5em
indent — it is already a block, and a printed book does not indent its headings.

**Two things that needed deciding rather than coding:**

- **A heading may not be stranded at the foot of a page.** A heading alone at the bottom with
  the text it introduces overleaf is worse than no styling at all, so a page that would end
  inside a heading — or on its last word with nothing after it — pulls the whole heading to
  the next page. The pullback only ever moves *backwards*, and never past the start of the
  page being closed: that is what keeps a page from coming out empty and what stops the
  measuring loop from re-pulling the same heading forever.
- **The stored page grid is now v3.** Headings move every page boundary in the book exactly as
  paragraphs did, so a v2 grid describes a layout that no longer exists. Bumping the version
  is not optional housekeeping here — without it the first open after this change restores a
  grid measured for unstyled text.

**Verification.** An 11-assertion headless suite over a 44-chapter, 13,764-word synthetic book
whose body lengths creep by chapter, so headings land at essentially every vertical offset a
page has. It checks that headings render as blocks, are never indented, never produce an empty
wrapper, carry the right depth class, that **no page overflows and no heading is orphaned** —
and that **the pullback actually engaged**, since "no orphans" is otherwise true of a rule that
never fires. The 16.12 and 16.13 suites still pass unchanged (40/40, 13/13), and the real
*Wealth of Nations* paginates to 2,498 pages with 67 chapters.

**Cost of the new work, measured:** one `_headingAt` binary search per word is **6.2ms across
all 384,153 words** of *Wealth of Nations*, and `detectChapters` on that book is **91ms**, once
per file open in `renderReader` rather than per page. Both are well inside §21's 200ms
loading-state threshold and neither is in the swipe path.

**Device run owed:** a long book with real chapters, confirming headings look right at both
font scales, that none sits alone at the foot of a page, and that a Devanagari book's headings
render in Noto Sans Devanagari without clipping the taller glyphs at the larger sizes.

---

## Task 16.16 — Free Books titles use their catalogue cover on the share card  ✅ code complete, device run owed

**Asked for:** "if it is from free library, it should show the cover image in the share card, if
their own document, maybe use default we already using."

The catalogue has carried a `coverImage` URL per book all along — the library screen displays
it — but the share card never saw it. It rendered page one of a PDF, or a typographic cover
from the title's initials. For the **101 TXT titles of 150** there is no page one to render, so
every Gutenberg book shared as initials in a box.

**§15 said "never a fetched image", and that clause is now narrower rather than gone.** The
part that mattered was that the card must work offline — it is drawn when someone finishes a
book, not when they have signal. So the cover is fetched at **download** time, when the device
is online by definition, and stored in the on-disk cache `BookCover` already keeps. By the time
a card is drawn the artwork is a data URL on disk and `get()` finds it before it would think
about rendering a PDF page. **`share-stats.js` was not touched at all** — the artwork arrives
through the cache it already reads, which is why this was a small change rather than a new path
through the card.

`BookCover.cacheRemote(fileId, urls)` does the work: fetch → blob → data URL → decode →
downscale to the existing 640px target → JPEG. Reading the bytes into a data URL first is what
keeps the canvas same-origin, so `toDataURL()` cannot be tainted; pointing an `<img>` at the
remote URL would have failed on exactly the hosts that matter. CORS is not an issue because
`CapacitorHttp` is enabled and patches `fetch` through native HTTP.

**It is self-validating.** Unless the bytes decode into an image, nothing is written and the
cover falls back to whatever it would have been — so an old WebView that cannot read AVIF (the
format several catalogue covers use) shows the typographic cover rather than a gap. It takes
the same mirror order the list already works out for a Gutenberg outage, and it is
fire-and-forget: it never delays opening the book and never surfaces an error, because a
missing cover is not worth a word to the reader (§1.5).

**Precedence:** a catalogue cover wins over page one for a Free Books PDF, but an
already-cached page one is never replaced — that is a cover of the real edition, and
re-fetching on every library visit would be churn in exchange for a thumbnail.

**Backfill.** Books downloaded before this change have no cover and the share card cannot go
and get one. The Free Books screen is the one place the reader is both looking at the catalogue
and online, so it fills the gap there, for the titles they actually downloaded rather than all
150.

**One real bug this surfaced**, caught by the test rather than on device: the re-fetch guard
read only the on-disk flag, which is set after `_writeCache` succeeds. On a device with no
writable Filesystem or a full one, every Free Books visit would have re-fetched every cover it
already held in memory. The guard now also honours the in-memory cover and a per-session
attempted set, so it is correct whether or not the write worked.

**Legal note.** These are the same third-party images the library screen already displays,
cached on the user's own device — §13.2's hosting/linking distinction holds and this is not
re-hosting. If a cover's licence is ever challenged the answer is to drop that `coverImage`
from the catalogue, which costs the placeholder and nothing else.

**Verification.** A 15-assertion headless suite: a cover is fetched, downscaled, stored as JPEG
and decodes; aspect ratio survives; a large cover is capped at 640px and stays well under a
megabyte; **non-image bytes and a 404 are both refused and cache nothing**; the mirror fallback
works; and an existing cover is never re-fetched or replaced.

**Device run owed:** download a Free Books TXT and a PDF, share each, and confirm the real
cover appears — and that an AVIF cover either appears or falls back cleanly on the test device.

---

## Task 16.17 — Reaching the last page in Page mode marks the book read  ✅ code complete, device run owed

**Reported:** "In Page mode, if I am at last page, it is not registering that the book is
completed. I have to get out of the page mode to home page and mark that book read manually."

Confirmed. **Completion is derived, not stored:** `isFileFullyRead()` asks
`loadPosition(id) >= item.wordCount`, and the Mark read button just writes `wordCount` as the
position. So "finished" has to be expressed as a position — which RSVP's `_handleEnd` has
always done by saving `_words.length`. Page mode had no equivalent, so the last page saved the
last page's `startIndex` and the book stayed unread forever.

Turning to the last page now saves `_words.length`, the same number RSVP writes. Three things
it had to respect, and they are what took the thought rather than the code:

- **`_index` stays the honest word the reader is on**, because the §7 bridge reads it. The end
  is a *floor* every save is lifted to, not a value forced into `_index`. All three save sites
  in the engine now go through one `_savePos()`, so the floor cannot be undone by whichever of
  pause / seek / turn happens to fire last — which it would have been, since `pause()` ran on
  the way out and wrote the raw `_index`.
- **It has to be the last page of the *book*, not of the grid.** During the background pass
  `_pages` covers one slab and its final entry is nowhere near the end (§5.1 rule 3), so the
  check is gated on `_pagesExact`. Ungated, a long book would be declared finished a few pages
  in. A reader who reaches the end while the grid is still estimating is re-checked the moment
  it becomes exact.
- **Turning away clears the floor**, so the position is the position again (§21).

**The consequence to know about:** a book un-marks itself if the reader pages back from the
end. That is not a workaround, it is forced — completion and position are the same number, so
they cannot be made to disagree. It is also exactly what already happens if you seek backwards
after finishing in RSVP, and Mark read is still there for anyone who wants it to stick. Fixing
it properly means storing completion as its own field, which is a larger change to
`isFileFullyRead` and every caller; **not done, and worth doing if this annoys anyone.**

A fresh open never marks a book, even resuming on the last page — only a deliberate turn
counts, so opening a book does not silently move it to Read. The cost: a book whose whole text
fits on one page can never be completed by reading it, because there is no page to turn. Mark
read covers that.

A toast confirms it (`reader.page.finished`, both languages, §17) so the reader can see it
registered rather than having to go and check.

**Verification.** A 15-assertion headless suite over a 22-page book: not marked on open; marked
on reaching the last page with exactly one toast; survives `pause()` and `destroy()`; paging
back restores the real position and un-marks; returning re-marks without a second toast for the
same page; and reopening resumes on the last page, still marked, with no toast.

**Device run owed:** read to the end of a real book in Page mode and confirm the home screen
moves it to Read without leaving the reader, and that a finished book reopens on its last page.

---

---

## Task 16.24 — Rotating feature-discovery tips  ✅ code complete, device run + Hindi owed

**Asked for (owner, 2026-11-20):** tell the user about features in the nudge — bring your own
PDF, how the dictionary works, the bridge when the last book is a PDF — "and we keep rotating
all such features which we are unable to show anywhere."

The diagnosis is right: onboarding ends in the Free Books library by design (§10.1), so a user
can read for weeks without learning that their own PDFs open, that a long-press looks a word up,
or that a PDF can be read against its real pages. The nudge is the one screen a target user sees
repeatedly.

**Two surfaces, and the one place it deliberately does not go.** Not on the nudge screen itself:
that screen has two actions that are deliberate peers, and a third thing to read — worse, to tap
— makes the escape hatch one of three, which is §9.1's failure mode. So: a line in the **nudge
unlock modal**, where the threshold is already met and the user has just succeeded, and a
**one-line strip on home**, directly above the import grid, which is what most of the tips point
at.

The strip is not a card. `#nudge-setup-prompt` is a card because it is a pending decision; a tip
built the same way sits there looking like an unanswered to-do, which is the §1.6 nagging. A
single `--surface-2` row with a `×` that retires that tip, suppressed while the setup card is
showing and until the library has a book in it.

**What governs which tip:**

| | |
|---|---|
| Relevance | `when()` per tip — import disappears once a non-catalogue book is in the library, bridge needs the last book to be a PDF, scan needs Pro |
| Cap | 3 shows, acted on or not |
| Retire on action | `TipsFeature.markDone()`, called from `dictionary.js` and `bridge.js` — not from the strip |
| Rotation | round-robin from a stored cursor, one tip per calendar day on home, the same one all day |
| Tappable | home only, and the tap does the thing; inert text in the unlock modal |
| Truncation | none, anywhere — both surfaces wrap (owner, 2026-11-20) |

13 tips in `en.json` and `hi.json` (§17). **The import tip names PDF, not DOCX/TXT**, and the
scan tip is gated on Pro: DOCX, TXT and Scan are Pro (§4), and a tip for something the user
cannot do is an advert, which §4 rules out.

**That rule found a real bug, and it is fixed.** `DictionaryFeature.showDictionaryModal()` gated
the lookup on `AppState.isPro` and sent every free user to a paywall, while §4 has listed the
dictionary under the free tier since the pivot's pricing was settled. It had been shipping
unnoticed because nothing in the UI advertised the feature to the users it was withheld from.
**The gate was the bug, not the table** (owner, 2026-11-20): `_showProGate` is gone, the tip
carries no Pro gate, and the limitations copy no longer says "Pro tier dictionary" in either
language (§1.5). The online-lookup fallback that gate offered is still reachable from the
dictionary modal's own button and from the word-tap setting, so nothing was lost with it.

**No analytics event.** `tip_shown` was considered and deliberately not added to §9.6's
allowlist — it is closed so a caller cannot quietly widen collection, and retirement-on-action
already shows in `import_completed` / `book_opened`. Owner's call to revisit.

**Verification.** A 22-assertion headless suite over the selection logic: both surfaces are
exposed; the day's home pick is sticky and counted once rather than per render; a dismissed tip
is retired and no replacement arrives the same day; no tip exceeds three shows across 80
simulated days while the rotation still reaches most of the pool and never repeats on
consecutive days; the pool exhausts rather than looping; the import tip appears when every book
came from the catalogue and vanishes when one did not; bridge is withheld when the last book is a
TXT; scan is withheld from a free user and offered to Pro while **the dictionary tip reaches both
tiers**; `markDone` retires a tip for good; tappable tips expose a callable `go()`; a tip missing
from the active locale is skipped rather than rendered as its key name; a gate that throws takes
out its own tip rather than the pool; and the unlock pick never repeats the day's home tip.

**Device run owed:**
- The strip at Hindi line lengths on a narrow screen — it now wraps, so check two and three
  lines look deliberate rather than broken, and that the `×` divider spans the taller row.
- A tap that actually opens the file picker, and the `×`.
- The unlock-modal line under a real credit sentence: that it does not crowd the two buttons, and
  that a long Hindi tip wrapping does not push them off a short screen.
- **A free account looking a word up** — the Pro gate is gone, so confirm the definition modal
  opens and the 82k dictionary loads without a purchase.

---

---

## Task 16.25 — Paywall placement  ✅ code complete, device run + Hindi owed

**Asked for (owner, 2026-11-20):** "We want to place it the time it need… We do not shy away from
showing off pro benefits, but not do it unnecessarily and certainly not nagging."

**The audit.** Eight placements existed, all routing to the one `showPaywall()` modal with a
`source`: `url-reader`, `docx-import`, `txt-import`, `dashboard`, `image-scan`, `scanned-pdf`,
`share`, `nudge-apps`. **Every one of them was reactive** — fired by bumping into a wall. Four
things came out of that, all shipped on this branch.

**1. There was no way to decide to pay.** Nothing in Settings, home or the dashboard offered an
upgrade; Settings had Restore purchases, which to someone who has never bought reads as a dead
end. So a user who had read four books and wanted to pay could not find the paywall without
triggering a feature they did not want — and §1.3's "prominently offered and genuinely
purchasable" cannot hold when the only route is an accident. Added as **one button at the top of
Settings, only for a user who has not paid** — *Unlock the full power of FlowRead* —
`source: 'settings'`. Not on home, not a banner.

It first shipped with a heading, a benefits line and a price note. **Cut to the button alone on
the owner's call the same day:** all three repeat what the paywall modal says one tap later, on a
screen that is already too long. The keeper is in §24 — a purchase entry point names itself and
gets out of the way; the pitch belongs in the paywall, once.

**2. Locked font and theme chips did nothing when tapped.** They were rendered `disabled` with a
🔒, so a tap on the exact thing the user wanted was a silent failure (§1.5) *and* the
best-timed paywall in the app thrown away. Now tappable, still refuse to apply the setting, and
open the paywall — `source: 'font'` / `'theme'`. The `:disabled` CSS went with it, or a tappable
chip would still show a not-allowed cursor.

**3. The device-sync sheet's "DOCX and TXT require Pro" was inert text** under a list of the
user's own files that would not open. Now a button with a quiet CTA — `source: 'device-sync'` —
and it closes the sheet first, since §21 allows one modal at a time.

**4. The dashboard answered a tap with a modal**, so nobody ever saw what they would be buying.
`renderDashboard({ locked })` now opens the real screen with the user's **own** KPI figures and
one card where the charts would be, naming the four things Pro adds. Nothing is fabricated — a
preview with invented numbers is the silent lie §1.5 forbids, so the tiles are real and the
withheld parts are *named* rather than blurred. `paywall_shown` fires on the card's button, not
on arrival, so the event keeps meaning "was offered a price". `reader.js`'s back-path call passes
`{ locked: !AppState.isPro }` too — reachable by a lapsed subscriber who opened a book from the
dashboard while it was still unlocked.

**Where a paywall deliberately does not go**, and this is the half of the audit worth keeping:
the nudge screen and its unlock modal (§9.1 — the escape hatch may never share a screen with a
price), book completion and streak milestones (§15's share prompt owns that moment, and §22 says
distribution beats monetisation here), the Free Books catalogue (§4 gives it away), and reading
itself. `Claude.md` §24 records all of it.

**Verification.** A 16-assertion headless render of both dashboard states: a free user gets the
KPI grid with real figures, the lock card and the share button, and **no** WPM chart, heatmap,
completion-by-type or library grid; a Pro user gets all four and no lock card; a free user with no
sessions at all still renders rather than throwing. Both locales symmetric at 649 keys.

**Device run owed:**
- Settings as a free user: the Unlock section is there, and **absent** once anything is bought.
- Tap a locked theme and a locked font chip — paywall opens, and the theme does *not* change
  underneath it.
- The dashboard preview on a real account with real history: that the KPI numbers are right and
  the lock card reads as part of the screen rather than an ad.
- The sync sheet note, which needs a device with a non-PDF in a scanned folder.
- Hindi on all four — the Settings body line and `dashboard.locked.*` are the long ones.

---

---

## Task 16.26 — Debug flag: simulate the free tier  ✅ code complete, device run owed

**Why.** §24's free-tier surfaces were untestable on the owner's device: the account owns
`pro_lifetime`, `refreshEntitlements()` asks Play every launch, and a one-time purchase is owned
forever — so clearing app storage re-granted Pro within a second of boot. Desktop browser, a
second Google account, and refunding the order were all ruled out by the owner.

**Settings → Debug → Simulate the free tier.** Every gate (`hasProAccess`, `hasLifetime`,
`hasSubscription`, `hasOcrAccess`) answers free while it is on; toggling re-derives the gate and
redraws Settings, so the §24 Unlock section appears and the appearance chips re-lock in place.

**It cannot ship, and that is structural rather than procedural.** `window.Capacitor.DEBUG` is
injected by Capacitor from `FLAG_DEBUGGABLE` before the page loads, so the section cannot render
in a release build; `debugForcedFree()` checks the build before the key, so a stray
`fr_debug_force_free` is inert in production; and Play refuses a debuggable upload anyway.
**No native change was needed** — the value was already there, which also avoided the
`git add -f` trap on `android/`.

**It can only withhold, never grant** — which is why it is "simulate free" and not "simulate
pro". A granting toggle would be an unlock vector; the developer's real purchase supplies the
other half of the matrix. The worst case if it ever escaped is a paying user whose features are
hidden, which is visible and reversible.

`Claude.md` §25 carries the release check the owner asked for, plus the reasoning for why the
check is the backstop and not the mechanism — §3's missed deadline is the precedent for not
trusting a checklist alone. §21's stop-and-ask list now points at it.

**Verification.** A 16-assertion headless suite over the accessors: with the flag on, all four
gates read free (including OCR for an `ocr_vision` owner) and the `AppState` flags mirror it; with
it off, real entitlements are untouched; in a simulated release build the flag is inert, the
setter writes nothing, and `isDebugBuild()`/`debugForcedFree()` are both false; and a user who
owns nothing stays free either way, so the flag can never grant.

**Device run owed:** install the debug variant (Android Studio ▶ installs `debug` by default —
check the Build Variants panel), confirm the Debug section is present, toggle it and walk the four
§24 surfaces, then toggle back and confirm Pro returns without a restart.

---

## Task 16.30 — Engine order: Page first  ✅ code complete, device run owed

**Why.** RSVP leading the row is a leftover from the pre-pivot identity (§0.1), when speed reading
*was* the product. 16.13 made Page mode the default engine and §9.5 sends every nudged read there,
so the first tab is now the one thing a reader is least likely to want first. Page moves to the
front and the rest shift; nothing else about the engines changes.

**Two sites, both listing Page last:**
- `www/js/views/reader.js:71–75` — the `.engine-tab` buttons.
- `www/js/views/settings.js:349–353` — the default-mode `<select>`.

**Seven stale pre-pivot fallbacks, not the one originally flagged.** `settings.js:73` has
`defaultMode: 'page'`, so every `|| 'rsvp'` downstream contradicts the shipped default and only
fires when settings are missing entirely — a fresh install mid-boot, or a corrupt settings blob.
All now read `page`:
- `reader.js:32` — the saved-engine chain
- `reader.js:131` — `_engineMap[...] || RSVPEngine` → `PageEngine`
- `reader.js:733` — the engine the cancel button returns to
- `app.js:58` — boot
- `share-handler.js:147` — a URL shared in from another app
- `state.js:19`, `state.js:23` — `currentEngine` / `lastReaderEngine` initial values

Fixing one of seven would have been worse than fixing none: they are the same defect, and the
remaining six would each have been found again separately.

**The position check cleared.** Every dispatch is by `dataset.engine`, `qsa('.engine-tab')` is only
ever iterated (no index access anywhere), `.engine-tab` is `flex: 1` so all five share width
equally and the row cannot overflow, and `fr_last_engine` / §9.5's `forceEngine` work by name. No
other file references engine order. Engine names stay Roman in both locales (§17), so no i18n
change.

**Device run owed:** open a book and confirm Page is the leftmost tab and is the active one;
switch to RSVP, leave, reopen, and confirm it resumes in RSVP (the reorder must not disturb
`fr_last_engine`); check Settings' default-mode dropdown lists Page first with the right option
selected.

---

## Task 16.31 — Saved words, and the dictionary's real defect  ✅ merged to master 2026-11-20

The investment phase taken at its cheapest point first. Every word looked up is kept, grouped by
the book it was met in, on a Words screen with its count on a home row. Chosen ahead of highlights
because it needed no gesture decision, no text selection and no new storage model — and because it
works in RSVP and Chunk, where there is nothing on screen to select.

**The dictionary was never missing vocabulary.** Reported as "missing a lot of words, even simple
ones"; the asset holds **82,559 entries**, essentially all of WordNet's lemma space. `lookupWord()`
did an exact key match, so every *inflected* form missed — `books`, `went`, `houses`, `walked`,
`children`, `cities`, `women`, `taught` all reported nothing while `book`, `go` and `child` sat in
the file. Ten of eighteen ordinary words tested. `features/morphology.js` is WordNet's own answer
(Morphy): the word as given, then an irregular table, then suffix rules, first dictionary hit wins.
The same 46-word sample goes 36 → 43; the three that still miss are `the`, `of` and `and`, which
WordNet has no entry for at all.

**Found in testing, and silent:** with the `-es` rule ahead of the bare `-s`, `castes` resolved to
`cast`, `notes` to `not` and `rates` to `rat` — each returning a real definition for the wrong word.
One letter before two. See `Claude.md` §26.2.

**Also fixed:** a Devanagari long-press produced no modal, no message and no response at all, while
§22's tip was telling Hindi readers the feature existed. It now names the limitation and still
offers Google.

**Removed:** the dead `engines/highlight.js` — a 130-line "Guided Highlighting Engine" never loaded
by `index.html` and referenced nowhere, plus its 29 lines of CSS.

---

## Task 16.29 — Highlights: the investment phase  ✅ merged to master 2026-11-20

Built 2026-11-20, two device passes, merged the same day. `Claude.md` §26.3 holds the rules;
`docs/Design-notes.md` §26 holds the reasoning. The four open decisions this entry used to list
were all closed:

1. **The gesture — tap the first word, tap the last.** Native selection is not used. The conflict
   is three-way, not the two-way one first assumed: `user-select: none` is global on `body`,
   `word-tap.js` owns long-press, and **Page mode's horizontal drag is the page turn**, in the
   default engine where every nudged read lands. The §6 Normal view is canvas with no text layer,
   so there is nothing there to select at all.
2. **Highlights, no notes** (owner) — which removes the text input and the keyboard from the
   reader. The data model keeps room for a note field without showing one. §1.5 is satisfied
   without a second model to explain: **in RSVP and Chunk the same button marks the sentence the
   reader is on**, bounded by the punctuation those engines already pause on.
3. **Storage — one `localStorage` key per book**, so a reader with forty books does not parse
   thirty-nine to draw one page. A highlight is **two word indices**, which is what carries it
   across a page turn mid-highlight, §4.1 rule 3's renumber, a font-scale change and a different
   screen. The stored text beside them is a cache for the card and the lists; if the two ever
   disagree, the indices win. **They survive a delete and re-import of the same book** (owner) —
   `generateFileId()` is content-derived, so they return by themselves.
4. **Notifications — not used.** A highlight is the one thing here that gives a notification
   something true and specific to say, which is exactly how it becomes nagging. §10's discipline
   applies if it is ever revisited.

**Three defects testing caught before the first device pass:** Page's capture listener died with
its shell and had to be cleared in `_createShell`; the promised Undo was only a `showToast()`,
which carries no action, until the bar grew a second state; and the share card's quote budget had
to charge for the book title, or a long one pushed the attribution off the card entirely.

**Device pass 1 — three findings.** The index panel's highlights section was an uncapped flex item,
and a flex item will not shrink below its content, so the search field and the whole chapter index
were pushed past the panel's bottom edge where nothing could reach them. The library count went
onto the two *row* render paths and neither *card* path, so it was invisible to exactly the users
who have Pro. And the owner **reversed "no global highlights screen"**: there is one, grouped by
book, and tapping a quote opens that book at that word through a new `startIndex` on
`resumeFromLibrary` that must beat the completed-book reset to word zero.

**Device pass 2 — the button.** U+25AE read as a pipe or a stop button, and the tip copy already
said "tap the highlighter". Unicode has none, so it is drawn — inline SVG, the approach
`_searchGlyph()` already uses. Added `tip.highlights_screen`, because the existing tip teaches the
gesture and has no destination, so nothing revealed the new screen.

**Still owed: Hindi sign-off on 38 keys** across this branch — not 21, which counted only the
later batches and forgot the saved-words, dictionary and debug strings. All 38 are present in both
files, so nothing renders raw today; what is owed is a read of the drafted Hindi, not a repair.

**Caught while listing them:** `highlights.empty.body` told the reader to "tap the ▮ button", in
both languages, and the icon had just stopped being that character. Copy names the control, never
the glyph.

---

## Task 16.28 — Share moments  ✅ code complete, device run + Hindi owed

**Three reports, three separate causes.**

**1. "Too many choices."** The sheet rendered up to **7 hero radios** (`finished.slice(0, 5)` plus
streak plus words) **and 4 checkboxes** — eleven controls to post one image, asking the user to
re-decide what §15 already ranks. It now opens on the composed card with the best hero chosen and
two supporting lines ticked, behind a single **"Change what's on it"** that removes itself once
used. Book heroes capped 5 → 2. A new user sees 3 rows when expanded, someone with real history 6.

**2. "I get the share prompt the next time I open the app."** Two causes.
- `checkMilestones()` is called from `renderUpload()` alone, and a book opened from the **Free
  Books library** returns to *that* screen — so the celebration queued until the user next landed
  on home, i.e. their next launch. **It reproduced on catalogue books and worked correctly on
  imported ones**, which is why it looked arbitrary. Both off-home return paths now check.
- More fundamentally the prompt was in the wrong place. All five engines already mark completion
  (`_handleEnd()` saves `_words.length`; Page mode's `_noteEndReached()` sets the floor), so the
  four playback engines ask *there* now — the end is proven. Page mode gets a tappable offer at the
  foot of the last page instead, per the owner: arriving is not reading, and the time that page
  takes is unknowable. `Claude.md` §15 carries the rule.

**3. Recaps.** Three windows — last 7 days, last 30 days, **this year**. Gated on substance (a
finished book, 3+ days, or an hour), which drops all three for a two-day-old install and keeps them
for anyone with a history. At most two offered, and
**deduped on the figures, not the rendered text**: early on every window holds the same reading, so
a thin-data user was shown "1,200 words in the last 7 days" and "1,200 words this year", one card
with two captions. Books-finished-in-window is inferred from the last session on a finished book,
since §5.2 makes completion a position and there is no finish event to stamp — a re-read moves it,
which is noted in the code rather than papered over.

**4-0. The collage was unreachable, and the editor could not be closed.** Both reported from use
after the first cut.
- Multi-cover only existed on a *recap* hero, and the all-time "4 books finished" figure was a
  supporting line with no hero — so a reader who finished four books saw the sentence in small grey
  type and could only make the card about one of them. There is now an all-time `finished` hero
  with the collage, available the moment two books are done. **One hero per book count, narrowest
  window winning**: my first dedupe kept display order and so dropped "Finished 4 books in the last
  7 days" in favour of "Finished 4 books with FlowRead", which is the weaker sentence — the window
  is the better claim when the counts tie.
- `hero.bookList` is normalised to the top level, because `_coversFor`/`_coverPool` were reaching
  into `hero.recap` and would have broken on the new hero.
- The "Change what's on it" toggle hid itself on open, leaving no way back to the card — and on a
  phone the open editor pushes the preview off screen, which is precisely when collapsing is
  wanted. Two states now, never removed.

**4a. Coverless books, and who actually has them.** The owner's correction: every catalogue entry
has a `coverImage` — **150 of 150, including all 127 TXT titles** — cached at download, so only a
self-imported DOCX or TXT lacks artwork. The comments justifying the collage fallback with "two
thirds of the catalogue is TXT" were repeating §15's pre-catalogue-cover framing and are corrected.
A multi-book card now **prefers books with artwork and drops the rest**, which was asked for as a
toggle and built as a rule: nobody would switch such a toggle *on*, so it was a defect with a
workaround attached. None with artwork → a clean text card. Single-book heroes keep their initials.

**4b. The cover picker, and the bug that paid for it.** `drawCard` drops the supporting lines in
collage mode while `_renderExtras` went on offering them — a §1.5 silent failure introduced two
commits earlier on this branch. That slot was dead in exactly the mode where a picker is wanted, so
the picker replaces it and costs no new group of controls; as a third group it would have been the
"too many choices" problem again. A fifth tick drops the longest-standing choice, visibly, rather
than being ignored or greyed.

**4. Covers for a multi-book card.** One book keeps the existing panel; two or three get a fan in
the same column; four or more get a collage — headline above a row of four tiles, supporting lines
dropped. Capped at four because the 616px band cannot hold two rows at a size where the covers are
recognisable, and gated on at least two real cover images because a grid of typographic initials is
not a collage. All of a card's covers now resolve in parallel against one absolute deadline;
sequentially, four 4-second races would hang the share button for sixteen seconds.

**5. The share text had no link.** `share.sheet.text` named the app and never said where to get it,
so every card reaching a non-user left them nowhere to go — in a feature §15 prioritised for reach,
in a product §22 calls distribution-bound. The Play URL is appended in code, not in the string, so
no translation can drop it. Tagline and share text reworded to first person, which invites a
question where a slogan does not. **The Hindi was drafted with a masculine verb** ("कर रहा हूँ") and
rewritten verbless — it is a sentence a stranger reads *about its author*, so it must not assume one.

**A §17 bug fixed on the way in:** all five engines called `showToast('Finished!')` with a
hardcoded English string, so a Hindi reader got English at the most significant moment the app has.
Now `t('reader.finished')`, and it only fires when the share offer does not.

**Verification.** Two headless harnesses. A recording canvas stub draws all seven cover layouts
and asserts every tile lands inside the panel and clear of the footer rule — **this is what caught
both geometry bugs**: the collage overflowing its band by 384px, and contained artwork shrinking its
own tile so a mixed collage came out with three tile widths and ragged gaps. And one over
`collectStats`/`_heroOptions`/`_extraOptions` across two
profiles (four finished books with sessions spread over 800 days; a two-day-old install) in both
locales. It caught the figure-dedupe problem above, and confirms window arithmetic (a session 800
days old is outside "this year", one 200 days old is inside), recap extras drawing from the same
window rather than lifetime totals, and the hero counts collapsing correctly on thin data.

**Device run owed:**
1. Finish a book in **RSVP** — the prompt must appear at the end of playback, not on the next launch.
2. Finish a book in **Page mode** — no modal; a "Finished it? Share it" line at the foot of the last
   page. Turn back a page and it goes; turn forward again and it returns.
3. Finish a **Free Books** book and back out to the library — the prompt must arrive there, which is
   the exact case that was broken.
4. Open the share sheet — one card, one "Change what's on it", two buttons. Expand it, then
   **collapse it again** and confirm the card is fully visible.
5. Finish four short books and share from home — the sheet must offer a single multi-book hero with
   four covers, phrased as the tightest window that holds them.
6. Pick a recap hero and confirm the supporting lines are window figures, not lifetime ones.
7. Hindi, narrow screen: the recap hero sentences are the longest strings on the card, and
   `.page-finish-share` is a single line with `text-overflow: ellipsis` — check it is not clipped.
8. **Import a DOCX or TXT of your own, finish it, and check the recap card** — that is the only
   way to get a coverless book now, and the drop-the-coverless rule is what needs seeing.
9. Finish 2, then 4 books and share each recap — the fan and then the collage. **Look at a collage
   on a device with a mix of PDF and TXT books**, which is where the tile frames and the
   two-real-images fallback actually get judged.
10. Share to one real app and confirm the Play link arrives with the image, and that the recipient's
   app shows both rather than silently dropping the text.

**Hindi owed:** 44 new strings drafted, same standing as 16.1/16.3/16.27.

---

## Task 16.27 — Variable reward on the unlock  ✅ code complete, device run + Hindi owed

**Why.** The unlock modal is the one moment the whole pivot aims at — the user was on their way
into Instagram and read instead — and it said the same two sentences every time. The nudge *screen*
already rotates six subtitles; the reward surface, which is where reinforcement actually has to
land, was a fixed string.

**`features/celebration.js`** (new) owns the pools, the counters and the tier decision; `nudge.js`
still draws the modal, as it does the §23 tip line. Wired into `index.html` after `tips.js`.

**Three things the modal gained:**
- **Rotating copy** — 8 titles and 8 plain-language benefit lines, plus a small DM Mono **receipt**
  carrying every figure (`4 pages · 6 min read · 15 min before I say anything`). The first cut put
  the figures in the sentence across five variants, and the owner read it straight away as "the
  same thing every time" — correctly: the numbers *are* the shape of that sentence, so rotating the
  words around them changes nothing perceptible. §9.2 wants the reset visible, not headlined. The
  `nudge.unlock.body_credit.*` keys are gone; `nudge.unlock.earned.1–8` and
  `nudge.unlock.receipt.one/.other` replace them, and §9.2's quoted example in `Claude.md` was
  amended to match before the code changed.
- **No pool repeats its previous pick** — random with the last choice excluded, remembered in
  storage. One time in eight is often enough to be noticed when a repeat is the exact complaint,
  and consecutive unlocks are usually separate sessions, so an in-memory guard would miss.
- **A measured count line, rotating across three phrasings** — *"that's 4 times this week you've
  picked the book first."* Withheld at one, where it reads as a system message, and on a milestone,
  whose headline makes a larger version of the same point.
- **A milestone tier** — 1/5/10/25/50/100/250 reads and day runs of 3/7/14/30, each granted once
  ever, carrying the only animation this feature draws.

**The design is variable *magnitude*** and `Claude.md` §26 is the authority on why. The short
version: rotating copy alone is a skin, and a user calibrates to a uniformly-sized reward inside a
week however many skins it has.

**Counters are derived, never stored beside the data.** `fr_nudge_reads` is an append-only list of
dates (capped at 400); total, week and day run are computed from it — the `computeStreak()`
discipline, and for the same reason. The week is **Monday-to-today**, because the copy says "this
week" and a rolling seven days makes that false six days out of seven. `NudgeGate`'s own counters
could not be reused: they are per-day and wipe at local midnight by design (§9.3).

**A bug found on the way in, fixed:** `.nudge-unlock-tip` in `components.css` was missing its
closing brace (from `cce6525`, 16.24), so CSS error recovery swallowed the whole
`.dashboard-locked-list` rule — 16.25's dashboard preview list has been shipping unstyled on this
branch. Braces now balance across the file.

**Verification.** A headless harness over `forUnlock()` against both locales: 12 consecutive
unlocks show the tier sequence (milestone at 1, 5, 10, quiet between), the variant cursor rotating
bloom → sweep → ring, and the count line incrementing; a backfilled two-day history confirms the
day-run milestone fires at 3 and that the count milestone it outranks is left unspent rather than
lost. **This caught a real defect:** the body pool collapsed to a single variant, because its keys
are pluralised (`.2.one`/`.2.other`) and the existence probe tested the bare stem — silently, and
in both locales. `_pool()` now takes the probe suffix. en/hi key sets verified identical (679 each).

**Device run owed:**
1. Complete a nudge-read on a fresh install — first unlock must be the `total.1` milestone, with
   the bloom variant and the accent headline.
2. Complete three more in a day — quiet tier, a different title each time, count line reading 2, 3, 4.
3. Reach 5 — milestone with the **sweep** variant (the cursor advances only on milestones).
4. Check the animation reads as calm at §16's intent, on a real panel rather than a desktop monitor.
5. Read four quiet unlocks in a row and confirm the modal does not read as repetitive — that is
   the whole point of the task, and the only judge is a person seeing it at the real cadence.
6. Switch to Hindi and repeat 1–2 on a narrow screen — the Devanagari lines are longer and the
   count line sits between the body and the tip, so it is the row most likely to crowd.
7. Turn on system "Remove animations" and confirm a milestone still reads as one (headline + colour,
   no motion).

**Hindi owed:** 28 new strings drafted rather than left as key names, same standing as 16.1/16.3 —
`i18n.js` has no English fallback, so a missing key renders the raw key to a Hindi user. Owner
replacements welcome.

---

## Task 16.8 — Home screen widget (Android only)

**Status:** **Deferred (owner, 2026-11-03)** — revisit once the app has traction. Unblocked and ready; Q7 needed to finish · **Ref:** §12 · **Size:** L

Not blocked by anything and not a dependency of anything. Deferred because it is polish for an app with an existing user base, and 16.4's drops close §4's revenue gap instead.

**Steps**
- [ ] Briefly evaluate classic `AppWidgetProvider`/`RemoteViews` vs. Jetpack Glance (Q7). **Default to classic** — consistent with the existing Java, no-Compose native plugin style. Flag if the evaluation says otherwise; don't force it.
- [ ] `FlowReadWidgetProvider.java`: show the most recent in-progress book — title + simple progress indication, legible at widget scale.
- [ ] **Event-driven data flow** (§21): `widget-bridge.js` pushes the current book to native storage on every position save. **Never polled.** The widget process runs outside the WebView and cannot read app state directly.
- [ ] Deep link: tapping opens *that book* at its last saved position in the last-used engine — not the app home screen. Needs an intent-extra so `app.js` can detect "cold start from widget with fileId X" and route straight to the reader.
- [ ] Widget styling per §16. New i18n keys both languages.
- [ ] Android only — no iOS equivalent planned (§22).

**Files:** NEW `FlowReadWidgetProvider.java` · NEW `www/js/features/widget-bridge.js` · `www/js/storage.js` (`savePosition` hook) · `www/js/app.js` (cold-start routing) · `AndroidManifest.xml` · new widget layout XML + `appwidget-provider` XML

**Done when:** The widget shows the right book, updates on position save without polling, and deep-links to the correct position from a cold start.

---

## Task 16.4 — Free-books catalogue growth + monthly curated drops

**Status:** **Done — all four phases shipped, and the monthly drops are live** (owner,
2026-12-01). Q4 resolved 2026-11-03; A 2026-11-03, B 2026-11-16, **C and D shipped to production in
1.5.9/1.5.10** and the monthly cadence has started running. · **Ref:** §4, §13, §13.2 · **Size:** M

> **⚠️ This task did *not* close §4's subscription gap, which was its stated purpose.** The
> 2026-11-24 decision moved the drops to **both** paid tiers, so the subscription gained nothing
> exclusive by their shipping and ₹2,999 now dominates ₹999/yr outright. The gap is open and needs a
> recurring exclusive that is not this task. See §4 and §13.

**Why (as scoped; superseded by the 2026-11-24 tier decision):** The drops were to be the
recurring value justifying the subscription tier existing at all (§1.3), closing §4's accepted gap
when they shipped. They now come with either paid tier, so they are a *product* win and not a
*subscription* one. The catalogue growth (Phase B) is separate and
is for *free* users.

### The constraint that shapes the whole task

§4 grants the free tier the **full catalog**. So the 3 monthly books **can never be 3 of the
bundled 88 moved behind the paywall** — that takes books away from free users, which is the one
thing §4's "genuinely generous" clause rules out. **A drop is net-new content.** Catalogue growth
and drops are therefore two different jobs with different audiences, different sources and
different files, and must not be merged:

| | Phase B — catalogue growth | Phase D — monthly drops |
|---|---|---|
| Audience | everyone, free, forever | subscribers only |
| Source | gutenberg.org links, **not re-hosted** | owner-authored, WP-hosted files |
| Lives in | bundled `www/data/free-books.json` | remote `catalog.json` |
| Cadence | one-time batches | 3/month, rotating |

### Q4's answers (owner, 2026-11-03)

- **3 books per month**, rotating, not cumulative.
- **`catalog.json` lives on a public GitHub repo**, hand-edited, read over its raw URL. **Book
  files (`.txt`/`.pdf`) go in the WP media library** — WordPress rejects `.json` uploads but takes
  `.txt` and `.pdf` without complaint, so each tool does the thing it is good at. Workflow:
  upload book to WP → copy the media URL → paste it into the JSON on GitHub. **No app release for
  a monthly drop, ever** — that was the owner's requirement and it is what the design is for.
- **The existing 23 off-site books do not move.** The self-hosting phase in
  `screenshots-and-books-plan.md` is cancelled — not to be confused with Phase B below, which is
  the Gutenberg batch and reuses the letter.
- **No per-book provenance field**, anywhere (§13.2 records the cost).

**`CapacitorHttp` is enabled in `capacitor.config.json`**, which routes `fetch` through native and
bypasses CORS entirely. That is why the Gutenberg downloads work today, and it means **the GitHub
raw URL needs no CORS header**. This was the one thing that could have made the hand-edited-JSON
plan impossible. Verified 2026-11-03.

### Phases

**A — Foundations. ✅ done 2026-11-03.**
- [x] `Claude.md` §13.2 written (see the resolved finding above).
- [x] The 6 missing category labels fixed — `poetry`, `history_politics`, `science_fiction`,
      `drama`, `essays`, `strategy` rendered as **raw slugs** on the filter chips in both
      languages, because `_categoryLabel()` mapped 6 of the catalogue's 12 categories. Had to land
      before Phase B, which adds more categories and so more slugs.
- ~~Add `provenance`/`drop` fields to the 88~~ — **dropped (owner):** the bundled 88 are fixed
  links to other people's servers and nothing about them is changing. Retrofitting a field onto
  data that does not need it.
- ~~Make `_loadCatalog()` merge-capable~~ — **moved to Phase C**, where it belongs; it was one
  change split into two for no reason.

**B — Gutenberg batch (free users, ships alone, no backend). ✅ done 2026-11-16.**
- [x] One-time script — `scripts/build-gutenberg-batch.mjs`, **force-added**, since `.gitignore`
      ignores `scripts/` wholesale. **Source is Gutenberg's own `pg_catalog.csv.gz` feed, not
      Gutendex**, which this task named: gutendex.com resolves to Cloudflare but times out, so it
      is not a dependency worth having when the publisher serves the same data directly. §13.2
      position is unchanged — public domain, linked and not re-hosted.
- [x] **88 → 150, curated.** The 62 titles are **hand-written in the script** as
      title/author/category/slug; it resolves, verifies and measures them but never picks a book.
      Weighted to fill the thin genres rather than chase popularity, per the owner's "healthy
      combination of each genre": **science_fiction 2→12, drama 1→8, essays 1→7, strategy 1→5,
      biography_history 4→10, constitution_law 2→4**, against only **+3 classics** on an existing
      38. Indian titles added wherever a genre had one (Tagore's *The Post Office*, Naidu's *The
      Golden Threshold*, the *Bhagavad-Gita* as *The Song Celestial*).
- [x] **UTF-8 verified at build time** with a `fatal: true` decoder, per book, against the exact
      URL that ships. All 62 pass.
- [x] No new categories, so no new i18n keys — the batch deliberately uses only the existing 12,
      all of which have `_categoryLabel()` entries and en/hi keys (re-checked).

**Three things the batch had to be taught, each of which had produced a wrong entry:**
- **Prefer a "— Complete" edition.** Gutenberg splits long works into numbered volumes that sort
  *before* the collected edition, so lowest-id handed the reader volume 1 of Montaigne's 19 and
  called it his *Essays*. Where no complete edition exists (Tocqueville is two volumes and
  nothing else) the volume is kept and **the title says so** — *Democracy in America — Volume 1*,
  §1.5.
- **The feed's author field is cataloguing apparatus**, not a name: `H. G. (Herbert George)
  Wells`, `552 BCE-480 BCE Confucius`, and *The Narrative of Sojourner Truth* credited to its
  amanuensis. Dates (BCE forms included) and expanded initials are stripped, and a per-book
  override exists for the rest.
- **Titles carry subtitles** after a colon, a semicolon or a line break. Cut, because a card has
  one line — but a `— Volume N` tail is kept deliberately: that is not decoration.

**Verified:** 150 entries, no duplicate `id` or `sourceUrl`, all 62 cover URLs return 200, and
every one of the 127 `txt` entries (the new and the original 65) carries a header marker
`_stripGutenberg()` actually matches — its regex allows `THE PROJECT GUTENBERG` but not `THIS`,
which older texts use. **Not yet exercised in the app** — the library view has not been opened
against the grown file on device or in a browser.

**C — Remote catalogue. Code complete and device-verified 2026-11-24.**
- [x] **Privacy policy amended and published** 2026-11-24, verified against the live host. It also
      closed the six-week gap described above. The IP exception is stated once for every outbound
      request rather than per bullet, because the Gutenberg downloads always had the same property
      and three bullets claimed "no data about you is sent".
- [x] `_loadCatalog()` reads bundled + remote, dedupes on `id`, remote wins. The bundled file stays
      in the app **forever as the offline floor** (§1.1) — a fresh install with no internet still
      has a library. The remote file only ever *adds*.
- [x] **Cache-bust the request** (`?v=<timestamp>`, plus `cache: 'no-store'`).
- [x] **Fail silently to the bundled 150** on any error — invalid JSON, no network, timeout, a
      file over 512 KB, a shape that is not `{books: []}`.
- [x] **The remote fetch is never in the paint path**, which the task did not ask for and the
      design needs. The library paints from the bundled file plus the last fetch's cache
      (`fr_remote_catalog`, localStorage, no network), and the refresh runs behind it, re-rendering
      **the grid only** if the file actually changed. An awaited fetch would put a spinner on a
      screen that already has 150 books, and a dead network would hold it there. It also makes the
      8s timeout non-load-bearing, which matters because `CapacitorHttp` routes fetch through
      native and may ignore an `AbortSignal`. Cost, accepted: a book added while the library is
      shut appears on the *next* open rather than this one.
- [x] **The grid and the chip row re-render; the rest of the screen does not.** This first said
      grid-only was *complete*, on the reasoning that all twelve categories are already represented
      in the bundled 150, so a remote addition could only land in a chip already on screen. That
      reasoning died with expandable categories below — a declared category is a chip that was not
      there a moment ago — so `_rebuildCatChips()` runs on refresh too, falling back to **all** if
      the active filter disappears. A full `render()` is still refused: it would clear the search
      box and scroll position under a reader mid-browse.
- [x] **Every entry is re-validated on the way in, and again on the way out of the cache** — the
      rules can tighten in a later build while an older build's cache survives. `_cleanEntry()`
      checks every field the card, filters, sort and download path read, so none of them has to,
      and it copies only known fields rather than passing the object through.
- [x] **One category list, not two.** `_CATEGORY_KEYS` feeds the label lookup, and the validator
      reads it out of the source. Two lists is what put raw slugs on six chips in Phase A. The
      loader drops an entry whose category is neither built in nor declared, rather than drawing
      its slug. **"A category cannot be introduced remotely" was the rule here and is no longer**
      — it made every new genre an app release, which defeats the point of a remote catalogue.
      See expandable categories below.
- [x] **`https` is required for `sourceUrl`,** and a non-https `coverImage` is ignored while the
      entry survives. The remote file is hand-edited on a public repo and its strings reach
      `innerHTML`; the existing card markup escapes them, and this closes the URL half.

**The validator — `scripts/catalog/validate.mjs` (force-added).** Phase C's accepted cost was that
*the owner* gets no feedback either: the app's silence is right for the reader and useless for
whoever made the typo. This is that feedback, and it runs before the commit rather than after the
release.
- **It has no opinion of its own.** The category list is read out of `free-books.js`, the labels out
  of en.json and hi.json, and the structural rules are the ones `_cleanEntry()` applies at runtime.
  The two therefore cannot drift, which is the Phase A failure in its general form.
- **It names a line and a column for a JSON syntax error** — "Unexpected token }" on one line of
  4,000 is not a location, and the trailing comma is the single likeliest failure.
- **It retries the Gutenberg mirror the app retries.** Found while testing: gutenberg.org was
  answering a site-wide 503, and the first run declared a perfectly good entry broken. With 127
  entries on that host, a maintenance window would condemn the whole catalogue and train the owner
  to ignore the tool — **a validator nobody believes is worse than none.** A URL is wrong only if
  both hosts refuse it, and the fallback is reported once rather than per URL.
- **Errors are what a reader would hit; warnings are cosmetic.** A 404 `sourceUrl` is an error, a
  404 cover is a warning. Missing covers and lengths are aggregated into one line each — reported
  per entry, twenty of them buried the real errors, which is this script's own failure mode
  reproduced in its output.
- **Two checks that exist because the data model is unforgiving:** a remote `id` matching a bundled
  one with a *different* `sourceUrl` is an error, not a warning — identity is the URL, so it
  orphans every saved position — and **nothing may disappear from `books[]`**, compared against
  the published file (or any baseline via `--published`).
- Also checks Phase D's `dropMonth` / `dropChoices` already, since they cost nothing to validate
  and will be hand-edited monthly.
- **Verified by running it:** the trailing comma, the unknown category, `epub`, a non-https URL, a
  duplicate id, a re-pointed bundled id, a missing field, the malformed `dropMonth`, a repeated and
  an unresolvable `dropChoices` entry, and a deletion from `books[]` — each fires and exits
  non-zero. A good file passes through the mirror during a live Gutenberg outage.
- The loader's own `_cleanEntry`, `_cleanList` and `_merge` were exercised separately (20 cases:
  remote-wins-in-place, order stability, the 500 cap, a bad entry not taking the list with it).

**Expandable categories — built 2026-11-24 (owner).** The twelve were hard-coded, so every new
genre was an app release and the remote catalogue could add books but not shelves. `catalog.json`
now declares its own: `categories: { slug: { en, hi } }`, validated before the books that use them.
- **`en` required, `hi` optional with an English fallback.** The owner's objection was that a book's
  language has nothing to do with its category, which is right — but the *label* is a UI string, so
  a Hindi UI would grow an English chip. Requiring both would block an edit over a translation;
  falling back states the real trade and the validator warns.
- **The twelve cannot be shadowed** — a declared `classics` is ignored so the app's own translated
  label wins. Slugs are `[a-z][a-z0-9_]{1,31}`, capped at 24; `self-help` with a hyphen is rejected
  loudly rather than silently ignored, which is how the first test entry was lost.
- **A declared category with no surviving book is left off the row**, or the chip filters to "no
  books found" — a dead control (§1.5).
- **This retires the "grid-only re-render is complete" claim above.** That rested on all twelve
  being on screen already; a declared category is a chip that was not. The row is rebuilt on
  refresh, and the active filter falls back to "all" if its category disappeared.
- **A label now reaches `innerHTML` from a public repo, so it is escaped.** The chip markup never
  escaped it because `t()` was the only source — the exact shape of bug that appears when a
  string's origin changes and its handling does not. The row is also built in one place now instead
  of twice.
- Verified: 39 loader cases and the validator's new checks — bad slug, missing `en`, shadowed
  builtin, unused declaration, undeclared category on a book, missing `hi` as a warning.

**Also corrected: the `?v=` cache-buster does not work.** `raw.githubusercontent` normalises the
query string away — same ETag, `x-cache: HIT`, with and without it. Measured after three device
launches inside the window read a stale body and dropped the entry it described, which is what
"the book never showed up" turned out to be. The comment claiming the buster prevented exactly
that frustration was false; it now states the real behaviour. **An edit takes up to five minutes to
reach a device and nothing in the client can shorten it** — the rule is human: after editing, wait
five minutes before concluding anything.

**Device-verified 2026-11-24 — and what three failed runs actually were.** On device
(SM-S711B, debug build over USB): fetch `200`, 905 bytes, both entries kept, the remotely declared
`epics` category accepted, merged to **152 books with 2 marked as arrivals**. The loader works end
to end, and a category reached the app without a release.

Three runs before that showed nothing, and **the cause was the CDN each time, not the code**:

- `raw.githubusercontent.com` serves `max-age=300` **and normalises the query string away**, so the
  `?v=<timestamp>` buster does nothing against it. The code comment claiming otherwise was wrong
  and has been rewritten. **The rule is human: wait five minutes after editing the remote file.**
- Worse, the wait is **per edge node**. A `curl` from the dev machine returned the new file while
  the phone, on a different POP holding its own copy, was still being served the old one for
  minutes afterwards. **Verifying a publish from the dev machine does not prove the device can see
  it** — only the device does.
- That is also why this was misdiagnosed twice: first as a bad `category` value in the test entry,
  then — after a search of the library for both the new and the old fixture came back empty —
  confidently as *not* a caching problem at all. Both wrong. The deciding evidence was temporary
  `console.log` instrumentation in `_fetchRemote`/`_refreshRemote`, since **every failure on that
  path is swallowed by design** (§1.1's silent fallback), which is right for users and leaves
  nothing to debug with. Instrumentation added, read, and removed in the same session.

**`CapacitorHttp` does not route GET through native.** It rewrites the URL to
`https://localhost/_capacitor_http_interceptor_?u=…` and uses the ordinary WebView fetch; only
non-GET goes through `nativePromise`. So the Phase C note above — that the 8s timeout is
non-load-bearing because native "may ignore an `AbortSignal`" — holds for the wrong reason on this
path: the GET keeps the WebView's own `AbortSignal` handling. The conclusion is unchanged; the
fetch stays out of the paint path.

**The chip row was still in catalogue order** — `_uniqueCategories()` walked the books array, and
the bundled file begins with the promo-era social-justice block, so the grid opened on classics
while the filter row still led with SOCIAL JUSTICE. It now sorts by `_CATEGORY_ORDER`, so the row
and the grid answer to one array. Found on device; it is exactly the kind of thing the global
ordering was meant to remove and the unit tests could not see.

**One global ordering — 2026-11-24 (owner).** The region-aware sort was promo-era weighting: an
India locale scored `social_justice`, `constitution_law` and every Hindi title first, so the
library's **first ten cards were nine caste titles**. Replaced with a single `_CATEGORY_ORDER` array
for everyone. Both locales now open on classics (Tagore's *The Home and the World* leads, which the
order arrived at rather than was told to).
- **Region decides one thing now, and it is language rather than subject:** outside India, Hindi
  titles sort after English — 141 of 150 are English and that tab defaults to English anyway —
  while inside India they are mixed in, since the tab defaults to All.
- **Nothing is ranked down on subject either.** The old non-India branch put `social_justice` and
  `constitution_law` 10th and 11th of twelve, which was the same editorial thumb pressing the other
  way. They sit mid-table.
- **Mid-table by category is not mid-table by position**, and that is worth knowing before anyone
  calls it a bug: `classics` alone is 41 of the 150, so the first social-justice card is **#89**.
  The chip keeps them one tap away, and the array is the single lever if they should come sooner.
- A remotely-declared category (§12) is not in the array and sorts after everything named in it.

**Still open in C:** the local editor form, and a device run — the fallback path needs a deliberate
test, since an empty remote file and a missing one are indistinguishable from a passing one.

**Placement decided 2026-11-24 (owner), and §23 amended for it.** The drops live in the Free Books
screen, in their own labelled section above the catalogue. Free users see the real cards **muted
with a `Plus` tag**; tapping one opens the paywall with `source: 'book-drop'`. Subscribers see the
same section with a `New` tag, sorted first.

- **§23 forbade a paywall in the Free Books library in writing**, with "the drops are unbuilt" as
  its stated reason — a reason that expires when they ship. Amended rather than quietly
  contradicted, and scoped to *that section only*: a drop card may never be mixed into the
  catalogue grid, or §4's "the **entire** library" stops being true on the one screen that proves
  it.
- **No standing banner.** §23's own words are "not a banner, nothing that follows them". The locked
  cards are reactive — the user navigated there and tapped — where a banner on every visit is the
  advert §4 rules out. The benefit line is the section heading instead, which is copy and cannot
  become wallpaper.
- **Two corrections to the brief, both of which would have shipped wrong:**
  1. **The tag must read `Plus`, not `Pro`.** §4 gives `pro_lifetime` everything *today* and
     explicitly **not** future drops, so a lifetime owner is "Pro" and still cannot claim one — a
     `Pro` tag would promise ₹2,999 customers the single thing their tier excludes, on the screen
     where they would go to collect it. Same reason the gate is `isSubscriber`, not `isPro`.
  2. **The benefit line may not name a count.** "One of 3" was the sketch, but the mechanic is
     ten-choose-one (§4) and a launch month with nothing carried genuinely offers three — so any
     fixed number is wrong in some month, and a translated one cannot be fixed without a release
     (§1.5, §17). Derive from `dropChoices.length` or omit the figure.
- **Still owed before this can be built:** Hindi copy for the section heading, the `Plus` tag, the
  benefit line and the claim confirm; and the `drop_claimed` decision below.

**Owner decisions 2026-11-24 — the three that unblocked Phase D.**
1. **Three books a month, not ten.** Ten only ever worked by carrying titles forward from
   `books[]`; three fresh is the same ~36 §12.1 licence checks a year and makes "one of three" a
   figure the app can state without holding a pool. §3 amended. The benefit line still derives from
   `dropChoices.length` rather than hardcoding `3` — a short month must not print a wrong number.
2. **A claimed book survives a lapsed subscription.** It is on the device and offline-readable the
   moment it downloads (§1.1); revoking it means deleting a book mid-read, which §1.3 forbids.
   Lapsing stops the *next* claim. The copy may say the book is theirs to keep.
3. **`drop_claimed` is added to §8.6, and a `category` dimension with it** — the owner also wants
   to see which *kinds* of free book get read, so `category` joins `free_book_downloaded` and
   `book_opened`. **This moves §1.1's line** and the contract was amended to say so rather than be
   quietly contradicted: before it, a ping could say *that* someone read, never *what*. Three
   limits keep §1.4 intact — absent (not blank) on a self-imported book, a catalogue slug only,
   and a real column in `DIMS`/`schema.sql` so it cannot carry free text.

**Owed together, or the published policy becomes false (§8.6, and this is the step that silently
did not happen before):** `analytics-ping.js` ALLOWED · the Worker's `ALLOWED` + `DIMS` ·
`schema.sql`'s new column · `privacy_policy.html`, re-published **and verified against the live
host**. Batched with the Phase D build so there is one policy publish, not two, and published
before the build that sends the new dimension is uploaded.

**Drop copy — drafted by Claude 2026-11-24, owner to sign off (§16).** Keys under `freebooks.drops.`:

| Key | English | Hindi |
|---|---|---|
| `heading` | This month's picks | इस महीने की किताबें |
| `tag_plus` | Plus | Plus |
| `tag_new` | New | नया |
| `benefit_free` | Choose one book every month with FlowRead Plus — yours to keep. | FlowRead Plus के साथ हर महीने एक किताब चुनें — हमेशा के लिए आपकी। |
| `benefit_sub` | Choose one of {count} this month. It stays yours. | इस महीने {count} में से एक चुनें। वह हमेशा आपकी रहेगी। |
| `claim` | Claim this book | यह किताब लें |
| `confirm` | Claim "{title}"? You get one book this month. | क्या "{title}" लेनी है? इस महीने आपको एक किताब मिलती है। |
| `claimed` | Claimed | ली गई |
| `spent` | You've claimed this month's book. | इस महीने की किताब आप ले चुके हैं। |

**Plus stays Roman in both**, as RSVP/PDF/OCR do (§16) — it is a product name. `New` is an ordinary
word and is translated. Both benefit lines now say the book is kept, which decision 2 licenses.

**D — Monthly drops. Mechanic revised 2026-11-24: a choice of one from three, subscribers only.**

**Built 2026-11-24.** The section renders above the 150 and outside their grid (§23).

**Gate reversed the same day (owner): the drops come with *either* paid tier.** Built first as
subscriber-only, which is what §3 said. The owner's reasoning is cash — lifetime is what funds the
project now, so it must be the better-looking purchase, and the offer is expected to narrow later.
Four code consequences, and one rule that is not code:
- `AppState.isSubscriber` → `AppState.isPro` at every gate in the section.
- The locked tag cannot say `Plus` any more, since Plus is no longer what unlocks it. It says
  `Pro`, and §12's rule that it must *never* say `Pro` inverted with the gate it was reasoning
  about. `freebooks.drops.tag_plus` was replaced by `tag_locked` rather than re-worded, so no
  string survives saying a thing the product no longer does.
- **The lifetime-owner paywall branch was removed again, hours after being added.** It existed
  because a lifetime owner tapping a locked drop was offered the lifetime row, preselected — the
  one product that could not unlock what they tapped. The gate change deletes that case entirely:
  a lifetime owner never reaches that paywall. Noted in §12 so it comes back if the drops are ever
  narrowed to subscribers again.
- `paywall.plan.sub_extra` is back to its original wording. It said the tiers unlock the same
  things, which was false for exactly as long as the drops were exclusive, and is true again.
- **Not code: existing lifetime owners are grandfathered permanently.** "Changing the offer later"
  may only narrow it for new buyers — withdrawing the drops from someone who already bought
  lifetime degrades what they paid for, which §1.3 forbids. Recorded in §3 because it binds a
  future pricing change, and the decision that created it will be long out of view by then.

**The cost, stated rather than discovered later:** the drops were the one line separating the
tiers, so the subscription now has no exclusive at all and ₹2,999 dominates ₹999/yr outright.
§3's "accepted gap" is total rather than partial until a recurring exclusive exists.

- **`drop: true` lives on the entry, not on `dropChoices` membership.** The two answer different
  questions: `drop` says a book is never part of the free 150, `dropChoices` says which drop books
  are on offer this month. Derived from the month's list alone, last month's titles would fall into
  the free grid the moment the month rolled over — §3's one paid differentiator giving itself away
  on a timer. `_cleanDrop` therefore refuses a choice that names an unflagged book, which is also
  what stops a hand-edit on a public repo pulling any of the free 150 behind the paywall. Covered
  by a test, because it is the failure that would be invisible and expensive.
- **A partial drop is never shown** — `_cleanDrop` returns the whole month or null. Half a section
  is a subscriber counting two cards and wondering where the third went.
- **The claim is in Capacitor Preferences, not localStorage** (§20). It is downstream of purchase
  state and is what the subscription actually bought this month; in localStorage a routine "clear
  site data" would hand back a spent claim. Stored as `month:bookId`, so a claim from an older
  month simply does not match and the rollover needs no migration or cleanup.
- **The claim is written before the download, not after.** A download can fail or be interrupted;
  the claim is the entitlement, and the card must come back as theirs either way with the ordinary
  re-download path to retry.
- **It confirms inline, in the benefit line, not in a modal** — §20 allows one modal and this
  screen already opens one for the paywall. The benefit line is also the only full-width space the
  section owns, so the title fits without truncation.
- **The section hides itself while a search or filter is active.** It is not part of what is being
  filtered, and left pinned above a search for something else it reads as a result.
- **`_dropCardHtml` builds on `_cardHtml`** rather than restating it: these are real catalogue
  entries and must look like them (§23 rule 2). Only the wrapper class, the tag and the action
  differ. Muting is opacity on the cover and info — the card stays fully tappable, because a muted
  card that does nothing is the silent failure rule 1 exists to stop.
- **Three public-domain titles are published as November's drop** (Aesop, More, Aristotle), each
  net-new. The first three chosen were already in the bundled 150 and **the validator caught it** —
  a drop must be net-new or the library shows one book twice, sharing a position.

**Analytics, four files in step (§8.6).** `drop_claimed` in both allowlists; `category` in
`ALLOWED_META`, the Worker's `DIMS`, and `schema.sql`. Two things found while wiring it: the client
would have **silently stripped** `category` for want of an `ALLOWED_META` entry, and `_clean` sent
an empty string as a blank dimension — now dropped, so §1.4's "absent, not blank" is true at the
seam rather than by the caller's good manners. The category rides on the library entry, written at
download, so `book_opened` needs no catalogue load and a self-imported file has nothing to report.

**`worker/migrations/001_add_category.sql` rebuilds the table**, because `category` joins the
PRIMARY KEY and SQLite cannot alter one. **Not yet run, and the Worker is not yet deployed** — the
live Worker has the old code, ignores the new dimension, and is unaffected by the app build. Both
are owed before 1.5.8 is uploaded, in this order: policy (**done, published and verified
2026-11-24**) → D1 migration → Worker deploy → Play upload.


**What changed and why.** Q4 answered "3 books per month, rotating". The owner's revision is that
a subscriber is shown **ten curated books each month and claims one of them**. Free users get
**nothing new** — they already have the whole 150-book catalogue (§4), and the drops stay the one
thing the subscription buys. Choosing is the point: a book someone picked is a book they meant to
read, where three handed over is a list.

- [ ] `catalog.json` gains **`dropMonth`** (e.g. `"2026-12"`), **`dropChoices`** (ten ids) and
      nothing else. The ten are ordinary `books[]` entries; `dropChoices` only names them.
- [ ] **`dropMonth` is the authority on what month it is — never the device clock.** The claim key
      is `fr_drop_claim_<dropMonth>`. Three things fall out of that and all three matter: rotation
      becomes purely an owner edit, with no scheduler and no calendar in the file; the device clock
      is irrelevant, so there is no clock-change exploit and no timezone edge; and being late with
      an edit breaks nothing — last month's set stays claimable, which is strictly better than a
      month with no drop.
- [ ] **The ten need not all be new.** `books[]` is never pruned, so a month's ten can be the three
      newly added plus seven carried from earlier months that this subscriber did not claim. That
      holds curation at Q4's **three new books a month** instead of ten, which is the difference
      between 36 and 120 sourced-and-licence-checked books a year (§13.2) and is the thing most
      likely to kill this task if got wrong.
- [ ] **A failed download must not burn the claim.** Write the claim only after the parse-and-save
      succeeds. One flaky connection otherwise costs a paying subscriber their month, silently
      (§1.5).
- [ ] **The claim is irreversible, so it has to be informed.** One confirm step naming the book,
      in plain language, before it is spent. Springing "that was your one pick" afterwards is the
      dark pattern §1.3 rules out; the confirm is not friction, it is the honesty.
- [ ] **Never unpublish a hosted file, and never delete from `books[]`.** A claimed book survives
      rotation because it is already on the device, but its library entry still resolves the URL
      for covers and any re-download.
- [ ] Gate on `AppState.isSubscriber` (16.1), **not** `isPro` — drops are the one thing §4 makes
      subscription-only, and `isPro` is true for lifetime owners since the 2026-11-01 decision.
- [ ] Reuses the existing download path wholesale: `_getSavedFileId`/`_setSavedFileId`, the
      pdf/txt branch, `_keepCover`, `free_book_downloaded`.
- [ ] **Decision owed — a `drop_claimed` event.** Adding to §9.6's allowlist is a product decision.
      Without it there is no way to tell whether subscribers claim at all, which is the single
      number that says whether this mechanic works.
- [ ] i18n both languages from day one (§17).

~~`drops` is a **flat array of 3 ids** in `catalog.json`~~ — superseded by the above.
- [ ] **Never delete an entry from `books[]`** — only ever edit `drops`. A book that vanishes while
      someone has it downloaded leaves the id-lookup paths with nothing to resolve. The file grows
      3/month; 36 a year is nothing.
- [ ] Gate on `AppState.isSubscriber` (16.1), **not** `isPro` — the drops are the one thing §4
      makes subscription-only, and `isPro` is now true for lifetime owners too (see the 2026-11-01
      decision).
- [ ] **Rotation controls visibility, never a downloaded file.** A subscriber who downloads
      December's book keeps it in January and forever; rotation only stops showing the card.
      Deleting it would be indefensible. Same for a **lapsed subscription** — keeps what was
      downloaded, loses future drops. The paywall copy must say so.
- [ ] **Non-subscribers see drop cards locked, not hidden**, with a Plus badge that opens the
      paywall. Hidden means nobody learns the subscription has recurring value, which is §4's
      month-two cancellation problem restated.
- [ ] New i18n keys both languages.

### UI placement — decided 2026-11-03, needs owner confirmation on one half

- **A "This month" shelf pinned to the top of the Free Books section** is the canonical home for
  drops. Always present, above the language tabs.
- **On home, a card only when the `drops` list has changed, only for subscribers, dismissing
  itself once tapped.** Not a standing card: 16.9 deliberately reordered home to put in-progress
  books first, and a permanent card pushes reading back down.
- **Free users get no home card.** A monthly home-screen card advertising something they cannot
  have is an upsell on the main screen — close enough to §4's rejected "in-app advertising" and
  §1.3's dark-pattern line that the locked shelf inside the library is the honest version. A user
  who opened the library is already looking for books. ⚠️ **Owner has not confirmed this half.**

### ✅ Resolved finding — a Gutenberg outage took most of the library with it

**Found on device 2026-11-16, hours after Phase B landed:** no Gutenberg cover rendered anywhere
in the library, and downloads failed with *"Check your connection and try again."* Neither was
caused by the batch. **`www.gutenberg.org` was returning a site-wide `503` maintenance page**,
while Gutenberg's own mirrors answered `200` from the same machine at the same moment. The
pre-existing 65 Gutenberg books were just as broken as the 62 new ones; the only covers still
showing were the 23 off-site entries, which is exactly the split that was reported.

**Phase B made an existing concentration worse and that is the real finding** — the catalogue went
from 65 of 88 on one host (74%) to **127 of 150 (85%)**. An outage there is not a degraded
library, it is most of the free product at once, on an app whose free catalogue is its main draw.

**Two fixes, built and device-verified the same day (owner: "mirror retry will be automatic"):**

- **Automatic mirror retry.** Any failed request to `www.gutenberg.org` is retried against
  **`gutenberg.pglaf.org`**, official PG infrastructure serving the identical `/cache/epub` tree
  over https. Four other public mirrors were probed and **404 on these paths** — they carry only
  `/files`, so there is exactly one usable fallback, not a list. A session latch (`_pgDown`, set
  by the first failure, **never persisted**) then puts the mirror first, so a grid of 127 covers
  does not each wait for its own 503; the latch dies with the session, which is how the app
  discovers maintenance has ended. The mirror is slower, so this restores the library — it does
  not make a 2 MB download quick.
- **Covers needed their own hop.** An `<img>` never goes through `fetch()`, so it cannot use
  `_fetchBook()`; the `onerror` handler swaps to the mirror once, sets the latch, and only then
  falls back to the initials placeholder. Covers are also what fail *first*, on opening the
  library, long before anyone taps Download.

**`sourceUrl` was deliberately not rewritten.** Pointing the 127 entries at the mirror would have
been the obvious fix and would have orphaned the saved position of every reader who already had
one — `generateFileId()` hashes the URL, so a book's identity *is* its location (the trap logged
2026-11-03). **Only the fetch moves; what is stored stays what shipped.**

**The error copy was misdiagnosing** (§1.5). `_fetchBook()` now throws with a `reason`, so a server
that answered badly and a connection that never answered no longer share one string: the new
`freebooks.error.download_server` says the book's server is not responding **and that it is not
the user's connection**. Telling someone to check a working connection sends them to fix the wrong
thing. Only a fetch sets `reason` — the four parse/OCR call sites keep the generic message.
en/hi **612 keys, parity verified**; the **Hindi is drafted, not signed off** (§17), same standing
as the 16.1/16.3/16.11 strings.

**Device-verified 2026-11-16** against the live outage, which is the only honest way to test this:
covers load, a 2.1 MB download of *The Wealth of Nations* completes. **Worth re-testing once
Gutenberg is back**, since the healthy path — main host answers first, mirror never touched — has
not been exercised since the fix.

---

**Files:** `www/data/free-books.json` · `www/js/views/free-books.js` · `www/i18n/*.json` ·
`privacy_policy.html` (Phase C) · NEW build script for Phase B (not shipped in the app)

---

## Task 16.18 — Reading plans (light / medium / hard)

**Status:** Open, not started · **Ref:** §1.5, §1.6, §9.5, §17 · **Size:** M
**Added 2026-11-17 (owner).** The user picks a reading plan — *light*, *medium*, *hard* — and the
app turns it into a daily page target (roughly 2 / 10 / 20 pages). Offered in onboarding, and
changeable later in Settings.

**Why it is worth building:** the app currently has no notion of *enough for today*. Streaks count
any reading at all, the daily reminder fires against a fixed internal threshold, and nothing tells
a reader what they were aiming for. A plan gives every other mechanic here — the streak, the
freeze, the reclaim, the reminder — one number to be about.

**Four constraints, each of which is a way to get this wrong:**

- [ ] **Pages are a display unit; the target has to be stored in words.** Every engine but Page
      counts words, and §9.5 already solved exactly this for the nudge unlock by converting at
      ~220 words/page. Reuse that constant rather than introducing a second one — two conversion
      factors that disagree would make the dashboard and the plan contradict each other.
- [ ] **The day's target is the sum of the day's sessions, not one session.** `_hasReadToday()`
      in `notifications.js` today asks whether *any single* session crossed
      `DAILY_WORDS_THRESHOLD`, so six short sessions can add to more than the threshold and still
      read as "has not read". That is tolerable for a reminder and wrong for a plan, where a
      reader who met their target in pieces must be told they met it.
- [ ] **Changing the plan must not rewrite history.** Yesterday was met or not against the plan in
      force then. A reader who moves from light to hard has not retroactively failed a week, and
      showing that they did is the guilt §1.6 rules out. Store the target alongside the day, or
      evaluate days against the plan active on that date.
- [ ] **The streak definition does not change.** It stays "read at all", derived by
      `computeStreak()` (below). Making the streak goal-based would break the streak of every
      existing user who reads a little each day the moment they pick a plan — a punishment for
      upgrading. The plan shows *progress toward today's target*; the streak stays about showing up.

**Open decisions**
- [ ] Exact page numbers per plan (2 / 10 / 20 are the owner's sketch, not signed off).
- [ ] Whether a plan is also offered as *minutes* — some readers think in time, and the session
      store already records `durationMs`. Likely a second plan type rather than a second unit on
      the same one.
- [ ] Where it sits in onboarding. §10.1 wants onboarding to end with the user reading, so a plan
      step must not become another screen between them and a book.
- [ ] A `plan_selected` event needs §9.6 allowlist approval if we want to know which plan people
      pick.

**Files:** `www/js/views/onboarding.js` · `www/js/views/settings.js` · `www/js/views/dashboard.js` ·
`www/js/storage.js` · `www/js/features/notifications.js` · `www/i18n/*.json`

---

## Task 16.19 — Streak freeze

**Status:** Open, not started · **Ref:** §1.6, §4, §14 · **Size:** M
**Added 2026-11-17 (owner).** A freeze protects a streak through a day with no reading. **When a
freeze is granted is the open question and the whole design.**

**The architectural constraint that shapes everything here.** `computeStreak()` is *derived* from
the session store and deliberately not stored — the comment says so: "so it can never drift out of
sync with it". A freeze is by definition a claim that a day counts when no session exists, which
derivation cannot express. Two ways out, and only one is acceptable:

- **Write a synthetic session for the frozen day — do not do this.** It would inflate words,
  minutes and page counts everywhere: the dashboard, the share card (§15), `read_session_ended`
  (§9.6). A freeze would quietly become reading that never happened.
- **Keep a separate set of credited dates** (`fr_streak_credits`) that `computeStreak()` consults
  alongside the session dates. The streak stays derived, nothing else is touched, and the credits
  are inspectable — which matters, because the user has to be able to see that a day was frozen
  rather than read (§1.5).

**Open decisions — the task is mostly these**
- [ ] **How a freeze is earned.** Options: granted on a cadence (one per N days read), banked by
      exceeding the plan (16.18), a fixed small allowance per month, or a subscriber benefit.
- [ ] **Is it a subscription perk?** §4's value stack is closed — "do not add scope beyond this
      without asking" — so this is explicitly a decision, not an assumption. It cuts both ways:
      the subscription needs recurring value (§4's accepted gap), and the free tier is meant to be
      genuinely generous. A middle path: everyone earns a small number by reading, subscribers
      earn them faster or hold more.
- [ ] **Never purchasable on its own.** A freeze bought with money, in the moment of losing a
      streak, is a pressure sale against an anxiety the app created. That is the dark pattern
      §1.3 forbids, whatever the price.
- [ ] **Automatic or manual?** Automatic is kind and invisible; manual respects that some people
      want to spend it deliberately. Automatic risks a user discovering they "had a streak" they
      did not feel they earned.
- [ ] Cap on how many can be held, and whether consecutive days can be frozen (they should not —
      a week of freezes is a fiction).
- [ ] Copy and tone (§1.6): no loss-aversion framing, no countdowns, no "don't lose your streak!".
      Interacts with the existing streak-protection notification (id 1002, §18).

**Files:** `www/js/storage.js` (`computeStreak`) · `www/js/views/dashboard.js` ·
`www/js/features/notifications.js` · `www/i18n/*.json`

---

## Task 16.20 — Reclaim a lost streak by reading more

**Status:** Open, not started · **Ref:** §1.6, §9.2 step 8 · **Size:** M
**Added 2026-11-17 (owner).** A streak broken by a missed day can be won back by reading extra —
the owner's sketch is ~10 pages beyond the plan. Shares `fr_streak_credits` with 16.19: a reclaim
credits the missed date, it does not fabricate a session.

**Why this one fits the product better than the freeze does.** §9.2 step 8 already establishes the
pattern — reading pays the clock back, and the unlock modal names what it cost and what it bought.
Reclaim is the same bargain: the only currency is reading. It is forgiving rather than punitive,
which is what §1.6 asks of every mechanic that touches a habit.

**Decisions owed**
- [ ] **How far back a reclaim reaches.** Recommend **only the single most recent missed day, and
      only on the following day.** Reclaiming a three-week gap makes the streak mean nothing, and
      a number that can be bought back indefinitely is not a record of anything.
- [ ] **The price in pages**, and whether it scales with the plan (16.18) or the streak's length.
      A fixed 10 pages is trivial for a *hard* reader and a fortnight's work for a *light* one, so
      it probably has to be expressed relative to the plan.
- [ ] **Once per missed day, and a limit on how often.** Otherwise a reader alternates miss and
      reclaim indefinitely and the streak is just a reading total with extra steps.
- [ ] **Must be payable only in reading.** Never money, never an ad, never a subscription gate —
      same reasoning as 16.19, and more sharply here because the moment of loss is the moment of
      maximum pressure.
- [ ] **It must be offered, not nagged.** One calm card on the home screen, like §15's milestone
      rule: offered once, marked offered whether or not it is taken, and never re-raised over a
      reader (§21 — position is sacred).
- [ ] Extra pages counted through `savePosition()`, the engine-agnostic seam §9.5 already uses, so
      a reclaim can be earned in any engine.
- [ ] `streak_reclaimed` / `streak_frozen` events need §9.6 allowlist approval.

**Files:** `www/js/storage.js` · `www/js/views/upload.js` (home card) · `www/js/views/dashboard.js` ·
`www/i18n/*.json`

---

## Task 16.5 — Opt-in leaderboard & badges

**Status:** Blocked — **Q5 blocks start** · **Ref:** §14 · **Size:** L
Lowest priority in Block C — needs backend work beyond the anonymous pings.

**Steps**
- [ ] **Resolve Q5 first** — a leaderboard needs opt-in, user-chosen-name records, which anonymous counts cannot provide. Reuse the Cloudflare Worker with a new endpoint, or build something more structured?
- [ ] **Opt-in only, never default-shown.** Monthly reset, no permanent ranking (§14).
- [ ] Free users can view and participate; **badges are subscriber-exclusive** (§4).
- [ ] Start with 1–2 badge types tied to the book drops (16.4). Expand only if usage data supports it.
- [ ] Explicitly rejected — do not build: default-visible leaderboards, permanent rankings, competitive-pressure framing, mascot/persona leveling (§14).
- [ ] New i18n keys both languages.

**Files:** NEW `www/js/features/leaderboard.js` · `www/js/views/dashboard.js` · `www/i18n/*.json` · backend (TBD per Q5)

---

## Task 16.10 — Store listing rewrite onto the habit framing

**Status:** **English copy drafted 2026-11-02** in **[store_listing.md](store_listing.md)** —
title, short and full descriptions, all three measured against Play's hard limits (28/30, 71/80,
**3960/4000**). Hindi and screenshots outstanding. · **Ref:** §0.1, §19, §18 · **Size:** S —
Play Console config, **no app code**

**Wider than the India CSL this task was originally scoped as**: this is now the main listing,
because the pivot changed what the app *is*, not just how it is pitched in one region.

**Three things in the draft that are decisions, not wording:**
- **No prices in the copy.** Play shows them per region and the lifetime price is expected to rise
  to ₹4,999 (§4) — hardcoding it buys a listing edit later.
- **The escape hatch is in the third paragraph, not the fine print.** Burying it would attract the
  users who want a hard blocker, who then leave one-star reviews on discovering it is not one
  (§9.1).
- **"No analytics" is claimed nowhere.** It was in the old privacy policy and stopped being true.

**The book-drops line was cut, 2026-11-02 (owner).** The draft had sold monthly curated drops as
a Plus feature while **16.4 is not built**. In the app §4 records that gap as accepted; in a
listing it is a promise made to someone *before* they pay, which is a different thing. **Put it
back when 16.4 ships, not before.** Full description now 3891/4000.

**Outstanding**
- [x] Data safety re-filed as **Optional**, 2026-11-21. (This line read 2026-11-02 until then,
      which was the date of the *first* filing — the one that had to say collection was required.)
- [~] Hindi title / short / full — **"okay for now" (owner, 2026-11-02)**, same standing as Q10:
      the English listing can go live, and owner-written Hindi may replace the drafts later. The
      India CSL leads with the habit framing, **not** a translation of the Phase 15 speed-reading
      drafts (§18).
- [ ] **Screenshots — 8 planned, captioned, in `store_listing.md`.** Play requires a minimum of 2
      and allows 8; eight is conversion surface, not a gate, which is why it does **not** block
      promotion. Capture from **1.5.4+** — taglines, the onboarding permission screen and the
      whole Settings surface changed after 1.5.2. The first three carry the pivot alone, since
      Play shows roughly three in search results: the nudge *with its escape hatch visible*, the
      book catalogue, then the reader.
- [ ] **Feature graphic, 1024×500** — required, and the thing listings actually get rejected for.

**Steps**
- [ ] Rewrite the CSL copy to lead with the **habit/nudge** angle. The Phase 15 drafts were written under the speed-reading identity, which underperformed with a real test audience — **do not treat old drafts as final** (§18).
- [ ] Capture the two missing screenshots: Free Books catalog, Page mode.
- [ ] Hindi copy from the product owner (§17).

**Blocked on:** ideally ships after 16.2/16.3 so the screenshots show the actual pivoted product.

---

# Block D — Housekeeping (cheap, unblocked, no dependency on Block A)

## Task H1 — Verify §13.3 html-fileType issue is closed

**Status:** ✅ Closed.

The catalog holds only `pdf` and `txt`. See `Claude.md` §13.3.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task H4 — Pro purchase fails with a generic error ✅ DONE

**Status:** ✅ Fixed and verified on a Play build (1.4.7 / 34, 2026-09-20).

The revenue blocker is closed. Root defect was the error taxonomy: every non-OK `BillingResponseCode` collapsed into one string, so a customer who *owned* Pro was told their purchase failed. The taxonomy it introduced is what 16.1 builds on.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task H3 — Notifications fail silently when exact-alarm permission is denied

**Status:** ✅ Fixed, shipped in 1.4.7, scheduling confirmed on device.

**The load-bearing correction:** the original diagnosis was wrong — Capacitor 8's LocalNotifications plugin already degrades exact → inexact by itself, so `SCHEDULE_EXACT_ALARM` was removed rather than requested. Two denial-path checks remain unexercised.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Task H2 — Correct stale facts in `Claude.md`

**Status:** ✅ Done.

Stale facts corrected in `Claude.md`.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

## Summary

| Block | Tasks | State |
|---|---|---|
| **A — Compliance** | ✅ 16.0a, ✅ 16.0b, ✅ 16.1 (code complete) | Shipped as 1.4.5 / versionCode 32, published 2026-09-16. **16.1 went code complete 2026-11-01** once Q1 settled; it is not on a build yet and wants a license-tester device run. |
| **B — Pivot core** | ✅ 16.2 (shipped to Internal testing), ✅ 16.3 (code complete 2026-11-01) | **16.2 is on Internal testing as 1.4.8 / 36 (2026-10-13)** — both hard gates cleared, declaration submitted, privacy policy live. N22–N28 moved the threshold onto the current sitting and made the nudge fire *during* one; N29 closed a disclosure gap the declaration form surfaced. Before that: N1–N16 over four device rounds. **Device checklist run and passed on device 2026-11-02** against 1.5.3 / 41 with R8 active — all sixteen items, battery included. **Remaining: production promotion only.** **16.3 is code complete 2026-11-01** — designed then built, Q3 answered inline, onboarding extracted into its own view file. |
| **C — Features** | ✅ 16.9, ✅ 16.7, ✅ 16.6 (shipped to Internal testing) · 16.8, 16.4, 16.5, 16.10 open | 16.9 and 16.7 verified in 1.4.7 (2026-09-20); 16.7's copy still needs Q6 sign-off. **16.6 is on Internal testing in 1.4.8** — N25 added covers and extension-free titles. Outstanding: the native share path and the PDF page-one cover on a real device, plus Q10 copy. **Q4 is resolved (2026-11-03) and 16.4 Phase A has shipped**; 16.5 still needs Q5. **16.10 is now the active product task** — the store listing is being rewritten onto the habit framing, which is wider than the India CSL this task was originally scoped as. |
| **D — Housekeeping** | ✅ H1, ✅ H2, ✅ **H4** · H3 substantially done | **H4 verified on a Play build 2026-09-20 — the revenue blocker is closed.** H3's fix is live and scheduling works; only the two denial-path checks remain. |

**Merged to `master` as `33ed6d1` on 2026-09-20.** H4, H3, 16.9 and 16.7 all shipped in 1.4.7 (versionCode 34) and verified on a Play-distributed build. The revenue blocker is closed.

**Before promoting 1.4.7 to production:** fold in the committed `iap.toast.billing_unavailable` copy fix (not yet in a bundle), and ideally run the two cheap H3 denial-path checks plus the silent-cancel case. None are blockers — as it stands the release is a strict improvement on 1.4.5.

**Done 2026-09-25: Task 16.6 — Share stats.** Code complete; Q10 accepted as-is, Q11 answered yes
and `stats_shared` implemented. Only the device test remains. The "time reclaimed" note below was
honoured — the card's supporting lines are a flat array, so adding it later costs one entry and
no redraw.

**Decided next 2026-09-25: Task 16.8 — Home screen widget.**

Why it, now that Q3 has been answered:
- **16.3 (Onboarding) is deliberately not next.** Q3 resolved *by scoping onboarding as its own
  design task* — the narrative gets designed before it gets built. That design is product work
  and does not need to block engineering in the meantime.
- **16.8 is the only substantial item with nothing in front of it.** Q7 (classic
  `AppWidgetProvider` vs Jetpack Glance) is a finish-gate, not a start-gate, and `Claude.md` §12
  already defaults to classic.
- **It compounds with what just shipped.** 16.9 put in-progress books at the top of home and 16.6
  made progress shareable; a widget puts the current book one tap from the launcher. All three
  attack the same friction — the distance between wanting to read and reading.
- **16.1 is code complete** (2026-11-01) and wants a device run, not more design; **16.4 is unblocked and moving — Phase B next**; 16.5 stays on Q5; 16.10 wants 16.3's screenshots.

**Worth noting:** three features — 16.2, 16.6 and the H4 copy fix — are now sitting on `master`
unreleased, and 1.4.7 is still on Internal testing. 16.2 additionally cannot ship at all until the
Play Console Accessibility declaration and the privacy-policy update are done. The engineering
queue is getting further ahead of the release queue with each task.

**Still owed on 16.2, for the product owner — all deferred to the release pass (2026-09-25):**
- **The 11-point device checklist**, in particular items 5, 6, 9, 10 and 11, which have never been
  exercised against a single build.
- **Play Console Accessibility API declaration** and the **privacy-policy update**. Both are hard
  release gates — a build carrying the accessibility service is rejected without the declaration.
  Owner-owned and to be actioned when the release is prepared, not before.
- ~~Q9 copy sign-off~~ — **done 2026-09-25.**
- **16.3 (Onboarding)** — unblocked, and now scoped design-first: the flow gets designed (Q3
  included) before it gets built. Product work, not currently blocking engineering.
- **16.6 (Share stats)** — ✅ built 2026-09-25, Q10 and Q11 both answered. Owes only a **device
  test** of the native `Filesystem` → `Share` path.
- **16.1 (Subscription IAP)** — ✅ code complete 2026-11-01. H4's error taxonomy carried straight over, and two new codes joined it (`OFFER_NOT_LOADED` for an inactive base plan, plus per-type query errors). Remaining: the device checklist in 16.1, Hindi sign-off, privacy-policy and store copy for a subscription product.

---

## H4 device verification — steps *(completed 2026-09-20; kept as the procedure for future billing work)*

**Status:** ✅ Completed 2026-09-20.

Kept as the procedure to reuse for 16.1's billing device run.

*Full history in [Tasks-archive.md](Tasks-archive.md).*

---

### 17.11 — the speed test, second pass (2026-12-17, branch `tool-reading-speed-v2`)

Four defects raised in review, plus the owner's three questions about the page.

1. **The result card had no call to action.** The number landed and the page asked for
   nothing at the one moment the reader is most interested. It now carries Play first and
   "How long is a book at this speed?" second, with a line that quotes the figure as a book:
   *At 446 wpm a 300-page book is 3 h 5 min of reading.*
2. **A bare wpm figure says nothing.** Added the scale the other two tools now use — a
   100–500 track with a notch at the average and a marker for the reader. Past either end the
   marker stops and the key says so rather than drawing someone off the track.
3. **The passage is fiction and the benchmark was non-fiction.** The same 2019 meta-analysis
   gives 260 wpm for fiction and 238 for non-fiction; the page measured on a novel and printed
   the non-fiction figure beside it. The scale's notch is now 260, both figures are named with
   the reason, and the assumptions say a non-fiction reading would usually come out lower.
4. **`how-long-is-this-book` was not linked from here**, though the verdict already promised
   "both calculators". Linked from the result CTA and the assumptions.

**A figure the page has just doubted is no longer built on.** Above 700 wpm the verdict tells
the reader to run it again; quoting a book estimate in the same card contradicted it. The ask
stays, the estimate goes (§1.5).

**The empty space was the passage column, and the fix is the opposite of widening it.** The
passage is set to the reading measure, as any passage must be — this page measures reading —
which left the right half of a 1040px card bare. The card itself is now the column
(`.calc--read`, 44rem, centred), so controls, passage and result read as one task. Nothing
below 44rem is affected, so the phone layout is unchanged by it.

**The mode demo stays, and is now offered rather than left below the fold.** It is the only
place in the project where the engines run at the reader's own measured number — the landing
page's demos are generic — so it earns its place; what it did not have was a way to be found.
The result card now carries *See the same passage played at 446 wpm*, a link rather than a
button so the Play button stays the only primary. The demo section's top padding was cut as
well: a full section's worth of air above it read as the end of the page, which was the other
half of why nobody scrolled.

**`tests/tools/speed.js`** (25 checks) covers the arithmetic, the under-four-seconds guard
clearing all three new blocks, the scale's clamp at both ends, the doubted-figure branch, and
the stored measurement. The page's two IIFEs share one `<script>`, so the harness cuts the
mode demo in memory at its own banner and stubs the two methods the test calls — a DOM deep
enough to satisfy the demo would be a second renderer in a test file. The cut is asserted, so
a moved banner fails loudly.

**Found by the harness, not by a reader:** the "about average" band was a 0.05 tolerance,
which puts 0.95× exactly on the boundary — neither branch, depending on the floating point.
It is now the rounded multiple landing on 1, and one phrasing serves both directions.

**Not deployed.** Phase B (scroll-to-books) is also still local; the stamp is at
`20261217c` and the live site is at `b`, so one deploy carries both.

**Second round on the same branch, from the owner's screenshot (2026-12-17).**

- **The centred card broke the one alignment that matters.** Narrowing it was right; centring
  it left the card out of step with the heading above it. It is narrow and *left* now, so the
  card's left edge and the h1 share a line (verified at 1440: both at 200px).
- **"I've finished" appeared to do nothing, and that is why nobody found the demo.** The
  buttons sit at the *top* of the card and the result renders below the whole passage, so on a
  normal-length reading the result — and the link to the demo under it — was off screen at the
  moment of the tap. The page now carries the reader to the result on that tap, and only on
  that tap; `prefers-reduced-motion` drops the animation, as §25 does in the app.
- **The assumptions section had no heading and no second column**, so it was a narrow strip of
  small text against an empty half-page. It takes the shape the other two tools already use:
  a `section-head` with the formula, then `.workings` — the assumptions on the left and
  *A speed is not a habit* with the reader screenshot on the right.
- **The note after the demo card** was capped at the reading measure inside a full-width wrap,
  so it hugged the left edge of the card it belongs to. It is the card's width now.

**Noted for the deploy:** the stale-stylesheet trap bit locally too — the browser kept the
cached `site.css?v=20261217c` across reloads and showed the old centred card. §28.4's stamp
rule is about exactly this; the stamp is already at `c` and still unpublished, so one deploy
carries Phase B and this.

**The two columns now end level (owner, 2026-12-17).** The phone ran several hundred pixels
past the prose beside it, because a grid row takes the height of its taller column and a
fixed-aspect screenshot beside reflowing text will never match by accident. `workings--level`
takes the media column out of that measurement — `height: 0`, then `min-height: 100%` gives it
back exactly the row's height, which is the height of the words — and crops the phone at that
line, with a fade so it reads as a screen continuing below rather than a picture with its
bottom cut off. Measured at 1440: both columns' feet at 1823px, delta 0. Below 58rem the rule
does not apply and the phone is whole, as it is on a phone.

**The screenshot in that column was a stale screen, and is replaced (owner, 2026-12-17).** It
was `own-books.webp`, taken before EPUB, so the import grid it showed had no EPUB card — a
page selling a reader that opens EPUBs, illustrated by a screen that cannot. Rebuilt from the
owner's own capture as `assets/img/import-epub.webp` (540×1101, the device's own aspect).
**`site/index.html` still carries the old shot** in the same position, with an alt that lists
the pre-EPUB cards; swapping it there is a separate call, not taken here.

**Deployed 2026-12-17.** Ten files: every page (the `?v=20261217c` stamp moved on all of
them), `css/site.css`, `css/landing.css` and the new image. Cache cleared, then each text file
fetched back and `cmp`-ed **byte-identical** against the local file, and the image verified the
way §28.4 requires of a binary — **decoded**: 540×1101 both sides, pixels identical, and in
this case the bytes matched too. Live page re-tested end to end afterwards: the result scrolls
into view on *I've finished*, the card's left edge and the h1 are both at the same x, the two
workings columns' feet are level to the pixel, and the image served is `import-epub.webp`.
This deploy also carried **Phase B (scroll-to-books)**, which had been waiting.

**The landing page took the same screenshot, and a broken image was found beside it
(owner, 2026-12-17).** `site/index.html` now carries `import-epub.webp` with an alt that lists
the cards actually in the grid (*PDF or EPUB*, not *PDF reader*).

**`page-still.webp` never existed.** The closer of `/tools/how-long-is-this-book/` — *Knowing
the hours does not find them* — has referenced it since the page was written, so that phone
frame has been empty in production the whole time. It is a Page-mode still now (Walden, with a
highlight), which is what the copy beside it is about; the nudge shot was not reusable there
because the same page already carries it in the workings above. **A sweep of every
`/assets/img/` reference in the site's HTML and CSS now finds no missing file** — that check is
cheap and was never run.

Deployed the same day: `index.html`, the tool page and the new image. Byte-identical on the
two text files, decoded-identical on the image (540×1100, pixels the same), and both pages
re-opened live afterwards with no broken image on either. **`own-books.webp` is now
unreferenced** and was left on the server rather than deleted.

**And the picture has to argue the same case as the words (owner, 2026-12-17).** The
Page-mode still put in that frame an hour earlier showed a *highlighted passage*, while the
copy beside it is the nudge's: a few pages at the moment you open the app, then one tap to
carry on. A picture that makes a different claim from the sentence next to it is worse than an
empty frame, because it is read as evidence. It is `unlock-still.webp` now — the unlock modal
over a page of Gitanjali, *Pages in. Nicely done.* with **Open Instagram** as the one tap —
which is that sentence, photographed. It is also not the nudge shot the same page already
carries in the workings above, so the two sections still say different things.
`page-still.webp` was removed from the repo; the copy uploaded earlier is orphaned on the
server, like `own-books.webp`.

**`Claude.md` cut back to rules (owner, 2026-12-17).** It had reached ~25,000 words and loads into
every session; it is now ~11,400. Nothing was renumbered — section numbers are referenced from code
comments, from `docs/Design-notes.md` and from this file — and **§18 is reserved and empty**, where
the Phase 16 task table used to be. The old §21 "Project Status" is gone entirely: every release,
versionCode and sign-off in it was already recorded here, and what it *taught* became **§21 "Release
rules"**. Reasoning moved to the notes, which gained **§29** recording the cut, the commit the full
prior text is in, and a warning that several notes sections (9.4a's accessibility service, 27's
"highlights not built") predate the contract and lose to it. **No rule was dropped:** every
backtick-quoted token in the old file was diffed against the new one and the 157 absentees reviewed
one by one, with six operational ones restored.
