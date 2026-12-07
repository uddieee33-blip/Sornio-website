# W11.1 continuation — review notes

Starting branch/PR SHA: `5615074ad548a8feebfca417938335a6fff91714`. This is a further draft, not a founder-approved final design.

## Creative studies

Three new browser-rendered studies are at `/w11/study/a`, `/w11/study/b`, `/w11/study/c`; desktop and mobile captures are in `artifacts/w11-1/study-*`. A explores an abstract architectural stack, B uses a cinematic real interface and serif typography, C uses oversized editorial type on a light field. Based on local screenshots, B is the most product-specific and credible while retaining a dark context; the existing homepage already uses B's product-led perspective and editorial contrast. A's register idea informed the new model. C has a strong typographic voice but its light field and headline dominance are less suited to the brief's dark immersive direction. This is a provisional design judgment, not founder approval.

## Work and inspection

- Built a new lazy Three.js layered register with metallic plates, four aligned rails and engraved bars. Its scroll progress rotates the group and separates plates. A static CSS alternative remains for reduced motion or unavailable WebGL; the renderer limits DPR, suspends offscreen and cleans up. Local screenshots: `artifacts/w11-1/model-1440.png` and `model-390.png`. The first screenshot showed a small object; the camera was brought closer and recaptured. This is an original programmatic model, but material detail and cinematic finish still need further art direction.
- Added a three-state focus presentation with real counter, stock and finance captures. Scroll selects states on desktop; explicit buttons provide a mobile/reduced-motion alternative. Captures crossfade and zoom; the preview-data disclosure remains visible. Screenshots: `focus-1440.png` and `focus-390.png`. The first version swapped images abruptly; the second uses layered transitions.
- Continued using the inherited six-step illustrative transaction. Desktop and mobile interaction tests pass; no live transaction is processed. Its narrative order remains stock before payment and has not been comprehensively re-choreographed to the requested order.
- Rechecked mobile layout and focus panel at 390px and captured the eight requested viewport widths in `artifacts/w11-1/viewports/`. The 3D fallback, responsive behavior and axe were checked. These are useful targeted inspection/refinement cycles, **not** three fully documented substantive visual passes across every chapter and transition.
- W10/W11 side-by-side images: `artifacts/w11-1/comparison-desktop.png` and `comparison-mobile.png` (left W10, right W11). Local screenshot evidence, not deployed evidence.

## Verification and limits

- Build and lint pass. The new lazy model bundle is about 486 kB minified, 122 kB gzip. No separate TypeScript project exists.
- 15 W11 tests pass, including one focused structural/interaction check per requested effect, carousel keyboard, reduced motion/fallback and rapid reverse scrolling. These tests are deliberately narrow; they do not certify all transitions, motion quality, touch gestures or memory behavior.
- Existing W10 product showcase, transaction flow, all routes, responsive overflow and axe tests: five passed on W11. Full W11 suite was not rerun this continuation; the four historical-hero assertions remain incompatible with W11.
- The W10 SHA was separately exported and built, retaining its original tests: its four displaced hero/disclaimer tests passed. The historical run had 10 passes and one route-test timeout. Thus the removed receipt and hero-specific telemetry are historical visual/implementation expectations; the live product/route behaviors were separately checked on W11. No tests were deleted.
- Local headless Chromium width/overflow checks: 320, 375, 390, 430, 768, 1024, 1440, 1920 all had no horizontal overflow or page errors. A previous unthrottled initial-load lab measurement is in `artifacts/w11/performance.json`; it predates this continuation, so it is not evidence of current performance. INP, production field data and updated Lighthouse audits remain unmeasured.
- The ten effects now have initial implementations and basic checks, but they are not fully qualified. The sticky heading, line reveal, sideways track, perspective zoom, arc, stack and reused demo need deeper visual/interaction assessment; individual motion screenshots, a scroll recording and complete three-pass visual qualification remain incomplete. JavaScript-off rendering is also not solved.
- Vercel connector: personal project list returned empty; team listing failed with access denied. No project was created or deployment attempted, and no deployed desktop/mobile inspection was possible. The user needs to review Vercel token permissions/team scope or identify an accessible existing project.

UI/UX Pro Max follow-up searches for focus frames and Three.js performance are appended to `docs/w11/design-search.txt`. The carousel timer recommendation was not adopted because this experience is driven by scroll or explicit controls; the advice to avoid per-frame geometry allocation and dispose resources was applied. The installed frontend-design and webapp-testing instructions remain documented in `implementation-report.md`.
