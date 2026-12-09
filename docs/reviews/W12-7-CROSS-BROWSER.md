# Cross-browser qualification — W12.7

## What this report is

A statement of what was tested in which engine, what could not be tested, and
what that leaves unproven. The brief asked for Chromium + Firefox + WebKit
"where supported". **Firefox and WebKit are not supported in this sandbox.**

## Engines actually exercised

| Engine | Version | How | Engines of coverage | Verdict |
| --- | --- | --- | --- | --- |
| Chromium (headless shell) | bundled with `@sparticuz/chromium` (Chromium 138 lineage) | `scripts/run-browser-tests.mjs`, `scripts/capture-w12-7.mjs` | 117 tests, 72 render cells, 27 axe runs, 8 measurement widths | **Tested** |
| Chromium, WebGL via SwiftShader | same | `--enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader` | homepage sculpture, reduced-motion fallback | **Tested, software rasteriser** |
| Firefox | — | `npx playwright install firefox` | — | **Blocked** |
| WebKit (Safari lineage) | — | `npx playwright install webkit` | — | **Blocked** |
| Real Safari / iOS | — | — | — | **Not attempted** |
| Real Android Chrome | — | — | — | **Not attempted** |

### Why Firefox and WebKit are blocked

`npx playwright install firefox webkit` fails with `code=1`. The Playwright
browser CDN (`cdn.playwright.dev`, `playwright.azureedge.net`) is not on this
sandbox's allowlist, which covers `github.com`, `codeload.github.com`,
`api.github.com`, `registry.npmjs.org`, `pypi.org` and
`files.pythonhosted.org`. The npm packages install; the binaries do not.

This is not retried. it is not worked around, and no Chromium result is
presented as evidence for another engine.

## Features that are engine-sensitive and therefore unproven

These are the specific things a Firefox or Safari pass would tell us. Each one
is currently *believed* to be safe from documentation and from how the property
works, which is not the same as measured.

| Feature | Where | Risk | Chromium result |
| --- | --- | --- | --- |
| `text-wrap: balance` | `.lp-page-hero__title`, several headings | Firefox supports it from 121; Safari from 17.4. Older Safari ignores it and wraps normally — a visual difference, not a break. Not verifiable here. | Balanced |
| `aspect-ratio` + `object-fit: contain` | product plates, hero stage | Safari had historical bugs with `object-fit` inside `aspect-ratio` boxes. Plates are `contain` below 760 px so a bug shows as letterboxing, not cropping. | Correct |
| `:has()` | `.w11-model:has(canvas) .w11-model__poster` | Safari 15.4+/Firefox 121+. Unsupported engines keep the poster visible *behind* the canvas, which is a visual seam, not a blank screen. | Correct |
| `overflow: clip` | `.w11-home` | Safari 16+. Older Safari falls back to visible and the hero watermark's 1 080 px `S` would push a horizontal scrollbar. Firefox has supported it since 81. **This is the one risk worth naming**: a fallback declaration would remove it. | Clean |
| `backdrop-filter` | not used anywhere | n/a | 0 instances |
| WebGL / three.js | homepage sculpture, lazy, single context | Real GPUs differ from SwiftShader. Context-loss handling exists and was verified in Chromium. | Mounts, falls back, cleans up |
| `scroll-behavior: smooth` + `prefers-reduced-motion` | skip links, back-to-top | Safari respects the media query; behaviour under reduce was verified in Chromium only. | Correct |
| Static ES modules, `import.meta` | build output | All three engines support it. Build target is the default Vite target (baseline widely available). | Works |
| Self-hosted woff2 with `size-adjust` fallback faces | all type | `size-adjust` is Safari 17+. Below that, the fallback face has slightly different metrics — a small reflow, not a broken layout. | Correct |

## The `overflow: clip` question, specifically

`.w11-home` is `overflow: clip` so the 1 080 px decorative `S` cannot create a
horizontal scrollbar. If an engine ignores `overflow: clip`, the result is a page
that scrolls sideways on the homepage — the one failure the 72-cell capture
matrix would have caught in Chromium and cannot catch anywhere else.

Two ways to close this without a browser:

1. **Verify it by hand** in the device protocol below, on any Safari or Firefox.
2. **Add a belt-and-braces declaration.** `overflow-x: hidden; overflow: clip;`
   degrades to hidden rather than visible in engines that only know the former.
   This is cheap and safe, and is **recommended as the first item of the next
   pass**, in the engine that can actually verify it.

## What a real cross-browser pass would look like

`W12-7-DEVICE-PROTOCOL.md` contains the executable version. In short:

1. Check out the exact commit named there.
2. Open the authenticated Vercel preview (or a local `npm run preview`) in
   Chrome, Firefox and Safari.
3. Run the same 12 checks at 390 px and 1440 px: horizontal scroll, hero
   headline wrap, plate containment, sculpture mount, reduced motion, drawer,
   transaction step switching, ledger labels, focus ring visibility, legal
   register collapse, print, and back-to-top.
4. Record pass/fail per engine in the table in that document.

Until someone does that, the honest status is: **one engine, software
rendering, no device.**
