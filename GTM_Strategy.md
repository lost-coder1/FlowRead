> **Superseded 2026-12-30** by Phase 18 in `Tasks.md`. Written for the pre-pivot speed-reading
> app; kept for history only. Do not plan from it.

# FlowRead — Go-To-Market Strategy

> **Status:** Android live on Play Store. iOS pending.
> **Goal:** Get first 1,000 active users, validate Pro conversion, build organic growth flywheel.

---

## The Core Narrative (Use This Everywhere)

**One sentence:** Read everything faster — no subscription, no cloud, no account.

**The real hook:** Subscription fatigue is at an all-time high. FlowRead is the counter-position. Every competitor (Readwise Reader, Speechify, Bezel, etc.) runs on $8–15/month subscriptions. FlowRead is $9.99 once, forever. This is not a minor pricing detail — **make it the headline**.

**Three message pillars:**

1. **Speed** — "Read a 200-page PDF in 40 minutes." (RSVP at 500 WPM is visually striking and demonstrable in a 15-second video.)
2. **Privacy** — "Your files never touch a server. Ever." (This is architecture, not a claim. Say it that way.)
3. **Ownership** — "Pay once. Read forever. No subscription." (Say the word subscription every time you say this. It triggers recognition.)

---

## Phase 1 — Android Foundation (Weeks 1–3)

### 1.1 App Store Optimization (ASO) — Do This First

ASO is the only truly compounding distribution channel. Every improvement here works 24/7.

