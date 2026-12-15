/* Platform — the Capacitor/browser seam (Claude.md §28.5)

   FlowRead runs in two shells: the Android app, where Capacitor supplies the
   native plugins, and `/read` on useflowread.com, where there is no Capacitor
   at all. This module is the only place that knows which.

   THE ONE RULE THAT MAKES THIS SAFE: on native, every accessor below returns
   *exactly* the object the call site used to build inline --
   `window.Capacitor.Plugins.Preferences` and nothing else. The seam is an
   extraction of a repeated expression, not a wrapper around it. That is what
   makes the commit introducing it behaviour-preserving in the app by
   construction rather than by testing, which matters because §28.5 names it as
   the only commit in Phase 17 that can regress a shipping product.

   So a browser implementation must be plugin-SHAPED: a `prefs` override has to
   answer `get`/`set`/`remove` with the same arguments and the same promise
   results Capacitor's Preferences does. Call sites are written against the
   plugin's own interface and must never learn there is a second one.

   WHY CAPABILITIES RATHER THAN `isWeb()`. Nothing in the app may ask where it
   is running. It asks what the device can do -- `Platform.has('nudge')` -- and
   on native that is a constant `true`, so app behaviour is literally unchanged
   and app source keeps reading as a question about the device instead of as web
   concerns leaking into it. An `if (isWeb())` in `reader.js` is the beginning of
   the second reader §28.5 forbids.

   WHAT THIS IS NOT. It is not a feature switch, and it is not where a web page
   turns app features off. Features the web does not have are ABSENT -- their
   files are left out of the web build's `<script>` list entirely (§28.5), which
   §21's no-build-step rule is what makes exact. `has()` exists for the handful
   of places where shared code must not offer a control that leads nowhere. */

const Platform = (function() {

  /* Overrides registered by a non-Capacitor host, keyed as below. Empty in the
     app, and `hasOwnProperty` rather than truthiness is the test, so a host can
     deliberately register `null` to say "this device does not have one" and be
     believed -- distinct from "nobody said", which falls through to Capacitor. */
  const _impl = {};
  const _capOverrides = {};

  function _plugin(name) {
    const C = window.Capacitor;
    return (C && C.Plugins && C.Plugins[name]) || null;
  }

  function _resolve(key, pluginName) {
    if (Object.prototype.hasOwnProperty.call(_impl, key)) return _impl[key];
    return _plugin(pluginName);
  }

  /* Capability defaults are derived from the native plugins actually present,
     never hardcoded true. A debug build missing a plugin then reports the truth
     rather than a promise the device cannot keep (§1.5). */
  const _nativeCaps = {
    nudge:         function() { return !!_plugin('FlowReadNudge'); },
    iap:           function() { return !!_plugin('FlowReadIap'); },
    ocr:           function() { return !!_plugin('FlowReadOcr'); },
    deviceSync:    function() { return !!_plugin('FlowReadDeviceSync'); },
    review:        function() { return !!_plugin('FlowReadReview'); },
    camera:        function() { return !!_plugin('Camera'); },
    notifications: function() { return !!_plugin('LocalNotifications'); },
    share:         function() { return !!_plugin('Share'); },
    /* Not a plugin: §28.5 keeps the 150-book catalogue off the web because
       neither gutenberg.org nor castefreeindia.com sends an
       Access-Control-Allow-Origin header, so a browser cannot fetch any of it.
       Native HTTP has no CORS, so the app always can. */
    catalogue:     function() { return isNative(); },
  };

  function isNative() {
    const C = window.Capacitor;
    return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  }

  function name() {
    const C = window.Capacitor;
    if (Object.prototype.hasOwnProperty.call(_impl, 'name')) return _impl.name;
    return (C && typeof C.getPlatform === 'function') ? C.getPlatform() : 'web';
  }

  /* §25's debuggable flag. Capacitor injects DEBUG from the app's
     FLAG_DEBUGGABLE before index.html loads, so a release build cannot report
     true and the Debug section cannot render. In a browser there is no
     Capacitor and therefore no debug build, which is correct: /read must never
     show the free-tier simulator. */
  function isDebug() {
    const C = window.Capacitor;
    return !!(C && C.DEBUG === true);
  }

  function has(capability) {
    if (Object.prototype.hasOwnProperty.call(_capOverrides, capability)) {
      return !!_capOverrides[capability];
    }
    const probe = _nativeCaps[capability];
    /* An unknown capability is false rather than true: a typo must not silently
       unlock a surface, and the shared code it guards is the app's. */
    return probe ? !!probe() : false;
  }

  /* Registered by the web build before app.js runs. Takes plugin-shaped
     objects under `impl` and booleans under `caps`. Deliberately not merged
     into one map: an implementation and a capability are different claims, and
     a host can have the second without the first (a device with no camera). */
  function use(overrides) {
    if (!overrides) return;
    const impl = overrides.impl || {};
    const caps = overrides.caps || {};
    Object.keys(impl).forEach(function(k) { _impl[k] = impl[k]; });
    Object.keys(caps).forEach(function(k) { _capOverrides[k] = caps[k]; });
  }

  return {
    use: use,
    isNative: isNative,
    name: name,
    has: has,
    isDebug: isDebug,

    /* Each returns the plugin object or null, exactly as the inline guard it
       replaced did. Call sites keep their own null checks -- that is not
       duplication, it is the same check in the same place it always was. */
    prefs:         function() { return _resolve('prefs', 'Preferences'); },
    fs:            function() { return _resolve('fs', 'Filesystem'); },
    wakeLock:      function() { return _resolve('wakeLock', 'KeepAwake'); },
    app:           function() { return _resolve('app', 'App'); },
    share:         function() { return _resolve('share', 'Share'); },
    http:          function() { return _resolve('http', 'CapacitorHttp'); },
    camera:        function() { return _resolve('camera', 'Camera'); },
    deviceSync:    function() { return _resolve('deviceSync', 'FlowReadDeviceSync'); },
    notifications: function() { return _resolve('notifications', 'LocalNotifications'); },
    network:       function() { return _resolve('network', 'Network'); },
  };
})();
