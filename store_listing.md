# FlowRead — Play Store Listing (Tasks 16.10, 17.3)

> **Status:** rewritten 2026-12-16 for 17.3. English copy ready for review. **Hindi not written** —
> owner supplies per `Claude.md` §16.
>
> **One listing for every market, and only the price varies** (owner, 2026-12-16 — `Claude.md`
> §28.3 rule 5). There is no `en-US` listing and no India listing. This copy is what a reader in
> Mumbai, Toronto, Sydney and Auckland all see, so it may not address any one of them as though it
> were the only one — and a defect in it is a defect in four markets at once.
>
> Written on the **habit framing** (§0.1). The Phase 15 speed-reading drafts underperformed with a
> real test audience and must not be reused.
>
> **Character limits are hard.** Play rejects over-length fields silently in the editor.
> Title ≤ 30 · Short description ≤ 80 · Full description ≤ 4000.
>
> **Measured, not estimated:** title 28/30, short 71/80, full **3983/4000**. That is only 17
> characters of headroom — **re-measure before any edit, not after** (§21's rule, and the 1.5.6
> release notes are what taught it).

---

## What the 2026-12-16 rewrite changed, and why

The India framing was the smaller half of this task. **Two sections of the previous draft described
an app that no longer exists**, and both would have gone into four new markets as written:

1. **The permissions section described an `AccessibilityService`.** 16.38 / 1.5.10 replaced
   detection with a `specialUse` foreground service over `UsageStatsManager` (§8.4), because
   FlowRead's accessibility service made Google Pay refuse UPI payments. The old copy also said
   *"Usage access is optional and improves the timing. Declining it keeps nudges working."* — which
   §8.4 **reversed**: usage access is now the only detection input, and without it there is no nudge
   feature at all. That sentence was a confident wrong statement (§1.5) that also contradicted the
   published privacy policy, which was rewritten on 2026-11-30 for exactly this reason.
2. **EPUB was absent.** 1.6.0 / versionCode 50 shipped it free for everyone, beside PDF (§28.6) —
   which in Tier 1 is the format a book actually arrives in. The free-tier line said *"your own
   PDFs"*, correct in 1.5.10 and understated now.

Three smaller changes, all consequences of one global listing:

- **The catalogue count is gone.** "150 complete books" became "a library of complete books". The
  owner's note on the site redesign was that catalogue counts were for India and the chosen market
  does not care; with one listing that note now reaches the listing. It is also the §12 problem the
  drop count has: the remote catalogue only ever *adds*, so a number burned into a listing goes
  stale in the direction of understatement, and a listing is the one place a wrong number cannot be
  corrected without a resubmit. **Reversible — if the count earns its place in India, it comes back
  as a number this file measures.**
- **The author spine no longer opens on India.** Ambedkar and Phule led the list; it now reads
  "Austen, Tolstoy, Tagore, Ambedkar, in English and in Hindi". Nothing was ranked down — 141 of the
  150 entries are English (§12) — and the Hindi titles and the full Hindi interface both stay, because
  they are true in every market and they matter in one.
- **Highlights and saved words are named in the free tier**, which they were not. They shipped in
  1.5.7 and §26 makes them free, never Pro.

**What was deliberately left alone:** the title, the short description, the escape hatch in
paragraph three, the no-prices rule, and the cost block's "every plan unlocks exactly these". That
last one is now load-bearing in two sections at once — §28.2 requires international copy to present
the subscription as *a way to pay over time, not a tier*, which is what §3's accepted gap makes
true, and this copy already said it.

---

## App title (≤ 30 characters)

**Recommended, unchanged:**

```
FlowRead: Read, Don't Scroll
```
`28 characters`

Alternates, same framing, if the apostrophe reads badly in search results:

| Option | Chars |
|---|---|
| `FlowRead — Reading Habit` | 24 |
| `FlowRead: Read More Daily` | 25 |
| `FlowRead: Books, Not Feeds` | 26 |

**Do not use** the old `FlowRead — Speed Reader` or any title leading with speed/PDF. That is the
positioning the pivot moved away from, and the title is the single strongest ranking signal for
what the app is taken to be.

---

## Short description (≤ 80 characters)

