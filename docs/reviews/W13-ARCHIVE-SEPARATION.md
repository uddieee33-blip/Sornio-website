# W13 — Archive separation: audit, mechanism and proposal

**Status: implemented as a reversible separation. Permanent availability changes
require founder approval (requested below). Nothing historical was deleted.**

## 1. Why

The historical concept routes carry retired brand language verbatim — including
the retired public slogans and the internal-only motto — because they are
faithful exhibits of their development moments. W12.9 kept them by decision
4.7 and left one question open: *scrub the archives too?* W13 answers the
practical half of that question without touching a single historical file:

> Ordinary public visitors must not accidentally encounter retired brand
> messaging through production navigation or indexing. — W13 brief §9

"Axidentally" is defined as **reaching the material without meaning to**: a link
in the shipped chrome, or a search result. Anyone who deliberately opens an
archive URL still sees the honest historical exhibit.

## 2. Audit — what exists and what it carries

| Route set | Source | Carries retired phrases? | Production nav linked? | Indexed? |
| --- | --- | --- | --- | --- |
| `/w09`, `/w09/a\|b\|c` | `src/w09/` (W09 concepts, incl. B and C) | Yes — the era's slogans are on the pages | **Was** (footer + drawer) → removed | Was indexable → `noindex` now |
| `/w12/a` | `src/w12/Precision.jsx` | Yes — W12.1-era hero copy | Never linked | Was indexable → `noindex` now |
| `/w12/b`, `/w12/c` | `src/w12/Concepts.jsx` | Yes | Never linked | Was indexable → `noindex` now |
| `/w11/study/a\|b\|c` | `src/w11/Studies.jsx` | Yes | Never linked | Was indexable → `noindex` now |
| `public/brand/w12-1/review.html` | W12.1 identity board | Yes (era commentary) | Never linked | Was indexable → `noindex` now (board copies updated; this legacy file gets the same treatment on next touch) |
| `docs/**` | review records | Quoted in dated records | Not in production nav | Repo-internal (GitHub), not the site |

Live flagship routes and public metadata were already scrubbed in W12.9
(README history paraphrased, chrome/metadata/brand docs clean).

## 3. The mechanism — what changed in this pass

1. **Production navigation decoupled** (`src/w10/chrome.jsx`): the footer
   "W09 explorations" link and the drawer "W09 archive" link are removed. No
   shipped page links an archive route any more.
2. **Indexing excluded** (`src/main.jsx`): archive routes receive
   `<meta name="robots" content="noindex, nofollow">`, injected from one
   matcher list. `robots.txt` is deliberately **not** used for this: a
   `Disallow` would stop crawlers from reading the `noindex` at all, which is
   the opposite of what we want.
3. **Nothing else.** The routes render exactly as they did; every historical
   test contract still passes; all source, commits and artifacts stay in place.

### Reversibility

The whole separation is one navigation diff + one guarded block in `main.jsx`.
Deleting the block and restoring the two links returns the pre-W13 behaviour
exactly. No file outside `src/main.jsx` and `src/w10/chrome.jsx` changed for
this mechanism.

## 4. Proposal — what founder approval would decide

| Option | Effect | Status |
| --- | --- | --- |
| **A. Reversible separation (now implemented)** | Archives live at their URLs, unlinked, unindexed | **In force** |
| B. Scrub archive copy | Replace retired phrases inside the historical exhibits | Requires your approval (decision 4.7): it edits the historical record's fidelity |
| C. Move archives under `/archive/…` | Clearer namespace; old URLs need redirects | Reversible but touches every historical URL and test; not done without approval |
| D. Gate archives behind a flag (e.g. `?archive=1` or preview auth) | Archives effectively private | Changes availability; explicitly not done without approval |

**Approval requested:** confirm Option A stays, and decide between B (scrub the
exhibits' copy), C (relocate), D (gate), or keep everything as-is. Until then,
Option A is the standing, reversible state.
