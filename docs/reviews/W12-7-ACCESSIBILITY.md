# Accessibility report — W12.7

## What was run

| Sweep | Scope | Tag set | Result |
| --- | --- | --- | --- |
| Route sweep | 9 routes × 3 widths (390, 768, 1440) | `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` | **27 runs, 0 violations of any impact** |
| Post-scroll sweep | `/`, `/product`, `/reliability` after a full scroll walk | same | **0 violations** |
| Suite-embedded axe | route openings and evidence, phone + desktop | same | passing |
| Contrast after a scroll | computed-ratio test on two known-below-fold elements | — | passing |
| Reduced motion | `/`, `/product`, `/reliability` | — | 0 canvases, full content |
| Keyboard | skip link → nav → content → footer; transaction steps; product contents list; drawer Escape | — | passing |

Reproduce the main sweep with `npm run test:browser` (tests 108 and 116) or by
hand:

```sh
npm run preview -- --port 4173 &
node -e "(see docs/reviews/W12-7-DELIVERY.md §10)"
```

## Two failures this pass found, and how

Both were **below the fold**, which is why W12.6's 0-violation result was true
and misleading at the same time: axe watches the rendered page, and a page read
once at scroll position 0 does not include what is further down.

### 1. Cream ledger numerals — 4.38:1

`.w11-scope__index` was `#6d6458` with a source comment reading "Warm mid-grey on
the cream field: 4.6:1". Against the row tint axe samples (`#e2dcd1`) it is
**4.38:1** at 12 px — a real AA failure on three numerals.

Now `#665d51`: **4.74:1** on the row tint, **5.01:1** on the page field.

The lesson is not "fix the colour". It is that **a contrast ratio written in a
comment is a claim, and claims decay**: the tint under it had changed since the
comment was written and nothing recomputed it.

### 2. Capture plate title bar — 4.48:1

`.w11-plate` entered with `gsap.fromTo(..., { opacity: 0.72 }, { opacity: 1 })`.
Until a reader scrolled to it, the whole plate — including the title bar naming
the screen it shows — was rendered at 72 % opacity. `#b3aea4` at 72 % on
`#191715` composites to **4.48:1**. Just under the threshold, for the entire
time the reader was approaching it.

The most evidential element on the homepage was its dimmest element. The
entrance is now a 26 px rise with no opacity, and a test asserts both that the
plate's computed opacity is 1 while below the fold and that the composited
ratio clears 4.5:1.

**The general rule this produced:** an entrance animation that starts from
reduced opacity is a temporary contrast failure for as long as it is unplayed.
`docs/reviews/W12-7-AUDIT.md` #29 now says so.

## The 27-run sweep, in detail

| Route | 390 | 768 | 1440 |
| --- | --- | --- | --- |
| `/` | 0 | 0 | 0 |
| `/product` | 0 | 0 | 0 |
| `/reliability` | 0 | 0 | 0 |
| `/about` | 0 | 0 | 0 |
| `/support` | 0 | 0 | 0 |
| `/whats-new` | 0 | 0 | 0 |
| `/downloads` | 0 | 0 | 0 |
| `/privacy` | 0 | 0 | 0 |
| `/terms` | 0 | 0 | 0 |

"0" here means zero violations at *any* impact level, not only serious.

## Structural guarantees that tests now pin

| Contract | Test |
| --- | --- |
| Every route's legal content carries a numbered clause rail and keeps its honesty commitments | `the legal routes read as part of the site…`, `…verbatim in substance` |
| The evidence ledger never abbreviates a tier label at 320/390/768/900 | `the evidence ledger never abbreviates the evidence` |
| Page titles keep their second sentence clear of the first at 320 px | `the page title keeps its second sentence clear of the first` |
| Small below-the-fold type clears AA against its real background | `small type below the fold clears AA…` |
| No route has an AA failure after a full scroll | `every route holds AA contrast after a full scroll…` |
| Rasterised assets match their masters | `rasterised identity assets still match their masters` |
| Sculpture posters match the current geometry | `the sculpture posters were rendered from the current geometry` |

## Known limitations

1. **Automated checks only.** axe finds contrast, names, roles, landmarks and
   some structure. It does not find confusing copy, a table that is technically
   accessible but hard to read, or a focus order that makes sense yet feels
   wrong. No assistive-technology session has been run — no NVDA, no JAWS, no
   VoiceOver, no TalkBack.
2. **One engine.** Chromium with SwiftShader. Firefox and WebKit screen-reader
   pairings differ; see `W12-7-CROSS-BROWSER.md`.
3. **No zoom testing beyond text scaling.** 200 % browser zoom was not measured;
   the layout is fluid from 320 px up, which is the closest proxy available here.
4. **No print stylesheet audit** this pass.
5. **Reduced motion was checked, not judged.** 0 canvases and a poster is the
   contract; whether the poster communicates as much as the sculpture is a
   visual question.
