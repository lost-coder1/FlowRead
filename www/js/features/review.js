/* ReviewFeature — the in-app review ask (Claude.md §28.7)

   Play ratings are per-country, so Tier 1 opens at zero stars however well
   India is rated, and in this category the rating is the listing (§28).

   **The whole design is about where this does *not* go.** §14 owns book
   completion and the 7/30/100-day streaks for the share offer, and §21 says
   distribution is the bottleneck — trading a share for a rating impression is
   a bad swap. §8.1 and §22 rule 1 keep anything that asks the user for
   something off the nudge screen and the unlock modal, where the escape hatch
   lives. What is left is the moment *after* a success has been acknowledged:

   1. **The nudge milestone.** §25's celebration fires on measured thresholds
      the user actually crossed; the 10th completed nudge-read is the intended
      first ask. It is the moment this product has proven its own thesis ten
      times — they were on their way into another app and read instead. The ask
      rides after that modal is dismissed, never inside it.
   2. **A finished book, on the next app open.** §14 gets first claim on the
      instant a book ends; this is armed then and spent later, so the share
      offer is never competing with a rating dialog on the same render.

   The API tells us nothing — no rating, no "it appeared", and Play throttles
   it on an invisible quota — so this is treated exactly like §8.6's pings:
   fire-and-forget, never blocking, never retried, and **nothing in the UI may
   claim it was shown**. Our own bookkeeping is the only rate limit we can
   actually reason about. No analytics event: §8.6's allowlist stays closed and
   the API gives nothing worth recording. */

const ReviewFeature = (function() {

  const KEY_STATE = 'fr_review_asked';     /* { count, lastAt } */
  const KEY_ARMED = 'fr_review_armed';     /* a finished book waiting for the next open */

  /* §28.7 rule 4: at most one ask per 90 days and two in a lifetime, spent when
     the ask is *made* — the same discipline §14 uses for a milestone, for the
     same reason: an offer the user declined has been made. */
  const MAX_ASKS = 2;
  const MIN_GAP_MS = 90 * 24 * 60 * 60 * 1000;

  /* Nobody is asked to rate an app they have barely used, and the nudge
     milestone cannot be reached that fast anyway — this is the guard for the
     book-finished route, where someone could import, read and finish a short
     book on day one. */
  const MIN_TENURE_DAYS = 7;

  /* The first ask is the 10th completed nudge-read: rare, earned, and §25
     already fires a milestone there, so nothing new has to be invented. */
  const NUDGE_READS_FOR_ASK = 10;

  function _state() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY_STATE) || '{}');
      return {
        count: typeof raw.count === 'number' ? raw.count : 0,
        lastAt: typeof raw.lastAt === 'number' ? raw.lastAt : 0,
      };
    } catch (_) {
      return { count: 0, lastAt: 0 };
    }
  }

  function _spend() {
    const s = _state();
    try {
      localStorage.setItem(KEY_STATE, JSON.stringify({
        count: s.count + 1,
        lastAt: Date.now(),
      }));
    } catch (_) {}
  }

  function _tenureDays() {
    try {
      const first = localStorage.getItem('fr_first_launch_day');
      if (!first) return 0;
      const then = Date.parse(first + 'T00:00:00');
      if (isNaN(then)) return 0;
      return Math.floor((Date.now() - then) / 86400000);
    } catch (_) {
      return 0;
    }
  }

  /* Not in §28.7, and added deliberately: sentiment cannot be measured, but a
     session in which the app visibly broke can be. app.js's error boundary
     sets this flag, and asking someone to rate FlowRead minutes after the
     "something went wrong" card is the one thing worse than not asking. */
  function _brokeThisSession() {
    return !!window.__frErrorShown;
  }

  function _eligible() {
    if (typeof window === 'undefined') return false;
    if (!window.Capacitor || !window.Capacitor.Plugins
        || !window.Capacitor.Plugins.FlowReadReview) return false;
    if (_brokeThisSession()) return false;
    /* §20 allows one modal at a time, and Play's dialog is a modal we do not
       draw and cannot dismiss. Anything of ours already on screen wins. */
    if (typeof AppState !== 'undefined' && AppState && AppState.activeModal) return false;
    const s = _state();
    if (s.count >= MAX_ASKS) return false;
    if (s.lastAt && (Date.now() - s.lastAt) < MIN_GAP_MS) return false;
    if (_tenureDays() < MIN_TENURE_DAYS) return false;
    return true;
  }

  /* The ask itself. Spent before the call, never after: Play may show nothing,
     and a flag spent only on success would retry forever against a quota we
     cannot see. */
  function _ask() {
    if (!_eligible()) return false;
    _spend();
    try {
      const p = window.Capacitor.Plugins.FlowReadReview;
      Promise.resolve(p.requestReview()).catch(function() {});
    } catch (_) {}
    return true;
  }

  /* ── The two routes ─────────────────────────────────────────────────── */

  /* Called when the unlock modal closes (§25's celebration dismissed). The
     milestone is the user's, not ours: `total` is CelebrationFeature's count of
     completed nudge-reads, derived from an append-only list. */
  function afterNudgeUnlock(total) {
    try {
      if (typeof total !== 'number' || total < NUDGE_READS_FOR_ASK) return false;
      return _ask();
    } catch (_) {
      return false;
    }
  }

  /* Called when §14's finished-book offer has resolved — shown, declined or
     completed. Nothing is asked now: this arms the next app open, so a share
     and a rating are never on the same screen. */
  function armAfterBookFinished() {
    try { localStorage.setItem(KEY_ARMED, String(Date.now())); } catch (_) {}
  }

  /* Called from home. Spends the armed flag whether or not the ask is made —
     an armed finish that was never eligible is stale a week later, and a flag
     that survives would fire at an unrelated moment. */
  function onHome() {
    try {
      if (!localStorage.getItem(KEY_ARMED)) return false;
      localStorage.removeItem(KEY_ARMED);
      return _ask();
    } catch (_) {
      return false;
    }
  }

  return {
    afterNudgeUnlock: afterNudgeUnlock,
    armAfterBookFinished: armAfterBookFinished,
    onHome: onHome,
  };
})();
