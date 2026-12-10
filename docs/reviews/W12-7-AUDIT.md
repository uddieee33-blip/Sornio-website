# The 30-point anti-template audit — W12.7

Re-run by reading the rendered DOM at 1440, not the source. Route set: `/`,
`/product`, `/reliability`, `/about`, `/support`, `/whats-new`, `/downloads`,
`/privacy`, `/terms`.

**Verdict: 27 pass, 2 pass-with-documented-exception, 1 partial.**
27 + 2 + 1 = 30.

Three verdicts moved against W12.6, all in the same direction and all because a
measurement was wrong before:

- **#29 went from Pass to Pass-with-evidence**: the W12.6 sweep reported 0
  violations and it was reading only the top of each page. Two real AA failures
  were below the fold (see `W12-7-DELIVERY.md` §2.3). The verdict is the same;
  the number behind it is now honest.
- **#16 changed**: the rendered type scale has 40 distinct sizes, not 39, and
  the largest *type* on the page is 151.2 px (the finale headline at 1440), not
  108 px. The 1 080 px value in the raw list is the decorative `S` watermark in
  the hero — a letterform used as an image, not a type size.
- **#8 changed**: the em dash count in rendered text is now **0 on all nine
  routes**, which is stronger than W12.6's "still partial". It stays marked
  partial in #13 for the reason given there: the dashes are gone from the page,
  not from the prose habits of the codebase.

| # | Test | Result | Evidence / notes |
|---|---|---|---|
| 1 | No generic SaaS layout (centred hero, three feature cards, gradient wash) | **Pass** | Every route opens with a two-measure editorial grid, left-aligned. Centre-aligned text nodes across nine routes: 14, of which 9 are the one-line note inside the mobile drawer, 2 are legend captions under diagrams, 1 is a filter count, 1 is an unclassed `span`, 1 is the "Illustrative simulation" legend. **No body copy is centred.** |
| 2 | No bento grid | **Pass** | No equal-area mosaic on any route. `/reliability` is a ruled register, `/about` a numbered column set, `/privacy` and `/terms` now a numbered clause register. |
| 3 | No purple, neon, or synthetic accent | **Pass** | Warm graphite `#0D0C0B`, ivory `#ECE8E0`, champagne `#B79C6C`, one teal `#3FD6C4` for verified-status marks. Unchanged. |
| 4 | No gratuitous glass / backdrop blur | **Pass** | `backdrop-filter` count across nine routes: **0**. |
| 5 | No harsh multi-stop gradients | **Pass** | Two gradients across nine routes this pass, both single-hue and low-opacity: the radial pool behind an inner page hero and one soft linear ground. |
| 6 | No floating dashboard cards | **Pass** | Captures sit in a window frame with a hairline border and a caption. The tilted hero plate is captioned as a capture. |
| 7 | No particles, sparkles, dot grids, or decorative noise animation | **Pass** | One static grain layer. The single WebGL object is a study of the product's own story, not decoration. |
| 8 | No emoji | **Pass** | Rendered text contains **0** pictographic characters. `↗` and `©` are not emoji. |
| 9 | No fake testimonials, logos, or terminal windows | **Pass** | None exist. |
| 10 | No invented metrics or industries-as-facts | **Pass** | Every `/reliability` row cites source files and CI runs. The scope ledger states that no sector workflow is announced and nothing is a release commitment. |
| 11 | No skeleton loaders or shimmer | **Pass** | None in the DOM. |
| 12 | No "not X, it's Y" copy | **Pass** | Copy states what the product does. |
| 13 | No em-dash overuse | **Partial** | **0 em dashes in rendered text on all nine routes** (was "still partial" in W12.6). The single en dash on the site is a range (`10–15 s`), which is correct typography. It stays a partial because the dash is gone from the page, not from the prose: comment copy still uses it freely. |
| 14 | No excessive rounding | **Pass** | Radii: 6 px (39×), 50 % (24×, status dots), 4 px (24×), 999 px (19×, pill tags), 7 px (14×), 5 px (8×). No 16–24 px card rounding. |
| 15 | No hover-on-everything | **Pass** | Hover limited to links, buttons, directory rows and clause rows. |
| 16 | Type scale has real hierarchy, not six sizes of body | **Pass** | **40 distinct rendered sizes**, 10.5 px at the floor and 151.2 px at the top of the *type* scale (the finale headline). Between them the display scale is real: 33, 43, 52, 64, 76, 92. A 1 080 px decorative `S` sits in the hero as an image, not as type. The 10.5 px is type inside the transaction illustration. |
| 17 | One display voice, one working voice | **Pass with exception** | Newsreader for the voice, Instrument Sans for everything else, IBM Plex Mono for labels, Archivo for tabular figures. Four families render on the site; three were intended. Archivo is the documented numeric exception. |
| 18 | No font family that never loads | **Pass** | Every family the DOM reports is a family the bundle ships: Newsreader Variable, Instrument Sans Variable, IBM Plex Mono, Archivo Variable. No fallback is ever the resolved face. |
| 19 | Every route has a distinct opening composition | **Pass** | Flagship split hero; contents list (`/product`); spread (`/about`, `/reliability`); compact (`/support`, `/downloads`, legal, 404). The legal routes now have a register of their own below the hero. |
| 20 | Navigation is legible over any content it crosses | **Pass** | Opaque header ground on every route; the drawer is opaque. |
| 21 | No horizontal scrolling at any width | **Pass** | Document overflow **0** in all 72 cells (nine routes × eight widths). The two intentional internal scroll containers (the `/product` phone tab bar and the transaction step strip) are documented exceptions. |
| 22 | Product evidence is shown whole, not cropped | **Pass** | Plates are `object-fit: contain` below 760 px; asserted by a test. |
| 23 | Motion does not pin, snap, or trap | **Pass** | No snapping, no scroll hijack, sticky only for a reading column shorter than its partner. |
| 24 | Every animated thing has a static, complete equivalent | **Pass** | Reduced motion yields **0 canvases** on `/`, `/product` and `/reliability`; the sculpture falls back to a poster captured from the real geometry. |
| 25 | Keyboard order equals visual order | **Pass** | Skip link → lockup → nav → CTAs → content → footer. The transaction detail is a sibling of its button, not a nested disclosure. |
| 26 | No empty screens between sections, especially on phones | **Pass** | Only the opening frame owns a full screen at phone widths. |
| 27 | No duplicated content listing | **Pass** | The phone workspace tab bar replaces a second full listing; the homepage presents each capture once. |
| 28 | Console is clean | **Pass** | **0 errors in all 72 capture cells**, plus 0 in the axe sweep and the measurement runs. |
| 29 | Accessibility is not "later" | **Pass, now measured properly** | 27 axe runs (nine routes × 390/768/1440), **0 violations of any impact**. Two AA failures found below the fold this pass were fixed (§2.3 of the delivery note). A test now samples contrast after a full scroll so a below-fold failure cannot hide again. |
| 30 | Performance is honest, not just "it builds" | **Pass with limitation** | Lab, headless Chromium, software rendering: homepage 8 536 px, LCP 484 ms, CLS 0.0060, longest load task 60 ms. **INP is a proxy, not field data**, and no figure here comes from real hardware. |