**Recommended, unchanged:**

```
Build a reading habit. A gentle nudge to read before you open the feed.
```
`71 characters`

Alternates:

| Option | Chars |
|---|---|
| `Read more, scroll less. Free books, gentle nudges, no account needed.` | 69 |
| `Pick the apps that eat your time. FlowRead offers you a page first.` | 67 |
| `A calmer way to read more and scroll less. Offline, private, no account.` | 72 |

---

## Full description (≤ 4000 characters) — **3983**

```
You already want to read more. The problem was never the wanting — it's that the feed is one tap closer than the book.

FlowRead sits in that gap. You pick the apps that eat your time. When you open one, FlowRead offers you a page or two first. Read them and the app opens. Don't want to? Tap "Continue anyway" and it opens immediately.

That escape hatch is on every nudge, always visible, never behind a timer. FlowRead is not an app blocker and will never pretend to be one. Nothing is locked, nothing is punished, and skipping costs nothing.


SOMETHING TO READ, ALREADY ON YOUR PHONE

A library of complete books, free and legal: public domain and officially free titles. Austen, Tolstoy, Tagore, Ambedkar, in English and in Hindi. Download once and a book is yours offline forever, so a nudge never lands on an empty screen.


READ THE WAY THAT SUITS YOU

Five reading modes, switch between them mid-book without losing your place:

• Page — swipeable pages, like a normal book
• Focus — the first part of each word bolded, to lead your eye
• Scroll — a steady, hands-free crawl
• RSVP — one word at a time, in a fixed spot
• Chunk — a few words at a time

Reading faster is there if you want it. It is no longer the point.


YOUR OWN BOOKS TOO

Open your own PDF and EPUB files — both free, as many as you like. FlowRead strips out page numbers, headers and footers so you read the text, not the furniture, and turns tables, images and equations into tappable placeholders.

Jump between speed reading and the original page any time, keeping your place. Tap any word for an offline dictionary.

Full Hindi interface, not just Hindi books.


PRIVATE BECAUSE OF HOW IT IS BUILT

No account, no sign-up, no email. Open the app and start reading.

Your files are opened and processed on your phone — never uploaded, never sent to us, never seen by anyone else. That is not a promise about our intentions; there is no server for them to go to.

FlowRead sends a few anonymous counts so we know which features get used. No identifier of any kind, nothing about what you read, and you can turn it off in Settings.


WHAT IT COSTS

Free — no ads, no time limit: all five reading modes, the whole book library, your own PDFs and EPUBs, the offline dictionary, highlights and saved words, and nudges for one app.

One purchase opens the rest. You choose how to pay, not what you get:

• A new curated book every month — yours to keep, even if you cancel
• Nudge as many apps as you like
• DOCX, TXT and the URL reader
• OCR for scanned PDFs, English and Hindi, on-device
• Dashboard, themes and reading fonts

Lifetime is one payment, yours forever. FlowRead Plus is the same thing paid monthly or yearly — every plan unlocks exactly these, only the billing period changes. Cancel any time in Google Play: one tap, no retention screen.


ABOUT THE PERMISSIONS

Usage access lets FlowRead notice when a chosen app comes to the front; nudges do not work without it, and Settings says so plainly. Display over other apps is what lets the nudge screen appear.

FlowRead does not use an accessibility service. While nudges are on it runs a small service with a notification you can dismiss. All it ever reads is the name of the app in front, checked against your list and thrown away. It cannot read your screen — the method it uses does not offer screen content.

Nudges are optional. Skip the setup and FlowRead is simply a good offline reader.


HONESTLY, THE LIMITS

• Downloading a book needs internet once. Reading never does.
• DRM-locked files (Kindle, Adobe Digital Editions) cannot be opened. No app can.
• Fixed-layout EPUBs (comics, some textbooks) are not supported, and EPUB needs an up-to-date Android System WebView.
• Two-column papers can read out of order in word-by-word modes, and handwriting is not reliably recognised.
• Nudges are Android-only, and some battery managers stop background services. FlowRead tells you when its own has stopped.


Read more. Scroll less.
```

---

## Required alongside the listing

