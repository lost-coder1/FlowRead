/* EPUB parser — free for everyone, with PDF (§3, §23, §28.6).
 *
 * **This is the easiest format the pipeline has and must not be parsed like
 * the hardest** (§5). An EPUB is a zip of XHTML: the paragraphs are marked up
 * as paragraphs, so `paraStart` is *exact*, one per block element, the
 * DOCX-grade path. Nothing here infers structure from geometry, and nothing
 * here should ever start doing so — that machinery exists for PDFs because a
 * PDF has thrown the structure away, and an EPUB has not.
 *
 * **The book brings its own index.** The nav document (EPUB 3) or the NCX
 * (EPUB 2) carries real chapter titles, which makes §5's detector not merely
 * less accurate but unnecessary: a declared title beats a guessed one. So the
 * detector is not run on a file that declared its own. A file that declared
 * nothing falls back to its heading elements, and only then to the detector.
 *
 * Three things it refuses, each by name and never as a parse error (§1.5):
 * a DRM-protected file, a fixed-layout file, and a device whose WebView has no
 * `DecompressionStream` (see `vendor/unzip.js`).
 */

/* Where a paragraph can begin. A block that contains another block is a
   container and is walked into; one that does not is a paragraph. That is what
   keeps `<div><p>…</p></div>` from counting its text twice. */
const EPUB_BLOCK_TAGS = [
  'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'pre',
  'td', 'th', 'dd', 'dt', 'figcaption', 'section', 'article', 'aside',
  'header', 'footer', 'main', 'figure', 'hgroup', 'address', 'center',
  'table', 'tbody', 'thead', 'tr', 'ul', 'ol', 'dl', 'details', 'summary'
];
const EPUB_BLOCK_SELECTOR = EPUB_BLOCK_TAGS.join(',');
const EPUB_BLOCK_SET = (function() {
  const set = Object.create(null);
  EPUB_BLOCK_TAGS.forEach(function(t) { set[t] = true; });
  return set;
})();

/* Carries no reading text, or carries text that is not prose. `rt` is the
   reading gloss above ruby text — included, it interleaves pronunciation with
   the words it annotates. */
const EPUB_SKIP_TAGS = (function() {
  const set = Object.create(null);
  ['script', 'style', 'head', 'title', 'meta', 'link', 'svg', 'math', 'img',
   'audio', 'video', 'iframe', 'object', 'form', 'input', 'select', 'textarea',
   'button', 'template', 'rt', 'rp'].forEach(function(t) { set[t] = true; });
  return set;
})();

/* Font obfuscation is not DRM. Both schemes below scramble the first 1,040 (or
   1,024) bytes of an embedded font so the foundry's licence is honoured; the
   text of the book is untouched and perfectly readable. Refusing such a file
   as "protected" would be a confident wrong answer about a book the reader
   can in fact read (§1.5), so what matters is *what* is encrypted, not that
   anything is. */
const EPUB_FONT_RE = /\.(ttf|otf|woff2?|ttc|dfont)$/i;

const EPUB_PAGE_SIZE = 300;   /* synthetic pages, as TXT and DOCX use */

