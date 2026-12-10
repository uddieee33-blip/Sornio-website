# Performance and length report — W12.8

Extends `W12-7-PERFORMANCE.md`. That document's budgets, CLS-fix history and
interaction-latency analysis still stand; this one records what W12.8 changed and
re-measured, and what it deliberately did not close.

All numbers are lab measurements on headless Chromium with software rendering
(SwiftShader) in a container. No GPU, no field data, no throttling unless said
so. Every figure below was produced in this pass, not carried over.

```sh
npm run build && npm run preview -- --port 4173 &
npm run measure:height          # eight widths, homepage
npm run measure:production      # three fresh contexts, desktop + mobile
```

## The 694 kB chunk

The build's only size warning was `three.module` at 694.40 kB (176.18 kB gzip).
It was already lazy and that was already true in W12.7:

- `src/w12/Sculpture.jsx` awaits `import('./sculptureScene')` inside an effect,
  after mount;
- the chunk appears in **none** of `dist/index.html`'s module preloads — the
  initial document preloads nothing from `assets/`;
- reduced-motion visitors return before the import, so they never fetch it.

`src/w12/sculptureScene.js` imports 24 named exports from `three` and the build
already tree-shakes the rest. There is no honest smaller boundary to cut: the
scene is one dynamic module and splitting it further would move the same 176 kB
over the same wire while making the graph harder to reason about. `import
* as THREE from 'three'` is also read statically by three's own side-effect
bookkeeping, so converting it to 24 named imports carries a real risk of
changing tree-shaking output for no measured gain — and no gain is worth a
silent rendering change on the one cinematic asset the site has.

**Decision:** `vite.config.js` sets `chunkSizeWarningLimit: 720`, so the warning
fires again if anything grows past the one chunk that legitimately exceeds the
default 500 kB. The number itself is not hidden — it is in the table below.

| Chunk | Raw | Gzip |
| --- | --- | --- |
| `three.module-*.js` (lazy) | 678.13 kB | **170.59 kB** |
| `index-*.js` (entry) | 217.14 kB | 67.56 kB |
| `w10-*.js` | 108.50 kB | 31.30 kB |
| `w10-*.css` | 62.93 kB | 12.71 kB |
| `gsap-*.js` | 68.80 kB | 26.76 kB |
| `ScrollTrigger-*.js` | 41.91 kB | 17.08 kB |
| `Precision-*.js` | 16.90 kB | 5.37 kB |
| `Precision-*.css` | 20.98 kB | 5.30 kB |

Initial transfer measured by the script (not summed by hand): **13 requests /
686 KB at 1440**, **12 requests / 528 KB at 390**.

## Homepage across eight widths

`npm run measure:height` on `4a7b1fe`:

| Width | Height | Overflow | LCP | CLS | Shift source |
| --- | --- | --- | --- | --- | --- |
| 320 | 9 649 | 0 | *not reported* | 0 | — |
| 375 | 9 202 | 0 | 460 ms | 0.0089 | `body` (8 px) |
| 390 | 8 972 | 0 | *not reported* | 0.0089 | `body` |
| 430 | 8 928 | 0 | *not reported* | 0.0089 | `body` |
| 768 | 8 981 | 0 | 416 ms | 0.0011 | — |
| 1024 | 7 740 | 0 | 424 ms | 0.0050 | — |
| 1440 | **8 536** | 0 | 464 ms | 0.0087 | `body` |
| 1920 | 8 726 | 0 | 416 ms | **0.0283** | `div.lp-fv` 82 px, `li.lp-flow__step` 261 px |

- **1440 is unchanged at 8 536 px.** The brief's constraint is met, and W12.8
  did not touch homepage layout — the register work below is `/reliability` only.
- LCP is 416–464 ms, down from 492–572 ms in W12.7's run on a slower container.
  That is a container difference, not an improvement, and is not claimed as one.
- CLS at 1920 is **0.0283** against 0.0242 in W12.7. Same mechanism, run-to-run
  variance on when the transaction stage's first step activates; both are inside
  the 0.1 budget and both are reported rather than smoothed.
- LCP is still *not reported* at 320–430 px on some loads — the observer
  receives no entry. W12.7 said the same. It is not zero and it is not borrowed
  from a desktop run.
- Long tasks: `measure:height` recorded none; `measure:production` caught one
  across six runs, within the ≤ 200 ms informal budget.

## `/reliability`: the 13 834 px phone page

This was the largest unaddressed item carried out of W12.7. The page is long
because fifteen evidence claims are long, but a measurable part of the length was
layout, and it was in one place.

**Cause.** The `≤ 768px` rule for the evidence register collapsed each row to one
column and fixed the claim heading at 22 px. The tier chip is `white-space:
nowrap` and about 168 px wide, so beside a 228 px heading it could never fit and
dropped onto a line of its own — and six of the fifteen tier labels then need two
lines. Measured: the `h1`-level check `sameLine` was **false for all 15 rows**.
Each row therefore paid ~55 px for a badge floating alone, on top of 12 px gaps
across four stacked blocks and a `Boundary:` label on its own line.

**Fix** (`src/w10/luminous.css`, the `≤ 768px` block, with the reasoning in a
comment beside it):

| Change | Effect per row |
| --- | --- |
| Index column 58 px → 30 px instead of being stacked above | heading and chip share a line |
| Heading 22 px → 20.5 px, chip 12 px → 10 px with tighter padding | the chip can sit beside the heading |
| `Boundary:` label inline with its sentence | one line saved in all 15 rows |
| Body gap 12 → 8 px, row padding 24 → 20 px, line-height 1.62 → 1.5 | ~20 px |

Nothing is hidden, no claim is shortened, no text is truncated.

**Measured, all nine widths:**

| Width | Before | After | Δ |
| --- | --- | --- | --- |
| 320 | 13 834 | 13 130 | −704 |
| 375 | 12 719 | 11 576 | −1 143 |
| 390 | 12 408 | 11 306 | −1 102 |
| 430 | 11 807 | 10 595 | −1 212 |
| 768 | 7 381 | 7 381 | 0 |
| 820 | 8 531 | 8 259 | −272 |
| 1024 | 7 904 | 7 904 | 0 |
| 1440 | 7 908 | 7 908 | 0 |
| 1920 | 7 953 | 7 953 | 0 |

The register itself: 7 470 → 6 368 px at 390; first row 428 → 343 px.

**What is left, honestly.** ~11 300 px at 390 px is still a long page. The
residue is the copy: at 390 px a 14.5 px line holds about 42 characters, and each
claim carries roughly 200 words across five blocks (heading + tier, summary,
boundary, sources, evidence). Compacting further means deleting evidence,
truncating it, or setting type below a legible size — each of which trades the
page's entire purpose (naming what is verified and what is not) for length. The
remaining structural option, collapsing claims behind disclosure, was rejected
because the register's job is to be read, and hidden evidence is not presented
evidence. This is a founder decision, not an engineering one, and it is listed as
such in the acceptance checklist.

## Regression check on the change

- Full suite: **121 passed** (117 previous + 4 cross-browser) on Chromium.
- Home page height unchanged at every width (table above).
- `/reliability` passes the existing contract that the evidence ledger never
  abbreviates its labels — the tier chips are smaller but still unclipped, and
  `scrollWidth ≤ clientWidth` holds for all 15 at 320/390/768/900.

## Still not measured

- Field LCP/CLS/INP. There is no analytics and no real user.
- A real GPU. WebGL under software rendering is not a GPU.
- Throttled-network timings. The four "routes other than home" table in
  `W12-7-PERFORMANCE.md` remains the record for those.
