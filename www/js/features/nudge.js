/* Reading habit interception — the "nudge" (Claude.md §9).
 *
 * A nudge is NOT a block (§1.6, §9.1). Every nudge screen carries a visible,
 * one-tap "Continue to <app> anyway" that is never hidden, never delayed behind
 * a timer, and never costs the user anything. §21 calls this a product/legal
 * rule rather than a style preference: do not let a later change weaken it
 * without a logged product-owner decision.
 *
 * Detection lives in FlowReadNudgeService, which decides whether to nudge using
 * NudgeGate — in Java, because the service must work when this WebView is dead.
 * The rules are mirrored in DEFAULTS below purely so Settings can show and edit
 * them; the native side is the one that actually enforces them.
 */

const NudgeFeature = (function() {
  const KEY_ENABLED = 'fr_nudge_enabled';
  const KEY_MIN_MINUTES = 'fr_nudge_min_minutes';
  const KEY_MIN_OPENS = 'fr_nudge_min_opens';
  const KEY_DAILY_CAP = 'fr_nudge_daily_cap';
  const KEY_BACKOFF = 'fr_nudge_backoff_dismissals';
  const KEY_UNLOCK_PAGES = 'fr_nudge_unlock_pages';
  const KEY_DISCLOSED = 'fr_nudge_disclosed';
  const KEY_TRIGGER_MODE = 'fr_nudge_trigger_mode';
  const KEY_PROMPTED = 'fr_nudge_prompted';
  /* "The watch stopped and would not restart" — §8.4. Set on the transition so
     the notification fires once rather than on every resume, and read by the
     home card. localStorage per §20: UI state, not purchase state. */
  const KEY_WATCH_ALARM = 'fr_nudge_watch_alarm';

  /* The two triggers are independent, not a choice between them: a user can
     have either, both, or neither. Stored as a comma-separated list, which
     NudgeGate reads from the shared prefs store and is the side that enforces.
     With both on the user gets both moments, not one: §9.3a made these
     orthogonal — `every_open` fires at the open and never mid-session, the
     threshold fires from inside a sitting and never at the open — so neither
     subsumes the other. This comment used to say that it did, which was true of
     the original design and stopped being true when the threshold learned to
     fire during a session. */
  const MODE_THRESHOLD = 'threshold';
  const MODE_EVERY_OPEN = 'every_open';

  /* Q2 starting values, signed off 2026-09-20. All are settings, none are
     hardcoded at the call site — §9.2 step 5 is explicit about that. */
  const DEFAULTS = {
    minMinutes: 15,
    minOpens: 3,
    dailyCap: 3,
    backoffDismissals: 3,
    unlockPages: 2,
  };

  /* What each reader profile means for the nudge (§10, onboarding intro screen).
     The question asked is "what kind of reader are you", not "how many pages
     should unlock Instagram" — nobody can answer the second one before they
     have used the app, which is why these were four preset numbers no user ever
     saw. A self-description they can answer honestly is turned into settings
     here.

     Two of the five settings vary, and three deliberately do not:
     `dailyCap` and `backoffDismissals` are the anti-nagging guardrails (§1.6),
     not taste — a keen reader does not want to be nudged ten times a day — and
     the trigger mode stays threshold-only, because "nudge me every time I open
     it" is a strong behavioural choice rather than a consequence of reading a
     lot.

     These write into the same keys the Settings sliders read and write, so the
     profile is a starting point rather than a mode: every value it sets is
     visible on the Settings screen afterwards and can be moved from there
     (§1.5, nothing set behind the user's back). Both land inside the existing
     slider ranges — minutes 5–60 step 5, pages 1–10 — so nothing the profile
     chooses is a value the user cannot get back to by hand. */
  const PROFILES = {
    light:  { minMinutes: 20, unlockPages: 2 },
    medium: { minMinutes: 15, unlockPages: 4 },
    heavy:  { minMinutes: 10, unlockPages: 7 },
  };

  /* Skipping the question leaves DEFAULTS in place, which is §9.2's signed-off
     15 min / 2 pages and not any of the three profiles. That is intentional:
     the default has to stand on its own for a user who declines to answer. */
  function applyReaderProfile(name) {
    const p = PROFILES[name];
    if (!p) return false;
    saveReaderProfile(name);
    localStorage.setItem(KEY_MIN_MINUTES, String(p.minMinutes));
    localStorage.setItem(KEY_UNLOCK_PAGES, String(p.unlockPages));
    /* One push for both, rather than setSetting() twice: the native gate reads
       the whole set, and two writes would have it briefly see a half-applied
       profile. */
    _pushSettings();
    return true;
  }

  /* How long a given app stays un-nudged after each outcome. Dismissing buys a
     short breather; reading to the threshold buys a proper session (§9.7). */
  const DISMISS_SUPPRESS_MINUTES = 10;

  /* Escaping in every-open mode cannot suppress for long — the next open is the
     whole point of the mode — but it cannot suppress for nothing either: the
     app coming back to the front IS a window-state change, so a zero window
     re-nudges instantly and traps the user in a loop. Just long enough to cover
     the return to the app they asked to be let into. */
  const EVERY_OPEN_SKIP_SUPPRESS_MINUTES = 2;

  /* What a completed read buys the app it was earned on.
   
     This was a flat 60 minutes, and it was wrong (owner, 2026-11-30). It
     overrode the one number the user actually set: someone who chose "nudge me
     after 5 minutes" read their pages, went back to the app, and then had an
     hour of silence they never asked for. §8.2 rule 8 says meeting the
     threshold *restarts that app's sitting from zero* — which means the next
     nudge is due after the interval the user chose, counted from the read. A
     fixed hour on top of that contradicts the rule it was supposed to
     implement.
   
     It was also what made the feature look broken on two apps at once, because
     the windows overlap: read on X at 16:48 and the hour runs to 17:48, so
     testing X again at 17:06 produced nothing and looked like the second app
     not working. One silence, three symptoms.
   
     So: the user's own threshold governs. The floor is the every-open grace,
     for the reason that constant exists — the app returning to the front is
     itself the thing the poll sees next, and a zero window re-nudges instantly.
     With only "every time I open it" on there is no threshold to honour, so the
     floor is the whole answer and the next genuine open nudges, which is what
     that mode promises. */
  function _unlockSuppressMinutes() {
    if (!hasTrigger(MODE_THRESHOLD)) return EVERY_OPEN_SKIP_SUPPRESS_MINUTES;
    return Math.max(EVERY_OPEN_SKIP_SUPPRESS_MINUTES, settings().minMinutes);
  }

  /* How old a handoff may be before it is junk rather than a live interception. */
  const STALE_AFTER_MS = 120000;

  let _pending = null;   /* { packageName, label, minutes, opens } awaiting a screen */
  let _incomingInFlight = false;  /* one render at a time across the three paths */

  function _plugin() {
    return (typeof Capacitor !== 'undefined' &&
            Capacitor.Plugins &&
            Capacitor.Plugins.FlowReadNudge)
      ? Capacitor.Plugins.FlowReadNudge : null;
  }

  function isAvailable() { return !!_plugin(); }

  function isEnabled() { return localStorage.getItem(KEY_ENABLED) !== 'false'; }

  function setEnabled(on) {
    localStorage.setItem(KEY_ENABLED, on ? 'true' : 'false');
    return _pushSettings();
  }

  function hasSeenDisclosure() { return localStorage.getItem(KEY_DISCLOSED) === 'true'; }

  function getSetting(key, fallback) {
    const raw = localStorage.getItem(key);
    const n = parseInt(raw, 10);
    return (raw !== null && isFinite(n) && n > 0) ? n : fallback;
  }

  function settings() {
    return {
      minMinutes: getSetting(KEY_MIN_MINUTES, DEFAULTS.minMinutes),
      minOpens: getSetting(KEY_MIN_OPENS, DEFAULTS.minOpens),
      dailyCap: getSetting(KEY_DAILY_CAP, DEFAULTS.dailyCap),
      backoffDismissals: getSetting(KEY_BACKOFF, DEFAULTS.backoffDismissals),
      unlockPages: getSetting(KEY_UNLOCK_PAGES, DEFAULTS.unlockPages),
    };
  }

  /* A legacy single value ("threshold") parses as a one-item list unchanged. */
  function triggers() {
    const raw = localStorage.getItem(KEY_TRIGGER_MODE);
    if (raw === null) return [MODE_THRESHOLD];
    const list = raw.split(',').map(function(x) { return x.trim(); })
      .filter(function(x) { return x === MODE_THRESHOLD || x === MODE_EVERY_OPEN; });
    return list;
  }

  function hasTrigger(mode) { return triggers().indexOf(mode) !== -1; }

  function setTrigger(mode, on) {
    const list = triggers().filter(function(x) { return x !== mode; });
    if (on) list.push(mode);
    localStorage.setItem(KEY_TRIGGER_MODE, list.join(','));
    return _pushSettings();
  }

  function setSetting(key, value) {
    localStorage.setItem(key, String(value));
    return _pushSettings();
  }

  /* The Java gate reads these from the same prefs store, so writing them here is
     enough — there is no separate native setter to keep in step.

     **Returns a promise, and callers that then read the state back must await
     it.** `getNudgeStatus` is served from these same prefs, so a caller that
     writes a setting and immediately re-reads the status is racing its own
     write — which is how the Settings status line came to show the previous
     daily cap until the screen was left and re-entered. Each individual write
     still swallows its own failure: one key failing should not reject the whole
     push and leave the caller thinking nothing was written. */
  function _pushSettings() {
    const prefs = (window.Capacitor && window.Capacitor.Plugins &&
                   window.Capacitor.Plugins.Preferences) || null;
    if (!prefs) return Promise.resolve();
    const s = settings();
    const write = {};
    write[KEY_ENABLED] = isEnabled() ? 'true' : 'false';
    write[KEY_MIN_MINUTES] = String(s.minMinutes);
    write[KEY_MIN_OPENS] = String(s.minOpens);
    write[KEY_DAILY_CAP] = String(s.dailyCap);
    write[KEY_BACKOFF] = String(s.backoffDismissals);
    write[KEY_TRIGGER_MODE] = triggers().join(',');
    return Promise.all(Object.keys(write).map(function(k) {
      return prefs.set({ key: k, value: write[k] }).catch(function() {});
    }));
  }

  /* ─── Permissions ──────────────────────────────────────────────────── */

  const _NO_PERMS = {
    overlay: false, usageAccess: false,
    serviceRunning: false, serviceWanted: false,
  };

  async function permissionState() {
    const p = _plugin();
    if (!p) return Object.assign({ available: false }, _NO_PERMS);
    try {
      const s = await p.getPermissionState();
      return {
        available: true,
        overlay: !!(s && s.overlay),
        usageAccess: !!(s && s.usageAccess),
        /* Two different questions, and §8.4 forbids collapsing them. The grant
           can be held while the watch is dead — that is precisely what the OEM
           battery managers do — so a UI that reads only the permission would
           report a working feature to someone who will never be nudged. */
        serviceRunning: !!(s && s.serviceRunning),
        serviceWanted: !!(s && s.serviceWanted),
      };
    } catch (_) {
      return Object.assign({ available: true }, _NO_PERMS);
    }
  }

  /* Usage access and overlay are both required since §8.4's swap — usage access
     is no longer an upgrade to the trigger, it is the only detection input there
     is, so without it there is no feature rather than a degraded one. */
  function isFullyConfigured(state) {
    return !!(state && state.usageAccess && state.overlay
              && NudgeAppsFeature.getTargets().length > 0);
  }

  /* Ask the native side to start or stop the watch to match current settings.
     The WebView is the only thing that notices the user coming back to the app,
     which is the one moment an OEM-killed service can be revived (§8.4). */
  async function syncService() {
    const p = _plugin();
    if (!p || typeof p.syncService !== 'function') return null;
    try {
      const r = await p.syncService();
      return { running: !!(r && r.running), wanted: !!(r && r.wanted) };
    } catch (_) { return null; }
  }

  async function openOverlaySettings() {
    const p = _plugin();
    if (!p) return false;
    try {
      const r = await p.openOverlaySettings();
      return !!(r && r.opened);
    } catch (_) { return false; }
  }

  /* The choke point, inherited from openAccessibilitySettings when §8.4 swapped
     the detection backend.

     Play's accessibility disclosure requirement no longer applies to us, but
     §1.5 and §9 require the *why* before any permission ask regardless — and
     this is now the grant the entire feature rests on, so if anything the duty
     is heavier than it was. Callers are expected to have shown the disclosure
     already, but the guarantee lives here too, because call sites get added and
     forgotten. That is the whole reason it was written this way the first time.

     Resolves false when the user backs out of the disclosure, which is the same
     answer the caller already handles for "no settings screen available". */
  async function openUsageAccessSettings() {
    const p = _plugin();
    if (!p) return false;
    if (!hasSeenDisclosure()) {
      return new Promise(function(resolve) {
        showDisclosure(function() {
          setEnabled(true);
          openUsageAccessSettings().then(resolve, function() { resolve(false); });
        }, function() { resolve(false); });
      });
    }
    try {
      /* Usage access has no per-app deep link at all: it lands on an unsorted
         list of every app on the device with nothing pointing at FlowRead.
         Saying what to look for is the difference between three obvious taps
         and an abandoned grant (§1.5). The hint is passed down because only the
         native side can draw over the settings screen that is about to cover
         this one. */
      const r = await p.openUsageAccessSettings({
        listHint: t('settings.nudge.perm_usage_path'),
      });
      return !!(r && r.opened);
    } catch (_) { return false; }
  }

  /* ─── Diagnostics ──────────────────────────────────────────────────── */

  /* Every reason the gate declines to nudge is invisible from the outside, and
     the back-off is the worst of them: three skips silences an app for the rest
     of the day with nothing on screen saying so. Settings shows this (§1.5). */
  async function statusFor(packageName) {
    const p = _plugin();
    if (!p || typeof p.getNudgeStatus !== 'function' || !packageName) return null;
    try {
      const s = await p.getNudgeStatus({ packageName: packageName });
      return (s && typeof s.nudges === 'number') ? s : null;
    } catch (_) { return null; }
  }

  async function resetState(packageName) {
    const p = _plugin();
    if (!p || typeof p.resetNudgeState !== 'function' || !packageName) return;
    try { await p.resetNudgeState({ packageName: packageName }); } catch (_) {}
  }

  /* ─── Disclosure ───────────────────────────────────────────────────── */

  /* Play policy requires a prominent disclosure before the accessibility grant,
     and §10.1 requires the *why* before any permission ask regardless. This is
     the one screen that must not be skippable on the way to the grant. */
  function showDisclosure(onAccept, onCancel) {
    const root = qs('#modal-root');
    if (!root) { if (typeof onCancel === 'function') onCancel(); return; }
    /* Backing out has to be observable: a caller that is waiting on the answer
       before opening a settings page would otherwise wait forever. */
    let settled = false;
    function cancel() {
      if (settled) return;
      settled = true;
      closeActiveModal();
      if (typeof onCancel === 'function') onCancel();
    }
    closeActiveModal();
    AppState.activeModal = 'nudge-disclosure';

    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="modal-card nudge-disclosure-card" role="dialog" aria-modal="true">' +
          '<p class="modal-kicker">' + t('nudge.disclosure.kicker') + '</p>' +
          '<h2 class="modal-title">' + t('nudge.disclosure.title') + '</h2>' +
          '<p class="modal-body">' + t('nudge.disclosure.body') + '</p>' +
          '<ul class="modal-feature-list">' +
            '<li>' + t('nudge.disclosure.point1') + '</li>' +
            '<li>' + t('nudge.disclosure.point2') + '</li>' +
            '<li>' + t('nudge.disclosure.point3') + '</li>' +
          '</ul>' +
          '<p class="modal-note">' + t('nudge.disclosure.off') + '</p>' +
          '<div class="modal-actions">' +
            '<button class="btn btn-ghost" id="btn-nudge-disclosure-cancel">' + t('btn.not_now') + '</button>' +
            '<button class="btn btn-primary" id="btn-nudge-disclosure-ok">' + t('nudge.disclosure.btn_continue') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    qs('#btn-nudge-disclosure-cancel').addEventListener('click', cancel);
    qs('#modal-backdrop').addEventListener('click', function(event) {
      if (event.target.id === 'modal-backdrop') cancel();
    });
    qs('#btn-nudge-disclosure-ok').addEventListener('click', function() {
      if (settled) return;
      settled = true;
      localStorage.setItem(KEY_DISCLOSED, 'true');
      closeActiveModal();
      if (typeof onAccept === 'function') onAccept();
    });
  }

  /* ─── Asking for permissions at the moment they mean something ──────── */

  /* Each grant is a trip to a system settings page, so asking for all three up
     front is the worst version of this — it is three interruptions before the
     feature has done anything (§9.4a). Instead each is requested when the
     choice that needs it is made.

     Since §8.4's swap there are two, not three, and both are required: usage
     access is the detection input and overlay is what makes the nudge legal to
     draw. The old `usageAccess` option on this call is gone with the degraded
     mode it selected — callers that passed it were choosing whether to ask for
     an upgrade, and there is no longer an upgrade to ask for.
     Everything is skippable: "Later" leaves the controls in Settings. */
  async function promptMissingPermissions() {
    const state = await permissionState();
    if (!state.available) return;
    const rows = [];
    if (!state.usageAccess) {
      rows.push({ id: 'usage', open: openUsageAccessSettings,
                  label: t('settings.nudge.perm_usage'),
                  note: t('settings.nudge.perm_usage_short') });
    }
    if (!state.overlay) {
      rows.push({ id: 'overlay', open: openOverlaySettings,
                  label: t('settings.nudge.perm_overlay'),
                  note: t('settings.nudge.perm_overlay_short') });
    }
    if (!rows.length) return;
    _showPermissionModal(rows);
  }

  /* One button per grant rather than a forced chain: the user can take them in
     any order, or none, and come back to whichever they skipped. */
  function _showPermissionModal(rows) {
    const root = qs('#modal-root');
    if (!root) return;
    closeActiveModal();
    AppState.activeModal = 'nudge-permissions';

    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="modal-card nudge-perm-card" role="dialog" aria-modal="true">' +
          '<h2 class="modal-title">' + t('nudge.perm_prompt.title') + '</h2>' +
          '<p class="modal-body">' + t('nudge.perm_prompt.body') + '</p>' +
          rows.map(function(r) {
            return '<div class="settings-row nudge-perm-row">' +
                '<span class="settings-row-label">' + r.label + '</span>' +
                '<button class="btn btn-primary settings-inline-btn" data-grant="' + r.id + '">' +
                  t('settings.nudge.perm_grant') + '</button>' +
              '</div>' +
              '<p class="settings-copy text-muted nudge-perm-note">' + r.note + '</p>';
          }).join('') +
          '<div class="modal-actions">' +
            '<button class="btn btn-ghost" id="btn-nudge-perm-later">' +
              t('nudge.perm_prompt.btn_later') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    qs('#btn-nudge-perm-later').addEventListener('click', closeActiveModal);
    qs('#modal-backdrop').addEventListener('click', function(event) {
      if (event.target.id === 'modal-backdrop') closeActiveModal();
    });
    qsa('[data-grant]').forEach(function(btn) {
      btn.addEventListener('click', async function() {
        const row = rows.filter(function(r) { return r.id === btn.getAttribute('data-grant'); })[0];
        if (!row) return;
        closeActiveModal();
        const opened = await row.open();
        if (!opened) showToast(t('settings.nudge.perm_no_screen'));
      });
    });
  }

  /* ─── Incoming nudge ───────────────────────────────────────────────── */

  /* Reads without clearing. Three paths pull the handoff — cold start, the hot
     flowreadNudge event, and every resume — so that none of them has to win a
     race. Clearing on read would put that race straight back. */
  async function _readPending() {
    const p = _plugin();
    if (!p) return null;
    const read = (typeof p.peekPendingNudge === 'function')
      ? p.peekPendingNudge()
      : (typeof p.consumePendingNudge === 'function' ? p.consumePendingNudge() : null);
    if (!read) return null;
    try {
      const res = await read;
      if (!res || !res.pending) return null;
      /* N19. The handoff is written before the activity start, and that start can
         be dropped (no SYSTEM_ALERT_WINDOW, or Android simply refusing a
         background launch). An undelivered handoff must not sit in prefs waiting
         to ambush the user the next time they open FlowRead for their own
         reasons — by then they have long since left the app it was about.
         MainActivity sets "delivered" only on a real ACTION_NUDGE arrival.

         Older builds of the plugin do not report the field at all; treating
         undefined as delivered keeps them working rather than silently killing
         every nudge. */
      if (res.delivered === false) { _clearPending(); return null; }
      const parsed = JSON.parse(res.pending);
      /* "package" is what builds before this fix wrote. Accepting both means an
         update does not strand a handoff written by the older service. */
      const pkg = parsed && (parsed.packageName || parsed.package);
      /* Unusable rather than absent: drop it, or it is re-read on every resume
         for the rest of the session. */
      if (!pkg) { _clearPending(); return null; }
      /* A stale handoff from a previous run would drop the user into a nudge for
         an app they are no longer in. Two minutes is comfortably longer than a
         cold boot (i18n, IAP, library) on a slow device and far too short to
         resurrect anything from an earlier session. */
      if (parsed.at && Date.now() - parsed.at > STALE_AFTER_MS) { _clearPending(); return null; }
      return {
        packageName: pkg,
        label: parsed.label || pkg,
        minutes: typeof parsed.minutes === 'number' ? parsed.minutes : -1,
        opens: typeof parsed.opens === 'number' ? parsed.opens : 0,
        everyOpen: !!parsed.everyOpen,
        inSession: !!parsed.inSession,
      };
    } catch (_) {
      _clearPending();
      return null;
    }
  }

  function _clearPending() {
    const p = _plugin();
    if (p && typeof p.clearPendingNudge === 'function') {
      p.clearPendingNudge().catch(function() {});
    }
  }

  /* Safe to call any number of times, from any path, in any order. Resolves
     true when a nudge was actually put on screen. */
  async function _handleIncoming() {
    if (_incomingInFlight) return false;
    _incomingInFlight = true;
    try {
      const pending = await _readPending();
      if (!pending) return false;
      /* Already showing this exact interception — do not re-render underneath
         the user. Checked after the read, not before: a genuinely new handoff
         for a different app must still win, and renderNudge() clears the
         handoff anyway, so a repeat read normally finds nothing. */
      if (AppState.currentView === 'view-nudge' && _pending
          && _pending.packageName === pending.packageName) return false;
      renderNudge(pending.packageName, pending.label, pending);
      return true;
    } finally {
      _incomingInFlight = false;
    }
  }

  /* ─── Outcomes ─────────────────────────────────────────────────────── */

  /* The escape hatch. Always available, never penalised (§9.1, §9.2 step 7). */
  async function continueToApp() {
    const ctx = _pending;
    if (!ctx) { _goHome(); return; }
    _pending = null;
    AppState.nudgeContext = null;
    logEvent('nudge_skipped');
    const p = _plugin();
    if (p && typeof p.launchApp === 'function') {
      try {
        /* Which trigger actually raised THIS nudge, not which toggles happen to
           be on. Reading the toggle meant that with both enabled, a threshold
           nudge was handed the open-grace: the user skipped, two minutes
           passed, and the threshold — still crossed, because they were still
           in the same sitting — fired again immediately. `inSession` is the
           gate's own discriminator (it mirrors newOpen), so use that.

           "Every time I open it" means exactly that: skipping this one cannot
           buy ten minutes of silence, or the next open — the one the user asked
           to be nudged on — is swallowed. The daily cap still bounds it. */
        const raisedByOpen = !ctx.inSession && hasTrigger(MODE_EVERY_OPEN);
        /* A threshold nudge is answered by starting the stretch again, not by a
           fixed silence. The setting reads "after a while in the app", so after
           a skip the next one is due after that while, counted from now —
           anything shorter contradicts the words the user chose it by. Both
           halves are set to the same interval so neither can undercut the
           other: the clock restarts AND nothing is due until it has run. */
        const threshold = settings().minMinutes;
        await p.launchApp({
          packageName: ctx.packageName,
          suppressMinutes: raisedByOpen
            ? EVERY_OPEN_SKIP_SUPPRESS_MINUTES
            : (ctx.inSession ? threshold : DISMISS_SUPPRESS_MINUTES),
          dismissed: !raisedByOpen,
          restartSitting: !!ctx.inSession,
        });
        /* N20. The nudge view is still what FlowRead is showing — we handed the
           user to another app, we did not navigate. Leave it up and the next
           manual return to FlowRead lands on a spent nudge screen the user has
           to back out of. Nothing re-rendered it; it simply never went away.
           Reset to home behind them so returning lands somewhere sensible. */
        _goHome();
        return;
      } catch (_) {}
    }
    /* Could not launch it — never strand the user on the nudge screen. */
    showToast(t('nudge.toast.could_not_open', { app: ctx.label }));
    _goHome();
  }

  /* Reading to the threshold unlocks ONLY the app that was asked for; every
     other target keeps its own independent counters (§9.7). */
  async function _unlockAndReturn() {
    const ctx = AppState.nudgeContext;
    if (!ctx) return;
    AppState.nudgeContext = null;
    logEvent('nudge_read_completed', { pages: settings().unlockPages });
    const p = _plugin();
    if (p && typeof p.launchApp === 'function') {
      try {
        await p.launchApp({
          packageName: ctx.packageName,
          suppressMinutes: _unlockSuppressMinutes(),
          dismissed: false,
        });
        /* Deliberately NOT _goHome() here, unlike the escape path. The view left
           behind is the reader, not a spent nudge screen — the user was reading,
           and N2's rule is that someone returning to a book is exactly who must
           not be bounced out of it. */
        return;
      } catch (_) {}
    }
    showToast(t('nudge.toast.unlocked', { app: ctx.label }));
  }

  /* Called from page.js on every page turn while a nudged read is in progress.
     Page mode knows where its real page boundaries are, so this is the exact
     count and the only count while it is the engine in use — onReadProgress
     below returns early for it. Every other engine goes through that instead.

     One page forward is one page read. Nothing else counts.

     This used to anchor one page behind the first turn it saw and then measure
     the distance from that anchor, which assumed the first turn was forward. It
     is not always: a reader who opens on page 10 and swipes *back* to 9 was
     anchored at 8 and immediately credited a page — so at the default threshold
     of one page, going backwards unlocked the app without a word being read.
     Reported from use. Measuring a distance was also what let the "last page"
     nav button credit the whole book in one tap.

     Counting turns instead of distance fixes both, and needs no anchor at all,
     which is just as well: page numbers are renumbered under us when the
     background measure pass finishes (§5.1 rule 3), so an anchor taken early in
     a read does not mean the same thing later. A delta read inside a single turn
     is immune to that.

     A backward turn is not a penalty either — it simply earns nothing, and the
     page it undoes can be earned again by turning forward over it. Re-reading is
     reading (the same generosity onReadProgress shows when it re-anchors on a
     backward jump). A multi-page jump earns nothing because it is navigation,
     not reading. */
  function onPageTurn(pageIndex, fromPage) {
    const ctx = AppState.nudgeContext;
    if (!ctx || ctx.done) return;
    if (typeof pageIndex !== 'number' || typeof fromPage !== 'number') return;
    if (pageIndex - fromPage !== 1) return;
    ctx.pagesRead = (ctx.pagesRead || 0) + 1;
    if (ctx.pagesRead < settings().unlockPages) return;
    ctx.done = true;
    _showUnlockPrompt(ctx).catch(function() {});
  }

  /* Called from savePosition() — the one seam every engine already goes through
     — so a nudged read counts in RSVP, Chunk, Scroll and Focus Bold too, not
     only in Page mode. Without this, reading in any other engine could never
     reach the unlock and the user was left waiting for something that was never
     going to happen (§1.5).

     "Pages" is the unit the user set, so other engines convert: a Page-mode page
     on a phone runs roughly this many words. It is an approximation by nature —
     the point is that the effort asked for is the same size, not that the two
     paths agree to the word. */
  const WORDS_PER_PAGE = 220;

  /* The largest position change that can be reading rather than navigation. A
     single save step is one word in RSVP and Focus Bold, a few in Chunk, a dozen
     or so per frame in Scroll; the widest deliberate step is the −50/+50 skip
     buttons. Anything past this is a seek, a chapter tap or a §7 bridge jump. */
  const MAX_READ_STEP_WORDS = 100;

  function onReadProgress(wordIndex) {
    const ctx = AppState.nudgeContext;
    if (!ctx || ctx.done) return;
    if (typeof wordIndex !== 'number' || !isFinite(wordIndex)) return;
    /* Page mode counts its own turns exactly, through onPageTurn. Letting this
       approximation run there as well re-credited the same pages — and, worse,
       credited the forward jumps onPageTurn deliberately refuses, because a jump
       arrives here as nothing but a larger position. The "last page" button in
       the Page-mode nav bar therefore cleared a gate of any size in one tap,
       with onPageTurn declining the jump and this crediting it a line later.
       §9.5 says Page mode keeps its exact page count; this is what makes that
       true rather than merely intended. */
    if (AppState.currentEngine === 'page') return;
    if (typeof ctx.lastWord !== 'number') { ctx.lastWord = wordIndex; return; }
    const step = wordIndex - ctx.lastWord;
    ctx.lastWord = wordIndex;
    /* Backwards is a re-read: it earns nothing, and the ground can be earned
       again by reading forward over it. Re-anchoring (rather than letting the
       distance go negative) is what the anchor-based version got right and is
       kept. */
    if (step <= 0) return;
    /* Forward, but too far to have been read: navigation. Credited nothing, for
       the same reason a multi-page turn is — otherwise the gate is one seek
       wide. The position still stands; only the credit is refused. */
    if (step > MAX_READ_STEP_WORDS) return;
    /* Distance travelled, accumulated. The old measure — current position minus
       an anchor — could not tell reading from a jump, because both only ever
       showed up as a bigger number. */
    ctx.words = (ctx.words || 0) + step;
    ctx.pagesRead = Math.max(ctx.pagesRead || 0, Math.floor(ctx.words / WORDS_PER_PAGE));
    if (ctx.words < settings().unlockPages * WORDS_PER_PAGE) return;
    ctx.done = true;
    _showUnlockPrompt(ctx).catch(function() {});
  }

  /* Reading pays back the time already spent in the app.
     
     Applied the moment the threshold is met rather than when the user picks a
     button, because the reading is what earns it — at that point both buttons
     mean they read. Native owns the arithmetic (the minutes come from
     UsageStatsManager and cannot be zeroed, so a baseline is stored instead).
     Returns null when the plugin is too old to know about credits, and the copy
     falls back to the wording that shipped before them. */
  async function _creditClock(ctx) {
    const p = _plugin();
    if (!p || typeof p.creditRead !== 'function') return null;
    try {
      const res = await p.creditRead({ packageName: ctx.packageName });
      if (!res || typeof res.freshMinutes !== 'number') return null;
      return res;
    } catch (_) {
      return null;
    }
  }

  /* Offer the return, never force it — a user enjoying the book should not be
     ejected back into the app they were trying to avoid. */
  async function _showUnlockPrompt(ctx) {
    if (AppState.activeModal === 'nudge-unlock') return;
    const credit = await _creditClock(ctx);
    const root = qs('#modal-root');
    if (!root) return;
    closeActiveModal();
    AppState.activeModal = 'nudge-unlock';

    /* The variable reward (§9.2 step 8). Claimed only after activeModal is set,
       because the await above is a window in which a further page turn could
       arrive and ask for a second prompt — and this call is what writes the
       read into the counters, so running it twice would inflate them. */
    const cel = (typeof CelebrationFeature !== 'undefined')
      ? CelebrationFeature.forUnlock()
      : { tier: 'quiet', titleKey: 'nudge.unlock.title', earnedKey: 'nudge.unlock.earned.1',
          countKey: 'nudge.celebrate.count', weekCount: 0, total: 0, variant: null };

    /* Name what they did, then what it bought. The point of the reset is that
       the user can see it happen — a silent one is indistinguishable from
       nothing having changed (§1.5). */
    const minsRead = Math.max(1, Math.round((Date.now() - (ctx.startedAt || Date.now())) / 60000));
    const pagesRead = Math.max(settings().unlockPages, ctx.pagesRead || 0);
    const body = credit
      ? t(cel.earnedKey, { app: escapeHtml(ctx.label) })
      : t('nudge.unlock.body', { app: escapeHtml(ctx.label) });

    /* Everything verifiable, once, small and in mono (§2 — DM Mono is the labels
       and numbers face, which is what this is). Separating it from the sentence
       above is what lets that sentence actually rotate: the figures are still
       there for anyone who wants to check the reset happened (§1.5), and they
       are no longer the thing the user reads four times a week. */
    const receiptHtml = credit
      ? '<p class="nudge-unlock-receipt">' + tn('nudge.unlock.receipt', pagesRead, {
          pages: pagesRead,
          mins: minsRead,
          fresh: credit.freshMinutes,
        }) + '</p>'
      : '';

    /* The count is the most motivating true sentence available here, and the
       only one of its kind: how often this user picked the book, measured.
       Withheld at one, where it reads as a system message rather than
       encouragement, and withheld on a milestone, whose headline is already
       making a larger version of the same point. */
    const countHtml = (cel.weekCount >= 2 && cel.tier !== 'milestone')
      ? '<p class="nudge-unlock-count">' +
          tn(cel.countKey, cel.weekCount, { n: cel.weekCount }) + '</p>'
      : '';

    /* §23's one slot on the nudge path, and deliberately not on the nudge screen
       itself: there the two actions are peers and a third thing to read works
       against the escape hatch (§9.1). Here the threshold is already met, so
       nothing is being withheld and nothing is being interrupted — the user has
       just succeeded, which is when a "you can also…" is welcome rather than
       noise. Inert text, never a link: the one thing this modal is for is the
       choice between the book and the app they just earned, and navigating off
       it would throw away what they read for. */
    const tip = (typeof TipsFeature !== 'undefined') ? TipsFeature.pickForUnlock() : null;
    const tipHtml = tip ? '<p class="nudge-unlock-tip">' + escapeHtml(t(tip.key)) + '</p>' : '';

    /* The animation is a class on the card and nothing else — no extra element,
       no library, nothing to clean up. `cel.variant` is null for every quiet
       unlock and for anyone who has asked for reduced motion, which is what
       keeps the majority of unlocks still. */
    const cardClass = 'modal-card nudge-unlock-card' +
      (cel.tier === 'milestone' ? ' nudge-unlock-milestone' : '') +
      (cel.variant ? ' nudge-celebrate-' + cel.variant : '');

    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="' + cardClass + '" role="dialog" aria-modal="true">' +
          '<h2 class="modal-title">' + t(cel.titleKey, { n: cel.total }) + '</h2>' +
          '<p class="modal-body">' + body + '</p>' +
          receiptHtml +
          countHtml +
          tipHtml +
          '<div class="modal-actions">' +
            '<button class="btn btn-ghost" id="btn-nudge-keep-reading">' + t('nudge.unlock.keep_reading') + '</button>' +
            '<button class="btn btn-primary" id="btn-nudge-go">' +
              t('nudge.unlock.go', { app: escapeHtml(ctx.label) }) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    /* §28.7's first route, and the intended first ask: the celebration has been
       acknowledged and the user has just chosen the book over the app for the
       tenth time. Not inside the modal — §8.1 and §22 rule 1 keep anything that
       asks the user for something off the nudge path's screens — and never
       before `closeActiveModal()`, or Play's dialog would land on top of ours. */
    const _askReview = function() {
      if (typeof ReviewFeature === 'undefined') return;
      try { ReviewFeature.afterNudgeUnlock(cel.total); } catch (_) {}
    };

    qs('#btn-nudge-keep-reading').addEventListener('click', function() {
      closeActiveModal();
      /* They chose the book. Stop counting and stop asking for this read. */
      AppState.nudgeContext = null;
      const p = _plugin();
      if (p && typeof p.suppressApp === 'function') {
        p.suppressApp({
          packageName: ctx.packageName,
          minutes: _unlockSuppressMinutes(),
          dismissed: false,
        }).catch(function() {});
      }
      _askReview();
    });
    qs('#btn-nudge-go').addEventListener('click', function() {
      closeActiveModal();
      AppState.nudgeContext = ctx;
      /* Asked before leaving, not after: `_unlockAndReturn()` sends the user to
         the app they came from, and a dialog raised into a backgrounded WebView
         is a dialog nobody sees. Play may well show nothing here — which is
         why the ask is spent either way and never retried (§28.7 rule 3). */
      _askReview();
      _unlockAndReturn();
    });
  }

  /* ─── Start reading ────────────────────────────────────────────────── */

  /* The book the user was last reading — which is the only book a nudge can
     honestly call "continue". `loadLibrary()` is already sorted by lastOpened
     descending, and `resumeFromLibrary()` rewrites lastOpened on every open, so
     the first unfinished entry is it.

     This was previously "highest percentage, 5–95%", borrowed from
     notifications.js, where the question is genuinely different: a reminder
     asks which book is most likely to be finished next. A nudge is an
     interception of the moment, and the moment belongs to whatever the user
     actually has open. Field report: starting a new book and then being nudged
     reopened the old one, because the old one was further along — and it would
     have kept doing so until the new book overtook it, which is to say for the
     whole time the user was reading it. The percentage band made it worse at
     both ends: a book just started sat under the 5% floor and could not win at
     all. */
  function _inProgressBook() {
    if (typeof loadLibrary !== 'function') return null;
    const lib = loadLibrary();
    for (var i = 0; i < lib.length; i++) {
      const item = lib[i];
      if (!item || !item.wordCount) continue;
      /* Finished books are skipped rather than reopened from the top: §5.2
         makes completion a position, so "unfinished" is the same test the
         library's Read section uses. */
      if ((loadPosition(item.id) || 0) >= item.wordCount) continue;
      return item;
    }
    return null;
  }

  async function startReading() {
    const ctx = _pending;
    _pending = null;
    if (ctx) {
      AppState.nudgeContext = {
        packageName: ctx.packageName,
        label: ctx.label,
        /* For the credit copy: what they actually did, not what was asked. */
        startedAt: Date.now(),
        pagesRead: 0,
      };
    }
    logEvent('nudge_read_started');

    const book = _inProgressBook();
    if (book && typeof resumeFromLibrary === 'function') {
      /* §9.5: Page mode, because RSVP and Chunk are too high-effort right after
         an interception. The 2026-09-21 override that sent a nudged read to the
         user's own engine instead is gone — it existed only because Page mode's
         first paint was slow, and that is what this measures in one slab now.
         forceEngine is for this read alone and does not touch fr_last_engine. */
      await resumeFromLibrary(book, 'nudge', { forceEngine: 'page' });
      return;
    }

    /* No book in progress — Free Books, never an empty import screen (§9.5). */
    if (typeof renderFreeBooks === 'function') {
      AppState.readerSource = 'nudge';
      renderFreeBooks();
      switchView('view-free-books');
      return;
    }
    _goHome();
  }

  /* Leaving a nudged read early. Not a dismissal — they did engage — so the
     dismissal streak is left alone and they simply land back home. */
  function leaveNudgedRead() {
    const ctx = AppState.nudgeContext;
    AppState.nudgeContext = null;
    if (ctx) {
      const p = _plugin();
      if (p && typeof p.suppressApp === 'function') {
        p.suppressApp({
          packageName: ctx.packageName,
          minutes: DISMISS_SUPPRESS_MINUTES,
          dismissed: false,
        }).catch(function() {});
      }
    }
    _goHome();
  }

  function _goHome() {
    if (typeof renderUpload === 'function') {
      renderUpload();
      switchView('view-upload');
    }
  }

  /* ─── Nudge screen ─────────────────────────────────────────────────── */

  /* The headline names what actually happened. "Read a bit before Reddit?" is
     abstract; "You've been on Reddit for 18 minutes" is the thing the user can
     check against their own sense of the last hour. The figures come from the
     handoff, so they are the ones the gate decided on rather than a second
     query giving a slightly different answer. */
  function _headline(label, meta) {
    const pages = settings().unlockPages;
    /* The interception happened at the moment of opening, so the question is
       about what comes next — naming how long they were in there earlier today
       is both irrelevant and faintly accusing. */
    /* Interrupted mid-scroll rather than on the way in, so the sentence is in
       the present tense, and the figure is this stretch rather than the day's
       total. "You've been on Reddit for 120 minutes" was both a report on
       something finished and a number the user could do nothing about. */
    if (meta && meta.inSession && meta.minutes >= 1) {
      /* Pluralised on pages, not minutes: the minutes slider starts at 5 so
         that figure is never 1, while the pages setting goes down to 1. */
      return tn('nudge.screen.title_in_session', pages, { app: label, n: meta.minutes, pages: pages });
    }
    if (meta && meta.everyOpen) {
      return tn('nudge.screen.title_before', pages, { app: label, pages: pages });
    }
    /* Usage access denied, or under a minute in: the open count is all we know,
       and saying so is better than inventing precision (§1.5). */
    if (meta && meta.opens >= 2) {
      return tn('nudge.screen.title_opens', pages, { app: label, n: meta.opens, pages: pages });
    }
    return t('nudge.screen.title', { app: label });
  }

  /* A rotating line under the headline. The headline states the fact; this is
     where the point of the feature gets made — that this is how a reading habit
     is built. Rotating so it does not become wallpaper.

     §9.1 governs every one of these: no guilt, no shame, no "you've already
     failed" framing, nothing that implies skipping costs the user something.
     Warm and a little wry is the register; scolding is not. */
  const SUBTITLE_COUNT = 6;
  const SUB_LAST_KEY = 'fr_nudge_sub_last';

  function _subtitle() {
    const keys = [];
    for (var i = 1; i <= SUBTITLE_COUNT; i++) {
      const k = 'nudge.screen.sub.' + i;
      /* t() returns the key itself when it is missing, which is the only way to
         tell — so a short pool in one locale simply narrows the rotation rather
         than printing a raw key name. */
      if (t(k) !== k) keys.push(k);
    }
    if (!keys.length) return t('nudge.screen.subtitle');

    /* §26.4's discipline, which this pool was missing: the previous line is
       excluded rather than merely made unlikely. Six entries and a cap of three
       nudges a day means unseeded random repeats the line the user just read
       often enough to read as a fixed string — which is the one thing a rotating
       line must not do. Remembered in storage, not memory: consecutive nudges
       are nearly always separate app sessions, which is exactly when a repeat is
       most visible. */
    let last = null;
    try { last = localStorage.getItem(SUB_LAST_KEY); } catch (_) {}
    const pool = (keys.length > 1 && last)
      ? keys.filter(function(k) { return k !== last; })
      : keys;
    const key = pool[Math.floor(Math.random() * pool.length)];
    try { localStorage.setItem(SUB_LAST_KEY, key); } catch (_) {}
    return t(key);
  }

  /* How many of today's nudges this one is (owner, 2026-11-19). The daily cap is
     §9.3's main guard against the mechanic becoming nagging, and it was entirely
     invisible: a user had no way to know whether this was the first interruption
     of the day or the last, nor that the number was theirs to change. Saying so
     on the nudge itself is the §1.5 reading of a limit the user is subject to.

     The gate increments `nudges` when it decides to nudge, which happens before
     the handoff reaches us, so the figure already counts this one — n of cap,
     with no adjustment.

     Deliberately async and deliberately silent on failure. renderNudge must stay
     synchronous: the screen is raised over another app and waiting on a native
     round-trip before painting would leave the user looking at Instagram. So the
     line starts empty and fills a moment later, and if the call fails or the
     plugin is too old to answer, it simply stays empty — a nudge with no counter
     is fine, a nudge with a wrong counter is not.

     Small and muted by §16 and by the owner's instruction: readable, never
     competing with the headline or the escape hatch. */
  async function _paintNudgeCount(packageName) {
    if (!packageName) return;
    const status = await statusFor(packageName);
    if (!status) return;
    const n = status.nudges;
    const cap = status.dailyCap;
    if (typeof n !== 'number' || typeof cap !== 'number' || n < 1 || cap < 1) return;
    /* The screen may have been answered or replaced while the call was in
       flight, and a count painted onto a later nudge for a different app would
       be worse than none. */
    const el = qs('#nudge-count');
    if (!el || AppState.currentView !== 'view-nudge') return;
    /* Two lines, not one sentence: the count is the fact, and what the user can
       do about it is a separate, dimmer thought. Both affordances are named —
       the cap is a setting and today's tally has a Reset — because a limit the
       user cannot see how to change reads as the app's rule rather than theirs.
       `n` and `cap` are numbers checked above; the rest is i18n copy. */
    el.innerHTML =
      '<span class="nudge-count-line">' +
        ((n >= cap) ? t('nudge.screen.count_last')
                    : t('nudge.screen.count', { n: n, cap: cap })) +
      '</span>' +
      '<span class="nudge-count-hint">' + t('nudge.screen.count_hint') + '</span>';
  }

  /* The icon is cached when the apps are chosen and topped up at boot, so the
     usual case is instant and synchronous. The letter is a genuine last resort
     — an app chosen on a build before the cache existed, or one the system will
     not describe — and it is replaced in place the moment the real icon lands.
     The fetch asks about this package alone, never the whole launcher, because
     an interception that waits is not an interception (§8.1). */
  function _paintNudgeIcon(packageName) {
    const el = qs('#nudge-hero-icon');
    if (!el || typeof NudgeAppsFeature === 'undefined') return;

    if (_setIconArt(el, NudgeAppsFeature.iconFor(packageName))) return;
    if (typeof NudgeAppsFeature.ensureIcons !== 'function') return;

    /* Belt and braces: a rejected promise from here walks past any `try` to
       app.js's `unhandledrejection` boundary, which is the full-screen error
       card. A missing icon may never cost the user their nudge screen. */
    try {
      Promise.resolve(NudgeAppsFeature.ensureIcons([packageName])).then(function() {
        /* Only if this screen is still the one on show: the user may have
           answered the nudge while the icon was being fetched. */
        _setIconArt(qs('#nudge-hero-icon'), NudgeAppsFeature.iconFor(packageName));
      }).catch(function() {});
    } catch (_) {}
  }

  function _setIconArt(el, src) {
    if (!el || !src) return false;
    el.innerHTML = '<img src="' + escapeHtml(src) + '" alt="">';
    el.classList.add('has-art');
    return true;
  }

  function renderNudge(packageName, label, meta) {
    const view = qs('#view-nudge');
    if (!view) return;
    _pending = {
      packageName: packageName,
      label: label || packageName,
      minutes: meta && typeof meta.minutes === 'number' ? meta.minutes : -1,
      opens: meta && typeof meta.opens === 'number' ? meta.opens : 0,
      everyOpen: !!(meta && meta.everyOpen),
      inSession: !!(meta && meta.inSession),
    };
    logEvent('nudge_shown');

    const safeLabel = escapeHtml(_pending.label);

    /* Calm, not alarming (§16). No countdown, no streak-at-risk framing, no
       guilt copy — the escape hatch is a peer of the primary action, not a
       de-emphasised afterthought. */
    view.innerHTML =
      '<div class="nudge-screen">' +
        '<div class="nudge-body">' +
          /* The app's own icon, because a picture is recognised faster than a
             name read on a screen the user did not ask for. It names nothing
             the headline does not already say, so it carries `alt=""` and is
             decoration to a screen reader rather than a second announcement of
             the same app. Filled in below: a missing icon falls back to the
             initial, never to a broken image (§1.5). */
          '<div class="nudge-hero-icon" id="nudge-hero-icon">' +
            escapeHtml((_pending.label || '?').charAt(0).toUpperCase()) +
          '</div>' +
          '<p class="nudge-kicker">' + t('nudge.screen.kicker') + '</p>' +
          '<h1 class="nudge-title">' + _headline(safeLabel, _pending) + '</h1>' +
          '<p class="nudge-sub">' + _subtitle() + '</p>' +
        '</div>' +
        '<div class="nudge-actions">' +
          '<button class="btn btn-primary nudge-primary" id="btn-nudge-read">' +
            t('nudge.screen.btn_read') + '</button>' +
          '<button class="btn btn-ghost nudge-escape" id="btn-nudge-continue">' +
            t('nudge.screen.btn_continue', { app: safeLabel }) + '</button>' +
        '</div>' +
        /* Filled in asynchronously below — empty, not a guess, until the real
           figure is in hand. */
        '<p class="nudge-count" id="nudge-count"></p>' +
      '</div>';

    qs('#btn-nudge-read').addEventListener('click', startReading);
    qs('#btn-nudge-continue').addEventListener('click', continueToApp);
    _paintNudgeIcon(packageName);
    _paintNudgeCount(packageName);

    switchView('view-nudge');
    /* Only now. Clearing any earlier means a path that fails part-way through
       has thrown the interception away with nothing to show for it. */
    _clearPending();
  }

  /* ─── Boot ─────────────────────────────────────────────────────────── */

  /* Called by app.js on every foreground transition, ahead of its own
     stale-view routing, so a nudge arriving on this resume always wins. */
  async function handleResume() {
    if (!isAvailable()) return false;

    /* Coming back to the front is the one moment we can tell whether the watch
       survived (§8.4). Deliberately not awaited: it is a background repair and
       a report, and nothing on this path should wait on a native round-trip
       before showing the user what they came back for. */
    checkWatchHealth();

    /* A freshly delivered interception always wins. */
    if (await _handleIncoming()) return true;

    /* N21. Nothing new arrived, but a nudge screen is still what FlowRead is
       showing. That screen belongs to a moment that has passed: the user left it
       unanswered, went wherever they were going, and has now come back to
       FlowRead on their own terms. Putting it in front of them again is not a
       nudge, it is a queue — and it made the app look stuck, since backing out
       was the only way to reach home.

       The handoff was already cleared when the screen rendered, so this is the
       stale VIEW, not a repeat delivery. Reset it and let them land on home. */
    if (AppState.currentView === 'view-nudge') {
      _pending = null;
      _clearPending();
      _goHome();
      return true;
    }

    return false;
  }

  async function init() {
    if (!isAvailable()) return;
    _pushSettings();
    try { await NudgeAppsFeature.syncToNative(); } catch (_) {}

    /* Top up the chosen apps' icons, so the nudge screen has real artwork in
       hand before it ever fires. Costs nothing when they are already cached,
       and is never awaited: boot does not wait on pictures. */
    try {
      Promise.resolve(NudgeAppsFeature.ensureIcons()).catch(function() {});
    } catch (_) {}

    /* Hot path: the service launched us while the WebView was already alive.
       This event can fire before init() runs — it is late in the boot sequence —
       which is why the resume pull in app.js exists as well. */
    window.addEventListener('flowreadNudge', function() { _handleIncoming(); });

    /* Cold path: the service wrote the handoff before this process existed. */
    await _handleIncoming();
  }

  /* ─── The watch, and the phones that stop it (§8.4) ─────────────────── */

  /* Xiaomi, Realme, Oppo, Vivo and Samsung battery managers stop foreground
     services while leaving every permission granted, and Android 13's Task
     Manager lets any user do the same deliberately. §8.4 calls a dead watch an
     expected state rather than an edge case, and §1.5 forbids letting it fail
     silently — so the app asks, every time it comes back to the front, whether
     the thing the user configured is actually running.

     Known limitation, stated rather than hidden: nothing can notice this while
     the app is closed, because the only process that could have noticed is the
     one that died. So this is detect-on-return, and the honest consequence is
     that a user who never reopens FlowRead is never told. That is why the
     service's own notification disappearing is itself part of the signal, and
     why the home card is not the only surface (Settings carries a row too). */
  async function watchNeedsRestart() {
    const state = await permissionState();
    if (!state.available) return false;
    /* serviceWanted is the native side's own answer to "should this be
       running", so a user who has switched the feature off or removed their
       last app is never told their watch has stopped — it is supposed to be
       stopped. */
    return !!(state.serviceWanted && !state.serviceRunning);
  }

  /* Returns true only if the watch is actually running afterwards. A phone that
     refuses the start must not be answered with a cheerful toast (§1.5).

     The re-check is what makes that answer true rather than merely prompt.
     startForegroundService() returns the moment the request is queued, not when
     the service exists, so the first read of `running` is a race the service
     always loses — which on the first device test raised the "your nudges have
     stopped" notification against a watch that was starting correctly as the
     message was written. Ask again, briefly, before believing the first no. */
  async function restartWatch() {
    let r = await syncService();
    if (!(r && r.running)) {
      for (let i = 0; i < 3 && !(r && r.running); i++) {
        await new Promise(function(done) { setTimeout(done, 400); });
        const state = await permissionState();
        r = { running: !!(state && state.serviceRunning), wanted: !!(state && state.serviceWanted) };
      }
    }
    const running = !!(r && r.running);
    if (running) _clearWatchAlarm();
    return running;
  }

  /* Try the quiet repair first, and only report what could not be repaired.

     Most stops are recoverable from here — the service was killed but nothing
     is preventing it starting again — and a user who is told their nudges broke
     and then finds them working has been alarmed for nothing. So: attempt the
     start, and raise the card and the notification only for the stop that
     survives it. That is also the stop worth telling them about, because it is
     the one that needs them to change a battery setting.

     The notification fires once per transition, not once per resume: without
     the flag, every return to the app would re-post it. */
  async function checkWatchHealth() {
    try {
      if (!(await watchNeedsRestart())) { _clearWatchAlarm(); return false; }
      if (await restartWatch()) return false;
      if (localStorage.getItem(KEY_WATCH_ALARM) !== 'true') {
        localStorage.setItem(KEY_WATCH_ALARM, 'true');
        if (typeof NotificationsFeature !== 'undefined'
            && typeof NotificationsFeature.notifyWatchStopped === 'function') {
          NotificationsFeature.notifyWatchStopped();
        }
      }
      return true;
    } catch (_) { return false; }
  }

  function _clearWatchAlarm() {
    if (localStorage.getItem(KEY_WATCH_ALARM) !== 'true') return;
    localStorage.removeItem(KEY_WATCH_ALARM);
    if (typeof NotificationsFeature !== 'undefined'
        && typeof NotificationsFeature.clearWatchStoppedNotice === 'function') {
      NotificationsFeature.clearWatchStoppedNotice();
    }
  }

  /* What the home card asks. Reads the flag rather than the live state because
     the card renders synchronously with the rest of home, and because the flag
     already means "stopped, and could not be restarted" — which is the only
     version of this worth putting a card in front of someone for. */
  function watchAlarmRaised() {
    return isAvailable() && localStorage.getItem(KEY_WATCH_ALARM) === 'true';
  }

  function dismissWatchAlarm() {
    _clearWatchAlarm();
  }

  /* ─── First-run setup prompt (N4) ──────────────────────────────────── */

  /* Deliberately one card, not a first-boot walk through three system settings
     screens — §9.4a made usage access optional to avoid exactly that friction.
     Whether the ask belongs in onboarding at all is Q3 / Task 16.3; that rebuild
     should absorb or replace this. */
  function shouldPromptSetup() {
    if (!isAvailable()) return false;
    if (localStorage.getItem(KEY_PROMPTED) === 'true') return false;
    if (typeof NudgeAppsFeature === 'undefined') return false;
    return NudgeAppsFeature.getTargets().length === 0;
  }

  function markPrompted() {
    localStorage.setItem(KEY_PROMPTED, 'true');
  }

  /* Reuses the Settings chain rather than growing a second permission flow. */
  function startSetup(onDone) {
    markPrompted();
    const afterDisclosure = function() {
      setEnabled(true);
      NudgeAppsFeature.openPicker(function() {
        promptMissingPermissions();
      });
      if (typeof onDone === 'function') onDone();
    };
    if (!hasSeenDisclosure()) showDisclosure(afterDisclosure);
    else afterDisclosure();
  }

  return {
    init: init,
    isAvailable: isAvailable,
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    settings: settings,
    setSetting: setSetting,
    triggers: triggers,
    hasTrigger: hasTrigger,
    setTrigger: setTrigger,
    statusFor: statusFor,
    promptMissingPermissions: promptMissingPermissions,
    resetState: resetState,
    MODE_THRESHOLD: MODE_THRESHOLD,
    MODE_EVERY_OPEN: MODE_EVERY_OPEN,
    DEFAULTS: DEFAULTS,
    KEY_MIN_MINUTES: KEY_MIN_MINUTES,
    KEY_MIN_OPENS: KEY_MIN_OPENS,
    KEY_DAILY_CAP: KEY_DAILY_CAP,
    KEY_UNLOCK_PAGES: KEY_UNLOCK_PAGES,
    permissionState: permissionState,
    isFullyConfigured: isFullyConfigured,
    hasSeenDisclosure: hasSeenDisclosure,
    showDisclosure: showDisclosure,
    openOverlaySettings: openOverlaySettings,
    openUsageAccessSettings: openUsageAccessSettings,
    syncService: syncService,
    watchNeedsRestart: watchNeedsRestart,
    restartWatch: restartWatch,
    checkWatchHealth: checkWatchHealth,
    watchAlarmRaised: watchAlarmRaised,
    dismissWatchAlarm: dismissWatchAlarm,
    renderNudge: renderNudge,
    startReading: startReading,
    continueToApp: continueToApp,
    applyReaderProfile: applyReaderProfile,
    onPageTurn: onPageTurn,
    onReadProgress: onReadProgress,
    leaveNudgedRead: leaveNudgedRead,
    handleResume: handleResume,
    shouldPromptSetup: shouldPromptSetup,
    markPrompted: markPrompted,
    startSetup: startSetup,
  };
})();

/* Global, matching the render* convention used by every other view. */
function renderNudge(packageName, label, meta) {
  NudgeFeature.renderNudge(packageName, label, meta);
}