async function parseEPUB(arrayBuffer) {
  let zip;
  try {
    zip = Unzip.open(arrayBuffer);
  } catch (err) {
    if (err && err.type === 'zip-unsupported') throw { type: 'epub-device' };
    if (err && err.type === 'zip-encrypted') throw { type: 'epub-drm' };
    throw { type: 'epub-invalid', detail: (err && err.message) || '' };
  }

  await _epubRefuseIfProtected(zip);

  const opfPath = await _epubRootfile(zip);
  const opfDir = _epubDirOf(opfPath);
  const opfXml = await _epubXml(zip, opfPath, 'epub-invalid');

  const manifest = _epubManifest(opfXml, opfDir);
  const spine = _epubSpine(opfXml, manifest);
  if (!spine.length) throw { type: 'epub-invalid', detail: 'empty spine' };
  _epubRefuseIfFixedLayout(opfXml, manifest, spine);

  /* The nav document is a table of contents, not a chapter. Left in the word
     stream it is a wall of link text at the front of the book, and both the
     chapter detector and Page mode's heading ranges would read it as prose. */
  const navItem = _epubNavItem(manifest, opfXml);
  const navPath = navItem ? navItem.path : null;

  const docs = [];
  for (let i = 0; i < spine.length; i++) {
    const item = spine[i];
    if (navPath && item.path === navPath) continue;
    const html = await _epubText(zip, item.path);
    if (html === null) continue;             /* a spine item the zip does not hold */
    docs.push({ path: item.path, blocks: _epubBlocks(html) });
  }

  const built = _epubBuildStream(docs);
  if (built.words.length < 10) throw { type: 'empty-document' };

  const chapters = await _epubChapters(zip, manifest, opfXml, navItem, built);

  return {
    words: built.words,
    pageWordIndex: built.pageWordIndex,
    rawLines: built.rawLines,
    /* Declared, so reader.js uses these instead of running the detector. An
       empty array means the book declared nothing and the detector should
       run — the distinction is the whole point, so it is an array either way
       and never undefined. */
    chapters: chapters,
    cover: _epubCoverRef(manifest, opfXml),
    metadata: {
      pageCount: built.pageWordIndex.length,
      wordCount: built.words.length,
      hasTextLayer: true,
      title: _epubMetaText(opfXml, 'title'),
      author: _epubMetaText(opfXml, 'creator'),
      language: _epubMetaText(opfXml, 'language')
    },
    pdfDoc: null
  };
}

/* ---------------- container, paths, XML ---------------- */

function _epubDirOf(path) {
  const at = path.lastIndexOf('/');
  return at === -1 ? '' : path.slice(0, at);
}

/** A zip path from an href that may be relative, fragmented or percent-encoded. */
function _epubResolve(baseDir, href) {
  let clean = String(href || '').split('#')[0];
  if (!clean) return '';
  try { clean = decodeURIComponent(clean); } catch (_) { /* leave it as written */ }
  const joined = clean.charAt(0) === '/'
    ? clean.slice(1)
    : (baseDir ? baseDir + '/' + clean : clean);

  const out = [];
  joined.split('/').forEach(function(part) {
    if (!part || part === '.') return;
    if (part === '..') out.pop();
    else out.push(part);
  });
  return out.join('/');
}

async function _epubText(zip, path) {
  try {
    return await zip.text(path);
  } catch (err) {
    if (err && err.type === 'zip-encrypted') throw { type: 'epub-drm' };
    if (err && err.type === 'zip-zip64') throw { type: 'epub-invalid', detail: 'zip64' };
    throw { type: 'epub-invalid', detail: (err && err.message) || path };
  }
}

async function _epubXml(zip, path, failType) {
  const text = await _epubText(zip, path);
  if (!text) throw { type: failType, detail: 'missing ' + path };
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (!doc || doc.getElementsByTagName('parsererror').length) {
    throw { type: failType, detail: 'malformed ' + path };
  }
  return doc;
}

async function _epubRootfile(zip) {
  const doc = await _epubXml(zip, 'META-INF/container.xml', 'epub-invalid');
  const roots = doc.getElementsByTagName('rootfile');
  for (let i = 0; i < roots.length; i++) {
    const full = roots[i].getAttribute('full-path');
    if (full) return _epubResolve('', full);
  }
  throw { type: 'epub-invalid', detail: 'no rootfile' };
}

/* ---------------- what the file refuses to be ---------------- */

/**
 * DRM, told apart from font obfuscation.
 *
 * `META-INF/encryption.xml` is present in both cases, which is why its mere
 * existence cannot be the test. What decides it is whether any *content*
 * document is encrypted: if the only encrypted resources are fonts, the text
 * is readable and the book opens normally.
 */
async function _epubRefuseIfProtected(zip) {
  if (zip.has('META-INF/rights.xml')) throw { type: 'epub-drm' };
  if (!zip.has('META-INF/encryption.xml')) return;

  let doc;
  try {
    doc = await _epubXml(zip, 'META-INF/encryption.xml', 'epub-drm');
  } catch (_) {
    throw { type: 'epub-drm' };   /* unreadable encryption data: assume the worst */
  }

  const refs = doc.getElementsByTagName('CipherReference');
  if (!refs.length) throw { type: 'epub-drm' };
  for (let i = 0; i < refs.length; i++) {
    const uri = refs[i].getAttribute('URI') || '';
    if (!EPUB_FONT_RE.test(uri.split('#')[0])) throw { type: 'epub-drm' };
  }
  /* Fonts only — the prose is in the clear. */
}

