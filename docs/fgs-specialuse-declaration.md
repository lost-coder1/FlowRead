# `specialUse` foreground service — Play Console declaration draft

**Status:** draft, not filed. Written 2026-11-30, on `nudge-usagestats-backend`.
**Why this exists:** the §8.4 detection swap is only worth building if this argument survives
Play review. If the declaration is rejected the branch is dead and accessibility stays.

**Prompted by:** Google Pay blocking UPI payments on devices where FlowRead's
`AccessibilityService` is enabled. Verified 2026-11-30 on the owner's own device with a
**Play Store install**, so the block fires on Play Integrity's `KNOWN_CONTROLLING` verdict,
not only on sideloaded `UNKNOWN_` installs. Not Pixel-specific, not GPay-specific — any app
reading `appAccessRiskVerdict` can refuse us.

---

## 1. What we would declare

Service type: `specialUse`
Subtype property value: `habit_interception_app_foreground_detection`

### Justification text (Play Console field)

> FlowRead is a reading-habit app. Its core feature lets the user nominate apps that distract
> them and receive a calm, one-tap-dismissable prompt to read a book instead, after they have
> spent a chosen number of minutes in one of those apps.
>
> Delivering that requires knowing, in near real time, which of the user's own nominated apps
> is in the foreground and for how long. `UsageStatsManager.queryEvents()` is retroactive — it
> has no listener API — so the only way to notice the threshold being crossed *while the user
> is still in the app* is a low-frequency poll, which needs a process that stays alive.
>
> No other foreground service type applies: we are not playing media, syncing data, using the
> camera, microphone or location, running a call, projecting the screen, or tracking a workout.
> The work is short-lived per check but open-ended in duration, so `shortService` does not fit
> either.
>
> The service runs only while the user has enabled the nudge feature and has nominated at least
> one app. It is stopped entirely when the feature is turned off or the last target is removed.
> It reads only package names of apps the user explicitly selected; it does not read screen
> content, and FlowRead has no backend that receives any of it.
>
> We previously implemented this with an `AccessibilityService` and are migrating away from it
> precisely because that API is too broad for this purpose, and because payment apps correctly
> treat an enabled accessibility service as a risk signal.

### Permissions added
- `android.permission.FOREGROUND_SERVICE` (normal)
- `android.permission.FOREGROUND_SERVICE_SPECIAL_USE` (normal)
- `android.permission.PACKAGE_USAGE_STATS` — **already declared**, becomes mandatory (§8.4 rule 3
  reversed, owner signed off)

### Permissions removed
- the `BIND_ACCESSIBILITY_SERVICE` service declaration and `nudge_accessibility_service.xml`
- `SYSTEM_ALERT_WINDOW` is **retained** — still required to raise the nudge activity from the
  background (§8.4 rule 2). It is not itself a GPay trigger: GPay blocks on an app *actively
  drawing* an overlay, which we only do at the moment of a nudge, and nobody nominates GPay.

---

## 2. Demo video — recorded and rendered 2026-11-30

**File:** `video/out/fgs-demo.mp4` (1080x2340, 97s, silent). **Source capture:**
`video/public/clips/fgs/demo.mp4`. **Composition:** `FgsDemo` in `video/src/flowread/FgsDemo.tsx`.

Shot on the owner's Galaxy S23 FE (Android 16) against the real build. Deliberately **not** a cut
of Section 27's store promo, and that promo cannot stand in for it: the promo footage predates this
change, so there is no foreground-service notification anywhere in it, and that notification is the
single thing the reviewer most needs to see.

Three rules, each the opposite of the promo's:
- **Portrait, full frame, unscaled.** Letterboxing into the promo's 1920x1080 would shrink the phone
  UI to a third of the frame, and notification text has to stay readable.
- **Silent.** A reviewer may watch muted, so nothing audible is load-bearing.
- **Captions get their own band below the footage, never over it.** The bottom of the phone screen
  is where "Continue to Chrome anyway" lives, and Section 27 rule 2 exists because a caption
  claiming choice over footage that hid the escape hatch is worse than no video. Each caption is
  also timed to land *after* the thing it describes is on screen.

