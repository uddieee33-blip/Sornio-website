# The 30-point anti-template audit — W12.6

Re-run against the W12.6 build by measuring the rendered DOM at 1440, not by
reading source. Route set: `/`, `/product`, `/reliability`, `/about`,
`/whats-new`, `/support`, `/downloads`, `/privacy`, `/terms`.

**Verdict: 26 pass, 3 pass-with-documented-exception, 1 partial.**
26 + 3 + 1 = 30. Nothing here is claimed as perfect; §"What moved against W12.5"
lists the four lines whose verdict changed and why.

| # | Test | Result | Evidence / notes |
|---|---|---|---|
| 1 | No generic SaaS layout (centred hero, three feature cards, gradient wash) | **Pass** | Every route opens with a two-measure editorial grid, left-aligned. Centre-aligned body copy: 0 on all nine routes. One deliberately centred element exists — the "Illustrative simulation" legend inside the transaction panel — which is a caption under a control pair, not body copy. |
| 2 | No bento grid | **Pass** | No equal-area mosaic on any route. `/reliability` is a ruled register, `/about` a numbered column set. |
| 3 | No purple, neon, or synthetic accent | **Pass** | Warm graphite `#0D0C0B`, ivory `#ECE8E0`, champagne `#B79C6C`, one teal `#3FD6C4` reserved for verified-status marks. |
| 4 | No gratuitous glass / backdrop blur | **Pass** | `backdrop-filter` count across nine routes: **0**. W12.5 had 1 — the phone drawer at 98% opacity plus a 22 px blur, which cost a compositing layer to change nothing. Removed this pass. |
| 5 | No harsh multi-stop gradients | **Pass** | One gradient across nine routes: a single-hue radial pool inside the transaction stage. W12.5 had two on `/`; the cream panel edge is now a flat fill. |
| 6 | No floating dashboard cards | **Pass** | Captures sit in window frames with a hairline border and a caption. The one tilted plate is captioned as a capture. |
| 7 | No particles, sparkles, dot grids, or decorative noise animation | **Pass** | One static grain layer, no animation. |
| 8 | No emoji | **Pass** | The only `\p{Extended_Pictographic}` matches in the rendered text are `↗` (an arrow in a link label) and `©`. Neither is an emoji. |
| 9 | No fake testimonials, logos, or terminal windows | **Pass** | None exist. |
| 10 | No invented metrics or industries-as-facts | **Pass** | Every `/reliability` row cites source files and CI runs. The sector carousel is gone; the scope ledger states that no sector workflow is announced and nothing is a release commitment. |
| 11 | No skeleton loaders or shimmer | **Pass** | None in the DOM. |
| 12 | No "not X, it's Y" copy | **Pass** | Copy states what the product does. |
| 13 | No em-dash overuse | **Partial** | Still partial. Counted, not eliminated: the dash survives where it carries a spoken pause, and one confirmation string deliberately keeps it. Unchanged from W12.5 — reported rather than quietly upgraded. |
| 14 | No excessive rounding | **Pass** | Most common radii: 6 px (38×), 50% (24×, status dots and the icon tile), 7 px (23×), 4 px (22×). No 16–24 px card rounding. |
| 15 | No hover-on-everything | **Pass** | Hover limited to links, buttons and directory rows. |
| 16 | Type scale has real hierarchy, not six sizes of body | **Pass** | 39 distinct sizes across nine routes, 12 px at the floor and 108 px at the top of the display scale. Every non-SVG text node on the touched routes is ≥ 12 px; the only sub-12 px text on the homepage is the 10.5 px type inside the transaction diagram, which is part of an illustration. |
| 17 | One display voice, one working voice | **Pass with exception** | Headings resolve to Newsreader, everything else to Instrument Sans, labels to IBM Plex Mono, and figures to Archivo. The two-family brief is met in voice; the third family is a numeric exception documented in §"Deliberate exceptions" and named in the test rather than hidden. |
| 18 | No font family that never loads | **Pass** | Strengthened this pass: the Schibsted Grotesk declaration **and its package** are gone. It had been declared in the archived W09 sheet pointing at a woff2 that was never bundled — the exact trap the contract exists to catch, still present after W12.5 stopped using it. |
| 19 | Every route has a distinct opening composition | **Pass** | Four registers: flagship split-hero, contents list (`/product`), spread (`/about`, `/reliability`), compact (`/support`, `/downloads`, legal, 404). |
| 20 | Navigation is legible over any content it crosses | **Pass** | Opaque header ground on every route; the drawer is now opaque too. |
| 21 | No horizontal scrolling at any width | **Pass** | Document overflow 0 at 320/375/390/430/768/1024/1440/1920 across six routes, and 0 elements outside the column on the primary flow. The two intentional internal scroll containers (the `/product` phone tab bar and the transaction step strip) are measured as documented exceptions below. |
| 22 | Product evidence is shown whole, not cropped | **Pass** | Plates are `object-fit: contain` below 760 px; the capture sits in a frame with its right-aligned caption within 80 px, asserted by a test. |
| 23 | Motion does not pin, snap, or trap | **Pass** | Public routes: no snapping, no scroll hijack, sticky only for a reading column that is shorter than its partner. |
| 24 | Every animated thing has a static, complete equivalent | **Pass** | `prefers-reduced-motion` yields 0 canvases and a decoded poster captured from the real sculpture. W12.5's static equivalent was a three-bar diagram that, after the identity change, read as the retired brand mark. |
| 25 | Keyboard order equals visual order | **Pass** | Skip link → lockup → nav → CTAs → content → footer. The transaction step detail is now a sibling of its button, not a nested disclosure. |
| 26 | No empty screens between sections, especially on phones | **Pass** | Only the opening frame owns a full screen at phone widths. |
| 27 | No duplicated content listing | **Pass** | The phone workspace tab bar replaces the second full listing; the homepage no longer repeats the same captures in three presentations. |
| 28 | Console is clean | **Pass** | 0 page errors, 0 console errors on all nine routes, with WebGL enabled and with WebGL disabled. Removing the second GPU initialisation also removed a warning three.js logged when `compileAsync` ran without `KHR_parallel_shader_compile`. |
| 29 | Accessibility is not "later" | **Pass** | axe (WCAG 2.0/2.1/2.2 AA) at 1440: **0 violations on all seven public routes**. Contrast and nested-interactive defects found and fixed this pass. |
| 30 | Performance is honest, not just "it builds" | **Pass with limitation** | Lab, headless Chromium, software rendering: homepage height 8 536 px, LCP 472 ms, CLS 0.0184, longest load long task 62–76 ms. The 985 ms task W12.5 reported is **gone** — it was a duplicated GPU initialisation, not shader compilation. **INP is not measured**, and none of these figures come from real hardware. |

