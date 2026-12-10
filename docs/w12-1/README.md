# W12.1 — Sculptural Precision, prototype under review

## Continuity

`67193341753f72b2f23d1dfcabcd5cad6a7e0972` is the recovered W12 commit and its direct parent is W11.1 `7489b9b24d001d09501bf081fd89c299a8645ac9`. `/w12/a` now hosts the refinement; the flagship `/` and existing product, legal and support routes remain W11. Direction B and C review routes are retained for link compatibility pending a deliberate route-retirement decision. No existing production logo is replaced. This branch is not founder approval of the final brand.

## Art direction and system

Dark carbon `#111110`; warm text `#f0eee8`; quiet secondary text `#b8b6af`; translucent line `#ffffff30`. Instrument Sans supports the core hierarchy; Newsreader is used as a restrained editorial counterpoint. Desktop uses approximately 6vw side insets and a left copy/right sculpture split. Mobile stacks copy over the sculpture and uses 22px insets. The second chapter is intentionally short. The mark is built from slanted planes; source and proposed uses are documented in `public/brand/w12-1/README.md`.

The scene extrudes three bevelled custom quadrilaterals along a common axis; rough metallic surfaces and a generated environment provide lighting. It is a functional prototype, not a finished distinctive material study. The procedural environment is deliberately free of external textures. GSAP handles a short arrival and a single section reveal; scroll changes the scene angle. There is no scroll pinning. Reduced motion removes those transitions and keeps a static scene. An SVG fallback remains present when WebGL fails, and resources, observers, event listeners and generated textures are disposed on unmount. Rendering is scheduled on changes instead of looping while idle.

## Evidence and limits

Browser screenshots at 320, 390, 430, 768, 1024, 1440 and 1920 CSS pixels were captured using headless Chromium with software WebGL, reduced motion, and no network throttling. Their initial material/exposure is from the first environment-map pass; `final-refined-desktop.png` is the later exposure pass. The 16-frame `scroll-study.mp4` is a sampled, scripted scroll sequence assembled from browser frames, not a real-time screen recording or frame-rate measurement. `logo-review.png` shows candidate geometry and scale. The earlier W12 reference is `artifacts/w12/a-desktop.png`.

Axe checks at 390 and 1440 reported zero automated violations. All seven viewport runs reported no horizontal overflow and no page errors; this is not full manual accessibility certification. Forced WebGL failure left the SVG visible; keyboard Tab reached the skip link. Dynamic disposal and context restoration have not been independently profiled. Capture timing includes a fixed wait and software rendering: it is not a performance benchmark. The production build's lazy Three.js chunk is approximately 511 kB minified / 129 kB gzip and triggers Vite's large chunk warning. Device performance and actual animation smoothness require real hardware testing.

The sculpture currently reads as three simple slabs rather than a distinctive brand-owned form. The outlined DejaVu Sans wordmark is not exclusive custom lettering, and the marks need kerning, trademark checks, independent optical review and genuine icon-size testing before approval. The creative acceptance gate is therefore **not met**.

## Recovery if GitHub publishing is blocked

An incremental Git bundle can be created from this branch with:

```sh
git bundle create Sornio-W12.1-incremental.bundle 7489b9b24d001d09501bf081fd89c299a8645ac9..codex/w12-1-sculptural-precision
git bundle verify Sornio-W12.1-incremental.bundle
```

In a clone that contains the W11.1 baseline:

```sh
git fetch /path/to/Sornio-W12.1-incremental.bundle refs/heads/codex/w12-1-sculptural-precision:refs/heads/codex/w12-1-sculptural-precision
git switch codex/w12-1-sculptural-precision
git log --oneline -3
```

Push only to an isolated branch using an already authenticated Git client; open a draft pull request and verify the preview commit. Never merge or deploy to production as part of recovery.

## Regression execution

The first full browser run on this branch had 55 passing and 8 failing of 63. All eight failed against old public-tagline assertions inherited from W12. The run also revealed the internal motto still split across the W11 homepage markup; it was corrected. Assertions were updated to check the new tagline, retain the previous visibility/reduced-motion checks, and explicitly reject the retired phrases on the homepage. The 10 affected and new tests were rerun: 7 passed, while three tests initially matched both an H1 and H2; narrowing those three locators to the original H2 made their subsequent rerun pass 3/3. A second complete 63-test run was not performed. Build and lint passed after the branding changes. No tests were removed.