**Title:** `FlowRead — Speed PDF Reader`
*(Keep "PDF" in the title — it's the highest-volume search term in the category)*

**Short description (80 chars):**
`Read PDFs 3× faster. RSVP speed reading. Offline. No subscription.`

**Keywords to target** (high intent, lower competition than "pdf reader"):
- speed reading app
- RSVP reading
- bionic reading android *(Bionic Reading has brand recognition but no strong Android app)*
- pdf speed reader
- fast reader no subscription
- offline pdf reader
- focus reading app

**Screenshots — the order matters:**

| Frame | Headline | Visual |
|---|---|---|
| 1 | "Read 3× faster" | RSVP engine at 450 WPM, ORP highlighted |
| 2 | "4 reading engines" | 2×2 grid showing RSVP / Chunk / FocusBold / Scroll |
| 3 | "Pay once. Own it forever." | Paywall screen showing $9.99 one-time vs competitor subscription prices |
| 4 | "Your files stay on your device" | Privacy graphic — phone with lock icon, no cloud arrows |
| 5 | "Works on any PDF" | Upload screen + Open With flow |

**What NOT to do:** Don't lead with feature lists. Every screenshot should have one headline in large text. The visual should prove the headline.

### 1.2 Seed the Right Communities

These are ordered by expected ROI. Do them in sequence, not all at once — spreading thin kills credibility.

**Week 1 — Reddit (highest reach, lowest cost)**

Post in these subreddits. Write genuine posts, not ads. Show the app, explain the problem you solved, invite feedback. Reddit hates self-promotion that looks like self-promotion.

| Subreddit | Size | Angle |
|---|---|---|
| r/androidapps | 1.6M | "Built a speed reading app for Android — happy to answer questions" |
| r/productivity | 2.5M | "I read 40+ PDFs/month for work. Built a tool that cuts the time in half" |
| r/GradSchool | 450K | "For PhD students drowning in papers — a free offline PDF speed reader" |
| r/lawschool | 200K | "Built this for law school case reading. Sharing in case it helps others" |
| r/medicalschool | 350K | "Sharing a free tool for reading dense PDFs faster" |
| r/selfimprovement | 1.5M | "Built an offline speed reading app. Here's what I learned about reading faster" |
| r/IndieGaming... wait, wrong one — r/indiebiz / r/SideProject | varies | Builder/founder angle |

**Post format that works on Reddit:**
- Open with the problem, not the solution
- Show a screenshot or demo GIF inline
- Mention "free" and "no subscription" early
- End with Play Store link *after* providing value
- Respond to every comment in the first 2 hours

**Week 2 — Product Hunt**

Product Hunt is not primarily for user acquisition — it's for credibility, backlinks, and reaching early adopters who write about apps.

- Launch on a Tuesday or Wednesday (never Monday or Friday)
- Get 5–10 friends/colleagues to upvote within the first 2 hours — momentum matters
- Write a maker comment that tells the story: why you built it, what makes it different from Readwise/Speechify, the one-time pricing decision
- The "no subscription" angle is PH-friendly; PH audience has seen too many SaaS tools
- Submit to the "Android" and "Productivity" topics

**Week 3 — Hacker News**

Post a "Show HN" — this is the highest-quality audience for a privacy-first offline tool.

**Title:** `Show HN: FlowRead – offline speed reader for PDFs, no subscription, no cloud`

Key things to cover in the comment:
- The technical choices (Capacitor + vanilla JS, why no framework, client-side pdf.js)
- The privacy-by-architecture decision
- The one-time payment model and why subscriptions felt wrong for this type of app
- What you'd do differently

HN rewards honesty and technical depth. Don't oversell — explain the tradeoffs you made and what's still rough.

---

## Phase 2 — Content & Organic (Weeks 2–6, ongoing)

### 2.1 Twitter/X — Build in Public

The "build in public" angle has a natural audience on Twitter/X. You've already built something real through Phase 13 — that story is worth telling.

**Content that works:**

- Short demo videos of RSVP at 500+ WPM — this is visually arresting. People stop scrolling. Post one every 2 weeks.
- "What I learned building a fully offline app in 2025" thread — technical credibility
- "Why I chose a one-time payment over a subscription" — will get retweets from people frustrated with SaaS
- Before/after: "Reading this 180-page report used to take me 3 hours. Now 45 minutes." Show the math.
- Share the Play Store link in every post, but lead with the content

**Accounts to engage with / tag:** @levelsio (indie maker audience), productivity accounts, any account that posts about "subscription fatigue"

### 2.2 YouTube — One Demo Video Is Worth 50 Tweets

A 90-second screen recording showing:
1. Opening a dense PDF (something recognisable like an academic paper or annual report)
2. Switching to RSVP at 400 WPM — the word flashing is inherently watchable
3. Bumping to 600 WPM briefly to show the range
4. Switching to FocusBold — the visual highlight is compelling
5. The one-time paywall screen

This is a discovery asset. Optimise the title and description for "speed reading android", "RSVP reading app", "bionic reading android". Even 5,000 views drives meaningful installs.

Post it on YouTube, then cut a 30-second version for TikTok/Instagram Reels. The RSVP visual is TikTok-native — fast, hypnotic, visually unique.

### 2.3 Niche Community Seeding (ongoing)

These have smaller audiences but higher conversion because the pain is specific:

- **Discord servers:** There are large study/productivity Discords (e.g., Study Together, various university servers). DM the mods, offer free Pro codes in exchange for a post.
- **Facebook Groups:** "PhD Students", "Medical Students", "Law Students", "Self Improvement" — still high engagement for practical tools
- **Telegram channels:** Large productivity / student channels, especially in Tier C markets (India specifically — Hindi OCR support is a genuine differentiator, market this)
- **LinkedIn:** Post targeted at professionals who "read reports all day". The privacy-first angle resonates with corporate users. Frame it as a tool for analysts, consultants, lawyers.

---

## Phase 3 — Press & Reviews (Weeks 4–8)

### 3.1 App Review Sites

These provide backlinks and long-tail search traffic. Write the pitch email in 3 sentences: what it does, who it's for, why it's different (offline + one-time payment).

Target list:
- Android Police
- 9to5Google
- XDA Developers (also has a large forums community — post there too)
- AppAdvice
- Lifehacker (pitch angle: "how to read faster using an app")
- MakeUseOf

### 3.2 Micro-Influencers (Better ROI Than Macro)

Don't go after big productivity YouTubers yet — they have a 3–6 month review backlog. Target:

- YouTubers/TikTokers with 10K–100K followers covering: study tips, note-taking, grad school life, self-improvement
- Offer a free Pro code (costs you nothing) and a short brief
- The RSVP visual makes their content more interesting — it's a hook they can use

Search terms to find them: "study with me", "grad school tips", "how to read faster", "law school study tips"

---

## Phase 4 — Conversion Optimisation (Ongoing from day 1)

### 4.1 Free-to-Pro Conversion

The free tier is generous by design — this is a strength, not a weakness. The goal is to make the free experience so good that users trust you before they pay.

**Upgrade trigger points (in priority order):**

1. When a user tries to open a DOCX/TXT — they're already in the habit, one tap to upgrade
2. Dashboard / analytics — users who care about their reading stats are your best Pro prospects
3. After completing a file — "You just read 47 pages. See your reading stats and WPM progress →" (Pro upsell at a positive moment)
4. On 3rd file import — user is clearly engaged; surface the Pro paywall with "You're using FlowRead a lot..."

**Paywall copy principles:**
- Lead with DOCX/URL/Dashboard as the Pro features (these are the most tangible)
- Never say "upgrade". Say "unlock" or "get lifetime access".
- Show the math: "$9.99 once vs $8/month elsewhere = pays for itself in 5 weeks"
- The one-time price is the closer. Make it large. Make it the last thing they read before tapping Buy.

### 4.2 OCR Vision Upsell

The OCR add-on is a second conversion event — Pro users who hit a scanned PDF are the ideal target.

The current flow (banner + upgrade CTA on scanned PDFs) is already well-positioned. Make sure:
- The OCR banner appears instantly — no delay
- The upgrade CTA shows the localized price immediately (already implemented via `queryProducts`)
- Post-OCR: "Scanned in X seconds on-device. No file uploaded anywhere." — reinforce the privacy win at the moment of delight

---

## India Market — Specific Strategy

India is your single largest Tier C opportunity. FlowRead has three genuine advantages there:

1. **Hindi/Devanagari OCR** — almost no competitors. This is a real moat in a 600M+ Hindi-speaker market.
2. **Offline-first** — critical in markets with unreliable connectivity
3. **One-time low price** — at ~₹199 (PPP-adjusted), price is not a barrier

**India-specific actions:**
- Post in r/india, r/IndiaSpeaks, r/DesiStudents with the Hindi OCR angle
- Reach out to Indian education YouTubers / coaching channels (UPSC, CA, GATE prep channels have millions of subscribers)
- Tweet at Indian productivity accounts in Hindi — "अब हिंदी PDFs को तेज़ी से पढ़ें" (Read Hindi PDFs faster)
- Telegram is huge in India — there are large study channels with 50K–500K members

---

## iOS Launch Strategy (When Ready)

iOS launch is a second major distribution event. Don't squander it by launching quietly.

- Coordinate the App Store submission with a Product Hunt re-launch (many tools do "now on iOS" launches and get featured again)
- Apple features apps with strong design — the dark warm aesthetic and clean UI is well-suited. Apply for App Store feature via the developer portal
- iOS price at $14.99 is justified and expected. Don't second-guess it.
- The TestFlight beta phase is distribution too — get 50+ active TestFlight users before public launch; their reviews and word-of-mouth matter

---

## Metrics to Track (Free Tools Only)

Since there's no backend, rely on:
- **Play Console** — installs, retention (D1/D7/D30), crashes, rating
- **Play Console Revenue** — conversion rate (installs → Pro purchase)
- **Reddit/PH/HN** — upvotes and comment engagement as a proxy for message resonance
- **Search keywords in Play Console** — tells you exactly how people are finding you

**Target benchmarks for first 90 days:**
- 1,000 installs
- D7 retention ≥ 25% (users who open the app 7 days after install)
- Pro conversion ≥ 3% of active users
- Rating ≥ 4.5 stars

---

## What NOT to Do

- **Don't run paid ads yet.** LTV is unknown, and $9.99 one-time with 15% Play Store fee leaves thin margin for paid CAC. Organic first.
- **Don't spread across all channels simultaneously.** Pick one channel per week, do it well, measure, then move to the next.
- **Don't price-compete downward.** The one-time model is the differentiation. Avoid any "introductory 50% off" framing — it devalues the lifetime price.
- **Don't wait for iOS to launch Android marketing.** Every week of organic growth on Android compounds. Start now.
- **Don't hide limitations.** Honest about what doesn't work (scanned PDFs, multi-column, RTL) — users who discover this themselves leave 1-star reviews. Users told upfront respect the transparency.

---

## 30-Day Launch Sprint Checklist

**Week 1**
- [ ] Finalise ASO: title, description, keywords, screenshots on Play Store
- [ ] Post on r/androidapps, r/productivity (separate posts, different angles)
- [ ] Record 90-second demo video (screen record is fine)
- [ ] Set up Twitter/X presence if not already done

**Week 2**
- [ ] Product Hunt launch (Tuesday or Wednesday)
- [ ] Post demo video to YouTube, cut 30s clip for TikTok/Reels
- [ ] Post in 2–3 more targeted subreddits (r/GradSchool, r/lawschool, etc.)

**Week 3**
- [ ] Show HN post
- [ ] Start emailing 5 app review sites (Android Police, XDA, etc.)
- [ ] Identify 3–5 micro-influencers, send free Pro codes

**Week 4**
- [ ] Review Play Console data — which keywords driving installs?
- [ ] Post first "build in public" Twitter thread
- [ ] India-specific: post in Indian study communities / Telegram channels
- [ ] Assess D7 retention — if < 20%, focus on onboarding before more distribution

---

*Updated: June 2026. Revisit after iOS launch for Phase 2 tactics.*