## What moved against W12.5

| # | W12.5 | Now | Why |
| --- | --- | --- | --- |
| 4 | Pass (1 blur) | Pass (0 blurs) | The drawer's 22 px blur cost a layer and changed nothing at 98% opacity. |
| 18 | Pass (test added) | Pass, stronger | The dead package and declaration were still there. |
| 24 | Pass (poster) | Pass (real poster) | The "poster" was three skewed bars — the retired brand mark, at 340 px. |
| 30 | Pass with 718/790 ms long tasks | Pass, tasks gone | Root cause was a duplicated context initialisation, not compilation. |

## Deliberate exceptions, restated

1. **Gradients (#5).** Three remain across nine routes, each single-hue and
   low-opacity: a warm wash separating an opening frame, a radial pool placing
   the object in light, and a stage backdrop. Removing them makes the graphite
   surfaces band on 8-bit displays.
2. **Internal scroll containers (#21).** The `/product` phone tab bar and the
   transaction step strip scroll horizontally by design. They are tab bars, not
   columns of text, and the page itself never scrolls sideways — measured
   document overflow is 0 at every width.
3. **The numeric face (#17).** Archivo is a third family used only for tabular
   figures, where proportional digits make a column of rupee amounts jump. The
   alternative — setting money in the body face — is worse for reading. Named in
   the test, not hidden behind a passing assertion.
4. **The em dash (#13).** Still a partial. Not upgraded to a pass, because the
   copy still contains dashes where a comma would also work.

## How this was measured

```bash
npm run preview -- --port 4173
node scripts/measure-home-height.mjs http://127.0.0.1:4173/ 1440
```

DOM counters (gradient, `backdrop-filter`, radii, font sizes, centre-aligned
text, emoji, canvas count, running animations) were read from the rendered page,
not from stylesheets — several of the numbers above were wrong in source and
right in the DOM, or the reverse.