/**
 * Fixed-layout EPUBs are out of scope and say so.
 *
 * A word stream is the premise of all five engines (§5). A pre-paginated file
 * is a set of fixed pages whose words are positioned absolutely, so there is
 * no reading order to stream and rendering it would produce nonsense in a
 * confident-looking reader.
 */
function _epubRefuseIfFixedLayout(opfXml, manifest, spine) {
  const metas = opfXml.getElementsByTagName('meta');
  for (let i = 0; i < metas.length; i++) {
    const prop = metas[i].getAttribute('property');
    if (prop && prop.replace(/^.*:/, '') === 'layout') {
      const value = (metas[i].textContent || '').trim();
      if (value === 'pre-paginated') throw { type: 'epub-fixed-layout' };
    }
  }
  /* A book may be reflowable overall and still paginate every document, which
     is the same thing said per item. One such item among many is a plate page
     and not a reason to refuse the book. */
  let fixed = 0;
  for (let i = 0; i < spine.length; i++) {
    if (/rendition:layout-pre-paginated/.test(spine[i].properties || '')) fixed++;
  }
  if (fixed && fixed === spine.length) throw { type: 'epub-fixed-layout' };
}

/* ---------------- the OPF ---------------- */

function _epubMetaText(opfXml, name) {
  const direct = opfXml.getElementsByTagName('dc:' + name);
  if (direct.length && direct[0].textContent) return direct[0].textContent.trim();
  /* Some packages drop the prefix, or the parser resolved the namespace. */
  const all = opfXml.getElementsByTagName(name);
  for (let i = 0; i < all.length; i++) {
    if (all[i].textContent && all[i].textContent.trim()) return all[i].textContent.trim();
  }
  return '';
}

function _epubManifest(opfXml, opfDir) {
  const byId = Object.create(null);
  const items = opfXml.getElementsByTagName('item');
  for (let i = 0; i < items.length; i++) {
    const id = items[i].getAttribute('id');
    const href = items[i].getAttribute('href');
    if (!id || !href) continue;
    byId[id] = {
      id: id,
      href: href,
      path: _epubResolve(opfDir, href),
      type: items[i].getAttribute('media-type') || '',
      properties: items[i].getAttribute('properties') || ''
    };
  }
  return byId;
}

function _epubSpine(opfXml, manifest) {
  const out = [];
  const refs = opfXml.getElementsByTagName('itemref');
  for (let i = 0; i < refs.length; i++) {
    const idref = refs[i].getAttribute('idref');
    const item = idref && manifest[idref];
    if (!item) continue;
    /* `linear="no"` is back matter the reading order deliberately skips —
       cover images, ad pages. Honoured, or the book opens on its own cover. */
    if ((refs[i].getAttribute('linear') || '').toLowerCase() === 'no') continue;
    out.push({
      path: item.path,
      properties: (item.properties || '') + ' ' + (refs[i].getAttribute('properties') || '')
    });
  }
  return out;
}

function _epubNavItem(manifest, opfXml) {
  for (const id in manifest) {
    if (/(^|\s)nav(\s|$)/.test(manifest[id].properties)) {
      return { path: manifest[id].path, kind: 'nav' };
    }
  }
  /* EPUB 2: the spine names its NCX by id. */
  const spines = opfXml.getElementsByTagName('spine');
  const tocId = spines.length ? spines[0].getAttribute('toc') : null;
  if (tocId && manifest[tocId]) return { path: manifest[tocId].path, kind: 'ncx' };
  for (const id in manifest) {
    if (/ncx/i.test(manifest[id].type)) return { path: manifest[id].path, kind: 'ncx' };
  }
  return null;
}

