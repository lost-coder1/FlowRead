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

## 2. Demo video script (Play requires one)

Target length 45–60s, screen recording, no narration needed — captions carry it.
Record on a device in English; §27's Hindi footage debt does not apply, this is not a promo.

1. **0–8s** — FlowRead Settings → Nudge. Show the feature toggle **off**. Pull down the
   notification shade: **no FlowRead notification**. Caption: *"Nudge off — no service running."*
2. **8–18s** — Turn the nudge on. Tap "Choose apps", select Instagram. Caption: *"The user
   nominates their own distracting app."*
3. **18–26s** — The usage-access disclosure screen, then Settings → Usage access → FlowRead →
   grant. Caption: *"FlowRead explains what it needs before asking."*
4. **26–32s** — Shade again: the FlowRead notification is now present and reads its calm copy.
   Caption: *"The service starts only once a target app is chosen."*
5. **32–45s** — Open Instagram, scroll. The nudge screen appears. Show **both** buttons: "Start
   reading" and "Continue to Instagram anyway". Caption: *"A prompt, never a block — always one
   tap to continue."* (§8.1 — the escape hatch must be legible in frame, per §27 rule 2.)
6. **45–55s** — Back to Settings, remove the last target app. Shade: **notification gone**.
   Caption: *"Remove the last app and the service stops."*

Beat 6 is the one that matters to a reviewer and it is the one we would be tempted to cut.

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
