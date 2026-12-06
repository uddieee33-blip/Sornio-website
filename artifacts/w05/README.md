# W05 · The Dark Signature

A production-build candidate on `arena/21e99ab4-sornio-website`. This is an implementation and verification record, not a production launch claim.

## Git recovery and lineage

- Session starting checkout: `7f069836eac474123136602d20176aa7f0b71e3c` (`main`, a shallow/grafted initial commit in this clone).
- Verified recoverable W04 candidate: `6283933e7fdbede239590d13a976b7095ef984e0`, branch `arena/33e0e0f4-sornio-website`; W04 source `54b3f66f2976ae277693ef29979c29c8106e3656`.
- W04's history, assets, tests, product-media provenance, performance and QA evidence were merged into the current Arena branch without rewriting history. The active PR #1 remains open on `arena/2ab503ca-sornio-website` at `9c8bbb871da95e8e845160d6d6828817166d7aa6`; it was not changed.
- The supplied W04.1 SHA `a46304a4c7089c0a0f815d2855794e33962278e3` was absent from fetched local and remote branches and GitHub returned “No commit found” for it. It is not claimed as recovered.
- Source implementation commit: `a3dc761d0666fc6c3d8a25c0d4219436b4678962`; motion-path refinement and evidence source SHA: `ac9585f50d4582789ce0e1471d8b84534893f5f2`; evidence capture commit: `ed877b7f7a78f9af159207f6ce57e83d933ec2e2`; later documentation-only revisions are recorded in the branch history.
- Final W05 is draft PR [#2](https://github.com/uddieee33-blip/Sornio-website/pull/2) from `arena/21e99ab4-sornio-website` to `main`; it is not merged. PR #1 remains open on the original W03 branch.
- Exact-head GitHub Actions passed for `ed877b7f7a78f9af159207f6ce57e83d933ec2e2` (workflow run `47594942862`); Vercel and Vercel Preview Comments checks also passed. Preview: `https://jdc-3390-git-arena-21e99ab4-sornio-website-uddieee-chhabra.vercel.app`.
- Vercel's GitHub status/preview comment report deployment readiness. The connected Vercel deployment/project list returned no deployment records, so remote page content was not independently inspected; local captures are the inspected evidence.

## Implementation

- Re-art-directed the established original interface as a warm graphite / bone / muted copper dark-first system. Kept the temporary brand mark and provenance labels; no new official logo or fictional application screenshot is implied.
- Reframed the hero around “Small business, big numbers.” and clarified that Sornio is being built for independent retail.
- Added a dynamically imported Three.js hero assembly: three product/system layers, four connected operational blocks, a metallic central core and a copper orbit. Camera/projection, low-poly geometry, reduced device pixel ratio, pointer parallax, visibility/visibility-change suspension, reduced-motion static orientation, explicit GPU disposal and a CSS/static fallback keep the experience progressive. Core copy remains available if WebGL is disabled.
- Retained the original SVG operational assembly motion, conceptual retail illustrations, concept UI, responsive product selector and approved-product-media architecture.
- Added real company routes: `/product`, `/our-story`, `/downloads`, `/whats-new` and `/support`; native anchor navigation preserves browser back/forward. Vercel rewrites support direct route entry.
- Added an honest capabilities narrative and origin story grounded only in the supplied context. Windows is the first planned platform. All described workflows remain in development; no installer, store listing, support channel, testimonial or released application is claimed.
- Added a schema-versioned public release manifest. It reserves version/date/architecture/package/link/size/requirements/notes/SHA-256/publisher-status fields, but all artifact URLs are null and the disabled controls cannot download anything.
- Added new route, manifest, reduced-motion, WebGL-failure and multi-route accessibility tests. Browser execution uses pinned `@sparticuz/chromium` with software SwiftShader; no browser download is required.

## Evidence map

- `desktop/homepage.png`, `ipad/homepage.png`, `mobile/homepage.png`: actual local production-build Chromium captures at 1440×1000, 820×1180 and 390×844, device scale factor 1.
- `desktop/homepage-full.png`: actual full-page Chromium capture (sticky/scroll-linked content is one full-page capture, not a single user scroll state).
- `desktop/our-story`, `product-experience`, `download-center`, `whats-new`, `support`: dedicated route captures.
- `mobile/navigation-open.png`: open responsive navigation; `desktop/3d-static-fallback.png`: tested no-WebGL CSS fallback.
- `3d/hero-assembly-desktop.png` and `3d/reduced-motion-static-scene.png`: PNG readbacks of the actual Three.js canvas, not generated concept art.
- `desktop/motion-graphics-gathering.png` and `motion-graphics-assembled.png`: scroll-sequence states; `video/motion-demonstration.webm`: sampled viewport screenshots from the actual browser-rendered page, sequenced through Chromium MediaRecorder. It is not continuous native display capture.
- `before/`: unaltered W04 captures from the nearest prior dark-to-paper W04 implementation are compared with current W05 `after` captures.
- `accessibility/`: axe-core reports for the home viewports and each company route.
- `performance/performance.json`: three fresh Chromium contexts each for 1440×1000 desktop and 390×844 mobile emulation, raw assets, LCP/CLS observations, long tasks and narrow synthetic interaction timing.
- `evidence-manifest.json`: per-file viewport, local source revision, rendering environment and limitations.

### Performance observations (local only)

At source revision `ac9585f50d4582789ce0e1471d8b84534893f5f2`, the three fresh software-rendered Chromium runs recorded median observed LCP of **132 ms desktop** and **124 ms mobile emulation**, median CLS **0.0027 desktop** and **0.0000 mobile**, with **287,407 transferred bytes** for initial JS/CSS/fonts and the visible lazy-loaded scene chunk. These numbers are unthrottled loopback/sandbox observations, not expected network, Lighthouse, Safari or field results. The 3D chunk is **491,933 raw / 122,247 gzip bytes**; it is split from the main bundle but is loaded on the homepage. A synthetic single selector click was 32 ms median; this is not INP. Long-task observations are in the JSON. **60 fps was not measured**, nor was battery or physical-device behavior.

## Verification boundaries

- Automated suite: 18 Playwright tests pass, including 10 home responsive widths (1920, 1440, 1280, 1180, 1024, 820, 768, 430, 390, 320), route/history checks, keyboard navigation, 44 px touch controls, truthful no-download states, reduced motion, WebGL present/failure paths and automated axe checks on desktop, iPad/tablet and mobile routes.
- Axe reports currently contain no automated violations for the tested pages and sizes. This is not a claim of complete WCAG conformance; manual assistive-technology and expert review are still required.
- Performance measurements use software-rendered headless Chromium on an unthrottled loopback preview. They are not Lighthouse, field data, iOS/iPadOS Safari measurements or physical-device frame-rate/battery results. See the raw report and limitations.
- No physical Apple-device Safari or WebKit browser was available; viewport/device emulation is not Safari verification.
- No production deployment, data collection, analytics, payment or software distribution was initiated.

## W05 refinement — cinematic chapters, motion system, presentation frames

A refinement pass on top of the W05 candidate, developed on `arena/7db65ad5-sornio-website` (starting SHA `928e9535af74745c96c43dbdd111df5c1c512f1e`, the W05 candidate head, merged without rewriting history). The W05 candidate on `arena/21e99ab4-sornio-website` (draft PR #2) and PR #1 remain untouched; this branch supersedes PR #2 as the single authoritative candidate.

### Implemented

- **Centralized motion system** (`src/motion/`): easing/duration tokens mirrored as CSS custom properties, `usePrefersReducedMotion`, `useRevealObserver`, `useInView` and `useScrollProgress` hooks. `App.jsx` and `ClarityStory` now run on these hooks; scroll-linked work stays rAF-throttled, direct-DOM and fully cleaned up. Documented in `public/brand/motion-system.md`.
- **Hero opening sequence**: a staggered, sub-second entrance for the eyebrow, headline, supporting copy, edition line, stage and scroll cue. Reduced motion skips it entirely; content is never gated behind the animation.
- **Chapter 06 — “Clarity in every number.”** (`NumbersStory`): a cinematic transaction-flow motion graphic — one sample sale moves through bill, stock update, customer account and day close, with a travelling pulse, a stock-count crossfade and a counted day total. All figures are labelled fictional sample data; reduced motion shows the complete end state.
- **Chapter 07 — “Designed for Indian businesses.”** (`IndiaStory`): a conceptual GST tax-invoice card with GSTIN, CGST/SGST split and sample total, plus honest in-development commitments for GST workflows, UPI payments, credit/udhaar and Indian languages. No compliance outcome is claimed.
- **Closing**: now ends on the brand philosophy, “Set the standard.”
- **Navigation**: the sticky header gains a deeper scrolled state after 8 px of scroll (rAF-throttled); keyboard/Escape/focus behavior is unchanged.
- **Product presentation system**: `ProductMedia` slots now declare a `frame` (`window`, `device`, `plain`) so future approved R25 captures render inside window/device chrome without rebuilding chapters. Registry and guide updated (`src/data/productMedia.js`, `public/product/asset-guide.md`).
- **Performance**: `OrbitScene` now uses named Three.js imports (cleaner tree-shaking surface; the r180 single-module bundle size is unchanged at 491,933 raw / 122,247 gzip bytes and remains lazy-loaded on the homepage only).

### Evidence and verification

- New captures in this folder: `desktop/hero-opening.png`, `desktop/numbers-story.png`, `desktop/india-story.png`, `desktop/closing-standard.png`, `desktop/numbers-story-reduced-motion.png`, `mobile/hero-opening.png`, `mobile/numbers-story.png`, `mobile/india-story.png`, `ipad/numbers-story.png`; manifest in `refinement-evidence.json`.
- Browser suite: **23 Playwright tests pass** (18 carried over + 5 new: transaction-flow playback and reduced-motion end state, India/GST honesty language, header scroll state + hero sequence, product-media frame registry). Responsive checks still cover 1920, 1440, 1280, 1180, 1024, 820, 768, 430, 390 and 320 px.
- Performance (`performance/performance.json`, refreshed): three fresh software-rendered Chromium contexts each at 1440×1000 and 390×844 reported median observed LCP **180 ms desktop / 168 ms mobile**, median CLS **0.0005 / 0**, FCP ~170 ms, and ~291 KB transferred including the lazy 3D chunk. These remain unthrottled loopback observations — not Lighthouse, field, Safari or real-device results. A synthetic capability-selector click measured 32 ms (not INP); 60 fps, battery and physical-device behavior remain unverified.
- Axe reports remain violation-free for the tested pages and sizes; this is not a claim of complete WCAG conformance.
