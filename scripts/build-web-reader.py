#!/usr/bin/env python3
"""Build /read — the web reader — from www/ (Claude.md §28.5).

    python3 scripts/build-web-reader.py

WHY A GENERATOR AND NOT A FOLDER SOMEONE EDITS. §28.5 forbids a second reader
because two of them diverge inside a month and every §4.1 pagination rule would
then exist twice. A copy regenerated from www/ on every deploy is the opposite
failure: it *cannot* diverge, which is why site/read/ is gitignored. If you find
yourself editing a file in site/read/, you are editing a build artefact and your
change will be gone at the next deploy — the file you want is in www/ (shared
with the app) or site/read-src/ (web only).

HOW THE TWO GUARANTEES ARE ENFORCED HERE:

  * App work reaches the reader automatically, because index.html is FILTERED
    rather than rewritten. A new view, modal or stylesheet added to the app is
    carried over without anyone remembering to. Only <script> tags on the
    omit-list are dropped.

  * Site work cannot reach the app, because nothing this script writes goes
    anywhere near www/. The web-only overlay lives in site/read-src/.

  * Drift is caught rather than discovered. The build FAILS if an included file
    reaches for Capacitor outside the seam — that is an app change quietly
    breaking the web reader, and §28.5 says to make it loud. It runs only at
    web build time, so it can never block an Android release.
"""

import hashlib
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, "www")
SRC = os.path.join(ROOT, "site", "read-src")
OUT = os.path.join(ROOT, "site", "read")

# ── What the web reader does NOT have ────────────────────────────────────────
# §28.5: /read is the free tier minus what a browser cannot do, and a feature it
# lacks is ABSENT — the file is simply not in the script list. §21's no-build-step
# rule is what makes this exact: there is no bundler deciding anything.
#
# Each entry carries the reason, because "why is this missing" is the question
# someone will have in a year.
OMIT_SCRIPTS = {
    "js/features/nudge.js":            "the nudge is Android-only (§28.5)",
    "js/features/nudge-apps.js":       "the nudge is Android-only",
    "js/features/celebration.js":      "reachable only from the nudge unlock modal",
    "js/features/purchase.js":         "no IAP on web; /read sells nothing (§28.5)",
    "js/features/review.js":           "Play in-app review, native only (§28.7)",
    "js/features/notifications.js":    "LocalNotifications is native",
    "js/features/share-handler.js":    "share-sheet intents and device sync are native",
    "js/features/analytics-ping.js":   "§28.4 — no analytics on the site, by decision",
    "js/features/tips.js":             "its pool teaches nudge, scan and URL, none of which exist here",
    "js/features/ocr-wait.js":         "OCR is Pro and native (ML Kit)",
    "js/features/ocr-progressive.js":  "OCR is Pro and native",
    "js/parser/ocr.js":                "OCR is Pro and native",
    "js/parser/ocr-pdf.js":            "OCR is Pro and native",
    "js/parser/image.js":              "image import exists to feed OCR",
    "js/parser/docx.js":               "DOCX import is Pro (§3)",
    "js/views/dashboard.js":           "the dashboard is Pro (§3)",
    "js/views/free-books.js":          "the catalogue cannot be fetched from a browser — CORS (§28.5)",
    "js/views/onboarding.js":          "app onboarding is built around the nudge (§9)",
    "assets/lib/mammoth.browser.min.js": "DOCX parser, and DOCX is Pro",
}

# Loaded only by the web build, in this order, immediately after platform.js.
OVERLAY_SCRIPTS = ["platform-web.js", "web-samples.js"]

# Of those, the ones this script writes rather than copies from site/read-src/.
GENERATED = {"web-samples.js"}

# Files that may legitimately name Capacitor. Everything else included in the
# build is checked and the build fails on a hit.
SEAM_FILES = {"js/platform.js"}

CAPACITOR_CALL = re.compile(r"window\.Capacitor|Capacitor\.Plugins|Capacitor\.isNativePlatform")

# Comments are blanked before the scan rather than skipped line by line. A
# line-based skip only catches a comment's FIRST line, and this codebase's house
# style is long block comments whose continuation lines carry no marker -- the
# first run of this guard failed on prose inside entitlements.js explaining the
# very rule it was enforcing. A guard that cries wolf gets switched off.
BLOCK_COMMENT = re.compile(r"/\*.*?\*/", re.S)
LINE_COMMENT = re.compile(r"^\s*//.*$", re.M)


