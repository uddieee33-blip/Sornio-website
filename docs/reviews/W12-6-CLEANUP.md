# W12.6 — cleanup report

What was removed, what was checked before removing it, and how the removal was
verified. The brief asked for cleanup that preserves history: nothing here is a
history rewrite, and every deletion is a commit that can be reverted on its own.

## 1. Dead components

| Item | Evidence it was dead | Action |
| --- | --- | --- |
| `src/w10/HomePage.jsx` | Imported by no route; the homepage is `src/w11/HomePage.jsx`. `grep` across `src/` returned only its own definition. | Deleted (commit `ac75f7b`). |
| `src/w10/ProductShowcase.jsx` | After the reduction, its only importer was the dead `HomePage.jsx`. | **Kept on disk, off every route.** The component is the site's only multi-plate viewer and may be wanted again; deleting it would be a judgement about the design, not about dead code. Flagged here so it is a decision, not an oversight. |

## 2. Dead CSS

Measured by parsing `src/w10/luminous.css` into rules and checking every class
selector against every class token in `src/**/*.jsx`, `src/**/*.js` and
`tests/*.js`. Not by eye, and not by assuming a class is unused because its file
was deleted.

- **328 class selectors declared, 65 unreferenced.**
- **82 rules removed**, including rules nested inside `@media` blocks. A first
  pass only handled top-level rules; the second handled the media-query
  fragments, which is where most of the remains of the old hero, receipt, strip,
  India-split, continuity and closing sections were hiding.
- **3 222 → 2 766 lines** (−456).

The removed families, for the record: `.lp-hero*` (the pre-W11 hero), `.lp-receipt*`,
`.lp-strip*`, `.lp-india*`, `.lp-continuity*`, `.lp-closing*`/`.lp-close*`,
`.lp-reg-item*`/`.lp-registry-list` (the pre-W12.6 `/reliability` cards), and
`.lp-h1-serif`, `.lp-hairline`, `.lp-kicker`, `.lp-meta`, `.lp-note`,
`.lp-rail__cta`, `.lp-page-hero__eyebrow`, plus three tier-state classes that the
register no longer emits.

**Verification, because "unused CSS" is an easy way to break a page:** full-page
screenshots of all seven public routes were taken before and after, and compared
pixel by pixel. Result: **identical on all seven, at both stages of the removal.**
That is the strongest available evidence that the 82 rules were weight rather
than behaviour.

### One duplication that mattered

The cleanup also found a genuine bug, not just dead weight: the phone block
re-declared `.lp-dir-btn { flex: 0 0 auto; min-width: 150px; }` *after* the W12.6
override that was supposed to remove the fixed width. The override was silently
undone, the buttons stayed 150 px, and the rail overflowed the viewport on a
phone. The duplicate was removed and the intent is now stated once, in one rule,
with a comment explaining why the width is intrinsic.

## 3. Dependencies

`npm ls --depth=0` against the lockfile, cross-checked with `grep` for each
package in `src/`:

| Package | Referenced by | Action |
| --- | --- | --- |
| `@fontsource-variable/schibsted-grotesk` | Only the archived `src/w09/foundations.css`, which pointed at a woff2 **not present in the built bundle** | **Removed**, along with its `@font-face`. The W09 concept routes now resolve to Instrument Sans. |
| `@fontsource-variable/archivo` | `--lp-num` in two token sheets; figures in the transaction evidence | **Kept.** Third family by design; see audit #17. |
| `@fontsource/ibm-plex-mono` | Labels and hashes | Kept. |
| `lenis` | `src/motion/scroll.js` | Kept, used. |
| `gsap` | ScrollTrigger choreography | Kept, used. |
| `three` | The sculpture only, now imported on demand | Kept. |
| `vite`, `@vitejs/plugin-react`, `react`, `react-dom` | build | Kept. |

Removing the package also removed the last path by which a family could be
declared and never load — the exact defect the W12.5 type contract was written to
catch, still present after the contract started passing.

## 4. Scripts added, not just removed

- `scripts/measure-home-height.mjs` (`npm run measure:height`) — height, overflow,
  LCP, CLS with named sources, long tasks, console output per width.
- `scripts/render-operations-poster.mjs` (`npm run poster:operations`) — captures
  the sculpture from the live canvas and writes the three responsive poster crops.

Both exist because the review documents cite numbers and images. A document that
can't be reproduced is a claim, not evidence.

## 5. Not cleaned, deliberately

- **`src/w09/concepts/*` and `src/w12/*`** — the archived concept routes are
  reachable and their history is part of the review record.
- **`src/w10/ProductShowcase.jsx`** — see above.
- **`artifacts/`** — screenshots are tracked in this repository by existing
  convention; roughly 700 KB was added this pass, which is consistent with the
  existing folders.
- **The `.lp-num` / Archivo exception** — see audit #17.
- **Duplicate `@font-face` blocks between `src/w09/foundations.css` and
  `src/w10/luminous.css`.** They are identical and both reachable from different
  route trees. Deduplicating them means restructuring which sheet owns typography,
  which is a design-system change rather than a cleanup, and the brief asks for
  refinement rather than a rebuild. Recorded as known.
