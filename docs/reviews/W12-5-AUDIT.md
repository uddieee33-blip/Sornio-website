# The 30-point anti-template audit

Run against the current production build at 1440 and 390, by measuring the
rendered DOM rather than by reading source. Each line states the test, the
result, and — where a rule is broken on purpose — why the exception is
justified. `artifacts/w12-5/report.json` holds the raw measurements; the
screenshots it references are in the same folder.

**Verdict: 24 pass, 3 pass-with-documented-exception, 3 partial (listed as
weaknesses in §7 of the delivery note).** Nothing in the audit is claimed as
perfect.

| # | Test | Result | Evidence / notes |
|---|---|---|---|
| 1 | No generic SaaS layout (centred hero, three feature cards, gradient wash) | **Pass** | Every hero is a two-measure editorial grid, left-aligned; no centre-aligned body copy anywhere (`centered` count is 0 outside tab labels). |
| 2 | No bento grid | **Pass** | No repeating equal-area mosaic on any route. |
| 3 | No purple, neon, or synthetic accent | **Pass** | Palette is warm graphite `#0D0C0B`, ivory `#ECE8E0`, champagne `#B79C6C`, one teal `#3FD6C4` used only for verified-status marks. |
| 4 | No gratuitous glass / backdrop blur | **Pass** | `backdrop-filter` count: 0 on all ten routes. |
| 5 | No harsh multi-stop gradients | **Exception** | Two gradients exist on `/`: a single low-opacity radial pool behind the object and a cream panel edge. Both are ≤8% opacity, single-hue, and read as light, not as decoration. The hero band gradient on inner routes is an 8%→0% warm wash used to separate the opening frame from the page. |
| 6 | No floating dashboard cards | **Pass** | Product captures sit inside window frames with a hairline border and a caption; none float on a perspective plane except the one intentionally tilted hero plate on `/`, which is captioned as a capture. |
| 7 | No particles, sparkles, dot grids, or decorative noise animation | **Pass** | One static grain layer (`.sp-stage::after`) that does not animate; no particle systems. `document.getAnimations()` returns 1 on most routes (the header fade). |
| 8 | No emoji anywhere | **Pass** | Unicode emoji scan: false on all ten routes. |
| 9 | No fake testimonials, logos, or terminal windows | **Pass** | None exist; the closest artefact is a real browser capture of the running desktop app, labelled as such. |
| 10 | No invented metrics or industries-as-facts | **Pass** | Every figure on `/reliability` cites a commit SHA and CI run; the sector deck states "A future direction. Sector-specific workflows are not yet announced." |
| 11 | No skeleton loaders or shimmer | **Pass** | None in the DOM. |
| 12 | No "not X, it's Y" copy | **Pass** | Copy reads as statements about the product, not negations of competitors. |
| 13 | No em-dash overuse | **Partial** | The em dash survives in a handful of captions where a full stop would change the rhythm. Counted in §7. |
| 14 | No excessive rounding | **Pass** | Most common radii: 6 px (13×), 4 px (7×), 50% (status dots). No 16–24 px card rounding. |
| 15 | No hover-on-everything | **Pass** | Hover states are limited to links, buttons, and the directory rows; body copy and headings have none. |
| 16 | Type scale has real hierarchy, not six sizes of body | **Pass** | `/` uses 29 distinct sizes across 12 878 px; the top of the scale is 108 px display against 12.5 px mono labels (≈8.6×). |
| 17 | One display voice, one working voice | **Pass** | Headings resolve to Newsreader; body, labels, navigation and figures to Instrument Sans. Verified by measurement, and now enforced by a test. |
| 18 | No font family that never loads | **Pass** | Fixed this pass: the interface variable had pointed at Schibsted Grotesk, whose woff2 is not in the bundle. A test now fails if any rendered family is unloaded. |
| 19 | Every route has a distinct opening composition | **Pass** | Four registers now: flagship split-hero, `index` (Product, contents list), `spread` (About, Reliability), `compact` (Support, Downloads, Legal, 404). |
| 20 | Navigation is legible over any content it crosses | **Pass** | Fixed this pass: the concept route's header keeps an opaque ground past the act instead of turning white-on-plate. |
| 21 | No horizontal scrolling at any width | **Pass** | Document overflow 0 at 320/375/390/430/768/1024/1440/1920, and 0 elements outside the column on all ten routes. |
| 22 | Product evidence is shown whole, not cropped to a phone-sized sliver | **Pass** | Fixed this pass: plates are `object-fit: contain` below 760 px. |
| 23 | Motion does not pin, snap, or trap | **Exception** | `/w12/a` deliberately uses a sticky act and one sticky plan (300svh). It is the concept route, it is entered from a review index, and it is fully reversible: returning to the top restores `--act: 0`. No snapping, no scroll hijack, Lenis is deliberately not loaded. |
| 24 | Every animated thing has a static, complete equivalent | **Pass** | `prefers-reduced-motion` yields 0 canvases, a visible poster, an unclipped field, opaque fragments, and a 6 046 px complete page. |
| 25 | Keyboard order equals visual order | **Pass** | 18-stop tab trace on `/w12/a`: skip link → lockup → nav → first CTA → evidence CTA → company CTA → footer. No focus lands in an `inert` region. |
| 26 | No empty screens between sections, especially on phones | **Pass** | Fixed this pass: only the opening frame owns a full screen at ≤860 px; short passages follow in flow. |
| 27 | No duplicated content listing | **Pass** | Fixed this pass: on phones the product rail is a compact scrolling index rather than a second full listing of the same eight areas. |
| 28 | Console is clean | **Pass** | 0 page errors and 0 console errors across 20 route/width loads and 30 axe runs. |
| 29 | Accessibility is not "later" | **Pass** | 30 axe runs (10 routes × 390/768/1440) with WCAG 2.2 AA tags: 0 violations of any impact. |
| 30 | Performance is honest, not just "it builds" | **Pass** | Lab, software WebGL: LCP 480/444 ms (home desktop/mobile), 456/432 ms (act); CLS 0.0059/0/0.008/0.0095; 0 long tasks during a 40-step down-and-up scroll. Two long tasks appear during load on the act route (718/790 ms) while the WebGL scene compiles — reported, not hidden. |

## Deliberate exceptions, restated

1. **Gradients (#5).** Two, both single-hue and low-opacity, used to place the
   object in light and to separate an opening frame from the page. Removing
   them makes the graphite surfaces band on 8-bit displays.
2. **Sticky, scrubbed chapters at `/w12/a` (#23).** The assignment asks for a
   cinematic five-chapter concept; the mechanism is one normalised progress
   value with a full static equivalent. It is not applied to any public route.
3. **The em dash (#13).** Kept where it carries a pause a full stop would
   flatten. It is a partial, not a pass.

   Public titles and prose were converted to `·` or a full stop this pass
   (`Product · Sornio`, "the care a maker gives an object that has to last").
   One string deliberately keeps its dash: the downloads form's confirmation,
   **"Recorded nowhere — preview only."** It reads as a single spoken clause,
   and it is covered by an inherited contract asserting that exact wording;
   rewriting copy to satisfy a style rule would have quietly broken a promise
   the test was protecting. The dash count is now 1 in public prose.

## What the audit cannot see

Contrast, rhythm, and whether a composition is *good* are judgements. The
screenshots in `artifacts/w12-5/` are the record for those, and §7 of
`docs/reviews/W12-5-DELIVERY.md` lists the places where I think the result is
still weaker than it should be.