/** `{ path, type }` of the cover image the package declares, or null. */
function _epubCoverRef(manifest, opfXml) {
  for (const id in manifest) {
    if (/(^|\s)cover-image(\s|$)/.test(manifest[id].properties)) {
      return { path: manifest[id].path, type: manifest[id].type };
    }
  }
  /* EPUB 2 named it in a meta, pointing at a manifest id. */
  const metas = opfXml.getElementsByTagName('meta');
  for (let i = 0; i < metas.length; i++) {
    if ((metas[i].getAttribute('name') || '') === 'cover') {
      const item = manifest[metas[i].getAttribute('content')];
      if (item && /^image\//.test(item.type)) return { path: item.path, type: item.type };
    }
  }
  return null;
}

/* ---------------- content documents ---------------- */

/**
 * Parse a content document as the XHTML it is, falling back to HTML.
 *
 * **This is not a preference, and getting it wrong cost 209 paragraphs.** EPUB
 * mandates XHTML, where `<a id="ch1"/>` is a complete, empty element. Fed to
 * the HTML parser the same bytes open an `<a>` that never closes, and the
 * adoption-agency algorithm then wraps every following paragraph inside it —
 * so a whole chapter of Crime and Punishment arrived as one inline element and
 * one "paragraph" of a thousand words. Nothing looked broken: the words were
 * all there, in order, with the paragraph structure silently gone, which is
 * the §1.5 failure that is hardest to notice.
 *
 * The HTML parser stays as the fallback, because a file that fails XML parsing
 * is a file some other reader opened leniently, and refusing it would be worse
 * than reading it imperfectly.
 */
function _epubParseDoc(text) {
  try {
    const xml = new DOMParser().parseFromString(text, 'application/xhtml+xml');
    if (xml && !xml.getElementsByTagName('parsererror').length) {
      const body = xml.body || xml.getElementsByTagName('body')[0];
      if (body) return body;
    }
  } catch (_) { /* fall through */ }
  const html = new DOMParser().parseFromString(text, 'text/html');
  return (html && html.body) || null;
}

/** An element's id, read as an attribute: `.id` is not reliable in an XML document. */
function _epubIdOf(el) {
  return (el.getAttribute && el.getAttribute('id')) || '';
}

/** The text of a leaf block, with the markup's own spacing honoured. */
function _epubTextOf(el) {
  let out = '';
  (function rec(node) {
    const kids = node.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const child = kids[i];
      if (child.nodeType === 3) {
        out += child.nodeValue;
      } else if (child.nodeType === 1) {
        const tag = child.tagName.toLowerCase();
        if (EPUB_SKIP_TAGS[tag]) {
          /* One exception, and it is deliberately the narrowest possible: a
             drop cap set as an image carries the letter in its alt text, and
             dropping it loses the first letter of a chapter's first word. One
             or two characters is a letter standing in for a glyph; anything
             longer is a description of a picture and is not reading text. */
          if (tag === 'img') {
            const alt = (child.getAttribute && child.getAttribute('alt')) || '';
            if (alt.length && alt.length <= 2) out += alt;
          }
          continue;
        }
        /* A line break is a space, not nothing: `foo<br/>bar` is two words.
           Verse consequently reads as prose, which is what a word stream is. */
        if (tag === 'br') { out += ' '; continue; }
        rec(child);
      }
    }
  })(el);
  return out;
}

function _epubClean(text) {
  return String(text)
    .replace(/[­​-‍﻿]/g, '')      /* soft hyphen, zero widths */
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * One content document's paragraphs, in reading order.
 *
 * Returns `[{ text, heading, ids }]`. `ids` is every id that resolves to this
 * block — its own, its descendants', and any id on a container that was
 * entered just before it, because `<section id="c1"><h1>…` is how a nav entry
 * usually points at a chapter.
 */
function _epubBlocks(html) {
  const body = _epubParseDoc(html);
  if (!body) return [];

  const blocks = [];
  let pendingIds = [];
  let pendingText = '';

  function flushText() {
    const text = _epubClean(pendingText);
    pendingText = '';
    if (!text) return;
    blocks.push({ text: text, heading: 0, ids: pendingIds });
    pendingIds = [];
  }

  function emit(el, tag) {
    flushText();
    const text = _epubClean(_epubTextOf(el));
    const ids = pendingIds;
    pendingIds = [];
    const own = _epubIdOf(el);
    if (own) ids.push(own);
    const inner = el.querySelectorAll ? el.querySelectorAll('[id]') : [];
    for (let i = 0; i < inner.length; i++) {
      const id = _epubIdOf(inner[i]);
      if (id) ids.push(id);
    }
    if (!text) {
      /* An empty block still anchors the ids it carried, or a nav entry
         pointing at `<div id="c3"/>` before a heading would resolve nowhere. */
      pendingIds = ids;
      return;
    }
    const level = /^h([1-6])$/.exec(tag);
    blocks.push({ text: text, heading: level ? Number(level[1]) : 0, ids: ids });
  }

  (function walk(node) {
    const kids = node.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const child = kids[i];
      if (child.nodeType === 3) { pendingText += child.nodeValue; continue; }
      if (child.nodeType !== 1) continue;

      const tag = child.tagName.toLowerCase();
      if (EPUB_SKIP_TAGS[tag]) continue;

      const id = _epubIdOf(child);
      const holdsBlocks = child.querySelector && !!child.querySelector(EPUB_BLOCK_SELECTOR);

      if (EPUB_BLOCK_SET[tag]) {
        if (id) { flushText(); pendingIds.push(id); }
        if (holdsBlocks) walk(child);       /* a container: its blocks are inside */
        else emit(child, tag);
      } else if (tag === 'br') {
        pendingText += ' ';
      } else if (holdsBlocks) {
        /* An inline element wrapping blocks. Valid markup never does this, but
           the HTML fallback above produces it from a file that does not parse
           as XML, and flattening it would lose every paragraph inside. */
        if (id) { flushText(); pendingIds.push(id); }
        walk(child);
      } else {
        if (id) pendingIds.push(id);
        pendingText += _epubTextOf(child);
      }
    }
  })(body);

  flushText();
  return blocks;
}

