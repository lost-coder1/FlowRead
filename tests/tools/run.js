/* 17.11's calculator harness.
 *
 * The page has no build step and no module boundary (§20), so the only way to
 * reach its arithmetic is the way tests/download/run.js reaches free-books.js:
 * read the shipped file, pull the IIFE out of it IN MEMORY, and run it against
 * a DOM stub. Nothing is copied to disk, and every anchor is asserted, so a
 * renamed id or a moved file fails loudly here rather than silently on the one
 * page a stranger sees first (§1.5, §28.4).
 *
 * What it is for: three of these cannot be checked by eye. The day count is a
 * ceiling over a division, so it is wrong by one at every exact boundary. The
 * date is today-plus-days-minus-one, which is off by one if you reason about it
 * rather than run it. And the stored-speed branch only exists for a visitor who
 * has taken the speed test, which no amount of opening the page yourself shows.
 *
 *   node tests/tools/run.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PAGE = path.join(__dirname, '..', '..', 'site', 'tools',
                       'how-long-is-this-book', 'index.html');
const SPEED = path.join(__dirname, '..', '..', 'site', 'tools',
                        'reading-speed', 'index.html');
const SAMPLES = path.join(__dirname, '..', '..', 'site', 'read', 'samples');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  -> ' + extra : '')); }
}
function eq(name, got, want) { ok(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }

// ---------------------------------------------------------------- the stub
// Only what the page actually touches. A stub that invents methods hides a
// real dependency, so anything unexpected throws and the run fails.
function makeDom(store) {
  const nodes = {};
  function node(id, attrs) {
    const n = {
      id: id,
      _attrs: Object.assign({}, attrs),
      _html: '', _text: '',
      /* The day strip is drawn by setting a width, so the stub has to hold one.
         A real node would; asserting against it is how the proportion is
         checked at all, since nothing about it is visible to node. */
      style: {},
      hidden: false, value: '',
      children: [],
      /* A real node keeps these two in step: writing innerHTML changes what
         textContent reads back. The first run of this harness did not, so
         three assertions read an empty string off a line the page had in fact
         written — a test failing for a reason that was not in the page. */
      set innerHTML(v) { this._html = v; this._text = String(v).replace(/<[^>]*>/g, ''); },
      get innerHTML() { return this._html; },
      set textContent(v) { this._text = String(v); this._html = String(v); },
      get textContent() { return this._text; },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
      hasAttribute(k) { return k in this._attrs; },
      addEventListener(type, fn) { (this._on = this._on || {})[type] = fn; },
      focus() { this._focused = true; },
      querySelectorAll() { return this.children; },
      click(target) { if (this._on && this._on.click) this._on.click({ target: target }); }
    };
    nodes[id] = n;
    return n;
  }

  const ids = ['books', 'paces', 'sittings', 'own', 'own-sub', 'own-words',
               'pages', 'pages-up', 'pages-down', 'pace-note', 'days',
               'days-label', 'detail', 'cal', 'cal-note', 'formula',
               'cta-line', 'cta-read', 'day-fill', 'day-note'];
  ids.forEach(function (i) { node(i); });
  nodes['pages'].value = '300';
  nodes['pages']._attrs = { min: '1', max: '20000' };

  // The book and sitting picks are real markup, so the harness builds the same
  // set the page ships and asserts below that it did not drift from it.
  const src = fs.readFileSync(PAGE, 'utf8');
  const books = [];
  src.replace(/<button class="pick"[^>]*data-words="(\d+)" data-short="([^"]+)"/g, function (_, w, short) {
    const b = { _attrs: { 'aria-pressed': 'false', 'data-words': w, 'data-short': short },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
      hasAttribute(k) { return k in this._attrs; },
      closest() { return this; } };
    books.push(b); return _;
  });
  const own = { _attrs: { 'aria-pressed': 'false', 'data-own': '1' },
    setAttribute(k, v) { this._attrs[k] = String(v); },
    getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
    hasAttribute(k) { return k in this._attrs; },
    closest() { return this; } };
  books.push(own);
  nodes['books'].children = books;

  const sittings = [];
  src.replace(/data-mins="(\d+)" data-label="([^"]+)"/g, function (_, m, label) {
    const b = { _attrs: { 'aria-pressed': m === '30' ? 'true' : 'false',
                          'data-mins': m, 'data-label': label },
      _html: '',
      set innerHTML(v) { this._html = String(v); },
      get innerHTML() { return this._html; },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
      hasAttribute(k) { return k in this._attrs; },
      closest() { return this; } };
    sittings.push(b); return _;
  });
  nodes['sittings'].children = sittings;

  return {
    nodes: nodes, books: books, own: own, sittings: sittings,
    document: {
      getElementById(id) {
        if (!(id in nodes)) throw new Error('page asked for an id the stub has not got: ' + id);
        return nodes[id];
      }
    },
    window: { localStorage: store }
  };
}