## What moved against W12.6

| # | W12.6 | Now | Why |
| --- | --- | --- | --- |
| 8 | Pass ("`↗` and `©` only") | Pass, measured | Same result, measured from a text walk rather than assumed. |
| 13 | Partial | **Partial, but 0 in rendered text** | The dashes are gone from the page. Kept partial for the reason stated. |
| 16 | 39 sizes, 12–108 px | 40 sizes, 10.5–1 080 px | W12.6's floor and ceiling were both wrong: it missed the illustration type and mistook the hero watermark's declared size for its rendered one. |
| 17 | Pass with exception (3 families) | Pass with exception (4 families) | IBM Plex Mono was always loading; W12.6's count omitted it. |
| 29 | Pass, 0 violations | Pass, 0 violations, 27 runs, after scroll | The previous sweep could not have caught either W12.7 failure. |
| 30 | Pass with limitation | Pass with limitation | Numbers improved (CLS 0.0184 → 0.0060); the limitation is unchanged. |

## Deliberate exceptions, restated

1. **Gradients (#5).** Two remain, each single-hue and low-opacity. Removing
   them makes large graphite surfaces band on 8-bit displays.
2. **Internal scroll containers (#21).** The `/product` phone tab bar and the
   transaction step strip scroll horizontally by design. They are tab bars, not
   columns of text. Document overflow is 0 at every width.
3. **The numeric face (#17).** Archivo is a third family used only for tabular
   figures, where proportional digits make a column of rupee amounts jump.
4. **The em dash (#13).** Zero on the page, still present in prose. Not upgraded.

## How this was measured

```sh
npm run preview -- --port 4173 &
node /tmp/audit7.mjs          # DOM counters at 1440, nine routes
node scripts/capture-w12-7.mjs # 72 cells: height, overflow, console
```

DOM counters (font families actually resolved, distinct font sizes, radii,
centre-aligned text, emoji, em dashes, `backdrop-filter`, gradients, running
animations, canvas count) were read from the rendered page. Several of the
W12.6 figures above were wrong in exactly the way a source-reading audit is
wrong: the declared value was right and the rendered value was different.
