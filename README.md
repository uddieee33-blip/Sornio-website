# Sornio — official website

A responsive company-and-product experience for Sornio, a Windows-first, offline-first retail operating system **in development**. The site uses React, JSX and Vite, with self-hosted DM Sans and Manrope variable fonts; the running page makes no third-party font or analytics request.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run test:browser
npm run evidence:w08
npm run measure:production
```

`npm run test:browser` starts the Vite production preview on port 4173 and checks responsive layouts, company routes, product/industry selectors, keyboard/Escape behavior, reduced motion, download availability, WebGL fallback, the GSAP/Lenis motion stack, and axe-core accessibility. Tests use a pinned, bundled headless Chromium so a separate browser download is not needed. `npm run evidence:w08` captures current W08 viewport, route, chapter, reduced-motion, WebGL-fallback and motion evidence under `artifacts/w08/`; `npm run evidence:w05` and `npm run evidence` remain the historic capture flows. `npm run measure:production` writes bundle sizes and local Chromium observations to `artifacts/w08/performance/performance.json` when `EVIDENCE_DIR` is set accordingly. Optional `CHROMIUM_EXECUTABLE_PATH`, `CHROMIUM_ARGS`, `BASE_URL` and `EVIDENCE_DIR` environment variables support custom browser, preview and evidence setups.

The motion stack is the coordinated **Lenis + GSAP ScrollTrigger + Three.js** system documented in `public/brand/motion-system.md`: Lenis smooths capable desktops and shares one GSAP ticker with ScrollTrigger, GSAP owns masked reveals/parallax/hero depth, and Three.js owns the hero's image-based-lit spatial study with adaptive resolution.

`.github/workflows/website-checks.yml` runs lint, production build and browser/accessibility checks on pull requests and pushes to the website branches. `vercel.json` retains the Vite static build configuration for branch previews.

## Content and brand integrity

- The Sornio logo is not approved. The site retains a clearly documented **temporary wordmark** exploration; the preview favicon is also marked temporary. See `public/brand/asset-guide.md` before replacing either with founder-approved artwork.
- The workspace, device frames, figures, sample products, business scenes and UI are **original conceptual illustrations with fictional sample data**—not application screenshots, customers, endorsements or released software. Replacement notes live in `public/product/asset-guide.md`.
- Windows is the first planned commercial platform. Android, iPhone, iPad and macOS are future possibilities only. No installer, price or available download is offered.
- Product confidence principles and capabilities remain explicitly in development; there is no public support channel yet.
- The pre-launch interest form is a local-only demonstration. Submission sends and stores nothing; its confirmation states this plainly. No analytics are installed.

## W03 visual QA evidence

The production preview was rendered and inspected at desktop, iPad landscape/portrait, mobile and small-mobile sizes. The screenshots below are captured from a real headless Chromium session—not mockups:

- `artifacts/w03/desktop-1440.png`, `ipad-landscape-1180.png`, `ipad-portrait-820.png`, `mobile-390.png`, `small-mobile-320.png` — opening view at five deliberate compositions (the full page is approximately 8.2–9.0k px tall, depending on viewport).
- `artifacts/w03/desktop-complexity-mid-motion.png` — mid-transition operational-clarity story.
- `artifacts/w03/desktop-product.png`, `desktop-industries.png`, `desktop-confidence.png`, `desktop-platforms.png`, `desktop-closing.png` — chapter-level desktop inspection.
- `artifacts/w03/ipad-portrait-platforms.png`, `mobile-product.png`, `mobile-platforms.png` — focused responsive composition checks.
- `artifacts/w03/performance.json` — three fresh-context local production-preview measurements and source asset byte counts.

The browser suite passes **10 tests**. Layout bounds were checked at 1920, 1440, 1280, 1180, 1024, 820, 768, 430, 390 and 320 CSS-pixel widths. axe-core reported zero WCAG 2.1 A/AA and best-practice violations at desktop, iPad portrait and mobile sizes. Tests also cover keyboard-visible focus, Escape close/return focus, all same-page targets, a mid-scroll assembly state, no-download/future-platform language and a pre-launch form submission with no network request.

## Bundle and local performance measurements

Against the historical W02 production build, W03 is approximately **7.3 KB higher in combined JavaScript/CSS gzip size**, while the self-hosted font files are approximately **65 KB smaller** because only the Latin subsets are shipped. For the final W03 build, Vite reported JavaScript **264.90 KB / 81.05 KB gzip**, CSS **51.89 KB / 12.27 KB gzip**, HTML **1.01 KB / 0.46 KB gzip**, plus two self-hosted WOFF2 files totaling **61.77 KB**. The Vite-reported JavaScript + CSS gzip total is **93.32 KB** (W02: **86.02 KB**); JavaScript is about **6.70 KB gzip larger** and CSS about **0.60 KB gzip larger**. Raw/gzip byte details from the production `dist` output are in `performance.json`.

Three fresh Chromium contexts against the local production preview reported median DOMContentLoaded **40 ms**, load **40 ms**, first contentful paint **160 ms**, and observed largest-contentful paint **160 ms**, with **0.0047 CLS** before scrolling and about **155.4 KB** of transferred JS/CSS/font resources. These are synthetic sandbox/loopback measurements—not Lighthouse scores, production-network measurements or real-user performance guarantees. The recorded W02 reference was a single local loopback measurement of 46 ms DOMContentLoaded/load, so timing comparisons are indicative only.

W02 before-screenshots remain in `artifacts/qa/`; W03 screenshots are retained separately in `artifacts/w03/`.

## W04 quiet-power refinement

W04 continues the W03 seven-chapter experience rather than replacing it. The opening now carries the established tagline of that era — a retired phrase, not reproduced here per the brand rules in `public/brand/visual-system.md` — with more literal in-development product framing; the warm paper / graphite / burnt-clay identity and original orbit motif remain. Scroll-linked assembly now fully cleans up on live reduced-motion changes and avoids work in the compact mobile composition. Mobile touch targets are refined, including the footer links. See `public/brand/visual-system.md` for the provisional working direction and `public/product/asset-guide.md` plus `src/data/productMedia.js` / `src/components/ProductMedia.jsx` for the approved-capture replacement slots.

W04 screenshots, chapter evidence, reduced-motion captures, motion recording, axe report and fresh desktop/mobile local performance runs are in `artifacts/w04/`. The W04 evidence report documents the baseline comparison, measurement conditions and known Safari/WebKit limitations. To capture without replacing the historical W03 artifacts, set `EVIDENCE_DIR=artifacts/w04/after` when running `node scripts/capture-evidence.mjs`; `CAPTURE_FULL_PAGE=1`, `CAPTURE_REDUCED_MOTION=1`, and `CAPTURE_MOTION_VIDEO=1` opt into extended captures. Set `EVIDENCE_DIR=artifacts/w04/performance` for `node scripts/measure-production.mjs`. The current browser suite has 11 tests, including WCAG 2.2 A/AA axe tags and a saved `artifacts/w04/accessibility/axe-report.json`; automated checks are not a substitute for a full manual accessibility audit.

## W05 — The Dark Signature

W05 is the current development candidate on `arena/21e99ab4-sornio-website`, with source commits `a3dc761d0666fc6c3d8a25c0d4219436b4678962` and motion-path refinement `ac9585f50d4582789ce0e1471d8b84534893f5f2`; subsequent evidence and documentation commits remain in branch history. It continues the recovered W04 candidate `6283933e7fdbede239590d13a976b7095ef984e0` without rewriting history. The earlier W04.1 SHA supplied for recovery was not present in remote refs and GitHub returned no commit for it. Original PR #1 remains open and untouched on its W03 branch; the W05 candidate is the new draft [PR #2](https://github.com/uddieee33-blip/Sornio-website/pull/2).

W05 introduces the warm graphite / bone / copper dark signature, a progressive Three.js assembly, five company routes, the founder-origin narrative, an honest product-in-development presentation and a versioned pre-release download manifest with no active artifacts. See [`artifacts/w05/README.md`](artifacts/w05/README.md) for the implementation, screenshots, before/after comparisons, sampled motion clip, accessibility/performance evidence and explicit browser/deployment limitations. The W05 draft preview is [`https://jdc-3390-git-arena-21e99ab4-sornio-website-uddieee-chhabra.vercel.app`](https://jdc-3390-git-arena-21e99ab4-sornio-website-uddieee-chhabra.vercel.app); Vercel reports the deployment check successful, but the connected Vercel project/deployment API returned no listable deployment record, so the remote page contents were not independently inspected. No production release or merge to `main` has been made.

