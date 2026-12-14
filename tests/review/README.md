# The review ask's gates (§28.7)

`node tests/review/run.js` from the repo root. No build, no device, no network.

**Why this exists.** `ReviewFeature` asks for a rating at most **twice in a
user's lifetime**, at least 90 days apart, and the first ask needs ten completed
nudge-reads. None of that can be checked by hand on a device — reaching the
second ask would take three months of real use — and every gate is a silent
one: a wrong comparison does not fail, it simply asks nobody, or asks everybody.

The harness stubs `localStorage`, `AppState` and the Capacitor plugin, so it
tests the decisions and not Play's dialog, which cannot be tested at all (§28.7
rule 3: the API returns no rating, reports nothing, and may show nothing).

What it covers: the 10-read threshold · the 90-day gap at 89 and 91 days · the
two-in-a-lifetime cap · the 7-day tenure floor · a modal of ours already open ·
a session in which the error card appeared · the book-finished route arming
nothing on its own render and spending the flag on the next open, including when
the ask is refused · a browser with no plugin at all.
