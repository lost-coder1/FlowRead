/* 17.11's speed test, under the same harness discipline as the other two.
 *
 * What cannot be checked by taking the test: the guard that refuses a reading
 * too fast to have happened, the scale's clamp at both ends, and the branch
 * that withholds a book estimate from a figure the page has just doubted. Each
 * is a few lines that are easy to lose and impossible to notice going.
 *
 *   node tests/tools/speed.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PAGE = path.join(__dirname, '..', '..', 'site', 'tools',
                       'reading-speed', 'index.html');
const raw = fs.readFileSync(PAGE, 'utf8');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  -> ' + extra : '')); }
}
function eq(name, got, want) { ok(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }

// The passage is counted from the markup, exactly as the page counts it from
// the DOM — so editing the passage can never make the harness agree with a
// number the page no longer produces.
const passageText = (raw.match(/<article id="passage"[^>]*>([\s\S]*?)<\/article>/) || [])[1]
  .replace(/<[^>]*>/g, ' ');
const WORDS = passageText.trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;

function makeDom() {
  const nodes = {};
  function node(id) {
    const n = {
      id: id, _attrs: {}, _text: '',
      style: {}, hidden: false, disabled: false,
      set textContent(v) { this._text = String(v); },
      get textContent() { return this._text; },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
      addEventListener(type, fn) { (this._on = this._on || {})[type] = fn; },
      focus() {}
    };
    nodes[id] = n;
    return n;
  }
  ['passage', 'start', 'done', 'again', 'clock', 'result', 'wpm', 'detail', 'verdict',
   'scale', 'scale-you', 'scale-avg', 'scale-key', 'demo-jump', 'demo-jump-link',
   'result-cta', 'cta-line'].forEach(node);
  nodes['passage'].textContent = passageText;
  return {
    nodes: nodes,
    document: {
      getElementById(id) {
        if (!(id in nodes)) throw new Error('page asked for an id the stub has not got: ' + id);
        return nodes[id];
      },
      querySelectorAll() { return []; }
    }
  };
}

// The clock is driven, not waited on: a test that sleeps 45 seconds to measure
// a reader is a test nobody runs.
function run(seconds, store) {
  // The page has two IIFEs — the test and the mode demo. The one under test is
  // the one that writes the measurement, picked by that rather than by order,
  // so adding a third script cannot silently run the wrong one.
  const blocks = raw.match(/<script>\n\(function \(\) \{[\s\S]*?\n\}\)\(\);\n<\/script>/g) || [];
  const m = blocks.filter(function (b) { return b.includes("setItem('fr_tool_wpm'"); });
  if (m.length !== 1) throw new Error('the page\'s test IIFE was not found exactly once — has it moved?');
  /* The mode demo lives inside the same IIFE and paints into a stage this stub
     has no business imitating — a DOM deep enough to satisfy it would be a
     second renderer in a test file. So it is CUT IN MEMORY and replaced with
     the two methods the test calls, the same way tests/download/run.js
     transforms its source. The cut is anchored on the demo's own banner, so if
     that moves the harness fails loudly rather than running the wrong half. */
  const CUT = '  // The mode demo.';
  if (m[0].indexOf(CUT) < 0) throw new Error('the mode demo\'s banner has moved — the cut is blind');
  const dom = makeDom();
  let now = 1000000;
  const ctx = vm.createContext({
    document: dom.document,
    window: { localStorage: store || null },
    localStorage: store || { setItem: function () {} },
    Date: { now: function () { return now; } },
    Math: Math, setInterval: function () { return 1; }, clearInterval: function () {},
    requestAnimationFrame: function () { return 1; },
    cancelAnimationFrame: function () {},
    console: console
  });
  const code = m[0].replace(/^<script>\n/, '').replace(/\n<\/script>$/, '')
    .split(CUT)[0] + '\n  var Demo = { show: function (w) { shown = w; }, ' +
    'stop: function () {} };\n})();';
  vm.runInContext('var shown = 0;\n' + code, ctx);
  dom.shown = function () { return ctx.shown; };
  dom.nodes['start']._on.click();
  now += seconds * 1000;
  dom.nodes['done']._on.click();
  return dom;
}

console.log('\nanchors');
ok('the stylesheet carries the current stamp', raw.includes('site.css?v=20261217c'));
eq('the passage is 186 words, counted from the markup', WORDS, 186);
ok('the result card carries its own call to action, Play first',
   /id="result-cta"[\s\S]{0,400}play\.google\.com[\s\S]{0,300}how-long-is-this-book/.test(raw));
