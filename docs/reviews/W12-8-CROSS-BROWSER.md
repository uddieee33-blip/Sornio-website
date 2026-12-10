# Cross-browser qualification — W12.8

Supersedes the *status* half of `W12-7-CROSS-BROWSER.md`. The analysis in that
document — which engine-sensitive features exist and what would break if an
engine ignored one — still stands and is not repeated here.

## What changed

W12.7 ended with the honest note: **one engine, software rendering, no device.**
Every one of the 117 browser tests, the 72 render cells, the 27 axe runs and the
height matrix ran on Chromium under SwiftShader. The report named the specific
properties a second engine could plausibly break (`text-wrap: balance`,
`overflow: clip`, `:has()`, `aspect-ratio` + `object-fit`, `size-adjust`).

Those are now measured on Firefox and WebKit, in CI, on Linux, at the exact
commit under review. They are **not** measured on a physical device, on iOS
Safari, or on a real GPU, and nothing below claims otherwise.

## The job

`.github/workflows/website-checks.yml` gained a `cross-browser` job:

| | |
| --- | --- |
| Matrix | `firefox`, `webkit` — two jobs, `fail-fast: false` |
| Runner | `ubuntu-latest`, Node 22 |
| Browsers | `npx playwright install --with-deps <browser>` |
| Build | `npm run build` |
| Run | `node scripts/run-cross-browser-tests.mjs --project=<browser>` |

It is a separate job rather than a matrix on `verify` deliberately: a
Firefox-only layout difference should read as a *finding*, not as a broken build
that blocks the merge.

`tests/cross-browser.spec.js` holds four contracts. The file is deliberately
small — it is not a re-run of 117 Chromium contracts, several of which assert
things only Chromium-on-SwiftShader can do (a live WebGL sculpture, a frame
budget):

1. **Every route loads, paints its `h1` and stays inside the viewport** at
   390 px and 1440 px, for all nine routes.
2. **A scripted full scroll of the home page** raises no console error, no page
   error and no failed request.
3. **`prefers-reduced-motion`** leaves nothing stuck at opacity 0.
4. **The identity renders as vector** with a real box.

### The overflow check had to be written twice

The first version compared each element's `getBoundingClientRect()` against the
viewport and failed immediately on `/` at 390 px, naming `IMG`, `lp-flow-pill`
and `lp-mono` children. Rewriting it to trust `scrollWidth` instead would have
passed — and would also have passed for a genuinely broken layout, because
`.w11-home` sets `overflow-x: hidden` on purpose for height determinism.

The version that ships walks the ancestor chain: an element outside the box is
only a defect if **no** ancestor clips or scrolls. That separates the home
shell's deliberate clip and the product plate's clipped pill track from a real
overflow, and it is the version whose green result can be trusted.

## Result

Run **48550875350**, `pull_request`, head **`4a7b1fe`**:

| Job | Result | Wall time |
| --- | --- | --- |
| Cross-browser checks (firefox) | **success** | 42 s |
| Cross-browser checks (webkit) | **success** | 69 s |
| Lint, build, browser and accessibility checks | see `W12-8-DELIVERY.md` | — |

Run **48550864764** is the same commit pushed; identical results.

Green on Firefox and WebKit for: all nine routes loading and painting, no
overflow at 390/1440 (by the ancestor-aware test), zero console errors and zero
failed requests during a full home-page scroll, reduced motion honoured, and
the identity rendering.

## What this does and does not prove

| Claim | Status |
| --- | --- |
| The site loads and paints on Gecko and WebKit | **Measured**, Linux CI |
| No horizontal overflow on those engines at two widths | **Measured** |
| `overflow: clip` degrades as intended | **Covered** — the home page is one of the nine routes, and the CI run at 1440 would have reported overflow if an engine had fallen back to `visible` |
| `text-wrap: balance`, `:has()`, `aspect-ratio` behaviour | **Not asserted.** An engine that ignores them wraps differently, which the checks above do not fail on. Chromium remains the only engine where typographic wrapping was judged. |
| Real Safari, iOS Safari | **Not tested.** WebKit is the engine, not the browser build; Safari ships a different version with vendor differences. |
| Real Android Chrome | **Not tested.** |
| A real GPU | **Not tested.** CI has no GPU; WebGL is exercised in Chromium under SwiftShader only. |
| Touch and physical device behaviour | **Not tested.** `W12-7-DEVICE-PROTOCOL.md` is still the executable script for that. |

## A note on reading CI failures

Actions logs are served from storage this sandbox cannot reach, so a failing
cross-browser job was, for a while, a red X with no readable reason. The job now
posts its `error-context.md` to the pull request on failure
(`Explain the failure on the pull request`), which is a channel that can actually
be read and answered in the following commit. The first two runs of the job
failed this way, before the `PW_CROSS_BROWSER` gating in `playwright.config.js`
was added — the ordinary `npm run test:browser` had begun selecting the Firefox
and WebKit projects, which cannot launch the pinned SwiftShader Chromium.

## Reproduce

```sh
npx playwright install --with-deps firefox webkit
npm run build
node scripts/run-cross-browser-tests.mjs --project=firefox
node scripts/run-cross-browser-tests.mjs --project=webkit
```