function run(store) {
  const src = fs.readFileSync(PAGE, 'utf8');
  const m = src.match(/<script>\n\(function \(\) \{[\s\S]*?\n\}\)\(\);\n<\/script>/);
  if (!m) throw new Error('the page\'s IIFE was not found — has the script block moved?');
  const dom = makeDom(store);
  const code = m[0].replace(/^<script>\n/, '').replace(/\n<\/script>$/, '');
  const ctx = vm.createContext({
    document: dom.document, window: dom.window, localStorage: store,
    Intl: Intl, Date: Date, Math: Math, parseInt: parseInt, String: String, console: console
  });
  vm.runInContext(code, ctx);
  return dom;
}

// The pick groups are rebuilt from the page source, so a change to the markup
// shows up here as a count mismatch rather than as a test that quietly passes
// against a stub nobody updated.
console.log('\nanchors');
const raw = fs.readFileSync(PAGE, 'utf8');
eq('three measured books in the markup', (raw.match(/data-words="/g) || []).length, 3);
eq('one "book of my own" pick', (raw.match(/data-own="1"/g) || []).length, 1);
eq('six sitting lengths', (raw.match(/data-mins="/g) || []).length, 6);
eq('each with the label the day strip quotes back', (raw.match(/data-label="/g) || []).length, 6);
eq('every measured book carries the short name the CTA uses',
   (raw.match(/data-short="/g) || []).length, 3);
ok('and the page falls back rather than printing a missing one',
   raw.includes("getAttribute('data-short') || 'this book'"));
ok('the stylesheet is the bumped stamp', raw.includes('site.css?v=20261217c'));
// Nobody knows their own reading speed, so the question offers the test that
// measures it — beside the question, not only in the small print below it.
ok('the speed test is offered where the speed is asked for',
   /<p class="step-cta">[\s\S]*?href="\/tools\/reading-speed\/"[\s\S]*?<\/p>\s*<div class="picks-row" id="paces"/.test(raw));
ok('and the waking day is named as the assumption it is',
   raw.includes('A day is sixteen waking hours'));
ok('275 words a page is stated in the copy, not only in the code',
   raw.includes('275 words a page'));
// The site's own [hidden] defect, which a diff cannot show: a class rule setting
// `display` outranks the user agent's `[hidden] { display: none }`, so .own and
// .btn both rendered while the code believed they were hidden. Same bug the app
// shipped through 1.5.x. Asserted here because it is one line that is easy to
// drop and impossible to notice going.
ok('site.css forces [hidden] to actually hide',
   /\[hidden\]\s*\{\s*display:\s*none\s*!important/.test(
     fs.readFileSync(path.join(__dirname, '..', '..', 'site', 'css', 'site.css'), 'utf8')));
ok('the speed test writes the key this page reads',
   fs.readFileSync(SPEED, 'utf8').includes("localStorage.setItem('fr_tool_wpm'"));

// The three word counts are the whole claim of the page: they are advertised as
// measured from the bundled files, so they are re-counted from those files here.
console.log('\nthe measured word counts are the files\' own');
const expect = { 'alice.txt': 26525, 'meditations.txt': 71957, 'sherlock.txt': 104506 };
Object.keys(expect).forEach(function (f) {
  const words = fs.readFileSync(path.join(SAMPLES, f), 'utf8')
    .split(/\s+/).filter(function (w) { return w.length; }).length;
  eq(f + ' counted from the shipped file', words, expect[f]);
  ok(expect[f].toLocaleString('en-US') + ' appears on the page',
     raw.includes(expect[f].toLocaleString('en-US') + ' words'));
});

console.log('\ndefaults');
let d = run(null);
// THE HEADLINE IS DAYS. Hours do not move when the sitting length changes, so a
// page led by hours made the third question look broken; this asserts that every
// one of the three questions moves the figure at the top.
eq('the hero is days, not hours', d.nodes['days'].textContent, '4');
eq('and it names the sitting it assumes', d.nodes['days-label'].textContent, 'days at 30 min a day');
ok('the hours survive, demoted to the detail line',
   /1 h 51 min of reading in all · 26,525 words · ≈ 96 pages · 238 wpm/.test(d.nodes['detail'].textContent),
   d.nodes['detail'].textContent);
ok('the CTA names the figure the reader just produced',
   d.nodes['cta-line'].textContent.includes('30 min a day for 4 days'),
   d.nodes['cta-line'].textContent);
ok('and offers the picked book, which /read actually serves',
   d.nodes['cta-read'].textContent === 'Start Alice now, free',
   d.nodes['cta-read'].textContent);
ok('the formula shows the division, not just the answer',
   d.nodes['formula'].textContent.includes('26,525 words ÷ 238 words/min'),
   d.nodes['formula'].textContent);
eq('four days of squares', (d.nodes['cal'].innerHTML.match(/<i/g) || []).length, 4);
ok('the closing square is marked', d.nodes['cal'].innerHTML.includes('class="last'));
ok('no measured speed means the average is offered as sourced',
   d.nodes['pace-note'].textContent.includes('238 wpm is the sourced average'),
   d.nodes['pace-note'].textContent);
ok('four pace bands without a measurement',
   (d.nodes['paces'].innerHTML.match(/data-wpm=/g) || []).length === 4);

// A ceiling over a division is wrong by one at every exact boundary, which is
// the one thing eyeballing the page will not show.
console.log('\nthe day count at the boundary');
function days(words, wpm, mins) { return Math.max(1, Math.ceil((words / wpm) / mins)); }
eq('an exact fit is not rounded up', days(238 * 60, 238, 30), 2);
eq('one minute over spills into another day', days(238 * 61, 238, 30), 3);
eq('a book shorter than one sitting is one day', days(100, 238, 30), 1);
eq('a book of one word is still one day', days(1, 238, 30), 1);

console.log('\na speed carried over from the test');
d = run({ getItem: function (k) { return k === 'fr_tool_wpm' ? '312' : null; } });
ok('the measured band is offered first', d.nodes['paces'].innerHTML.indexOf('312 wpm') <
   d.nodes['paces'].innerHTML.indexOf('238 wpm'));
ok('and is the one preselected',
   /aria-pressed="true" data-wpm="312"/.test(d.nodes['paces'].innerHTML));
ok('the average is not also preselected',
   (d.nodes['paces'].innerHTML.match(/aria-pressed="true"/g) || []).length === 1);
ok('the note says where the figure came from',
   d.nodes['pace-note'].textContent.includes('speed test in this browser'));
ok('the hero used it', d.nodes['detail'].textContent.includes('312 wpm'));

console.log('\na stored figure that cannot be true is refused (§1.5)');
['0', '-5', '4000', 'abc', ''].forEach(function (v) {
  const dd = run({ getItem: function () { return v; } });
  ok('refuses ' + JSON.stringify(v) + ' and falls back to the sourced average',
     dd.nodes['detail'].textContent.includes('238 wpm') &&
     (dd.nodes['paces'].innerHTML.match(/data-wpm=/g) || []).length === 4);
});
ok('storage that throws does not break the page', (function () {
  try {
    const dd = run({ getItem: function () { throw new Error('private mode'); } });
    return dd.nodes['detail'].textContent.includes('238 wpm');
  } catch (e) { return false; }
})());

console.log('\npicking a different book and a different sitting');
d = run(null);
d.nodes['books'].click(d.books[2]);           // Sherlock
eq('Sherlock at 238 wpm over 30 min is 15 days', d.nodes['days'].textContent, '15');
ok('the hours are still right underneath',
   d.nodes['detail'].textContent.indexOf('7 h 19 min') === 0, d.nodes['detail'].textContent);
eq('the CTA follows the book', d.nodes['cta-read'].textContent, 'Start Sherlock Holmes now, free');
eq('its pick is now the pressed one', d.books[2].getAttribute('aria-pressed'), 'true');
eq('Alice is no longer pressed', d.books[0].getAttribute('aria-pressed'), 'false');
eq('the own-pages field stays hidden', d.nodes['own'].hidden, true);
d.nodes['sittings'].click(d.sittings[0]);     // 10 min
// The defect this change fixes: before it, this click moved nothing visible at
// the top of the card.
ok('a shorter sitting MOVES THE HERO, and leaves the hours alone',
   d.nodes['days'].textContent === '44' &&
   d.nodes['days-label'].textContent === 'days at 10 min a day' &&
   d.nodes['detail'].textContent.indexOf('7 h 19 min') === 0,
   d.nodes['days'].textContent + ' / ' + d.nodes['days-label'].textContent);

console.log('\nover a quarter, the grid says it is a sampler');
d = run(null);
d.nodes['books'].click(d.own);
d.nodes['pages'].value = '20000';
d.nodes['pages']._on.input();
ok('the cap is stated rather than drawn past',
   d.nodes['cal-note'].textContent.includes('Showing 91 of'),
   d.nodes['cal-note'].textContent);
ok('and no finishing date is claimed for it',
   !/finishing/.test(d.nodes['cal-note'].textContent));
eq('exactly 91 squares', (d.nodes['cal'].innerHTML.match(/<i/g) || []).length, 91);
ok('no square is marked as the last one',
   !d.nodes['cal'].innerHTML.includes('class="last'));

console.log('\nthe typed page count');
d = run(null);
d.nodes['books'].click(d.own);
ok('choosing it reveals the field', d.nodes['own'].hidden === false);
ok('and converts at 275 words a page',
   d.nodes['own-words'].textContent === '≈ 82,500 words',
   d.nodes['own-words'].textContent);
d.nodes['pages-up']._on.click();
eq('the stepper moves in tens', d.nodes['pages'].value, 310);
d.nodes['pages'].value = '0';
d.nodes['pages']._on.blur();
eq('zero pages is corrected on leaving the field, not mid-keystroke', d.nodes['pages'].value, 1);
d.nodes['pages'].value = '999999';
d.nodes['pages']._on.blur();
eq('and so is a number past the ceiling', d.nodes['pages'].value, 20000);
d.nodes['pages'].value = '';
d.nodes['pages']._on.blur();
eq('an emptied field becomes one page, never NaN', d.nodes['pages'].value, 1);
ok('the hero is a real figure after it', /^[0-9,]+$/.test(d.nodes['days'].textContent),
   d.nodes['days'].textContent);
eq('and the CTA switches to the reader\'s own book',
   d.nodes['cta-read'].textContent, 'Read your own book, free');

// Six lengths in a row read as six equal chips. The share of a day is what
// makes them unequal, and it is arithmetic, so it is checked here rather than
// typed into the markup where it would go stale.
// The typed field's blur handler fires when the reader leaves it, and leaving
// it is what picking one of the measured books does. Found live: the page then
// showed Alice's name against the typed book's word count.
// A band on its own is a number nobody has a feel for, so each one is quoted
// against the same 300-page book — in the sitting the reader chose, which means
// the line has to move with question 3 as well as question 2.
console.log('\nwhat a pace band is worth');
d = run(null);
ok('the average band keeps its sourcing',
   d.nodes['pace-note'].textContent.indexOf('238 wpm is the sourced average') === 0,
   d.nodes['pace-note'].textContent);
ok('and says what it is worth on a 300-page book',
   d.nodes['pace-note'].textContent.includes('a 300-page book is about 12 days at 30 min a day'),
   d.nodes['pace-note'].textContent);
d.nodes['sittings'].click(d.sittings[5]);     // 1½ hours
ok('the worth follows the sitting, not only the band',
   d.nodes['pace-note'].textContent.includes('about 4 days at 1 h 30 min a day'),
   d.nodes['pace-note'].textContent);
d = run({ getItem: function (k) { return k === 'fr_tool_wpm' ? '312' : null; } });
ok('a measured speed keeps its own line and takes the same yardstick',
   d.nodes['pace-note'].textContent.indexOf('Carried over from the speed test') === 0 &&
   d.nodes['pace-note'].textContent.includes('a 300-page book is about 9 days'),
   d.nodes['pace-note'].textContent);
ok('and the yardstick is named in the assumptions, not left to be inferred',
   raw.includes('82,500 words at the rate above'));

console.log('\nleaving the typed field for a measured book');
d = run(null);
d.nodes['books'].click(d.own);
d.nodes['pages'].value = '300';
d.nodes['pages']._on.input();
d.nodes['books'].click(d.books[0]);           // Alice
d.nodes['pages']._on.blur();                  // the field losing focus, after
ok('the book the reader picked keeps its own measured count',
   d.nodes['detail'].textContent.indexOf('1 h 51 min of reading in all \u00b7 26,525 words') === 0,
   d.nodes['detail'].textContent);
eq('and the hero is the book\'s, not the typed length\'s', d.nodes['days'].textContent, '4');

console.log('\na sitting against the size of a day');
d = run(null);
eq('ten minutes is 1% of a waking day', d.sittings[0].innerHTML,
   '<span class="pick-sub">10 min</span><span class="pick-by">1% of the day</span>');
eq('and an hour and a half is 9%', d.sittings[5].innerHTML,
   '<span class="pick-sub">1½ hours</span><span class="pick-by">9% of the day</span>');
ok('the editorial label is kept, not derived from the minutes',
   d.sittings[4].innerHTML.includes('>1 hour<'), d.sittings[4].innerHTML);
eq('the strip is drawn to scale, unrounded', d.nodes['day-fill'].style.width,
   (30 / 960 * 100) + '%');
ok('and says what it is a share of',
   /<strong>30 min<\/strong> is about 3% of a 16-hour waking day/.test(d.nodes['day-note'].innerHTML),
   d.nodes['day-note'].innerHTML);
d.nodes['sittings'].click(d.sittings[5]);
eq('picking a longer sitting moves the strip', d.nodes['day-fill'].style.width,
   (90 / 960 * 100) + '%');
ok('and the note follows the label, not the raw minutes',
   d.nodes['day-note'].innerHTML.includes('<strong>1½ hours</strong> is about 9%'),
   d.nodes['day-note'].innerHTML);

console.log('\nthe finishing date');
d = run(null);
// Alice at 238/30 is four days, so the date drawn must be today plus three.
const want = new Date(); want.setDate(want.getDate() + 3);
const wanted = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(want);
ok('the finishing line names the sitting the reader chose',
   d.nodes['cal-note'].textContent.includes('read 30 min every day'),
   d.nodes['cal-note'].textContent);
ok('is today plus (days - 1), not today plus days',
   d.nodes['cal-note'].textContent.includes(wanted),
   d.nodes['cal-note'].textContent + '  (wanted ' + wanted + ')');

console.log('\n' + (fail ? 'FAILED ' + fail + ' of ' + (pass + fail)
                         : 'ALL PASS ' + pass) + '\n');
process.exit(fail ? 1 : 0);
