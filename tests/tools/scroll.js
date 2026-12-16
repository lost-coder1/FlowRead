/* 17.11's first calculator, under the same harness discipline as run.js.
 *
 * This page shipped with no checks at all, and it has grown three figures that
 * cannot be read off the screen: the whole-days-a-year count (a year of minutes
 * divided by a 24-hour day, which is a different denominator from the waking
 * day beside it), the share of the feed that reading takes, and the drawn
 * thickness, which has a floor so that the thinnest book is still a book.
 *
 * Same method: read the shipped page, pull the IIFE out IN MEMORY, run it
 * against a DOM stub. Every anchor is asserted, so a renamed id fails here
 * rather than silently on a stranger's first impression (§1.5, §28.4).
 *
 *   node tests/tools/scroll.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PAGE = path.join(__dirname, '..', '..', 'site', 'tools',
                       'scroll-to-books', 'index.html');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? '  -> ' + extra : '')); }
}
function eq(name, got, want) { ok(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }

const raw = fs.readFileSync(PAGE, 'utf8');

// ---------------------------------------------------------------- the stub
function makeDom(store) {
  const nodes = {};
  function node(id) {
    const n = {
      id: id, _attrs: {}, _html: '', _text: '',
      style: {}, value: '', min: '', max: '',
      set innerHTML(v) { this._html = v; this._text = String(v).replace(/<[^>]*>/g, ''); },
      get innerHTML() { return this._html; },
      set textContent(v) { this._text = String(v); this._html = String(v); },
      get textContent() { return this._text; },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; },
      addEventListener(type, fn) { (this._on = this._on || {})[type] = fn; }
    };
    nodes[id] = n;
    return n;
  }
  ['mins', 'read', 'wpm', 'pages', 'mins-val', 'read-val', 'wpm-val', 'pages-val',
   'read-gauge', 'wpm-gauge', 'pages-gauge', 'books', 'books-label', 'detail',
   'formula', 'bar-read', 'bar-feed', 'key-read', 'key-feed', 'shelf', 'shelf-note',
   'feed-fill', 'feed-mark', 'feed-days', 'feed-days-label', 'feed-note', 'thick', 'cta-line',
   'read-pages', 'read-pages-label', 'read-pages-note', 'wpm-page', 'wpm-page-note'
  ].forEach(node);

  // The sliders start where the markup starts them, so a changed default shows
  // up here rather than being assumed.
  ['mins', 'read', 'wpm', 'pages'].forEach(function (id) {
    const m = raw.match(new RegExp('id="' + id + '"[^>]*min="(\\d+)" max="(\\d+)" step="\\d+" value="(\\d+)"'));
    if (!m) throw new Error('the ' + id + ' slider is not in the markup the way the stub expects');
    nodes[id].min = m[1]; nodes[id].max = m[2]; nodes[id].value = m[3];
  });

  return {
    nodes: nodes,
    document: {
      getElementById(id) {
        if (!(id in nodes)) throw new Error('page asked for an id the stub has not got: ' + id);
        return nodes[id];
      }
    }
  };
}

function run(store) {
  const m = raw.match(/<script>\n\(function \(\) \{[\s\S]*?\n\}\)\(\);\n<\/script>/);
  if (!m) throw new Error('the page\'s IIFE was not found — has the script block moved?');
  const dom = makeDom(store);
  const code = m[0].replace(/^<script>\n/, '').replace(/\n<\/script>$/, '');
  vm.runInContext(code, vm.createContext({
    document: dom.document,
    localStorage: store || { getItem: function () { return null; } },
    Intl: Intl, Date: Date, Math: Math, parseInt: parseInt, Object: Object,
    String: String, console: console
  }));
  return dom;
}
function set(d, id, v) { d.nodes[id].value = String(v); d.nodes[id]._on.input(); }

// ---------------------------------------------------------------- anchors
console.log('\nanchors');
ok('the stylesheet carries the current stamp', raw.includes('site.css?v=20261217c'));
ok('the speed test is offered beside the speed slider',
   /id="wpm"[\s\S]{0,600}href="\/tools\/reading-speed\/"/.test(raw));
ok('the trade bar sits under the reading slider, not in a block of its own',
   /id="read"[\s\S]{0,400}class="trade-bar"/.test(raw) &&
   !/class="calc-fields"[\s\S]*<\/div>\s*<div class="trade">/.test(raw));
ok('the answer card carries a call to action', /class="answer-cta"/.test(raw));
ok('and it leads with Play, never with the web reader',
   raw.indexOf('play.google.com', raw.indexOf('answer-cta')) <
   raw.indexOf('/read/', raw.indexOf('answer-cta')));
// The default is sourced, so the source is on the page and the arithmetic that
// turns it into a daily figure is checkable here.
ok('the sourced weekly figure is quoted in the copy',
   raw.includes('18 hours and 36 minutes a week'));
eq('and the default is that figure a day, on the slider\'s 5-minute step',
   Math.round((18 * 60 + 36) / 7 / 5) * 5, 160);
ok('the drawings say they are relative, once, in the assumptions',
   raw.includes('The drawn book, and the spines on the shelf, are relative.') &&
   raw.includes('claim no millimetres'));

// ---------------------------------------------------------------- defaults
console.log('\ndefaults');
let d = run(null);
eq('the feed slider starts at the sourced average', d.nodes['mins-val'].textContent, '2 h 40 min');
eq('whole days a year, which is a 24-hour day', d.nodes['feed-days'].textContent, '41');
eq('and it is plural', d.nodes['feed-days-label'].textContent, 'whole days a year');
// THE DENOMINATOR IS FREE TIME, NOT THE WAKING DAY. Against sixteen waking
// hours, six hours of scrolling drew as 38% — a bar a third full, which reads
// as "fine". The hours it actually comes out of are the free ones.
ok('the note compares the figure before it measures it',
   d.nodes['feed-note'].textContent === '2 h 40 min a day is about the global average, and ' +
     '53% of a typical day\u2019s free time — 973 hours a year. The strip is five free hours, ' +
     'one block an hour; the notch is the average.',
   d.nodes['feed-note'].textContent);
// The notch and the multiple have to come from the same constant or they can
// disagree about where the average is.
eq('the notch sits on the sourced average', d.nodes['feed-mark'].style.left,
   (160 / 300 * 100) + '%');
eq('and the fill is of free time', d.nodes['feed-fill'].style.width, (160 / 300 * 100) + '%');
ok('the reading gauge leads with the share, both ways round',
   d.nodes['read-gauge'].textContent.indexOf('19% of the time above, and the other 81% is untouched.') === 0,
   d.nodes['read-gauge'].textContent);
eq('the key names what is kept, not only what is given up',
   d.nodes['key-feed'].textContent, '2 h 10 min still scrolling');
eq('the spine is linear in pages', d.nodes['thick'].style.width, '17px');
eq('the hero', d.nodes['books'].textContent, '32');
// The two middle questions answer themselves per day: a year of reading is an
// abstraction where a page is not, and both figures are arithmetic from the
// sliders and the stated 275 words a page.
eq('the reading slider says what it buys in a day', d.nodes['read-pages'].textContent, '26');
eq('and labels it', d.nodes['read-pages-label'].textContent, 'pages a day');
ok('with the words beside it, every day rather than on a good day',
   d.nodes['read-pages-note'].textContent === 'At 238 wpm that is 7,140 words — every day, ' +
     'not on a good day.', d.nodes['read-pages-note'].textContent);
eq('the speed slider says what a page costs', d.nodes['wpm-page'].textContent, '1 min 9 s');
ok('and what a chapter costs',
   d.nodes['wpm-page-note'].textContent === 'So a ten-page chapter takes about 12 minutes at ' +
     'this speed.', d.nodes['wpm-page-note'].textContent);
ok('the CTA names the two figures the reader just made',
   d.nodes['cta-line'].textContent.indexOf('32 books a year is 30 min a day, every day.') === 0,
   d.nodes['cta-line'].textContent);

// ------------------------------------------------- the figures at the edges
console.log('\nthe edges');
d = run(null);
set(d, 'mins', 10);
eq('under ten days a year keeps a decimal, or it reads as nothing',
   d.nodes['feed-days'].textContent, '2.5');
ok('and the hours follow', d.nodes['feed-note'].textContent.includes('61 hours a year'),
   d.nodes['feed-note'].textContent);
ok('reading cannot exceed the time it is taken from',
   +d.nodes['read'].value === 10 && d.nodes['key-read'].textContent === '10 min reading',
   d.nodes['read'].value + ' / ' + d.nodes['key-read'].textContent);
ok('and the gauge says so rather than printing 0% untouched',
   d.nodes['read-gauge'].textContent.indexOf('All of the time above.') === 0,
   d.nodes['read-gauge'].textContent);
d = run(null);
set(d, 'mins', 360);
eq('six hours a day is 91 whole days a year', d.nodes['feed-days'].textContent, '91');
ok('but it is READ against the average, which is what a third of a bar does not say',
   d.nodes['feed-note'].textContent.indexOf('6 h a day is 2.3× the global average') === 0,
   d.nodes['feed-note'].textContent);
ok('and past five free hours the bar says it is over, not merely full',
   d.nodes['feed-fill'].style.width === '100%' && d.nodes['feed-fill'].className === 'over',
   d.nodes['feed-fill'].style.width + ' / ' + d.nodes['feed-fill'].className);
ok('the sentence says so too, since a stripe is not legible on a phone',
   d.nodes['feed-note'].textContent.includes('more than the whole of a typical day\u2019s free time'),
   d.nodes['feed-note'].textContent);
d = run(null);
set(d, 'mins', 30);
ok('and a figure below it is compared the other way, not flattered',
   d.nodes['feed-note'].textContent.indexOf('30 min a day is 5.3× less than the global average') === 0,
   d.nodes['feed-note'].textContent);
d = run(null);
set(d, 'pages', 150);
eq('the thinnest book still has a spine', d.nodes['thick'].style.width, '9px');
set(d, 'pages', 3000);
eq('and the doorstop is drawn to the same scale', d.nodes['thick'].style.width, '174px');
set(d, 'read', 5);                            // a doorstop at five minutes a day
ok('under one book a year the CTA does not say "0 books"',
   d.nodes['cta-line'].textContent.indexOf('Even at this setting') === 0,
   d.nodes['cta-line'].textContent);

// ---------------------------------------------------------------- the shelf
// A SPINE IS AS WIDE AS ITS BOOK IS THICK. At a fixed width three doorstops
// looked like a worse year than thirty paperbacks, which is the same reading.
console.log('\nthe shelf');
d = run(null);
eq('a spine carries the page count', (d.nodes['shelf'].innerHTML.match(/width:(\d+)px/) || [])[1], '7');
set(d, 'pages', 3000);
ok('a doorstop year is fewer, wider spines',
   /width:66px/.test(d.nodes['shelf'].innerHTML), d.nodes['shelf'].innerHTML.slice(0, 120));
ok('so the shelf measures the reading, not the binding — total width within a spine of itself',
   (function () {
     function total(pages) {
       const dd = run(null);
       set(dd, 'pages', pages);
       const w = (dd.nodes['shelf'].innerHTML.match(/width:(\d+)px/) || [])[1];
       const n = (dd.nodes['shelf'].innerHTML.match(/<i/g) || []).length;
       return w * n;
     }
     const a = total(300), b = total(600);
     return Math.abs(a - b) / a < 0.08;
   })());
d = run(null);
set(d, 'pages', 150);
set(d, 'read', 120);
ok('past 90 spines the shelf says it is a sampler',
   d.nodes['shelf-note'].textContent.includes('the shelf is a sampler'),
   d.nodes['shelf-note'].textContent);
eq('and draws exactly 90', (d.nodes['shelf'].innerHTML.match(/<i/g) || []).length, 90);

// ------------------------------------------------- a speed carried over
console.log('\na speed measured on the other tool');
d = run({ getItem: function (k) { return k === 'fr_tool_wpm' ? '520' : null; } });
eq('a figure above the slider ceiling RAISES it rather than being clamped',
   d.nodes['wpm'].value, 520);
eq('and the ceiling moved with it', d.nodes['wpm'].max, 520);
['0', '-5', '4000', 'abc', ''].forEach(function (v) {
  const dd = run({ getItem: function () { return v; } });
  eq('refuses ' + JSON.stringify(v), dd.nodes['wpm'].value, '238');
});
ok('storage that throws leaves the page working', (function () {
  try {
    const dd = run({ getItem: function () { throw new Error('private mode'); } });
    return dd.nodes['books'].textContent === '32';
  } catch (e) { return false; }
})());

console.log('\n' + (fail ? 'FAILED ' + fail + ' of ' + (pass + fail)
                         : 'ALL PASS ' + pass) + '\n');
process.exit(fail ? 1 : 0);
