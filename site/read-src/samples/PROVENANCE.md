# Sample texts on `/read` — provenance

**§12.1 applies to these exactly as it applies to a monthly drop.** They are served from
`useflowread.com`, a domain this project controls, so the question is **"may we serve this"** and
not "may we read this" — `Claude.md` §12.1 and §28.4 both say so outright, and §28.4 adds that the
site *"does not become a book host by default."*

**So, unlike the 150-book catalogue, per-book provenance IS recorded here.** §12.1 records the
owner's decision not to record it for the catalogue, with the accepted consequence that a future
challenge must be answered by re-deriving the edition's status. For three files it costs a
paragraph, and these are files we publish rather than link.

Each is verified on **the edition**, not the work (§12.1 rule 1): the translation or the specific
text, against the author's or translator's death date.

| File | Work | Author / translator | Death | Status |
|---|---|---|---|---|
| `alice.txt` | *Alice's Adventures in Wonderland* (1865) | Lewis Carroll (C. L. Dodgson) | 1898 | Public domain worldwide. Original English text, no translator involved. |
| `sherlock.txt` | *The Adventures of Sherlock Holmes* (1892) | Arthur Conan Doyle | 1930 | Public domain worldwide; life+70 expired 2001. Original English text. |
| `meditations.txt` | *Meditations* | trans. **George Long** (1862) | Long d. 1879 | The *translation* is what carries the copyright, and Long's expired long ago. A modern translation of the same work would not be clear — which is §12.1's point about editions. |

**Source:** Project Gutenberg (`gutenberg.org/cache/epub/{11,1661,2680}/pg*.txt`), fetched
2026-12-16. Gutenberg is already this project's primary catalogue source (127 of the 150 entries).

**The Gutenberg header and footer are stripped**, and that is required rather than tidy. Project
Gutenberg places no copyright claim on these public-domain texts, but it *does* hold a trademark,
and its licence applies to the boilerplate rather than to the work. Removing every reference to
Project Gutenberg is the condition under which the text may be used freely as the public-domain
work it is. The strip is asserted in `scripts/build-web-reader.py`, which fails the build if the
phrase survives into a sample — a check rather than a belief, because the failure is invisible in a
reader that is working perfectly otherwise.

**Why these three.** They are complete books rather than excerpts (§28.5: pagination, chapter
detection and paragraph structure are what is worth demonstrating, and an excerpt exercises none of
them), they are varied in shape — a novel with 12 chapters, 12 short stories, and 12 books of
aphorisms — and `sherlock.txt` at 562k characters is long enough to exercise §4.1 rule 3, where
first paint must not depend on book length.

**English only** (owner, 2026-12-16). The Hindi interface is still reachable from the language
switch; a Hindi sample is a later decision, not an oversight.
