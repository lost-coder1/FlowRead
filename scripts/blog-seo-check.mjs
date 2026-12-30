#!/usr/bin/env node
// Scores a blog post draft the way AIOSEO's TruSEO panel will, before it is uploaded.
//
//   node scripts/blog-seo-check.mjs site/blog-posts/<slug>.html
//
// Reads <slug>.seo.json beside the post: { keyphrase, title, description, slug }.
// `title` is the SEO title exactly as it will render (AIOSEO appends " - FlowRead").
//
// WHY this exists: AIOSEO computes its score in the editor's browser and stores only the
// total, so a post is otherwise scored by trial and error in wp-admin. Its analysis is the
// Yoast engine bundled in `all-in-one-seo-pack/dist/Lite/assets/index-*.js`; the assessment
// names and score values below were read out of that file on 2026-12-30. The engine itself
// (word forms, the transition-word list, passive detection) is approximated, so treat a
// result within ~5 points of 80 as "check in the editor", not as a pass.
//
// Plain node, no dependencies (§20). Reads only the local files named.

import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/blog-seo-check.mjs <post.html>'); process.exit(2); }
const metaPath = file.replace(/\.html$/, '.seo.json');
if (!fs.existsSync(metaPath)) { console.error(`missing ${metaPath}`); process.exit(2); }
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const html = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');

// ---------- parsing ----------
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const strip = s => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const all = (re) => [...html.matchAll(re)];

const paragraphs = all(/<p\b[^>]*>([\s\S]*?)<\/p>/g).map(m => strip(m[1])).filter(Boolean);
const listItems = all(/<li\b[^>]*>([\s\S]*?)<\/li>/g).map(m => strip(m[1])).filter(Boolean);
const headings = all(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g).map(m => ({ level: +m[1], text: strip(m[2]) }));
const images = all(/<img\b[^>]*>/g).map(m => (m[0].match(/\balt="([^"]*)"/) || [, ''])[1]);
const links = all(/<a\b([^>]*)>([\s\S]*?)<\/a>/g).map(m => ({
  href: (m[1].match(/href="([^"]*)"/) || [, ''])[1],
  nofollow: /rel="[^"]*nofollow/.test(m[1]),
  text: strip(m[2]),
}));
const centered = all(/<(p|h[1-6])\b[^>]*(has-text-align-center|text-align:\s*center)[^>]*>([\s\S]*?)<\/\1>/g)
  .map(m => strip(m[3])).filter(t => t.length > 50);