/**
 * The word array, and the exact paragraph starts that come free with it.
 *
 * Also records, per document, the word index each block begins at and the id
 * map a nav href resolves through — both only needed while chapters are being
 * built, and neither stored with the book.
 */
function _epubBuildStream(docs) {
  const words = [];
  const rawLines = [];
  const pageWordIndex = [0];
  const headingAt = Object.create(null);
  const docIndex = Object.create(null);
  let wordIndex = 0;
  let page = 0;

  for (let d = 0; d < docs.length; d++) {
    const doc = docs[d];
    const ids = Object.create(null);
    let docStart = -1;

    for (let b = 0; b < doc.blocks.length; b++) {
      const block = doc.blocks[b];
      const blockWords = block.text.split(/\s+/).filter(Boolean);
      if (!blockWords.length) continue;

      const at = wordIndex;
      if (docStart === -1) docStart = at;
      for (let k = 0; k < block.ids.length; k++) {
        if (ids[block.ids[k]] === undefined) ids[block.ids[k]] = at;
      }
      if (block.heading) headingAt[at] = block.heading;

      rawLines.push({
        text: block.text,
        pageIndex: Math.floor(at / EPUB_PAGE_SIZE),
        wordIndex: at,
        /* Exact. One block element is one paragraph — the whole reason §5 puts
           EPUB on the DOCX-grade path rather than inferring anything. */
        paraStart: true
      });

      for (let w = 0; w < blockWords.length; w++) {
        words.push(blockWords[w]);
        wordIndex++;
        while (Math.floor(wordIndex / EPUB_PAGE_SIZE) > page) {
          page++;
          pageWordIndex.push(wordIndex);
        }
      }
    }

    docIndex[doc.path] = { start: docStart === -1 ? wordIndex : docStart, ids: ids };
  }

  return {
    words: words,
    rawLines: rawLines,
    pageWordIndex: pageWordIndex,
    headingAt: headingAt,
    docIndex: docIndex
  };
}

/* ---------------- the index the book brought with it ---------------- */

async function _epubChapters(zip, manifest, opfXml, navItem, built) {
  let entries = [];
  if (navItem) {
    try {
      entries = navItem.kind === 'ncx'
        ? await _epubNcxEntries(zip, navItem.path)
        : await _epubNavEntries(zip, navItem.path);
    } catch (_) {
      entries = [];       /* a broken index is no index; fall through */
    }
  }

  let chapters = _epubResolveEntries(entries, navItem, built);
  if (chapters.length) return chapters;

  /* No declared index, or none of it resolved. The heading elements are the
     next best thing and are still *declared* — an <h1> is the author's own
     markup, not a guess made from capitalisation — so they are tried before
     falling back to §5's detector, which reader.js runs when this is empty. */
  return _epubHeadingChapters(built);
}

