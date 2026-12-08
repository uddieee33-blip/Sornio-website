# W12.4 — Cinematic Immersion & Signature Digital Experience

Continues the W12.3 concept on the same branch and the same review route (`/w12/a`), and — for the
first time — brings the two *public* routes (`/` and the secondary pages) onto the same visual system.
The draft PR is still #8. Nothing here is founder-approved; it is a proposal awaiting review.

Baseline: W12.3 `6425451`. This milestone is committed on `arena/5dc5cac9-sornio-website`.

---

## 1. What was actually wrong

W12.3 was a good *poster*. It was not yet an *experience*:

| # | W12.3 state | Why it fell short |
|---|---|---|
| 1 | One hero view, then one ordinary two-column chapter, then the footer. | The scroll had nothing to reveal. The camera moved 1.25 rad and 1.1 units of distance and then stopped being interesting. |
| 2 | Scroll was read by the scene itself (`window.scrollY / innerHeight`), capped at one viewport. | The artwork was decorative: it stopped responding before the story started. |
| 3 | Reduced motion produced *less page* (one section) rather than a complete, static edit. | An accessibility setting should not remove content or compositions. |
| 4 | `/` (the flagship) was a different brand: cool slate `#07090B`, saturated teal `#3FD6C4`, a green hero card, and `'Instrument Sans'` / `'Newsreader'` font names that were **never registered** (Luminous registers `'… Variable'`). | Homepage and concept route did not look like one company. The flagship was rendering in fallback fonts. |
| 5 | Internal navigation swapped pages with no transition at all. | Every click felt like leaving the site. |
| 6 | `data-passage` existed on only one of three passages (found during W12.4 testing). | Two thirds of the new narrative would have stayed at 40 % opacity forever. |

## 2. The act (`/w12/a`)

One sticky stage, three passages, one clock. The whole act is driven by a **single normalized
progress value** that is broadcast on a CSS custom property (`--act`) and pushed into the scene
through `host.__setSculptureProgress`. Nothing else reads scroll, so no two controllers can fight
over the camera or an element.

| Chapter | Scroll | What the visitor sees | Technique |
|---|---|---|---|
| **Arrival** | 0 → 0.2 | Poster-quality opening: object high in the frame, inscription crossing its lower margin, caption row closing the view. The words drift and tighten (letter-spacing) as the object begins to turn. | CSS entrance (compositor-driven, so the LCP line never waits for WebGL), one shallow scroll-linked parallax | 
| **Awakening** | 0.24 → 0.6 | The camera rises and circles to −0.66 rad while the key light swings across and the titanium face opens. "Technology / should feel / *considered.*" arrives line-by-line **out of masks**, each tied to the same progress as the camera. | Scroll-scrubbed camera, masked typography reveal |
| **Exploration** | 0.58 → 1 | The camera drops to eye level, closes in (9.2 units) and looks at the collar — a genuinely different photograph of the same object — while the form shifts right to give the material legend its column. | Second directed perspective change, frame translate + scale, material/lighting transition |
| **Possibility** | pinned, 300svh | A different visual language: the sculpture's base drawn as an **architectural plan** (concentric machining rings, radials, two arcs that uncover), the mark drawing itself plane-by-plane, and four statements holding one at a time. | Sticky composition, scrub crossfade with `inert`, SVG path draw (`pathLength="1"`), masked figure |
| **Discovery** | flow | The product capture presented as a plate, then the company note. | One reveal, hairline framing |

### The camera
`src/w12/sculptureScene.js` now holds a **shot list** — four complete keyframes (azimuth, elevation,
distance, look-at height, object spin and roll, exposure, key-light position and intensity, rim
intensity, environment intensity). Interpolating between two complete descriptions means a frame can
never depend on what the previous frame left behind, so scrubbing backwards is exact.

Portrait viewports are not a shrunken landscape: the same rail is reframed with `PORTRAIT_FOV`, a
1.22 distance multiplier and a lowered look-at, and the stage gains a scrim so type never crosses a
lit blade.

### What was deliberately *not* built
No snap points, no scroll trapping, no autoplaying loops, no particle fields, no bloom, no second
3D object. The plan view is drawn in SVG because a fourth rendering context would have been
decoration, not language.

## 3. Motion architecture

- **One owner.** `src/w12/actMotion.js` registers every trigger inside one `gsap.context` and one
  `matchMedia` tree (pinned desktop ≥ 861 px, calm vertical edit ≤ 860 px). Inline transforms are
  removed on cleanup, so the static layout is the resting state.