def _strip_comments(text):
    """Blank comments but keep line numbering intact for the report."""
    text = BLOCK_COMMENT.sub(lambda m: re.sub(r"[^\n]", " ", m.group(0)), text)
    return LINE_COMMENT.sub("", text)

SAMPLES = [
    ("alice.txt",       "Alice’s Adventures in Wonderland", "Lewis Carroll"),
    ("sherlock.txt",    "The Adventures of Sherlock Holmes",     "Arthur Conan Doyle"),
    ("meditations.txt", "Meditations",                           "Marcus Aurelius"),
]

errors = []


def fail(msg):
    errors.append(msg)


def read(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)


# ── index.html: filter, never rewrite ───────────────────────────────────────

SCRIPT_RE = re.compile(r'[ \t]*<script src="([^"]+)"></script>\n')
ASSET_REF_RE = re.compile(r'(<(?:script|link)\b[^>]*?(?:src|href)=")([^"?:]+\.(?:js|css))(")')


# Fetched from code rather than from a tag, so _version_assets() cannot see
# them and utils/dom.js's assetUrl() stamps them at request time instead.
RUNTIME_ASSETS = ["i18n/en.json", "i18n/hi.json", "assets/dictionary/dict.json"]


def _asset_version_map(html):
    """Inject the path -> content-hash map assetUrl() reads."""
    versions = {}
    for rel in RUNTIME_ASSETS:
        path = os.path.join(OUT, rel)
        if not os.path.exists(path):
            continue
        with open(path, "rb") as fh:
            versions[rel] = hashlib.sha1(fh.read()).hexdigest()[:8]
    tag = ("  <script>window.__FR_ASSET_V = "
           + json.dumps(versions, sort_keys=True) + ";</script>\n")
    assert "<head>" in html, "index.html has no <head> to stamp"
    return html.replace("<head>", "<head>\n" + tag, 1)


def _version_assets(html):
    """Append ?v=<content hash> to every local script and stylesheet.

    17.18 made this the site's rule after two correct deploys looked unchanged
    on the owner's device, and the web reader needs it twice over: the CDN in
    front of useflowread.com caches aggressively, and the reader is ~33 scripts
    where one stale file is a ReferenceError rather than a stale sentence. A
    content hash rather than a build timestamp, so an unchanged file keeps its
    URL and stays cached.
    """
    def stamp(match):
        rel = match.group(2)
        path = os.path.join(OUT, rel)
        if not os.path.exists(path):
            return match.group(0)
        with open(path, "rb") as fh:
            digest = hashlib.sha1(fh.read()).hexdigest()[:8]
        return match.group(1) + rel + "?v=" + digest + match.group(3)
    return ASSET_REF_RE.sub(stamp, html)


def build_index():
    html = read(os.path.join(WWW, "index.html"))

    kept, dropped = [], []

    def replace(match):
        src = match.group(1)
        if src in OMIT_SCRIPTS:
            dropped.append(src)
            return ""
        kept.append(src)
        return match.group(0)

    html = SCRIPT_RE.sub(replace, html)

    missing = [s for s in OMIT_SCRIPTS if s not in dropped]
    if missing:
        # An omit entry that matched nothing means the app renamed or removed a
        # file and this list went stale -- which would silently start shipping a
        # native-only feature to the web the day the name changed back.
        fail("omit-list entries matched no <script> tag (stale?): " + ", ".join(sorted(missing)))

    if "js/platform.js" not in kept:
        fail("www/index.html no longer loads js/platform.js — the seam must be present")

    # Inject the overlay directly after the seam, so adapters are registered
    # before any app script runs.
    seam_tag = '  <script src="js/platform.js"></script>\n'
    if seam_tag not in html:
        fail("could not find the platform.js script tag to anchor the overlay")
        return html, kept
    overlay = seam_tag + "".join(
        '  <script src="%s"></script>\n' % s for s in OVERLAY_SCRIPTS
    )
    html = html.replace(seam_tag, overlay, 1)

    # The app's <title>/description describe an Android app; /read is a page.
    html = re.sub(r"<title>.*?</title>",
                  "<title>FlowRead — read your own PDF or EPUB in the browser</title>",
                  html, count=1, flags=re.S)

    # No web-only stylesheet for the READER, deliberately. §28.5 wants a §15 or
    # §4.1 change to be "the same file on both" with nothing to port, so styling
    # for a surface that only renders on the web -- .upload-web-note -- still
    # belongs in css/components.css beside everything else. An empty web.css
    # here looked load-bearing and was not.
    #
    # site-chrome.css is not an exception to that: it styles the site's header,
    # which is not part of the reader at all and never renders in the app.

    # The tab icon, lifted from site/index.html for the same reason the header
    # is: there is one set of icon links on this site and /read is not a second
    # one. Without them this page was the only one on the domain with a blank
    # tab -- the app's own index.html declares none, because an installed
    # Android app has no tab to put one in.
    icons = re.findall(
        r'^[ \t]*<(?:link[^>]*rel="(?:icon|apple-touch-icon)"|meta[^>]*name="theme-color")[^>]*>$',
        read(os.path.join(ROOT, "site", "index.html")), re.M)
    if not icons:
        fail("site/index.html declares no icon links to lift for /read")
    chrome_css = "".join("  %s\n" % i.strip() for i in icons)
    chrome_css += '  <link rel="stylesheet" href="site-chrome.css">\n'
    if "</head>" not in html:
        fail("www/index.html has no </head> to put the chrome stylesheet before")
    # Last in the head on purpose: it has to outrank base.css's `.view { inset: 0 }`
    # to make room for the bar, and two rules of equal specificity are settled by
    # order.
    html = html.replace("</head>", chrome_css + "</head>", 1)

    body_tag = "<body>"
    if body_tag not in html:
        fail("www/index.html has no <body> to put the site header after")
    html = html.replace(body_tag, body_tag + "\n" + site_chrome_markup(), 1)

    return html, kept