## W05 refinement — cinematic chapters and motion system

The refinement pass on `arena/7db65ad5-sornio-website` (starting from the W05 candidate head `928e953`) adds a centralized motion system (`src/motion/`, documented in `public/brand/motion-system.md`), a staggered hero opening sequence, two new storytelling chapters — “Clarity in every number.” with a transaction-flow motion graphic, and “Designed for Indian businesses.” with an honest GST concept — a scroll-aware header, the closing line of that era (a retired internal phrase, not reproduced here per the brand rules), and window/device presentation frames for future approved product captures (`src/components/ProductMedia.jsx`). The browser suite now has 23 tests; new screenshots and refreshed performance data are in `artifacts/w05/` (see the refinement section of its README and `refinement-evidence.json`). This branch supersedes draft PR #2 as the single authoritative candidate; PR #1 and PR #2 remain open on their original branches and were not rewritten.

## W08 — Signature digital experience and premium art direction

W08 continues the single authoritative lineage recovered from the W05 refinement candidate (`fd378e5`), fast-forwarded onto this session branch. The previously unpublished W06 candidate `00a5f7e9…` is **not present in any remote ref or local object** and could not be recovered; no W06 or W07 commits exist in the repository, so W05 refinement remains the latest recoverable implementation and W08 is built directly on it.