- **No Lenis on this route, deliberately.** A scroll smoother is a second source of truth; the
  camera, the passages and the type drifted from the scroll position during fast input (measured:
  up to 0.13 of the act out of sync). Native scroll + scrub gives an exact, reversible 1:1 mapping
  and keeps touch scrolling native. Measured lag after the change: ≤ 0.08, and the W12.4 test
  suite asserts it. `/w10` routes keep the shared Lenis module.
- **Frame-rate independence.** The scene eases toward its target with `1 − e^(−dt/150ms)`; no
  frame-count assumptions.
- **Offscreen suspension.** The render loop only runs while the pose is settling, the document is
  visible and the stage intersects the viewport.
- **Disposal.** Geometries, materials, the PMREM environment, the renderer and the canvas are all
  disposed on unmount (test: navigating away leaves zero canvases, returning mounts exactly one).
- **Graceful failure.** No WebGL → poster. Context loss → poster returns and the page is intact.
- **Accessibility of hidden content.** Passages and statements that have faded are marked `inert`,
  so they leave the tab order and the accessibility tree. Reading order matches visual order
  (verified: 13 focus stops, no stop inside a hidden passage).

## 4. Shared visual system

The founder's note — *only the homepage is starting to look attractive* — was partly a **two-brand**
problem, not a per-page polish problem.

- Palette tokens in `src/w10/luminous.css` moved from cool slate/teal to the W12 atmosphere:
  ink `#0D0C0B`, surfaces `#121110` / `#181614` / `#1F1C19`, headlines `#F2EEE6`, text `#E6E1D8`,
  muted `#8f8b82`, accent **champagne** `#C3A97C`, focus `#E8D9B8`. Contrast measured: ink on
  champagne 8.4:1, champagne on ink 8.6:1, muted on ink 5.75:1.
- `/product`, `/reliability`, `/about`, `/support`, `/whats-new`, `/downloads`, `/privacy`,
  `/terms` inherit all of it through those tokens — no route was rebuilt.
- `src/w11/home.css` (the flagship `/`) carried its own green palette and unregistered font names;
  both are now the shared tokens and the registered families. The `/` hero model's materials were
  retuned to graphite/champagne.
- **Route transitions**: one `lp-page` entrance per internal navigation (0.62 s, transform +
  opacity only, header and footer stationary, none under reduced motion).
- Header on `/w12/a` is now fixed with a gradient surface that appears after the first viewport
  (no blurred bar, no hard seam), and links share one underline interaction with the footer.
- `index.html` theme colour, skeleton background and text colour match the site.

## 5. Code cleanup

| Item | Action | Why it was safe |
|---|---|---|
| `sculptureScene.js` scroll listener + `updateTarget` | Removed | The scene no longer reads scroll; `actMotion.js` owns progress |
| `Sculpture.jsx` duplicated fallback markup | Rewritten (one poster, one ready event) | Poster is still rendered from the live scene |
| `precision.css` | Rewritten around the act (stage, passages, masks, plan, lane, discovery) | Superseded the W12.3 one-chapter layout; W12.3 selectors that no longer matched anything were dropped |
| `/w12/a` GSAP intro | Gone (entrance is CSS) | Compositor-driven entrance starts before script |
| Teal literals in `HeroTransactionStage.jsx`, `TransactionFlow.jsx`, `luminous.css` | Tokenised / re-pointed to the accent | No colour value is duplicated now |
| `rgba(233, 239, 244, …)` cool greys | Replaced with the warm equivalents | Same contrast or better |
| `'Instrument Sans'` / `'Newsreader'` in `w11/home.css` | Corrected to the registered `… Variable` families | The flagship was silently rendering fallbacks |
| `tests/w12-3.spec.js` "fits the first view" | One load + five resizes instead of five reloads | Same assertions; it was the slowest test in the suite and started hitting the 30 s timeout once WebGL work grew |

Kept deliberately: every route, legal pages, authentic R27 captures, W9/W11 study routes,
`public/brand/w12-1` and `w12-3` assets, deployment config, and every existing regression
assertion. Code was not deleted to make room for new complexity; the new controller *replaced*
three competing ones (scene scroll listener, GSAP hero tween, CSS stage fade).

## 6. Qualification