# ── the site's own header ───────────────────────────────────────────────────
# §28.4 makes /read a page of useflowread.com, and until now it was the only one
# with no way off it: a visitor arriving from a search had the reader and
# nothing else -- no mark, no nav, no route back to the landing page. The site
# already learned this lesson once, and site.css says so in a comment above the
# header rules: the tool pages used to carry a different bar from the landing
# page's, so "arriving on a tool page from a search looked like a different
# site." /read was simply left out of that fix.
#
# THE HEADER IS LIFTED FROM site/index.html, NEVER RETYPED HERE, for the reason
# the whole of this script exists: a hand-copy of the bar would drift from the
# real one and the drift would be invisible until someone compared two pages.
# The markup, the stylesheet rules and the burger script all come from the
# files the rest of the site uses.
#
# WHY THE CSS IS EXTRACTED AND SCOPED RATHER THAN LINKED. site.css also styles
# body, headings, .btn and .wrap -- generic selectors that would restyle the
# whole app the moment the file loaded. So the chrome rules are pulled out and
# every selector is prefixed with `.fr-chrome`, the wrapper around the injected
# markup. Nothing the app renders is ever inside it, which makes a collision
# impossible rather than unlikely.

CHROME_CLASSES = (
    "site-head|bar|wrap|brand|brand-mark|wm|nav|nav-list|nav-burger|nav-cta"
    "|btn|btn-primary"
)
CHROME_SEL = re.compile(r"\.(?:%s)(?![\w-])" % CHROME_CLASSES)
# A selector whose first compound is an ancestor of the wrapper rather than part
# of it -- `.js .nav-burger` is keyed off <html>. The prefix goes AFTER it.
OUTER_FIRST = re.compile(r"^(html|body|:root|\.js)((?:[.:#\[][^\s>+~,]*)*)\s+(.+)$")


def _scope(selector_list):
    out = []
    for sel in selector_list.split(","):
        sel = sel.strip()
        if not sel:
            continue
        m = OUTER_FIRST.match(sel)
        if m:
            out.append("%s%s .fr-chrome %s" % (m.group(1), m.group(2), m.group(3)))
        else:
            out.append(".fr-chrome " + sel)
    return ", ".join(out)


def _rules(css):
    """Yield (selector, body) pairs, descending into @media. Good enough for a
       hand-written stylesheet; it is not a CSS parser and does not pretend to
       be. A construct it cannot read shows up as a missing rule, which the
       assertion at the end of build_site_chrome() catches."""
    i, n = 0, len(css)
    while i < n:
        brace = css.find("{", i)
        if brace == -1:
            return
        head = css[i:brace].strip()
        depth, j = 1, brace + 1
        while j < n and depth:
            if css[j] == "{":
                depth += 1
            elif css[j] == "}":
                depth -= 1
            j += 1
        body = css[brace + 1:j - 1]
        if head.startswith("@media") or head.startswith("@supports"):
            for sel, inner, nested in _rules(body):
                yield sel, inner, head if nested is None else head + " and " + nested
        elif head and not head.startswith("@"):
            yield head, body, None
        i = j


