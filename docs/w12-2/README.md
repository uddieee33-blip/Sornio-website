# W12.2 — Sculptural Precision, creative refinement

## Continuity

W12.2 builds directly on the recovered W12.1 head `30c4c25db1937b38be3e128217f849a1bfd0f9d0`. That commit was restored from the founder-supplied incremental bundle (SHA-256 `244f8876397edb437efc29d0a24f9347f065bef451c781254b02e471129271d0`, prerequisite W11.1 `7489b9b24d001d09501bf081fd89c299a8645ac9`) after it proved unavailable from GitHub. The history is not rebased or squashed: W11.1 → `6719334` W12 foundation → `2b15e47` sculptural prototype → `30c4c25` W12.1 → W12.2.

Scope is unchanged. `/w12/a` (Direction A, founder-selected) hosts the work. The flagship `/` plus the product, legal and support routes stay on W11. The Direction B/C review routes remain for link compatibility. No production logo is replaced, and this branch is **not** founder approval of the final brand.

## What changed

**Sculpture.** W12.1's three straight extruded slabs have been replaced. The new form has three tapered, gently curved fins arranged around a brass axis, with a tilted brass ring and a procedural contact shadow. The fins use three distinct materials (steel, graphite and a cream/brass panel) to give a clear value structure against the carbon ground. Lighting comes from `RoomEnvironment` plus a key and fill light. There are no external textures or models.

**Motion.** GSAP handles four effects: the copy and sculpture arrival, a scrubbed hero-copy parallax, the chapter reveal, and an engraving scrub. Scroll position drives the sculpture's pose (rotation, fin spread, camera drift), and there is no scroll pinning. Pose smoothing is time-based, so the motion feels the same at 30, 60 and 120 Hz, and `dt` is clamped so a resumed tab eases back instead of jumping. The render loop pauses when the sculpture is off-screen or the tab is hidden.

**Static scene.** The inline SVG is traced from the WebGL rest pose at desktop size. The crossfade from SVG to the live scene therefore resolves the same object rather than swapping compositions. This same SVG is the complete experience for reduced-motion visitors, who never download Three.js, and it is the fallback if WebGL fails or the context is lost.

**Layout.** The dark layout, typography and responsive composition have been refined, with visible focus states and reduced-motion rules. The decorative engraving only appears on desktop. In the single-column mobile chapter it would sit behind the specification list.

**Identity candidates.** The header mark, symbol, lockup, app-icon and favicon candidates in `public/brand/w12-1/` now use the refined tri-plane geometry. The superseded `public/brand/w12/symbol-proposal.svg` has been removed. All of these remain provisional (see that folder's README).

### Defects found and fixed during validation

1. **Sculpture collapsed during arrival.** The arrival transform was applied to a zero-size wrapper `<div>`. A transformed element becomes the containing block for absolutely positioned children, so the sculpture (and the WebGL canvas or SVG fallback) measured 0×0 for the whole ~1.35 s arrival, then popped into place. The animation now targets the sculpture host directly. `tests/w12-2.spec.js` now asserts that the fallback has real dimensions during the arrival. Playwright's `toBeVisible` ignores opacity and size-from-transform, which is how this had slipped past. The new assertion was confirmed to fail with the old wrapper and pass with the fix.
2. **Frame-rate-dependent smoothing.** A fixed per-frame lerp caught up slowly at low frame rates and twice as fast on 120 Hz displays. It was replaced with exponential smoothing (time constant ≈190 ms, matching the old feel at 60 Hz).
3. **Off-model fallback.** See "Static scene" above.
4. **Mobile engraving overlap.** See "Layout" above.

## Evidence (`artifacts/w12-2/`)

`scripts/capture-w12-2.mjs` produces all evidence against a production preview (`npm run build && npm run preview`). It used headless Chromium 158 with software WebGL (SwiftShader) and no network throttling.

- `hero-*.png`, `chapter-*.png`, `full-*.png`: rendered frames at 320, 390, 430, 768, 1024, 1440 and 1920 CSS px. All seven reported WebGL ready, no horizontal overflow and no page errors.
- `motion-00…100.png`: frames sampled at fixed scroll positions (0, 25, 50, 75 and 100 %).
- `screencast-desktop-1440/`, `screencast-mobile-390/`: real-time Chrome DevTools screencast frame sequences of a scripted scroll, as timestamped JPEGs. Playwright video was not used because its ffmpeg binary could not be downloaded in the build sandbox. Delivered rates were ~4.6 fps at 1440 and ~8.5 fps at 390. This reflects **software** rendering of every 2nd compositor frame plus screencast overhead. It is **not** a device frame-rate measurement.
- `reduced-motion-390.png`, `fallback-1440.png`: reduced motion (no canvas, SVG visible) and forced WebGL failure (no canvas, SVG visible at full size).
- `report.json`: all of the above, plus axe results and local synthetic performance. Axe (WCAG 2.0/2.1/2.2 A/AA tags) reported 0 violations at 1440 and 390. Local LCP was ~376 ms desktop and ~364 ms mobile, with CLS 0.006 desktop and 0.009 mobile. These are unthrottled local observations, not field data.

## Tests

- `npm run lint` and `npm run build` pass. The only build warning is the existing large-chunk warning for the lazy Three.js chunk: 522.9 kB minified / 131.6 kB gzip, loaded only on `/w12/a` and only when motion is allowed.
- The full browser suite passes: **69/69**. That is the 63 inherited tests (including W12.1's two, unchanged) plus 6 new W12.2 tests covering content and brand promise, scroll-driven pose, reduced motion without WebGL, WebGL failure with measured fallback size, overflow at review widths, and axe. The W12.2/W12.1 subset passed three consecutive runs after the smoothing fix.
- The scroll test reads `data-progress`, which the scene writes on every rendered frame. The test scrolls part-way so the sculpture stays in view, because the scene intentionally stops rendering off-screen.

## Limits and open items

- **Creative acceptance is a founder decision.** The sculpture now reads as a deliberate, brand-ownable form rather than slabs, but the material finish, fin proportions and scroll choreography still need review on real hardware and real displays.
- **Fallback fidelity across viewports.** The SVG matches the desktop pose. On portrait viewports the WebGL camera frames the sculpture slightly smaller, so the crossfade there includes a small scale change.
- **Real-device performance is unmeasured.** Smoothness, GPU cost and thermal behaviour on mid-range phones need hardware testing. Context-loss recovery and disposal are implemented but have not been independently profiled.
- **Identity.** The wordmark is outlined DejaVu Sans, not exclusive custom lettering. The marks still need kerning, trademark clearance, independent optical review and genuine small-size icon testing before approval.
- **Accessibility.** The automated checks pass, but this is not a full manual audit.

## Publishing

Push only to the isolated session branch and open a draft pull request. Never merge or deploy to production as part of this work.
