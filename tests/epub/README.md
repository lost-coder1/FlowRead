# EPUB parser harness (17.5)

Three pages, run in a real browser because the parser needs `DOMParser` and
`DecompressionStream` and the app needs its own DOM. There is no test runner in
this project and this does not add one.

```
# from the repository root
python3 -m http.server 8788
python3 -I tests/epub/make-fixtures.py tests/epub/books      # the synthetic files

open http://localhost:8788/tests/epub/run.html    # the parser, on built fixtures
open http://localhost:8788/tests/epub/real.html   # the parser, on real books
open http://localhost:8788/tests/epub/app.html    # import and resume, in the app
```

Each page puts `ALL PASS` or `FAILURES: n` in its `<title>`, so it also runs
headless:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --virtual-time-budget=30000 --dump-dom http://localhost:8788/tests/epub/run.html
```

**`books/` is not committed.** The synthetic fixtures are rebuilt by
`make-fixtures.py`; the real ones are Project Gutenberg downloads (§12's
catalogue is 127 Gutenberg entries, so that is the population that matters):

```
cd tests/epub/books
curl -sLO https://www.gutenberg.org/cache/epub/1342/pg1342-images-3.epub   # mv to pp.epub
curl -sL -o moby.epub  https://www.gutenberg.org/cache/epub/2701/pg2701-images-3.epub
curl -sL -o frank.epub https://www.gutenberg.org/cache/epub/84/pg84-images-3.epub
curl -sL -o crime.epub https://www.gutenberg.org/cache/epub/2554/pg2554-images-3.epub
curl -sL -o alice.epub https://www.gutenberg.org/cache/epub/11/pg11-images-3.epub
```

**What the fixtures are for.** Each one exists because it is a way an EPUB can
differ, not for coverage: EPUB 3 nav with nested entries and fragments · EPUB 2
NCX with `../` paths and a `linear="no"` item · DRM · font obfuscation, which
is *not* DRM and must still open · fixed layout · no declared index at all ·
a nav whose targets are prose rather than headings · Devanagari · nested
`<section>`s with self-closing `<a/>` · a file that is not a zip · a file with
almost no text.