def build_site_chrome():
    site = os.path.join(ROOT, "site")
    css = _strip_comments(read(os.path.join(site, "css", "site.css")))
    tokens = _strip_comments(read(os.path.join(site, "flowread-tokens.css")))

    # The tokens the bar's rules reach for -- --step--1, --space-3, --wrap, --r
    # -- are the site's, not the app's, and the two name different things. They
    # are declared ON the wrapper rather than :root so they cannot reach a
    # single app element (§15 is satisfied either way: the palette in both
    # files is the same palette, declared once in flowread-tokens.css).
    root = re.search(r":root\s*\{(.*?)\}", tokens, re.S)
    if not root:
        fail("site/flowread-tokens.css has no :root block to take tokens from")

    kept = []
    for sel, body, media in _rules(css):
        if not CHROME_SEL.search(sel):
            continue
        if "site-foot" in sel and not CHROME_SEL.search(sel.replace("site-foot", "")):
            continue
        kept.append((_scope(sel), body.strip(), media))

    if len(kept) < 10 or not any(".site-head" in k[0] for k in kept):
        # The header was restyled or renamed and this extraction went stale. A
        # bar that silently loses its styling is exactly the §1.5 failure the
        # rest of this script exists to make loud.
        fail("extracted only %d chrome rules from site/css/site.css — stale?" % len(kept))

    out = ["/* Generated by scripts/build-web-reader.py — do not edit.",
           "   The site header, lifted from site/css/site.css and scoped to .fr-chrome",
           "   so it cannot reach anything the app renders. See that file for the",
           "   header's own reasoning; this one only moves it. */",
           "", ".fr-chrome {%s}" % root.group(1).rstrip(), ""]
    media_open = None
    for sel, body, media in kept:
        if media != media_open:
            if media_open:
                out.append("}")
            if media:
                out.append("%s {" % media)
            media_open = media
        out.append("%s { %s }" % (sel, " ".join(body.split())))
    if media_open:
        out.append("}")

    out.append("""
/* ── how the bar and the app share one viewport ──────────────────────────── */
/* The app owns the whole viewport: html and body are height:100% with overflow
   hidden, and every .view is position:fixed inset:0. So the bar cannot be laid
   out above the app — it is fixed over the top and the views start below it.
   The height is measured rather than assumed, because .site-head .bar wraps on
   a narrow screen and a hardcoded number would leave a gap or a 1px overlap. */
.fr-chrome .site-head { position: fixed; top: 0; left: 0; right: 0; z-index: 50; }
.view { top: var(--fr-chrome-h, 57px); }

/* Reading is the one thing the bar may not take room from: 57px off a phone's
   reading area, permanently, to show a nav nobody is looking at mid-chapter.
   The reader has its own chrome and its own way back. :has() is doing the
   work of a listener here, so there is no second source of truth about which
   view is open; where it is unsupported the bar simply stays, which is a
   smaller fault than a bar that vanishes and never returns (§1.5). */
body:has(#view-reader:not(.hidden)) .fr-chrome,
body:has(#view-normal:not(.hidden)) .fr-chrome { display: none; }
body:has(#view-reader:not(.hidden)) .view,
body:has(#view-normal:not(.hidden)) .view { top: 0; }

/* The app sets user-select:none on body for rapid reading; the bar is ordinary
   page furniture and opts back in. */
.fr-chrome { -webkit-user-select: auto; user-select: auto; }

/* ── what the app's own .btn still reaches in with ───────────────────────── */
/* Scoping stops site.css touching the app. It does not stop the app's
   stylesheet touching the bar: `.btn` in components.css matches the Get-the-app
   button too, and every property the SITE's .btn does not also declare simply
   lands. `min-height: 44px` is the one that showed — a 44px touch target around
   35px of content, with display:block unable to centre it, so the label sat at
   the top of the button (owner-reported). These are the declarations the app
   adds and the site does not, and build_site_chrome() FAILS if that set ever
   grows past this list. */
.fr-chrome .btn {
  display: inline-block;
  min-height: 0;
  min-width: 0;
  gap: normal;
  touch-action: auto;
}""")

    _check_btn_leak(css)
    write(os.path.join(OUT, "site-chrome.css"), "\n".join(out) + "\n")
    return len(kept)


# The properties the tail above neutralises. Keep in step with it.
BTN_NEUTRALISED = {"display", "min-height", "min-width", "gap", "touch-action",
                   "-webkit-tap-highlight-color", "align-items", "justify-content"}