W08 introduces the mandated coordinated motion stack and a premium spatial hero, without replacing the established dark signature or its honest in-development content:

- **Lenis + GSAP ScrollTrigger** (`src/motion/scroll.js`, `src/motion/choreography.js`): Lenis smooths only capable, pointer-fine, non-touch desktops and bridges to GSAP's ticker; ScrollTrigger drives once-only masked heading reveals, layered parallax, the hero depth response and chapter markers. `revealAll()` and the reduced-motion path guarantee a complete readable page without animation.
- **Three.js hero study** (`src/components/OrbitScene.jsx`): a stepped graphite-and-copper monolith on a reflective floor, lit by a baked PMREM room environment, with scroll-linked camera dolly, pointer parallax, software-renderer detection, frame-time adaptive resolution, offscreen/document-hidden suspension, full GPU disposal and the existing static orbital fallback.
- **Typography** (`src/styles.css`): the editorial serif counterpoint is now the licensed, self-hosted **Fraunces Variable** (optical-sizing + weight axes, normal and italic), replacing the system-serif fallback on platforms without Iowan/Baskerville. DM Sans Variable and Manrope Variable remain the body and display voices.
- **Craft audit**: decorative sparkle icons were removed in favour of the brand mark; masked reveals, parallax and the hero entrance are once-only and never gate content.

The browser suite now has **28 tests** (5 new: motion-stack capability gating, Lenis programmatic-scroll safety, masked heading reveal, adaptive 3D quality, reduced-motion heading completeness). Production build, lint and the full browser/accessibility suite pass. See [`artifacts/w08/README.md`](artifacts/w08/README.md) for the reference-site inspection findings, design-intelligence execution, accepted/rejected recommendations, performance and accessibility evidence, and the remaining limitations.

## W09 — Creative direction reset (review candidate)

W09 responds to the founder's rejection of the W08 art direction on a physical device. It does
**not** replace the homepage. Instead it delivers three genuinely distinct, browser-rendered
homepage directions on isolated routes — `/w09`, `/w09/a`, `/w09/b`, `/w09/c` — each with a
desktop hero, a mobile hero, working navigation, a substantial product presentation, a
section transition, a typography system, a palette and a stated motion direction.

The lineage is continued rather than restarted: this branch was fast-forwarded onto the W08
candidate `04e621a1` (PR #4) after verifying that the branch point `7f06983` is its ancestor.
The W08 branch and PR are preserved unchanged.

Shared groundwork in `src/w09/`:

- `product.js` — the verified product surface, transcribed from the real Sornio application
  (`lib/models/billing.ts`, `components/billing/invoice-composer.tsx`,
  `packages/local-store/src/billing.rs`, `app/(console)/dashboard/page.tsx`) with the source
  file named beside each block, including the money arithmetic. Every concept renders from
  this one model, so the comparison is art direction, not content.
- `foundations.css` — the type system. Schibsted Grotesk (display), Instrument Sans (text),
  Archivo (numerals), IBM Plex Mono (labels), Newsreader (editorial, Concept C only). No
  Inter, Geist or Space Grotesk anywhere. Nothing below 12.5px is permitted.
- `chrome.jsx` — one navigation, footer and reveal behaviour shared by all three, so the
  comparison is about design and not about which prototype happens to work.

Claims that the product cannot support were removed after reading its own engineering docs:
full offline operation, GST tax invoicing and cash-plus-credit split payments are all stated
as not implemented. `artifacts/w09/README.md` records the recommended direction, the
reference-study limitation (this sandbox permits no browser egress, so apple.com and
softpeo.com could not be photographed), the verification results and the remaining gaps,
including the absence of physical-device and Safari testing.

The Vercel preview for this branch builds and deploys successfully, but it is protected by
Vercel SSO: an unauthenticated request for `/w09/a` returns the Vercel login page, so the
deployed page contents could not be inspected from the development environment. All
screenshots and recordings were captured from the identical local production build.
