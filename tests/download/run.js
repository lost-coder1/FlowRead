/* 16.40 — the stall notice on a download that has gone quiet.
   Plain node, no device, no browser (Claude.md 2's tests/review precedent).

   Why this needs a harness at all: the condition is a twenty-second silence
   from someone else's server, so the only way to meet it by hand is to find a
   host having a bad day — which is exactly what made the original defect take
   an evening to understand. And the part most likely to be wrong is invisible
   from the outside: a read promise cannot be withdrawn once started, so the
   race has to await the *same* pending read after the timer wins. Getting that
   wrong queues a second read on one stream and drops bytes, which looks like a
   corrupt book rather than a bug in a timeout.

   How it reaches a private function: free-books.js is an IIFE exporting three
   names, and widening that surface for a test would be the wrong trade (§20,
   files single-purpose). So the SOURCE TEXT is transformed in memory here —
   never on disk — and every anchor is asserted, so the test fails loudly if
   the file moves rather than silently testing nothing. */

const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', '..', 'www', 'js', 'views', 'free-books.js');
let src = fs.readFileSync(SRC, 'utf8');

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name); }
}

/* ── The real constant is pinned here, then shrunk for the run ──────────
   The logic is what the tests below exercise; the twenty seconds is a product
   decision (long enough that an ordinary slow chunk does not trip it) and is
   asserted rather than exercised, because a test that actually waited would
   take longer than the stall it is testing. */
check('_STALL_MS is 20s in the shipped file', /var _STALL_MS = 20000;/.test(src));
src = src.replace('var _STALL_MS = 20000;', 'var _STALL_MS = 40;');

const EXPORT_ANCHOR = 'return { render: render, authorForFileId: authorForFileId, noteHostDown: noteHostDown };';
check('export anchor still present', src.includes(EXPORT_ANCHOR));
src = src.replace(EXPORT_ANCHOR,
  'return { render: render, authorForFileId: authorForFileId, noteHostDown: noteHostDown,' +
  ' _readWithProgress: _readWithProgress };');

/* ── Stubs: the narrowest set the function actually touches ─────────── */
const els = {};
function el(id) {
  if (!els[id]) els[id] = { id, textContent: '', onclick: null, _hidden: true,
    classList: { add(c) { if (c === 'hidden') els[id]._hidden = true; },
                 remove(c) { if (c === 'hidden') els[id]._hidden = false; } } };
  return els[id];
}
const sandbox = {
  document: { getElementById: el, addEventListener() {}, querySelector: () => null,
              querySelectorAll: () => [], createElement: () => el('x'), body: el('body') },
  navigator: { language: 'en-US' },
  window: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  t: (k, v) => k + (v && v.title ? ':' + v.title : ''),
  console,
  setTimeout, clearTimeout, Promise, Date, Error, Math, JSON, TextDecoder,
  Uint8Array, parseInt, isNaN,
};
sandbox.window = sandbox;

const vm = require('vm');
vm.createContext(sandbox);
vm.runInContext(src + '\nvar __FB = FreeBooksView;', sandbox);
const readWithProgress = sandbox.__FB._readWithProgress;

/* ── A stream we control the silences in ────────────────────────────── */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function streamOf(script) {
  /* script: [{ bytes }|{ quiet: ms }|{ forever: true }] in order, then done */
  let i = 0;
  return {
    headers: { get: () => null },
    body: { getReader: () => ({
      async read() {
        while (i < script.length) {
          const step = script[i++];
          if (step.forever) return new Promise(() => {});   /* never resolves */
          if (step.quiet) { await sleep(step.quiet); continue; }
          return { done: false, value: new Uint8Array(step.bytes) };
        }
        return { done: true };
      },
      async cancel() { this.cancelled = true; },
    }) },
  };
}
const book = { title: 'Frankenstein' };
const stall = () => el('loading-stall');

(async function main() {
  console.log('\n16.40 — download stall notice\n');

  /* 1. An ordinary download never shows it. */
  els['loading-stall'] = undefined;
  let buf = await readWithProgress(streamOf([{ bytes: [1, 2, 3] }, { bytes: [4, 5] }]), book);
  check('a quick download shows no notice', stall()._hidden === true);
  check('  and returns every byte', new Uint8Array(buf).length === 5);

  /* 2. A silence past the threshold raises it, and names the source rather
        than the user's connection. */
  els['loading-stall'] = undefined;
  buf = await readWithProgress(streamOf([{ bytes: [1] }, { quiet: 120 }, { bytes: [2] }]), book);
  check('a silence names the book, not the connection',
    el('loading-stall-message').textContent.startsWith('freebooks.stall.body'));
  check('  and the notice is gone once bytes resume', stall()._hidden === true);
  check('  and NO bytes were lost to the race', new Uint8Array(buf).length === 2);

  /* 3. The notice clears itself on a clean finish, not just on resume. */
  els['loading-stall'] = undefined;
  await readWithProgress(streamOf([{ quiet: 120 }]), book);
  check('a stalled stream that then ends leaves no notice behind', stall()._hidden === true);

  /* 4. Stop. The partial bytes must not come back as a book. */
  els['loading-stall'] = undefined;
  const slow = streamOf([{ bytes: [1, 2, 3] }, { quiet: 400 }, { bytes: [9] }]);
  const run = readWithProgress(slow, book);
  await sleep(120);
  check('the stop button is wired while stalled',
    typeof el('loading-stall-cancel').onclick === 'function');
  el('loading-stall-cancel').onclick();
  let threw = null;
  try { await run; } catch (e) { threw = e; }
  check('stopping throws rather than returning a half book', threw !== null);
  check('  and marks itself cancelled, so no error is shown (§1.5)',
    threw && threw.cancelled === true);
  check('  and the notice is torn down', stall()._hidden === true);

  /* 5. Stop on a source that never sends another byte. THE CASE THAT WAS
        MISSING: the first version checked `cancelled` only after a read
        resolved, which on a dead source is never — so Stop took the tap and
        did nothing, on the exact source the notice exists for. The device
        found it; test 4 could not, because its stream eventually delivered. */
  els['loading-stall'] = undefined;
  const dead = streamOf([{ bytes: [1, 2, 3] }, { forever: true }]);
  const deadRun = readWithProgress(dead, book);
  await sleep(120);
  check('a dead source raises the notice', stall()._hidden === false);
  el('loading-stall-cancel').onclick();
  let deadThrew = null;
  const raced = await Promise.race([
    deadRun.then(() => 'returned', (e) => { deadThrew = e; return 'threw'; }),
    sleep(1500).then(() => 'HUNG'),
  ]);
  check('Stop works when no further byte will EVER arrive', raced === 'threw');
  check('  and it is marked cancelled, not an error', deadThrew && deadThrew.cancelled === true);
  check('  and the notice is torn down', stall()._hidden === true);

  /* 6. An old WebView with no reader still gets its book. */
  const noStream = { headers: { get: () => null },
                     arrayBuffer: async () => new Uint8Array([7, 7]).buffer };
  const plain = await readWithProgress(noStream, book);
  check('no-reader fallback still returns the bytes', new Uint8Array(plain).length === 2);

  console.log('\n' + (fail ? fail + ' FAILED, ' : 'ALL PASS (') + pass + ' checks' + (fail ? '' : ')') + '\n');
  process.exit(fail ? 1 : 0);
})();