Lab environment: headless Chromium 158, **software WebGL (SwiftShader)**, production `vite preview`.
These are laboratory observations, not field or real-device data.

| Check | Result |
|---|---|
| `npm run lint` | clean |
| `npm run build` | passes |
| Browser suite | **87 / 87** (77-test baseline preserved + 10 new in `tests/w12-4.spec.js`) |
| Horizontal overflow | 0 px at 320 / 390 / 430 / 768 / 1024 / 1440 / 1920 |
| Runtime errors | none at any viewport |
| axe (WCAG 2.0/2.1/2.2 A+AA) `/w12/a` | 0 violations at 390 and 1440 |
| axe on all 10 public routes + `/` at 390 | unchanged, 0 serious/critical |
| Reduced motion | poster only, 0 canvases, all five chapters present, 4/4 statements stacked in flow |
| WebGL unavailable | poster + full copy |
| Context loss after mount | poster returns, page intact |
| Keyboard | 13 stops, order follows the page, hidden passages excluded |
| LCP (lab, production preview) | 436 ms desktop / 416 ms mobile (W12.3: 444 / 424) |
| CLS (lab) | 0.0086 desktop / 0.0121 mobile (W12.3: 0.006 / 0.0095) |
| Long tasks during a full down-and-up scripted scroll | none recorded |
| Weight `/w12/a` | ~589 kB transferred at DPR 1 lab run; `three` still lazy (122 kB gzip), never loaded under reduced motion |

**Not measured here:** real-device frame rate, Safari/WebKit rendering, iOS Safari or Android
hardware, field LCP/INP, memory on long sessions. Software WebGL delivers 2–6 screencast fps in this
sandbox; those numbers say nothing about a phone GPU and are not reported as performance.

## 7. Evidence (`artifacts/w12-4/`, regenerate with `npm run evidence:w12-4`)

- `hero-{320,390,430,768,1024,1440,1920}.png`, `full-*.png` — opening frame and complete page.
- `compare-hero-{390,768,1440,1920}.png`, `compare-narrative-1440.png` — W12.3 `6425451` vs W12.4.
- `motion-{1440,390}-{000…100}.png` — nine scroll states of the narrative, phone and desktop.
- `scroll-desktop-1440.gif`, `scroll-mobile-390.gif` — real-time DevTools screencast frames of a
  scripted scroll, assembled at 6 fps. Evidence of sequence, not of frame rate.
- `reduced-motion-full-1440.png`, `webgl-failure-1440.png`, `context-loss-1440.png`,
  `focus-1440.png`, `report.json` (measurements above, machine-readable).

## 8. Honest assessment — what is still weak

1. **The Awakening passage is the least original frame.** A three-line left column next to a large
   object is a familiar editorial layout; the masks and camera carry it, the composition does not.
   A stronger idea would break the column.
2. **The sculpture is still the only photographic object on the page.** Section 7 of the brief asked
   for material close-ups and directed light; the plan view and product plate help, but a real
   material study (a macro of the collar, a lit edge) would lift the middle of the page.
3. **Photographic craft is limited by software rendering.** Every image here is a WebGL frame from
   SwiftShader; on a real GPU the shading will look different (usually better) and I cannot show it.
4. **Mobile is a good edit, not a distinct composition.** Phones get the same shots reframed and the
   act as a vertical sequence; there is no gesture-driven idea of their own.
5. **The product capture carries a green interface** (the desktop app's own palette, kept as
   authentic product evidence). It is the one place the page's colour harmony breaks, on purpose.
6. **The `/w11` flagship homepage** is now colour- and type-coherent, but its composition is W11's;
   unifying its *layouts* is the next milestone, not this one.
7. **Frame-rate behaviour is unverified.** Reversibility, cleanup and lag are asserted; smoothness
   on real hardware is not.

## 9. Open questions for founder review

1. Identity: keep, refine or replace the folded-plane S (unchanged since W12.3).
2. Champagne accent on public routes — is the warmer, quieter site the intended brand, or should the
   concept route stay a laboratory that public pages do not follow yet?
3. Is the plan-view chapter the right second visual language, or should Sornio's non-3D imagery be
   photographic (materials, spaces, people) instead of drawn?
4. Display pairing: Newsreader for the company story vs. the grotesque currently on `/`.

## 10. Evidence file list note

`full-*.png` were compressed to `full-*.jpg` (quality 82) to keep the repository small; the
viewport `hero-*.png` frames remain lossless PNG for review.