# A shorthand answers every longhand under it, so `font: inherit` on the site's
# button is a complete answer to the app's `font-family`. Without this the check
# reports a leak that the cascade has already settled.
SHORTHANDS = {
    "font":       {"font-family", "font-size", "font-weight", "font-style",
                   "font-variant", "line-height"},
    "background": {"background-color", "background-image", "background-position",
                   "background-size", "background-repeat"},
    "border":     {"border-width", "border-style", "border-color"},
    "padding":    {"padding-top", "padding-right", "padding-bottom", "padding-left"},
    "margin":     {"margin-top", "margin-right", "margin-bottom", "margin-left"},
}


def _props(css, selector):
    """The property names one rule declares, each shorthand expanded to the
       longhands it settles. Returns an empty set if the rule is not there,
       which the caller treats as a failure rather than a pass."""
    m = re.search(r"(?:^|\})\s*%s\s*\{(.*?)\}" % re.escape(selector), css, re.S)
    if not m:
        return set()
    names = {d.split(":", 1)[0].strip() for d in m.group(1).split(";") if ":" in d}
    for short, longs in SHORTHANDS.items():
        if short in names:
            names |= longs
    return names


def _check_btn_leak(site_css):
    """The app's .btn matches the bar's button too, and every property the site
       does not re-declare lands on it. That is how the Get-the-app button got a
       44px touch target it could not centre inside. This makes the next one
       loud: if components.css grows a declaration that the site's own button
       rules do not answer and the tail above does not neutralise, the build
       stops rather than shipping a bar that is subtly wrong."""
    app = _props(_strip_comments(read(os.path.join(WWW, "css", "components.css"))), ".btn")
    if not app:
        fail("components.css has no .btn rule to check the site header against")
        return
    site = set()
    for sel in (".btn", ".btn-primary", ".site-head .btn", ".nav-cta"):
        site |= _props(site_css, sel)
    leak = app - site - BTN_NEUTRALISED
    if leak:
        fail("the app's .btn would reach into the site header with %s — "
             "answer it in site/css/site.css or neutralise it in this script's "
             "chrome tail" % ", ".join(sorted(leak)))


def site_chrome_markup():
    """The header element from site/index.html, with its same-page anchors made
       absolute — on /read, `#how` means nothing."""
    page = read(os.path.join(ROOT, "site", "index.html"))
    m = re.search(r'<header class="site-head">.*?</header>', page, re.S)
    if not m:
        fail("site/index.html has no <header class=\"site-head\"> to lift")
    head = re.sub(r'href="#', 'href="/#', m.group(0))
    # The nav now carries a link to this very page. Every other page marks its
    # own entry, and a nav that does not is a nav you cannot locate yourself in.
    head, marked = re.subn(r'<a href="/read/"(?![^>]*aria-current)',
                           '<a href="/read/" aria-current="page"', head, count=1)
    if not marked:
        fail("site/index.html's nav has no /read/ link to mark as the current page")
    return (
        '<div class="fr-chrome">\n' + head + '\n</div>\n'
        '<script src="/js/site.js" defer></script>\n'
        # Same-origin, never copied: /read is a page of this site and the burger
        # behaves the same here as on /blog because it IS the same file.
        '<script>\n'
        '(function(){var b=document.querySelector(".fr-chrome .site-head");if(!b)return;\n'
        # Measured only while the menu is closed: an open burger panel makes the
        # bar several times taller, and following it would push every view down
        # the screen and back up again as the menu opens and shuts. The panel
        # overlays the page instead, which is what a dropdown is meant to do.
        ' var set=function(){if (b.classList.contains("nav-open")) return;\n'
        '   document.documentElement.style.setProperty(\n'
        '   "--fr-chrome-h", b.offsetHeight + "px");};\n'
        ' set();\n'
        ' if (window.ResizeObserver) new ResizeObserver(set).observe(b);\n'
        ' else addEventListener("resize", set);\n'
        '})();\n'
        '</script>\n'
    )



# ── copying ─────────────────────────────────────────────────────────────────

def copy_tree(rel, skip=()):
    src = os.path.join(WWW, rel)
    dst = os.path.join(OUT, rel)
    if not os.path.isdir(src):
        fail("missing directory in www/: " + rel)
        return
    for base, _dirs, files in os.walk(src):
        for name in files:
            full = os.path.join(base, name)
            relpath = os.path.relpath(full, WWW).replace(os.sep, "/")
            if relpath in skip or relpath in OMIT_SCRIPTS:
                continue
            # Dotfiles never ship. .DS_Store rode www/assets/ onto the live
            # server on the first deploy (2026-12-16) and was caught only
            # because the byte-check 403'd on it: it is Finder's record of how
            # a directory was last viewed, it is not ours to publish, and the
            # same sweep would carry an .env just as happily.
            if name.startswith("."):
                continue
            target = os.path.join(OUT, relpath)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(full, target)


