/* Entitlements — what this install has paid for (Claude.md §3, §24)

   Split out of features/purchase.js on 2026-12-16. The two were one file
   because billing is where entitlements first mattered, but they are different
   things: this answers "may this user do X", purchase.js runs Play Billing and
   draws the paywall. Keeping them together meant /read could not have the first
   without the second (§28.5), and a web reader that loaded the IAP file would
   be a page that sells something -- which §28.5 says it never does.

   On web every answer here is false, and nothing had to be written to make that
   so: the gates read purchase state through storage.js, platform-web.js
   registers no Preferences implementation because §21 forbids localStorage for
   purchase state, and loadPurchaseState() already returns null without it. The
   free tier is what is left, which is exactly what §28.5 says /read is.

   §24's two properties are unchanged and must stay that way: the debug flag can
   only ever WITHHOLD entitlements, never grant them, and it cannot render in a
   release build. */

/* A developer who owns `pro_lifetime` cannot see any free-tier surface on their
   own device, and no amount of clearing storage helps: refreshEntitlements()
   asks Play on every launch and a one-time purchase is owned by that Google
   account forever, so the entitlement is re-granted a second after boot. That
   made §24's work — the Unlock section, the locked chips, the dashboard preview
   — untestable on the device it ships to.

   Two properties make this safe to have in the source at all:

   1. **It can only ever withhold, never grant.** Every gate below returns false
      when it is on; nothing anywhere reads it to turn something *on*. So the
      worst case if it ever escaped is a paying user whose features are hidden
      — bad, visible, and instantly reversible — rather than an unlock vector.
      A toggle that granted Pro would be one, which is why this is "simulate
      free" and not "simulate pro". The developer's real entitlement supplies
      the other half of the matrix.
   2. **It cannot exist in a release build.** `window.Capacitor.DEBUG` is
      injected by Capacitor from the app's FLAG_DEBUGGABLE before the page
      loads (JSExport.getGlobalJS), so it is false in anything built as
      release — and Play refuses an upload marked debuggable regardless. The
      flag is therefore inert in production even if the localStorage key is
      somehow set, and the Settings row that writes it is never rendered.
      This is the guarantee; §25's release check is the backstop, not the
      mechanism.

   The key lives in localStorage, not Capacitor Preferences. §21 forbids
   localStorage for *purchase state*, and this is not purchase state — it is a
   dev-only simulation switch that cannot carry an entitlement. Do not "fix" it
   into Preferences, where it would outlive an app-data clear and be harder to
   get rid of. */
function isDebugBuild() {
  return Platform.isDebug();
}
function debugForcedFree() {
  if (!isDebugBuild()) return false;
  try { return localStorage.getItem('fr_debug_force_free') === '1'; } catch (_) { return false; }
}
function setDebugForcedFree(on) {
  if (!isDebugBuild()) return;
  try {
    if (on) localStorage.setItem('fr_debug_force_free', '1');
    else localStorage.removeItem('fr_debug_force_free');
  } catch (_) {}
}
/* Two stored entitlements, read and written independently (§4): a user may hold
   the lifetime purchase, a subscription, both, or neither. They stay separate
   because the monthly book drops will have to tell them apart — lifetime buys
   the product as it stands, not a perpetual content feed.

   What a *gate* asks is a third, derived thing: "has this user paid for anything
   that is still good." As of the 2026-10-30 pricing either tier alone unlocks
   everything that exists today, so that is the only question every Pro feature
   in the app needs answered, and hasProAccess() is where it is answered. Gating
   a Pro feature on the lifetime purchase alone would lock out a subscriber who
   had just paid for exactly that feature. */
async function hasLifetime() {
  if (debugForcedFree()) { AppState.ownsLifetime = false; return false; }
  const owns = (await loadPurchaseState('pro')) === 'true';
  AppState.ownsLifetime = owns;
  return owns;
}
async function hasSubscription() {
  if (debugForcedFree()) { AppState.isSubscriber = false; return false; }
  const active = (await loadPurchaseState('subscription')) === 'true';
  AppState.isSubscriber = active;
  return active;
}
/* The single Pro gate. `AppState.isPro` therefore means "paid", not "bought the
   lifetime product" — ownsLifetime is the flag for that. */
async function hasProAccess() {
  if (debugForcedFree()) { AppState.isPro = false; return false; }
  const lifetime = await hasLifetime();
  const sub = await hasSubscription();
  const access = lifetime || sub;
  AppState.isPro = access;
  return access;
}
/* OCR is no longer a thing to buy: §4 folded it into the lifetime product and
   retired `ocr_vision` from sale. Three ways to have it, in this order:

   1. an `ocr_vision` purchase, honoured forever for whoever bought one — Play
      will not delete a product with purchases and §1.3 forbids withdrawing what
      someone paid for;
   2. the lifetime purchase, which now includes it (existing owners gain it at no
      charge — deliberate goodwill, not an oversight);
   3. an active subscription. */
async function hasOcrAccess() {
  /* Before the ocr_vision check, not after: a legacy add-on owner would
     otherwise keep OCR while simulating the free tier, and OCR is one of the
     gates §24 asks to be testable. */
  if (debugForcedFree()) return false;
  if ((await loadPurchaseState('ocr')) === 'true') return true;
  return await hasProAccess();
}