- [x] **Data safety** — collection **Optional**, re-filed 2026-11-21. Unchanged by 1.6.0: the
      review API adds no permission and §8.6's allowlist is untouched (§28.3 rule 7).
- [ ] **Privacy policy URL** — must read `https://lost-coder1.github.io/flowread-privacy/`
      (**trailing slash, no filename**) or `https://useflowread.com/privacy/`. The filename form
      404s; it was wrong in the site footers and may still be wrong in the Console. A dead policy
      URL is a policy violation.
- [ ] **Subscription terms** — Play requires price, period and renewal to be clear. Covered by the
      *What it costs* block; verify the in-app paywall says the same thing.
- [x] ~~**Accessibility declaration**~~ — **withdrawn, and replaced.** 16.38 removed the
      accessibility service, so `isAccessibilityTool` no longer arises. What stands in its place is
      the **`specialUse` foreground-service declaration** (§8.4, drafted in
      `docs/fgs-specialuse-declaration.md`), filed as *App functionality only, no sensitive data*.
      That declaration is what the permissions paragraph above has to stay consistent with.
- [ ] **Per-country prices** — 17.1, and the thing this listing is waiting behind. One listing does
      **not** mean one price: `pro_lifetime` needs a pricing template and **both subscription base
      plans need per-country prices and their own regional availability**, which they do not inherit
      from the app (§28.3 rule 1).
- [ ] **No EEA or UK country on any track** — the non-trader declaration (17.2) is only true while
      that holds. Confirmed by the owner 2026-12-16.

## Screenshots

**Play needs a minimum of 2 and allows a maximum of 8.** Eight is not a requirement — but it is
free conversion surface, so fill it. Also **required and easy to forget: a feature graphic,
1024×500.** Listings are rejected for a missing one more often than for weak screenshots.

**The built set is `scripts/store-art/shots.json`, and that file is the authority** — this table
used to list a *planned* order that the build never matched. Raw captures go in `Playstore Assets/`,
`python3 scripts/store-art/build.py` emits `Playstore Assets/final/NN_slug.png` plus the feature
graphic. A script rather than a design tool because the listing goes stale every time the UI moves:
the 1.5.4 set was stale within one release, and two of these eight were stale again by 1.6.0.

**Play shows roughly the first three in search results.** Those three have to carry the pivot on
their own, so the nudge is first and the reader is not.

| # | Slug / capture | Caption (burned in) | Why here |
|---|---|---|---|
| 1 | `nudge` — `FlowReadSS1.jpeg` | *A gentle nudge. Never a wall.* | The product and the differentiator. The escape hatch being visible is also what stops hard-blocker users installing and one-starring (§8.1). |
| 2 | `reward` — `FlowReadClosedNudge.jpeg` | *Read a little. Your clock resets.* | §8.2 rule 8 — reading pays the clock back. The reason this is not a punishment mechanic. |
| 3 | `reading` — `FlowreadHighlight.jpeg` | *Calm reading. Keep the lines that matter.* | Proves it is a genuine reader, not a utility wrapped around a blocker, and shows highlights (§26.3, free). |
| 4 | `home` — `FlowReadHome2.jpeg` | *Watch the days add up.* | The retention loop, and the only shot that shows progress over time. |
| 5 | `freebooks` — `FlowReadFreeBook.jpeg` | *Free books, one tap away.* | Answers "what would I even read?" — the objection that kills a reading app at install. **The caption names no count**, for the same reason the description stopped naming one. |
| 6 | `control` — **`FlowReadSettingsNudgeRequired.jpeg`** ✅ **re-shot 2026-12-16** | *You pick the apps. You stop any time.* | **Was `FlowReadSettingsNudge.jpeg`, which showed "Usage access (optional)" — the claim 16.38 made false** (§8.4). The new capture reads *"Usage access · On · Lets FlowRead notice when an app you chose is open. **Required.**"*, with *Display over other apps* and *Reading watch · Running* in the same frame. The screen now matches the description's permissions block and the privacy policy. |
| 7 | `share` — `FlowReadShareCardEdit.jpeg` | *Share what you finished.* | §21's distribution bottleneck, and the share card is free for everyone (§14). |
| 8 | `ownbooks` — **`FlowReadImportEpub.jpeg`** ✅ **re-shot 2026-12-16** | *Bring your own books.* | **Was a PDF-only import shot.** The new capture leads with the **"PDF or EPUB"** card — 1.6.0's headline and the format a book actually arrives in outside India (§28.6). Retains the original power-user audience without leading with it (§0.1). |