// Sections between subheadings, in document order, for the subheading-distribution check.
const blocks = all(/<(h[2-3]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g).map(m => ({ tag: m[1], text: strip(m[2]) }));
const sections = [[]];
for (const b of blocks) { if (/^h/.test(b.tag)) sections.push([]); else sections[sections.length - 1].push(b.text); }

const bodyText = [...paragraphs, ...listItems].join(' ');
const words = t => (t.toLowerCase().match(/[a-z0-9][a-z0-9'’-]*/g) || []);
const wordCount = words(bodyText).length;
const sentencesOf = t => t.split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/).map(s => s.trim()).filter(s => words(s).length);
const sentences = [...paragraphs, ...listItems].flatMap(sentencesOf);

// ---------- keyphrase matching ----------
const FUNCTION = new Set(('a an the and or but nor of to in on at by for with from as is are was were be been ' +
  'that this these those it its into than then so if not no do does did can will would should could ' +
  'how what which who whom why when where your you our we us my me i he she they them their his her').split(' '));
const kpWords = words(meta.keyphrase);
const kpContent = kpWords.filter(w => !FUNCTION.has(w));
const norm = w => w.replace(/['’]s$/, '').replace(/s$/, '');
const has = (text, w) => words(text).some(x => norm(x) === norm(w));
const containsAll = text => kpContent.length > 0 && kpContent.every(w => has(text, w));
const exactIn = (text, at0 = false) => {
  const t = words(text).join(' '), k = kpWords.join(' ');
  return at0 ? t.startsWith(k) : (' ' + t + ' ').includes(' ' + k + ' ');
};
// Occurrences: per sentence, the times every content word appears (the engine's free-tier rule).
const kpCount = sentences.reduce((n, s) => {
  if (!containsAll(s)) return n;
  return n + Math.min(...kpContent.map(w => words(s).filter(x => norm(x) === norm(w)).length));
}, 0);

// ---------- readability helpers ----------
const syllables = w => {
  w = w.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  return Math.max(1, (w.match(/[aeiouy]{1,2}/g) || []).length);
};
const TRANSITION_SINGLE = new Set(('accordingly additionally afterward afterwards albeit also although altogether ' +
  'another basically because before besides but certainly chiefly comparatively concurrently consequently ' +
  'conversely correspondingly despite during earlier emphatically equally especially eventually evidently ' +
  'explicitly finally firstly following formerly further furthermore generally hence henceforth however ' +
  'identically indeed initially instead lastly later lest likewise markedly meanwhile moreover nevertheless ' +
  'nonetheless nor notwithstanding obviously occasionally otherwise overall particularly presently previously ' +
  'rather regardless secondly shortly significantly similarly simultaneously since so soon specifically still ' +
  'subsequently surely surprisingly then thereafter therefore thereupon thirdly though thus too undeniably ' +
  'undoubtedly unless unlike unquestionably until whenever whereas while whilst yet').split(' '));
const TRANSITION_MULTI = ['above all', 'after all', 'as a result', 'as long as', 'as well as', 'at first',
  'at the same time', 'because of', 'even though', 'first of all', 'for example', 'for instance', 'in addition',
  'in contrast', 'in fact', 'in general', 'in order to', 'in other words', 'in particular', 'in short',
  'in the end', 'not only', 'of course', 'on the other hand', 'rather than', 'so that', 'such as',
  'to begin with', 'that is why', 'in the meantime', 'by contrast', 'in summary', 'to sum up'];
const hasTransition = s => {
  const ws = words(s), j = ' ' + ws.join(' ') + ' ';
  return ws.some(w => TRANSITION_SINGLE.has(w)) || TRANSITION_MULTI.some(p => j.includes(' ' + p + ' '));
};
const AUX = new Set('am is are was were be been being get gets got gotten getting'.split(' '));
const IRREGULAR = new Set(('written given taken made done seen known shown told found built sold sent kept left ' +
  'held brought bought caught taught thought put set chosen drawn driven eaten fallen forgotten hidden broken ' +
  'spoken stolen worn born paid said meant lost won spent run begun become grown thrown understood').split(' '));
const NOT_PARTICIPLE = new Set('need indeed seed speed feed bed red shed weed bleed breed proceed exceed succeed'.split(' '));
const isPassive = s => {
  const ws = words(s);
  for (let i = 0; i < ws.length - 1; i++) {
    if (!AUX.has(ws[i])) continue;
    for (const p of [ws[i + 1], /ly$/.test(ws[i + 1]) || ws[i + 1] === 'not' ? ws[i + 2] : null]) {
      if (p && (IRREGULAR.has(p) || (/ed$/.test(p) && !NOT_PARTICIPLE.has(p)))) return true;
    }
  }
  return false;
};
const titleWidthPx = t => [...t].reduce((n, c) =>
  n + (/[ilIjtf.,;:'!|]/.test(c) ? 5 : /[mwMW]/.test(c) ? 15 : /[A-Z]/.test(c) ? 12 : c === ' ' ? 5 : 9), 0);

// ---------- assessments ----------
const results = [];
const add = (group, name, score, note) => results.push({ group, name, score, note });
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;

// SEO (focus keyphrase)
{
  const firstP = paragraphs[0] || '';
  const inOneSentence = sentencesOf(firstP).some(containsAll);
  add('seo', 'Keyphrase in introduction', inOneSentence ? 9 : containsAll(firstP) ? 6 : 3,
    inOneSentence ? 'in one sentence of the first paragraph' : 'put it in the first paragraph, in one sentence');

  const n = kpContent.length;
  add('seo', 'Keyphrase length', n === 0 ? -999 : n <= 4 ? 9 : n <= 8 ? 6 : 3, `${n} content words`);

  const density = pct(kpCount, wordCount);
  add('seo', 'Keyphrase density', kpCount === 0 ? -50 : density > 3.5 ? -50 : density > 3 ? -8 : density < 0.5 ? 4 : 9,
    `${kpCount}× in ${wordCount} words = ${density}% (aim 0.5–3%, ~${Math.ceil(wordCount * 0.005)}+ times)`);

  const descHits = sentencesOf(meta.description).filter(containsAll).length;
  add('seo', 'Keyphrase in meta description', descHits >= 1 && descHits <= 2 ? 9 : 3, `${descHits} sentence(s)`);

  const dl = meta.description.length;
  add('seo', 'Meta description length', dl === 0 ? 1 : dl < 120 || dl > 160 ? 6 : 9, `${dl} chars (120–160)`);

  const subs = headings.filter(h => h.level === 2 || h.level === 3);
  const subHits = subs.filter(h => containsAll(h.text)).length;
  const sp = subs.length ? subHits / subs.length : 0;
  add('seo', 'Keyphrase in subheadings', !subs.length ? (wordCount < 300 ? 9 : 2) : sp >= 0.3 && sp <= 0.75 ? 9 : 3,
    `${subHits} of ${subs.length} H2/H3 (aim 30–75%)`);

  const competing = links.filter(l => containsAll(l.text)).length;
  add('seo', 'Competing links', competing ? 2 : 9, competing ? `${competing} link(s) use the keyphrase as anchor` : 'none');

  const altHits = images.filter(a => a && containsAll(a)).length;
  const imgScore = !images.length ? 3 : images.every(a => !a) ? 6
    : images.length < 5 ? (altHits ? 9 : 6)
    : (altHits / images.length >= 0.3 && altHits / images.length <= 0.75 ? 9 : 6);
  add('seo', 'Keyphrase in image alt', imgScore, `${altHits} of ${images.length} alt texts`);
  add('seo', 'Images', images.length ? 9 : 3, `${images.length}`);

  add('seo', 'Text length', wordCount >= 300 ? 9 : wordCount >= 250 ? 6 : wordCount >= 200 ? 3 : wordCount >= 100 ? -10 : -20,
    `${wordCount} words`);

  const host = 'useflowread.com';
  const ext = links.filter(l => /^https?:/.test(l.href) && !l.href.includes(host));
  const intl = links.filter(l => !/^https?:/.test(l.href) || l.href.includes(host));
  const extNf = ext.filter(l => l.nofollow).length;
  add('seo', 'Outbound links', !ext.length ? 3 : extNf === ext.length ? 6 : extNf ? 8 : 9,
    `${ext.length} external, ${extNf} nofollow` + (extNf === ext.length && ext.length ? ' — the 6 is the price of nofollow; keep it on unvetted sources' : ''));
  add('seo', 'Internal links', !intl.length ? 3 : intl.every(l => !l.nofollow) ? 9 : 8, `${intl.length}`);

  add('seo', 'Keyphrase in SEO title', exactIn(meta.title, true) ? 9 : exactIn(meta.title) ? 6 : 2,
    exactIn(meta.title, true) ? 'at the start' : exactIn(meta.title) ? 'present, not at the start' : 'missing');

  const tw = titleWidthPx(meta.title);
  add('seo', 'SEO title width', tw < 400 ? 6 : tw > 600 ? 3 : 9, `~${tw}px (400–600), ${meta.title.length} chars`);

  const slugWords = meta.slug.split('-');
  const slugHits = kpContent.filter(w => slugWords.some(s => norm(s) === norm(w))).length;
  add('seo', 'Keyphrase in slug', slugHits === kpContent.length ? 9 : slugHits ? 6 : 3, meta.slug);

  add('seo', 'Function words in keyphrase', kpContent.length ? 9 : 0, '');
  add('seo', 'Single H1', headings.some(h => h.level === 1) ? 1 : 9, 'the post title is the H1; none in the body');
}

// Readability
{
  const longSection = Math.max(0, ...sections.slice(1).map(s => words(s.join(' ')).length));
  const intro = words(sections[0].join(' ')).length;
  const worst = Math.max(longSection, intro);
  add('read', 'Subheading distribution', worst <= 300 ? 9 : worst <= 350 ? 6 : 3, `longest section ${worst} words (≤300)`);

  const longestP = Math.max(0, ...paragraphs.map(p => words(p).length));
  add('read', 'Paragraph length', longestP <= 150 ? 9 : longestP <= 200 ? 6 : 3, `longest ${longestP} words (≤150)`);

  const long = sentences.filter(s => words(s).length > 20).length;
  const lp = pct(long, sentences.length);
  add('read', 'Sentence length', lp <= 25 ? 9 : lp <= 30 ? 6 : 3, `${lp}% over 20 words (≤25%)`);

  const tp = pct(sentences.filter(hasTransition).length, sentences.length);
  add('read', 'Transition words', tp >= 30 ? 9 : tp >= 20 ? 6 : 3, `${tp}% of sentences (≥30%)`);

  const pp = pct(sentences.filter(isPassive).length, sentences.length);
  add('read', 'Passive voice', pp <= 10 ? 9 : pp <= 15 ? 6 : 3, `${pp}% (≤10%)`);

  let run = 1, maxRun = 1, prev = null;
  for (const s of sentences) { const f = words(s)[0]; run = f === prev ? run + 1 : 1; maxRun = Math.max(maxRun, run); prev = f; }
  add('read', 'Consecutive sentences', maxRun >= 3 ? 3 : 9, `longest run with the same first word: ${maxRun}`);

  const sy = words(bodyText).reduce((n, w) => n + syllables(w), 0);
  const fre = Math.round((206.835 - 1.015 * (wordCount / sentences.length) - 84.6 * (sy / wordCount)) * 10) / 10;
  add('read', 'Flesch reading ease', fre >= 60 ? 9 : fre >= 50 ? 6 : 3, `${fre} (≥60)`);

  add('read', 'Centered long text', centered.length ? 2 : 9, `${centered.length} block(s)`);
}

// ---------- report ----------
const agg = rs => Math.max(0, Math.round(rs.reduce((n, r) => n + r.score, 0) * 100 / (rs.length * 9)));
const seo = results.filter(r => r.group === 'seo'), read = results.filter(r => r.group === 'read');
const mark = s => (s >= 9 ? '  ok ' : s >= 6 ? ' warn' : ' FIX ');
console.log(`\n${path.basename(file)} — keyphrase "${meta.keyphrase}"\n`);
for (const [label, rs] of [['Basic SEO + title', seo], ['Readability', read]]) {
  console.log(label);
  for (const r of rs) console.log(`${mark(r.score)} ${String(r.score).padStart(4)}  ${r.name.padEnd(32)} ${r.note}`);
  console.log('');
}
const overall = agg(results);
console.log(`SEO ${agg(seo)} · readability ${agg(read)} · combined ${overall}  (target: above 80 in AIOSEO)`);
process.exit(overall >= 80 ? 0 : 1);
