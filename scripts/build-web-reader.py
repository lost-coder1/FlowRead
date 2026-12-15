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

    # No web-only stylesheet, deliberately. §28.5 wants a §15 or §4.1 change to
    # be "the same file on both" with nothing to port, so styling for a surface
    # that only renders on the web -- .upload-web-note -- still belongs in
    # css/components.css beside everything else. An empty web.css here looked
    # load-bearing and was not.

    return html, kept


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
    print("  scripts omitted %d" % len(OMIT_SCRIPTS))
    print("  samples         %d (%s)" % (
        len(manifest), ", ".join(m[1] for m in manifest)))
    print("  total           %.1f MB" % (total / 1024.0 / 1024.0))
    return 0


if __name__ == "__main__":
    sys.exit(main())