def check_no_capacitor(kept):
    for rel in kept:
        if rel in SEAM_FILES or not rel.endswith(".js"):
            continue
        if rel.startswith("assets/"):
            continue                      # vendored libraries are not ours
        path = os.path.join(OUT, rel)
        if not os.path.exists(path):
            fail("index.html loads a file the build did not copy: " + rel)
            continue
        for num, line in enumerate(_strip_comments(read(path)).splitlines(), 1):
            if CAPACITOR_CALL.search(line):
                fail("%s:%d reaches past the seam — route it through Platform (§28.5)\n"
                     "        %s" % (rel, num, line.strip()))


# ── samples ─────────────────────────────────────────────────────────────────

def build_samples():
    out_dir = os.path.join(OUT, "samples")
    os.makedirs(out_dir, exist_ok=True)
    manifest = []
    for name, title, author in SAMPLES:
        src = os.path.join(SRC, "samples", name)
        if not os.path.exists(src):
            fail("missing sample text: " + name)
            continue
        text = read(src)
        # §12.1 / samples/PROVENANCE.md: stripping Project Gutenberg's header and
        # footer is the condition for using these as the public-domain works they
        # are. Asserted rather than trusted -- a surviving licence block is
        # invisible in a reader that is otherwise working perfectly.
        if "PROJECT GUTENBERG" in text.upper():
            fail("%s still contains Project Gutenberg boilerplate (see samples/PROVENANCE.md)"
                 % name)
        shutil.copy2(src, os.path.join(out_dir, name))
        manifest.append((name, title, author, len(text)))

    lines = [
        "/* Generated by scripts/build-web-reader.py — do not edit.",
        "   The sample books offered on /read when the visitor has no file to hand.",
        "   Same-origin, so no CORS and no catalogue fetch (§28.5). Provenance for",
        "   each one is in site/read-src/samples/PROVENANCE.md. */",
        "const WEB_SAMPLES = [",
    ]
    for name, title, author, size in manifest:
        lines.append("  { file: 'samples/%s', title: %s, author: %s, chars: %d }," % (
            name, _js(title), _js(author), size))
    lines.append("];")
    write(os.path.join(OUT, "web-samples.js"), "\n".join(lines) + "\n")
    return manifest


def _js(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


# ── main ────────────────────────────────────────────────────────────────────

def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)

    html, kept = build_index()

    copy_tree("js")
    copy_tree("css")
    copy_tree("i18n")
    copy_tree("assets")
    # www/data/ holds free-books.json, the bundled catalogue. The web reader has
    # no catalogue (§28.5 — CORS), free-books.js is omitted above, and nothing
    # else in www/ reads it, so copying it would ship 60 KB describing books
    # this page cannot open.

    for name in OVERLAY_SCRIPTS:
        if name in GENERATED:
            continue
        src = os.path.join(SRC, name)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(OUT, name))
        elif name in OVERLAY_SCRIPTS:
            fail("missing overlay file: site/read-src/" + name)

    manifest = build_samples()
    chrome_rules = build_site_chrome()
    check_no_capacitor(kept)

    # Last, so every hash is of the bytes actually shipped.
    html = _asset_version_map(html)
    write(os.path.join(OUT, "index.html"), _version_assets(html))

    if errors:
        print("\nBUILD FAILED:\n", file=sys.stderr)
        for e in errors:
            print("  ✗ " + e, file=sys.stderr)
        print("", file=sys.stderr)
        return 1

    total = sum(
        os.path.getsize(os.path.join(b, f))
        for b, _d, fs in os.walk(OUT) for f in fs
    )
    print("built %s" % os.path.relpath(OUT, ROOT))
    print("  scripts kept    %d" % len(kept))
    print("  chrome rules    %d (from site/css/site.css)" % chrome_rules)
    print("  scripts omitted %d" % len(OMIT_SCRIPTS))
    print("  samples         %d (%s)" % (
        len(manifest), ", ".join(m[1] for m in manifest)))
    print("  total           %.1f MB" % (total / 1024.0 / 1024.0))
    return 0


if __name__ == "__main__":
    sys.exit(main())