function _epubResolveEntries(entries, navItem, built) {
  if (!entries.length || !navItem) return [];
  const navDir = _epubDirOf(navItem.path);
  const out = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const path = _epubResolve(navDir, entry.href);
    const doc = built.docIndex[path];
    if (!doc) continue;                       /* points outside the reading order */

    const hash = String(entry.href).split('#')[1];
    let at = doc.start;
    if (hash) {
      let id = hash;
      try { id = decodeURIComponent(hash); } catch (_) { /* as written */ }
      if (doc.ids[id] !== undefined) at = doc.ids[id];
    }
    out.push({
      title: entry.title,
      rule: 'epub-nav',
      depth: Math.min(Math.max(entry.depth || 1, 1), 3),
      page: Math.floor(at / EPUB_PAGE_SIZE) + 1,
      wordIndex: at,
      /* Page mode styles a chapter's words as a heading (§4.1 rule 5). That is
         right when the nav points at a real heading in the text and wrong when
         it points at the first paragraph of prose — which is what a book with
         no heading elements does. The flag is how page.js tells them apart;
         without it a declared nav would style a book's opening paragraphs. */
      noHeadingText: built.headingAt[at] === undefined
    });
  }

  out.sort(function(a, b) { return a.wordIndex - b.wordIndex; });
  const deduped = [];
  for (let i = 0; i < out.length; i++) {
    if (i && out[i].wordIndex === out[i - 1].wordIndex) continue;
    deduped.push(out[i]);
  }
  return deduped;
}

function _epubHeadingChapters(built) {
  const out = [];
  for (const key in built.headingAt) {
    const at = Number(key);
    const level = built.headingAt[key];
    if (level > 3) continue;              /* h4 and below are sub-sub-headings */
    const line = _epubLineAt(built.rawLines, at);
    if (!line) continue;
    out.push({
      title: line.text,
      rule: 'epub-heading',
      depth: level,
      page: Math.floor(at / EPUB_PAGE_SIZE) + 1,
      wordIndex: at
    });
  }
  out.sort(function(a, b) { return a.wordIndex - b.wordIndex; });
  return out;
}

function _epubLineAt(rawLines, wordIndex) {
  for (let i = 0; i < rawLines.length; i++) {
    if (rawLines[i].wordIndex === wordIndex) return rawLines[i];
  }
  return null;
}

/** EPUB 3: the nav document's `toc`, with nesting as depth. */
async function _epubNavEntries(zip, path) {
  const html = await _epubText(zip, path);
  if (!html) return [];
  const body = _epubParseDoc(html);
  if (!body) return [];

  const navs = body.getElementsByTagName('nav');
  let toc = null;
  for (let i = 0; i < navs.length; i++) {
    const type = navs[i].getAttribute('epub:type') || navs[i].getAttribute('type') || '';
    if (/(^|\s)toc(\s|$)/.test(type)) { toc = navs[i]; break; }
  }
  if (!toc && navs.length) toc = navs[0];
  if (!toc) toc = body.querySelector('ol, ul');
  if (!toc) return [];

  const entries = [];
  (function walkList(list, depth) {
    const items = list.children;
    for (let i = 0; i < items.length; i++) {
      if (items[i].tagName.toLowerCase() !== 'li') continue;
      const anchor = items[i].querySelector('a[href]');
      if (anchor) {
        const title = _epubClean(anchor.textContent || '');
        const href = anchor.getAttribute('href');
        if (title && href) entries.push({ title: title, href: href, depth: depth });
      }
      const sub = items[i].querySelector('ol, ul');
      if (sub) walkList(sub, depth + 1);
    }
  })(toc.querySelector('ol, ul') || toc, 1);

  return entries;
}

/** EPUB 2: the NCX's navMap, with nesting as depth. */
async function _epubNcxEntries(zip, path) {
  const doc = await _epubXml(zip, path, 'epub-invalid');
  const maps = doc.getElementsByTagName('navMap');
  if (!maps.length) return [];

  const entries = [];
  (function walkPoints(parent, depth) {
    const kids = parent.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const node = kids[i];
      if (node.nodeType !== 1) continue;
      if (node.tagName.replace(/^.*:/, '') !== 'navPoint') continue;

      const labels = node.getElementsByTagName('text');
      const content = node.getElementsByTagName('content');
      const title = labels.length ? _epubClean(labels[0].textContent || '') : '';
      const href = content.length ? content[0].getAttribute('src') : null;
      if (title && href) entries.push({ title: title, href: href, depth: depth });
      walkPoints(node, depth + 1);
    }
  })(maps[0], 1);

  return entries;
}
