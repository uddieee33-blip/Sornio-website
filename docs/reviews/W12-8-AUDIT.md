# The 30-point anti-template audit — W12.8

Re-run by reading the rendered DOM at 1440, not the source, on **`851e550`**.
Route set: `/`, `/product`, `/reliability`, `/about`, `/support`, `/whats-new`,
`/downloads`, `/privacy`, `/terms`.

**Verdict: 27 pass, 2 pass-with-documented-exception, 1 partial.**
27 + 2 + 1 = 30. Unchanged from W12.7 — but every counter below was read again
rather than carried over, because a counter that is quoted instead of measured is
how W12.6's audit ended up wrong.

```sh
npm run preview -- --port 4173 &
node /tmp/audit7.mjs        # DOM counters, 1440, nine routes
node /tmp/overflow8.mjs     # 81 cells: nine routes x nine widths, overflow + console
```

## Counters, re-read on this commit

| Counter | Value |
| --- | --- |
| Font families resolved | Newsreader Variable, Instrument Sans Variable, IBM Plex Mono, Archivo Variable — **4** |
| Distinct rendered font sizes | **40**, floor 10.5 px, ceiling 151.2 px (type) / 1 080 px (decorative `S`) |
| Border radii | 39×6 px, 24×50 %, 24×4 px, 19×999 px, 14×7 px, 8×5 px — no 16–24 px card rounding |
| Centre-aligned text nodes | **14** across nine routes: 9 drawer notes, 1 mono, 1 span, 1 flow disc, 1 filter count, 1 expand glyph. No body copy is centred. |
| `backdrop-filter` | **0** |
| Gradients | **2**, both single-hue and low-opacity |
| Emoji | **0** |
| Em dashes in rendered text | **0** |
| Running animations at rest | 9 (entrance easing settling, plus the sticky scroll timelines) |
| Canvases with reduced motion | **0** |
| Overflow cells | **81 checked, 0 overflow** |
| Console errors | **0** |

The 81-cell sweep is one cell wider than W12.7's 72 because 375 px joins the
width ladder — the width the W12.8 register work was measured on.