**Both replacements kept their captions**, deliberately (owner): the captions were never the thing
that went stale — the screens underneath them were.

**One change to the builder came out of this.** `strip_status_bar()` decides "status bar" from a
busy band at the top of a capture, and it cannot tell that apart from a card heading that starts at
y=0: on the import shot it ate the *"Free Books"* title and left its subtitle floating inside the
frame with nothing above it. `shots.json` now takes **`"strip_bar": false`** for a capture that
arrives already cropped, which is what both of these are. It is off for `ownbooks` only — on
`control` the same crop correctly removes a half-cut heading at the top of the capture.

**Captions:** short, §15 palette only, large type, placed in dead space rather than over the
content. No device frames — they shrink the actual screen.

**Deliberately not shown:** the paywall, the dashboard, the subscription tiers. A screenshot of a
price is a reason to close the page.

## Deliberate choices

**No prices in the copy**, and one listing makes this stronger, not weaker. Play shows the price
per region; §28.2's ladder is four currencies against India's rupee figures, and §3 still expects
lifetime to rise to ₹4,999. A price in the text would be wrong in at least three markets the day it
shipped.

**The escape hatch is in paragraph three, not the fine print.** It is the thing that makes this not
an app blocker, and burying it would attract exactly the users who want a blocker and will leave a
one-star review when they find out it isn't.

**The cost block names the paid benefits, and they are the paywall's own list.** `What it costs`
mirrors `paywall.unified.feature1-4` plus the drops line, so the listing and the in-app paywall
cannot drift: DOCX/TXT/URL · OCR · unlimited nudge apps · dashboard, themes, fonts · a book a
month. A listing that says only "unlocks everything" names no benefit at all, and the reader
deciding whether to pay is the one person who needs them named.

**The free line says "your own PDFs and EPUBs", not "your own files".** DOCX, TXT, the URL reader
and OCR are all Pro (§3, §22 rule 5), so "your own files" overclaims the free tier — the kind of
confident wrong statement §1.5 treats as a silent failure, and a one-star review when a free user's
DOCX hits a paywall. **EPUB sits with PDF and not with DOCX/TXT on purpose** (§23, owner
2026-12-10).

**The cost block says every plan unlocks the same features.** That is what
`paywall.plan.sub_extra` already tells users in-app, and §3's accepted gap says it plainly: the
subscription has no recurring exclusive, so monthly, yearly and lifetime differ only in billing
period. **§28.2 makes this a requirement rather than a preference** for the international copy —
presenting `flowread_plus` as a richer tier would be a false claim at `$4.99/mo` against a `$69.99`
lifetime. Subscription terms stay disclosed either way; Play requires it.

**"No analytics" is not claimed anywhere.** It was in the old policy and it stopped being true.

**The monthly book drops are mentioned**, because 16.4 shipped and the drops are live. **The line
names no count, deliberately** — §12 forbids hardcoding a drop count in app copy, and §27 makes the
same point about the promo. "A new curated book every month" stays true at two choices, at three,
at ten. **It also states the book survives cancellation**, which §12 explicitly permits.

**The limits section grew rather than shrank**, which is §1.5 working as intended in a listing going
to four new markets: EPUB brought two real limits with it (fixed-layout, and the WebView 80 floor
that minSdk 24 does not guarantee), and §8.4's OEM battery problem is a stated expected state, not
an edge case — milder in Tier 1 than in India, but not absent.

## Hindi (§16)

Owner-supplied. Needs: title, short description, full description. **`hi-IN` is a language, not a
market** — it is the same listing in Hindi, not a different pitch, and it leads with the same habit
framing rather than a translation of the old speed-reading copy.

**Note the dependency:** the ~12 Hindi EPUB strings shipped in 1.6.0 are not signed off (§16), and
the listing's Hindi copy covers the same feature. Both want the same pass.
