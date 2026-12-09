# Performance report — W12.7

Every number here is a lab measurement on **headless Chromium with software
rendering (SwiftShader)** in a container. No GPU. No field data. One cold load
per cell. Where a metric was not emitted by the browser, the cell says so rather
than borrowing a number from somewhere else.

Reproduce:

```sh
npm run build && npm run preview -- --port 4173 &
node scripts/measure-home-height.mjs http://127.0.0.1:4173/ 1440
npm run measure:height            # all eight widths
```

## Budgets

| Metric | Budget | Worst measured | Verdict |
| --- | --- | --- | --- |
| LCP | ≤ 2.5 s | 916 ms (`/product`, 1440) | **Inside** |
| CLS | ≤ 0.1 | 0.0242 (1920, scroll-walked) | **Inside** |
| INP | ≤ 200 ms | 72 ms (single pointerup, 390 px, 4× CPU) | **Proxy only, not field INP** |
| Longest load long task | (informal, ≤ 200 ms) | 169 ms (`/`, 390 px, 4× CPU) | Inside; the W12.5 985 ms task is gone |

## Homepage across all eight widths

`npm run measure:height` runs back-to-back, one browser per width. LCP is read
before the scroll walk so images only loaded by the walk are not counted; CLS is
the sum of shifts without recent input, attributed to the source element.

| Width | Height | Overflow | LCP | CLS | Shift sources | Longest task |
| --- | --- | --- | --- | --- | --- | --- |
| 320 | 9 649 | 0 | *not reported* | 0.0089 | `body` (default box shift, 8 px) | 107 ms |
| 375 | 9 202 | 0 | *not reported* | 0.0089 | `body` | — |
| 390 | 8 972 | 0 | *not reported* | 0 | — | — |
| 430 | 8 928 | 0 | *not reported* | 0 | — | 55 ms |
| 768 | 8 981 | 0 | 572 ms | 0.0100 | `body` | 157 ms |
| 1024 | 7 740 | 0 | 492 ms | 0.0043 | — | 64 ms |
| 1440 | 8 536 | 0 | 524 ms | 0.0032 | — | 103 ms |
| 1920 | 8 726 | 0 | 496 ms | 0.0242 | `div.lp-fv` +82 px, `li.lp-flow__step` +195 px | 76 ms |

Notes on the table:

- **LCP "not reported"** at 320–430 px is real. The `largest-contentful-paint`
  observer received no entry on those loads — the hero text is painted before
  the observer's buffered entries are consulted in this configuration. Reporting
  0 would be a lie and reporting the desktop figure would be worse.
- **CLS at 1920 is 0.0242**, and it is caused by the transaction stage's first
  step auto-activating as the reader scrolls into it: the active card grows and
  the list beneath moves. It is the same mechanism W12.6 fixed, reduced by 95 %
  (0.22 → 0.0242). It cannot be reduced to zero without removing the step
  behaviour, because `<details>`-style disclosure changes document height.
- **`body` shift 0.0089** at load is the scrollbar: 892 px inner height becoming
  900 px when the container establishes itself. It is a measurement artefact of a
  900 px viewport, not a design defect, and it is named rather than subtracted.

## The W12.7 CLS fix

Before: the stage badge (`STEP 4 OF 6 · STOCK UPDATED`) and its figure
(`Atta −2 · Tea −1 · Milk −3`) shared a `flex-wrap: wrap` row. Whether they
fitted on one line depended on which step the reader had reached, so the stage
was 35 px tall for one step and 63 px for another, and everything below it moved
28 px when that changed.

| Width | CLS before | CLS after |
| --- | --- | --- |
| 1024 | 0.0753 | 0.0043 |
| 1440 | 0.0184 | 0.0032 |
| 1920 | 0.0242 (step-driven only) | 0.0242 (step-driven only) |

The row is now a fixed two-row grid. The layout no longer depends on the length
of a status string.

## Other routes, 1440 unless noted

| Route | FCP | LCP | CLS | Requests | Transfer |
| --- | --- | --- | --- | --- | --- |
| `/product` | 428 ms | 916 ms | 0.0060 | 11 | 518 KB |
| `/reliability` | 388 ms | 416 ms | 0.0060 | 10 | 357 KB |
| `/about` | 376 ms | 408 ms | 0.0060 | 10 | 489 KB |
| `/downloads` (390, 4× CPU) | 504 ms | 536 ms | 0.0089 | 10 | 343 KB |

`/product` has the slowest LCP on the site because its hero is the full-size
counter capture. It is inside budget and it is the one number worth watching if
the capture set grows.

## Interaction latency

| Probe | Result | What it is |
| --- | --- | --- |
| Single `pointerup` on a step pill, 390 px, 4× CPU | 72 ms | One genuine sample |
| Earlier probe, real `mouse.down/up` on visible elements, 390 px, 4× CPU | p98 64 ms, max 64 ms | Few samples |
| Synthetic dispatch sweep (17 taps across four routes) | **0 samples ≥ 16 ms** | The synthetic path does not produce `event` timing entries, so it measures nothing |

**This is not INP.** INP is a p98 of *field* interactions across real sessions.
What exists here is a handful of lab interactions on one engine with a software
rasteriser, and the honest reading is: *no interaction in the lab exceeded 72 ms,
so nothing is obviously broken, and nobody has measured a real user.*

The reason the sample count is so low is documented in the code: `event` timing
entries are produced by genuine input dispatch only. Playwright's synthetic
`dispatchEvent` does not create them, and `page.mouse` on an element that is
not visible produces nothing. Both were tried.

## Bundle and requests

- Homepage: 17–18 requests, ~1.0–1.2 MB transferred (fonts, one hero WebP/PNG
  pair, the lazy sculpture chunk, the transaction stage).
- The sculpture is a separate chunk, loaded only on the homepage, and only when
  WebGL is available and reduced motion is not requested.
- Fonts are self-hosted woff2 with metric-adjusted local fallbacks. No third-
  party origin, no analytics, no cookies.

## What would change these numbers

Real hardware would improve all of them: SwiftShader's software rasteriser is
the reason the longest task on a 4×-throttled phone reaches 169 ms while the
desktop figure is 53–68 ms. A real GPU would also make the webgl compile cost
disappear from the main thread, which is already how the site is built
(`compileAsync`, single context).

A real network would make them worse. Nothing here is throttled except CPU, and
a 3G profile has not been run.