ok('and both calculators are named in the assumptions',
   raw.includes('/tools/scroll-to-books/') && raw.includes('/tools/how-long-is-this-book/'));
ok('the fiction average is on the page with its reason',
   raw.includes('You are compared against fiction, because you read fiction.') &&
   raw.includes('<strong>260</strong>') && raw.includes('<strong>238</strong>'));
ok('the passage card is the reading column, not the full card width',
   raw.includes('class="calc calc--read"') &&
   /\.calc--read \{ max-width/.test(fs.readFileSync(
     path.join(__dirname, '..', '..', 'site', 'css', 'site.css'), 'utf8')));

console.log('\na reading at an ordinary pace');
let d = run(45, { setItem: function (k, v) { this[k] = v; } });
eq('the figure is words over minutes', d.nodes['wpm'].textContent, String(Math.round(WORDS / (45 / 60))));
eq('the detail names both halves of it', d.nodes['detail'].textContent, WORDS + ' words in 45.0 s');
ok('the scale is shown', d.nodes['scale'].hidden === false);
eq('the notch is the fiction average, on a 100–500 track',
   d.nodes['scale-avg'].style.left, ((260 - 100) / 400 * 100) + '%');
eq('and the marker is the reader', d.nodes['scale-you'].style.left,
   ((248 - 100) / 400 * 100) + '%');
ok('the key names what the notch is and how the reader sits against it',
   d.nodes['scale-key'].textContent.indexOf('The notch is 260 wpm') === 0 &&
   d.nodes['scale-key'].textContent.includes('Yours is 0.95× the average.'),
   d.nodes['scale-key'].textContent);
ok('the demo is offered where the result is, not left below the fold',
   d.nodes['demo-jump'].hidden === false &&
   d.nodes['demo-jump-link'].textContent === 'See the same passage played at 248 wpm',
   d.nodes['demo-jump-link'].textContent);
ok('the CTA quotes the figure as a book',
   d.nodes['cta-line'].textContent.indexOf('At 248 wpm a 300-page book is 5 h 33 min of reading.') === 0,
   d.nodes['cta-line'].textContent);
eq('the figure is kept for the other two tools', d.nodes['result-cta'].hidden, false);
eq('and the demo is handed the same number, not a default', d.shown(), 248);

console.log('\na figure the page does not believe');
d = run(10);                                   // 186 words in 10 s = 1,116 wpm
ok('is still shown, because it is what the clock said',
   +d.nodes['wpm'].textContent > 700, d.nodes['wpm'].textContent);
ok('and the scale says it is off the end rather than drawing it off the track',
   d.nodes['scale-you'].style.left === '100%' &&
   d.nodes['scale-key'].textContent.includes('past the end of the scale'),
   d.nodes['scale-key'].textContent);
// A page that has just told the reader to run it again may not build an
// estimate on the figure it doubted, in the same card (§1.5).
ok('but NO book estimate is built on it',
   d.nodes['cta-line'].textContent.indexOf('Run it again at a reading pace') === 0 &&
   !/300-page book is/.test(d.nodes['cta-line'].textContent),
   d.nodes['cta-line'].textContent);
ok('the ask itself stays', d.nodes['result-cta'].hidden === false);

console.log('\na reading too fast to have happened');
d = run(3);
eq('no figure is printed', d.nodes['wpm'].textContent, '—');
ok('and nothing is drawn, offered or compared',
   d.nodes['scale'].hidden === true && d.nodes['demo-jump'].hidden === true &&
   d.nodes['result-cta'].hidden === true);
ok('the verdict says what to do', d.nodes['verdict'].textContent.includes('too quick to be a reading'));

console.log('\nthe measurement is kept for the other two tools');
const store = { setItem: function (k, v) { this[k] = v; } };
d = run(45, store);
eq('under the key they read', store['fr_tool_wpm'], String(Math.round(WORDS / 0.75)));
ok('storage that throws does not lose the result on screen', (function () {
  const dd = run(45, { setItem: function () { throw new Error('private mode'); } });
  return dd.nodes['wpm'].textContent === String(Math.round(WORDS / 0.75));
})());

console.log('\n' + (fail ? 'FAILED ' + fail + ' of ' + (pass + fail)
                         : 'ALL PASS ' + pass) + '\n');
process.exit(fail ? 1 : 0);
