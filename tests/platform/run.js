/* tests/platform/run.js — the seam's safety argument, checked (Claude.md §28.5)

   §28.5 names the commit that introduced `www/js/platform.js` as the only one
   in Phase 17 that can regress a shipping product, and the reason it is safe is
   a claim about identity: on native every accessor returns *exactly* the object
   the inline guard it replaced returned, so the conversion is an extraction
   rather than a wrapper. A claim like that is worth asserting rather than
   believing -- `===` is the whole test, and it cannot be checked by reading.

   Plain node, no device, no bundler:  node tests/platform/run.js
*/

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.join(__dirname, '..', '..', 'www', 'js', 'platform.js');
const code = fs.readFileSync(SRC, 'utf8');

let passed = 0;
const failures = [];

function check(name, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    failures.push(name + ' — ' + err.message);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

/* Build a fresh Platform over a given fake window. The module declares a
   top-level `const`, so each load needs its own context -- which is also what
   keeps these cases from leaking state into each other. */
function load(windowObj) {
  const ctx = { window: windowObj };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(code + '\n;globalThis.__P = Platform;', ctx);
  return ctx.__P;
}

function nativeWindow(extraPlugins) {
  const plugins = Object.assign({
    Preferences:        { _id: 'prefs' },
    Filesystem:         { _id: 'fs' },
    KeepAwake:          { _id: 'wake' },
    App:                { _id: 'app' },
    Share:              { _id: 'share' },
    CapacitorHttp:      { _id: 'http' },
    Camera:             { _id: 'camera' },
    LocalNotifications: { _id: 'notif' },
    Network:            { _id: 'net' },
    FlowReadNudge:      { _id: 'nudge' },
    FlowReadIap:        { _id: 'iap' },
    FlowReadOcr:        { _id: 'ocr' },
    FlowReadDeviceSync: { _id: 'sync' },
    FlowReadReview:     { _id: 'review' },
  }, extraPlugins || {});
  return {
    Capacitor: {
      Plugins: plugins,
      isNativePlatform: function() { return true; },
      getPlatform: function() { return 'android'; },
    },
  };
}

/* ── 1. The identity claim, accessor by accessor ──────────────────────── */

check('native accessors return the identical plugin object', function() {
  const w = nativeWindow();
  const P = load(w);
  const pairs = [
    ['prefs', 'Preferences'], ['fs', 'Filesystem'], ['wakeLock', 'KeepAwake'],
    ['app', 'App'], ['share', 'Share'], ['http', 'CapacitorHttp'],
    ['camera', 'Camera'], ['deviceSync', 'FlowReadDeviceSync'],
    ['notifications', 'LocalNotifications'], ['network', 'Network'],
  ];
  pairs.forEach(function(pair) {
    const got = P[pair[0]]();
    const want = w.Capacitor.Plugins[pair[1]];
    assert(got === want,
      pair[0] + '() returned ' + JSON.stringify(got) + ', not Plugins.' + pair[1]);
  });
});

check('a missing native plugin yields null, exactly as the inline guard did', function() {
  const w = nativeWindow();
  delete w.Capacitor.Plugins.KeepAwake;
  const P = load(w);
  assert(P.wakeLock() === null, 'expected null for an absent plugin');
  assert(P.prefs() === w.Capacitor.Plugins.Preferences, 'other accessors unaffected');
});

/* ── 2. Capabilities are derived from the plugins, never hardcoded ────── */

check('capabilities are true on native when their plugin is present', function() {
  const P = load(nativeWindow());
  ['nudge', 'iap', 'ocr', 'deviceSync', 'review', 'camera', 'notifications',
   'share', 'catalogue'].forEach(function(cap) {
    assert(P.has(cap) === true, 'has(' + cap + ') should be true on native');
  });
});

check('a capability whose plugin is missing reports false, not a promise', function() {
  const w = nativeWindow();
  delete w.Capacitor.Plugins.FlowReadOcr;
  const P = load(w);
  assert(P.has('ocr') === false, 'has(ocr) must follow the plugin, not the shell');
  assert(P.has('nudge') === true, 'unrelated capability unaffected');
});

check('an unknown capability is false, so a typo cannot unlock a surface', function() {
  const P = load(nativeWindow());
  assert(P.has('nudgeapps') === false, 'unknown capability must be false');
  assert(P.has('') === false, 'empty capability must be false');
});

/* ── 3. A browser with no Capacitor at all ────────────────────────────── */

check('with no Capacitor, every accessor is null and nothing throws', function() {
  const P = load({});
  ['prefs', 'fs', 'wakeLock', 'app', 'share', 'http', 'camera', 'deviceSync',
   'notifications', 'network'].forEach(function(k) {
    assert(P[k]() === null, k + '() should be null without Capacitor');
  });
  assert(P.isNative() === false, 'isNative() should be false');
  assert(P.name() === 'web', 'name() should fall back to web');
});

check('every capability is false in a bare browser', function() {
  const P = load({});
  ['nudge', 'iap', 'ocr', 'deviceSync', 'review', 'camera', 'notifications',
   'share', 'catalogue'].forEach(function(cap) {
    assert(P.has(cap) === false, 'has(' + cap + ') should be false in a browser');
  });
});

/* ── 4. The web build's registration ──────────────────────────────────── */

check('use() substitutes a plugin-shaped implementation', function() {
  const P = load({});
  const fakePrefs = { get: function() {}, set: function() {}, remove: function() {} };
  P.use({ impl: { prefs: fakePrefs }, caps: { share: true } });
  assert(P.prefs() === fakePrefs, 'registered impl should be returned');
  assert(P.has('share') === true, 'registered capability should be returned');
  assert(P.fs() === null, 'unregistered impl stays null');
});

check('a registered null is believed, and does not fall through to Capacitor', function() {
  const w = nativeWindow();
  const P = load(w);
  P.use({ impl: { camera: null } });
  assert(P.camera() === null,
    'an explicit null must mean "this device has none", not "nobody said"');
  assert(P.fs() === w.Capacitor.Plugins.Filesystem, 'other accessors still native');
});

check('a registered capability overrides the native probe in both directions', function() {
  const P = load(nativeWindow());
  P.use({ caps: { ocr: false } });
  assert(P.has('ocr') === false, 'override should win over a present plugin');
  P.use({ caps: { ocr: true } });
  assert(P.has('ocr') === true, 'override should be re-settable');
});

check('use(undefined) and empty overrides are harmless', function() {
  const w = nativeWindow();
  const P = load(w);
  P.use();
  P.use({});
  assert(P.prefs() === w.Capacitor.Plugins.Preferences, 'no-op must not disturb the seam');
});

/* §25 is emphatic that the debug flag cannot render in a release build, and
   routing isDebugBuild() through the seam put that guarantee behind one more
   function. These pin it: DEBUG is believed only when Capacitor sets it true,
   and a browser -- where /read runs -- can never report a debug build, so the
   free-tier simulator cannot appear there. */
check('isDebug() is true only when Capacitor says DEBUG === true', function() {
  const w = nativeWindow();
  w.Capacitor.DEBUG = true;
  assert(load(w).isDebug() === true, 'should report the injected flag');
});

check('isDebug() is false when DEBUG is absent or not exactly true', function() {
  const w = nativeWindow();
  assert(load(w).isDebug() === false, 'absent DEBUG must not read as a debug build');
  const w2 = nativeWindow();
  w2.Capacitor.DEBUG = 'true';
  assert(load(w2).isDebug() === false, 'a truthy string must not count');
});

check('isDebug() is false in a bare browser, so /read cannot show the simulator', function() {
  assert(load({}).isDebug() === false, 'no Capacitor means no debug build');
});

/* ── report ───────────────────────────────────────────────────────────── */

if (failures.length) {
  console.error('\nFAILED (' + failures.length + '):');
  failures.forEach(function(f) { console.error('  ✗ ' + f); });
  console.error('\npassed ' + passed + ', failed ' + failures.length + '\n');
  process.exit(1);
}
console.log('platform seam: ' + passed + ' checks passed');
