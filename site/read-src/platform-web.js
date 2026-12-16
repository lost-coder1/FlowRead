/* platform-web.js — the browser half of the seam (Claude.md §28.5)

   WHERE THIS LIVES AND WHY. Outside `www/`, deliberately. §28.5's first
   guarantee is that site work can never affect the app, and the mechanism is
   that the app never *parses* this file: it is absent from the app's
   `<script>` list, so a mistake in it cannot reach a release. Everything under
   `www/` is app code; this is not.

   WHAT IT DOES. Registers plugin-SHAPED implementations with Platform before
   app.js runs. Call sites in `www/` are written against Capacitor's own
   interfaces and must never learn there is a second one, so each adapter below
   answers the same method names with the same arguments and the same promise
   results. Anything it cannot honestly provide it registers as `null` rather
   than faking — §28.5's "absent, never stubbed to look present".

   Load order: platform.js, then this, then everything else. */

(function() {

  /* ── Filesystem → IndexedDB ────────────────────────────────────────────
     §28.5 names this swap. IndexedDB rather than localStorage because a
     parsed book is the words array, pageWordIndex, rawLines and metadata —
     routinely over localStorage's ~5 MB ceiling, where the failure is a
     QuotaExceededError mid-save and a book that silently will not resume.

     Only the three methods the included code actually calls are implemented:
     writeFile, readFile, deleteFile. getUri, readdir and requestPermissions
     are deliberately absent — they are reached only from device sync and the
     native share path, neither of which exists here, and a stub that returned
     a plausible answer would be the silent failure §1.5 forbids. */
  const FS_DB = 'flowread_web_fs';
  const FS_STORE = 'files';

  function _openFsDb() {
    return new Promise(function(resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      const req = indexedDB.open(FS_DB, 1);
      req.onupgradeneeded = function(event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(FS_STORE)) db.createObjectStore(FS_STORE);
      };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { reject(req.error); };
    });
  }

  /* Capacitor namespaces by `directory` (DATA, CACHE), and the app relies on
     that: a book's data and its cover live at paths that only differ by
     directory in principle. Folding it into the key keeps them distinct. */
  function _key(options) {
    return ((options && options.directory) || 'DATA') + ':' + ((options && options.path) || '');
  }

  function _tx(mode, fn) {
    return _openFsDb().then(function(db) {
      return new Promise(function(resolve, reject) {
        const tx = db.transaction([FS_STORE], mode);
        const store = tx.objectStore(FS_STORE);
        let result;
        try { result = fn(store); } catch (e) { reject(e); return; }
        tx.oncomplete = function() {
          resolve(result && typeof result.result !== 'undefined' ? result.result : undefined);
        };
        tx.onerror = function() { reject(tx.error); };
        tx.onabort = function() { reject(tx.error || new Error('transaction aborted')); };
      });
    });
  }

  const WebFilesystem = {
    writeFile: function(options) {
      /* `recursive` is accepted and ignored: there are no directories to
         create in a key-value store, and refusing it would break a call site
         that is correct on device. */
      if (options && options.encoding && options.encoding !== 'utf8') {
        return Promise.reject(new Error(
          'platform-web: only utf8 encoding is implemented (asked for ' + options.encoding + ')'));
      }
      return _tx('readwrite', function(store) {
        store.put(String(options.data), _key(options));
      }).then(function() { return {}; });
    },

    readFile: function(options) {
      if (options && options.encoding && options.encoding !== 'utf8') {
        return Promise.reject(new Error(
          'platform-web: only utf8 encoding is implemented (asked for ' + options.encoding + ')'));
      }
      return _tx('readonly', function(store) {
        return store.get(_key(options));
      }).then(function(value) {
        /* Capacitor rejects for a missing file and every caller is written
           around that, catching to fall back. Resolving with undefined
           instead would turn "no cache yet" into "a book with no words". */
        if (typeof value === 'undefined') {
          return Promise.reject(new Error('File does not exist: ' + _key(options)));
        }
        return { data: value };
      });
    },

    deleteFile: function(options) {
      return _tx('readwrite', function(store) {
        store.delete(_key(options));
      }).then(function() { return {}; });
    },
  };

  /* ── KeepAwake → Screen Wake Lock API ──────────────────────────────────
     The browser drops a wake lock whenever the tab is hidden, and does not
     restore it. keep-awake.js already re-acquires on appStateChange, which
     the App adapter below raises from visibilitychange, so the same recovery
     path the app uses serves here too. */
  let _sentinel = null;

  const WebKeepAwake = {
    keepAwake: function() {
      if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
        return Promise.resolve();          /* Reading still works without it. */
      }
      if (_sentinel) return Promise.resolve();
      return navigator.wakeLock.request('screen').then(function(s) {
        _sentinel = s;
        s.addEventListener('release', function() { _sentinel = null; });
      }).catch(function() {
        /* A hidden tab, a denied request or an unsupported browser. Not worth
           a message: nothing the reader asked for has failed. */
      });
    },

    allowSleep: function() {
      if (!_sentinel) return Promise.resolve();
      const s = _sentinel;
      _sentinel = null;
      return Promise.resolve(s.release()).catch(function() {});
    },
  };

  /* ── App → page visibility ─────────────────────────────────────────────
     Only `appStateChange` is provided, because only it has an honest browser
     equivalent. `backButton` and `minimizeApp` are absent, so app.js's back
     handling and its minimise-on-home branch never bind — which is right: a
     browser has its own back button and the page must not fight it. */
  const WebApp = {
    addListener: function(eventName, handler) {
      if (eventName !== 'appStateChange' || typeof handler !== 'function') {
        return { remove: function() {} };
      }
      const onChange = function() { handler({ isActive: !document.hidden }); };
      document.addEventListener('visibilitychange', onChange);
      return {
        remove: function() { document.removeEventListener('visibilitychange', onChange); },
      };
    },
  };

  /* ── Registration ──────────────────────────────────────────────────── */
  Platform.use({
    impl: {
      fs: WebFilesystem,
      wakeLock: WebKeepAwake,
      app: WebApp,

      /* Preferences is registered as null ON PURPOSE, and this is a
         correction to §28.5's "Preferences→localStorage" rather than an
         omission. In every file the web build includes, Preferences holds one
         thing: purchase state. §21 forbids localStorage for exactly that, and
         backing it with localStorage here would make entitlements editable
         from devtools. storage.js already returns null for purchase state
         when the plugin is absent, so the web reader reads as the free tier —
         which is what §28.5 says it is. */
      prefs: null,

      /* Share is left null so share-stats.js takes the browser path it
         already has — navigator.share with a File, falling back to a
         download. Registering a Share-shaped adapter would mean writing the
         PNG to our Filesystem adapter and handing back a URI that no browser
         share sheet can open. */
      share: null,

      /* CapacitorHttp exists on device to bypass WebView CORS. A browser
         cannot bypass CORS by any means, so there is nothing to register. */
      http: null,

      name: 'web',
    },

    /* Every native capability is false here, and each is a feature whose
       files the build left out entirely — these flags exist so that shared
       code does not offer a control leading nowhere (§23 rule 1). */
    caps: {
      nudge: false,
      iap: false,
      ocr: false,
      deviceSync: false,
      review: false,
      camera: false,
      notifications: false,
      catalogue: false,
      /* True: the download fallback always works, even where
         navigator.share does not exist. */
      share: true,
    },
  });
})();