**What the video shows, in order:**
1. Settings, nudge section: the chosen app, **Usage access: On**, **Display over other apps: On**,
   **Reading watch: Running**. The service is the user's own configuration, made visible.
2. The notification drawer, with the service's own words: *"Watching for the apps you chose --
   FlowRead sees only which app is open. Tap to change this."*
3. The chosen app is opened. The nudge appears, with **Start reading** and **Continue to [App]
   anyway** both fully in frame, and the honest *"Nudge 1 of 3 today"* line beneath them.
4. In Settings the feature is switched off. The section collapses.
5. The drawer again: **the notification is gone.** The service stopped itself.
6. Switched back on: **Reading watch: Running** returns.

**Beat 5 is the one the reviewer is actually scoring.** "Does not run when it has nothing to do" is
the criterion we claim and the only one of the five provable on camera. The original script removed
the last target app; the recorded cut uses the feature toggle, which exercises the same `stopSelf()`
path through `FlowReadNudgeService.sync()` and is unambiguous on screen.

### Capturing it again, if it is ever needed

Three things cost real time and are worth not rediscovering:

- **The target app must have no personal content.** The first capture nudged off Reddit and caught
  a real feed, a real incoming call with the caller's name and photo, and a bank notification
  carrying a payment amount. A Play submission publishes all of that. The shipped cut nudges off
  **Chrome, parked on FlowRead's own privacy-policy page**. Section 27 rule 4 already says the feed
  is drawn, never recorded; this is the same rule one step further out.
- **Clear the notification drawer immediately before each shade beat, and re-post ours after.**
  Section 8.4 forbids `setOngoing(true)`, so a Clear takes FlowRead's notification too and
  `NudgeFeature.restartWatch()` is what brings it back. Samsung also collapses low-importance
  notifications under "N more notifications", which has to be tapped open or the beat shows nothing.
- **Drive the device with pre-measured coordinates, not a live bridge.** The WebView's content is
  not in the accessibility tree, so elements can only be located through the Chrome DevTools
  endpoint -- and each such call costs ~10s over wireless debugging. Timing captions to a script's
  sleeps drifted the first attempt to 465s against a 120s recording limit. Position the screen with
  one DevTools call *before* the recording starts, then use `adb shell input tap` alone during it.

---

## 3. Honest read on whether this passes

Play's stated criteria for a `specialUse` grant, scored as we actually stand:

| Criterion | Us |
|---|---|
| No other FGS type fits | **Pass**, cleanly. None of the other 13 is even arguable. |
| Delivers user-visible value | **Pass.** It is the app's headline feature, not a background chore. |
| Does not run when not needed | **Pass**, if beat 6 is true in code — stop the service when the target list empties or the feature is disabled. **This must be built, not claimed.** |
| Is initiated by the user or is user perceptible | **Weak.** The user initiates it by nominating an app, and the notification makes it perceptible — but the service runs for days without the user doing anything. A reviewer could read this either way. |
| Runs only as long as necessary | **Weak, arguably fail.** "As long as necessary" is indefinite here by design. Our answer is that the user chose indefinite when they turned the feature on, and can end it in one tap. |

**Assessment: roughly a coin flip.** Three clean passes, two criteria where our honest answer
is "indefinitely, by the user's choice". The strongest thing in our favour is the migration
story — we are moving *away* from accessibility to a narrower API, which is the direction Play
has been pushing the whole ecosystem.

**If it is rejected,** the fallback is not another technical route; it is accepting the GPay
block and shipping the §1.5 honest-limitations disclosure so FlowRead stops being blamed in
reviews for something it is not hiding.

---

## 4. What this does not fix

- **Android 17 Advanced Protection Mode** is a separate threat to the accessibility API and this
  swap does happen to dodge it. Not a reason on its own; a bonus if the swap proceeds.
- **Open-triggered nudges become 10–30s late**, because polling replaces an event. Threshold
  nudges are unaffected, and sitting measurement actually improves (`queryEvents` RESUMED/PAUSED
  pairs are exact, where §8.3's wall-clock timing is a workaround).
- **Existing nudge users lose their accessibility grant on update** and must grant usage access.
  Silently losing the feature would breach §1.5 — an upgrade path is owed.