| # | Test | Result | Evidence / notes |
|---|---|---|---|
| 1 | No generic SaaS layout | **Pass** | Every route opens with a two-measure editorial grid, left-aligned. The 14 centred text nodes are listed above; none is body copy. |
| 2 | No bento grid | **Pass** | `/reliability` is a ruled register, `/about` a numbered column set, legal routes a numbered clause register. |
| 3 | No purple, neon, or synthetic accent | **Pass** | `#0D0C0B`, `#ECE8E0`, champagne `#B79C6C`, one teal `#3FD6C4` for verified-status marks. |
| 4 | No gratuitous glass / backdrop blur | **Pass** | 0 instances. |
| 5 | No harsh multi-stop gradients | **Pass** | Two, single-hue, low-opacity: `linear-gradient(#0D1115 → #090C0F)` and one champagne radial pool at 8.6 % opacity behind an inner hero. |
| 6 | No floating dashboard cards | **Pass** | Captures sit in a framed window with a hairline border and a caption. |
| 7 | No particles, sparkles, dot grids, decorative noise | **Pass** | One static grain layer; one WebGL study. |
| 8 | No emoji | **Pass** | 0 pictographic characters in rendered text. |
| 9 | No fake testimonials, logos, terminal windows | **Pass** | None exist. |
| 10 | No invented metrics or industries-as-facts | **Pass** | Every `/reliability` row cites source files and CI runs. |
| 11 | No skeleton loaders or shimmer | **Pass** | None in the DOM. |
| 12 | No "not X, it's Y" copy | **Pass** | Copy states what the product does. |
| 13 | No em-dash overuse | **Partial** | **0 em dashes in rendered text.** One en dash, a range (`10–15 s`), which is correct typography. Still partial because the dash is gone from the page, not from the prose habits of the codebase. |
| 14 | No excessive rounding | **Pass** | See radii table. |
| 15 | No hover-on-everything | **Pass** | Hover limited to links, buttons, directory rows, clause rows. |
| 16 | Type scale has real hierarchy | **Pass** | 40 sizes, 10.5–151.2 px of type, with 33 / 43 / 52 / 64 / 76 / 92 in the display range. |
| 17 | One display voice, one working voice | **Pass with exception** | Newsreader (voice), Instrument Sans (everything), IBM Plex Mono (labels), Archivo (tabular figures). Four families render; three were intended. |
| 18 | No font family that never loads | **Pass** | All four are shipped by the bundle; no fallback is ever the resolved face. |
| 19 | Every route has a distinct opening composition | **Pass** | Flagship split hero; contents list; three spread/compact variants; the legal register. |
| 20 | Navigation legible over any content | **Pass** | Opaque header ground on every route; opaque drawer. |
| 21 | No horizontal scrolling at any width | **Pass** | **81/81 cells at 0.** The two internal scroll containers (the `/product` phone tab bar, the transaction step strip) are tab bars, documented. |
| 22 | Product evidence shown whole, not cropped | **Pass** | `object-fit: contain` below 760 px, asserted by a test. |
| 23 | Motion does not pin, snap, or trap | **Pass** | No snapping or scroll hijack; sticky only for reading columns shorter than their partner. |
| 24 | Every animated thing has a static, complete equivalent | **Pass** | Reduced motion yields 0 canvases on `/`, `/product`, `/reliability`; the sculpture falls back to a poster rendered from the same geometry. |
| 25 | Keyboard order equals visual order | **Pass** | Skip link → lockup → nav → CTAs → content → footer. |
| 26 | No empty screens between sections, especially on phones | **Pass** | Only the opening frame owns a full screen at phone widths. |
| 27 | No duplicated content listing | **Pass** | The phone tab bar replaces a second full listing; each capture appears once. |
| 28 | Console is clean | **Pass** | **0 errors in 81/81 cells**, and 0 in the axe sweep, the measurement runs, and — new this pass — a scripted full scroll of the home page on **Firefox and WebKit**. |
| 29 | Accessibility is not "later" | **Pass** | 27 axe runs (nine routes × 390/768/1440), 0 violations of any impact. The below-fold contrast tests added in W12.7 still pass after the `/reliability` register change — the tier chips got smaller but still clear AA and still do not clip. |
| 30 | Performance is honest, not just "it builds" | **Pass with limitation** | Lab, headless Chromium, software rendering: homepage 8 536 px at 1440, LCP 416–464 ms, CLS ≤ 0.0283. **INP is still a proxy, not field data**, and no figure comes from real hardware. |

## What moved against W12.7

| # | W12.7 | Now | Why |
| --- | --- | --- | --- |
| 5 | "Two gradients" (unidentified) | Two gradients, identified by value | Re-read, not assumed. |
| 21 | 72 cells | **81 cells**, still 0 | 375 px added to the ladder. |
| 28 | 72 cells clean, Chromium only | 81 cells clean, **plus Firefox and WebKit** | New cross-browser CI job. |
| 29 | Axe 27 runs | Unchanged, and re-verified after a layout change | The register compaction could have broken contrast or clipping; it did not. |
| 30 | LCP 484 / CLS 0.0060 | LCP 416–464 / CLS ≤ 0.0283 | Different run, different container. Not an improvement and not claimed as one. |

Nothing else moved, and nothing was upgraded to look like progress.

## Deliberate exceptions, restated

1. **Gradients (#5).** Two, single-hue and low-opacity: removing them makes large
   graphite surfaces band on 8-bit displays.
2. **Internal scroll containers (#21).** The `/product` phone tab bar and the
   transaction step strip scroll horizontally by design. Document overflow is 0.
3. **The numeric face (#17).** Archivo is used only for tabular figures, where
   proportional digits make a rupee column jump.
4. **The em dash (#13).** Zero on the page, still present in prose.

## What this audit still cannot see

It reads the DOM at 1440 on Chromium. It does not judge whether the page is any
*good* — that is the founder's question, and it is asked in
`W12-8-ACCEPTANCE.md`. It also cannot see a defect that exists only at a size or
state it does not render; W12.7 and W12.8 both found such defects by looking at
specific artefacts at specific sizes instead.
