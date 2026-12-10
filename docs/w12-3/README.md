# W12.3 — Sculptural Precision: art direction and craft

Continues W12.2 (`20a1dc7`) on the same branch and route (`/w12/a`). It is a focused refinement,
not a reset: same architecture (React route, Three.js scene, GSAP ScrollTrigger), same section
count (hero + one chapter + footer).

> **Nothing here is founder-approved.** The tagline is the official one ("Powering possibilities.");
> the symbol, wordmark, sculpture and page design are proposals for review. The production brand
> (`public/brand/`, global header, favicon) is untouched.

## 1. Audit of the rendered W12.2 page (prioritised)

Audited from browser renders at 320–1920 px (`artifacts/w12-2/`), not from source alone.

| # | Finding | Why it kept W12.2 from feeling premium | W12.3 correction |
|---|---|---|---|
| 1 | **Webfonts never loaded.** CSS asked for `'Instrument Sans'` / `'Newsreader'`; Fontsource registers `'… Variable'`. Every W12 page rendered in DejaVu. | All typographic decisions were invisible; letter-spacing tuned for DejaVu. | Correct family names (also in `concepts.css`), metric-matched fallbacks, a test that the faces actually load. |
| 2 | **The official tagline was demoted** to 11 px uppercase meta text; the H1 was "Built with intention." | The brand line was not the brand moment. | "Powering possibilities." is the H1 and the hero's centrepiece. |
| 3 | **Generic SaaS split** (text left, object right) with a dead middle and empty top band at 768 px. | Looked like a template; poor static screenshot. | One centred composition: the object stands on the inscription; the caption row closes it. |
| 4 | **Uppercase microtext everywhere** ("A BRAND IN THE MAKING", "TECHNOLOGY WITH INTENTION", "01 / THE BEGINNING", …). | Artificial technical annotation; visual noise. | Removed; a test now forbids `text-transform: uppercase` on `/w12/a`. |
| 5 | **Sculpture read as extruded slabs** with a gold ring and rod, plastic materials. | A Three.js demo, not an object. | Parametric airfoil blades, three materials, turned spine, machined collar, studio lighting (§3). |
| 6 | **Mobile size mismatch**: the static SVG fallback and the WebGL canvas framed the object differently. | Visible jump when WebGL took over. | The poster is rendered *from the scene* in the same 4:5 contain frame; a test asserts the poster fills the canvas frame. |
| 7 | Chapter had an orphan label column, Form/Material/Motion `dl` notes, decorative engraving lines, hard hero border. | Purposeless decoration and boundaries. | One title, one paragraph, one product note; hairlines only where they group content. |
| 8 | Nav and inline links had equal weight; underlined links everywhere. | No hierarchy. | Muted nav, brighter CTAs with an arrow, no underlines. |
| 9 | Wordmark was outlined DejaVu; symbol was three parallelograms. | Not ownable, weak at small sizes. | Provisional constructed identity (§4). |

## 2. Typography and spacing system

- **Two families**, both already installed (OFL): *Newsreader* (display, optical size axis, 320–330
  weight, italic for the second word) and *Instrument Sans* (all text and interface, 400–500).
  Pairing "A" from the specimen; the all-serif pairing "B" was more literary but weaker in the nav.
- **Inscription:** one line on landscape screens, sized from the measure
  (`(100vw − 2·gutter) / 8.35`, capped by `17.5svh` and 210 px). Two lines on portrait/tablet.
  Tracking −0.028em (roman) / −0.02em (italic).
- **Text:** 15 px nav, 16–17 px lede, 19 px chapter body, 14 px labels; line-height 1.55–1.6.
- **Colour tokens:** `--bg #0d0c0b` warm obsidian, `--bg-raised #151412`, ink `#ece8e0`, two
  muted steps (`#b1ada4`, `#8c887f`), hairline `rgb(236 232 224 / .13)`, one restrained accent.
- **Space:** one 8-based scale (`--s1 8` … `--s8 144`), one fluid gutter
  (`clamp(20px, 5.5vw, 88px)`), one header height. The W12.2 ad-hoc values are gone.
- **No layout shift from fonts:** `Newsreader Fallback` / `Instrument Sans Fallback` faces use
  `size-adjust` and ascent/descent overrides calculated from the real font tables (values and
  derivation are commented in `src/w12/precision.css`). Measured font-swap shift went from 0.059
  to 0.003, and with fonts blocked the inscription still fits at 320 px (tested).

## 3. Sculpture (`src/w12/sculptureScene.js`)

- Tri-fin form retained as the starting point; blades are now parametric **airfoil sections**
  with twist (0.98 rad), camber and a sail envelope that closes to a true point.
- Materials: **brushed titanium** (anisotropic, tangents computed — this fixed a moiré),
  **ivory ceramic** (sheen), **graphite**; blades at 1 / 0.9 / 0.8 height for balanced asymmetry.
- **Turned needle spine** (lathe profile with slight entasis, ends inside the blade crowns)
  replaces the W12.2 rod and ball; **machined collar** with a hairline champagne inlay replaces
  the gold ring. No glow, no bloom.
- Studio PMREM environment, AgX tone mapping, soft key + cool rim light, contact shadow.
- Framing: fixed 4:5 reference frame with "contain" FOV handling, so every viewport shows the
  same object proportion as the poster. Rest pose −0.4 rad, chosen from a rotation grid.
- **Poster** (`public/w12/sculpture-{640,960,1440}.webp`, 19–57 kB) rendered from the live scene by
  `scripts/render-sculpture-poster.mjs`. It is the reduced-motion experience and the WebGL-failure
  fallback. Re-run it whenever the scene changes.

## 4. Provisional identity (`public/brand/w12-3/`)

Folded-plane **S** symbol + constructed lowercase **"sornio"** wordmark, generated from geometry by
`scripts/generate-w12-3-identity.py` (editable parameters; no font outlines). Used only in the
`/w12/a` header and footer via `src/w12/identity.js`. Rotor/propeller explorations were rejected
because they all read as fans or shuriken. See `public/brand/w12-3/README.md`.

## 5. Motion and experience

- **Entrance moved from GSAP to CSS keyframes** (opacity/transform). A slow device compiling
  shaders blocks the main thread; GSAP's lag smoothing then *held the tagline invisible*. CSS
  animations run on the compositor from first paint. Total ≈1.3 s, words start at 0.15 s.
- Scroll: the scene eases its pose toward scroll progress (frame-rate-independent smoothing),
  the stage recedes and fades to 0.35 while the inscription drifts up — scrubbed, natural scroll.
- Reduced motion: poster only, Three.js never downloaded, no entrance animation.
- WebGL failure / context loss: the poster stays (tests cover both).
- Mobile: Approach link hidden under 640 px (Product and Contact stay), 44 px touch targets,
  stage keeps a width-based minimum height on short phones.

### Bugs found and fixed during W12.3

1. **Render loop never advanced** (introduced in the W12.3 scene rewrite and caught by the
   existing W12.2 scroll test): `schedule()` reset the frame clock every frame, so `dt` was always 0.
2. **Stage stuck dim after scrolling back** if the visitor scrolled during the entrance: the
   scroll tween captured a mid-fade opacity. Intro and scroll now animate different elements and
   the scroll tween uses explicit `fromTo` values. Test reproduces it against the old code.
3. **Tagline hidden while the main thread is busy** (see §5). Test reproduces it against the old code.
4. **Wordmark read "somio"** on `/w12` and concepts B/C once the real font loaded: −0.07em tracking
   tuned for DejaVu merged "rn". Tracking set to −0.025em.

## 6. Cleanup report

Removed:

- `Precision.jsx`: inline parallelogram `Mark`, "A BRAND IN THE MAKING" label, hero meta row,
  `dl` of Form/Material/Motion notes, `.sp-engraving`, chapter label column, GSAP intro timeline.
- `Sculpture.jsx`: the hand-traced inline SVG fallback (traced from the old pose) → rendered poster.
- `sculptureScene.js`: extruded slab blades, gold ring, rod and tip sphere, blade `receiveShadow`.
- `precision.css`: rewritten. Unused W12.2 selectors and the `--brass` token removed;
  colour/space/type tokens consolidated; DejaVu-tuned tracking removed.

Changed outside `/w12/a`: `src/w12/concepts.css` font family names and wordmark tracking only.

Kept deliberately: all routes (`/w12`, `/w12/b`, `/w12/c`, W9–W11 studies), legal pages,
deployment config, `public/brand/w12-1/` (earlier provisional assets), `scripts/capture-w12-2.mjs`
and `artifacts/w12-2/` (the comparison baseline), every existing test.

## 7. Qualification

Lab environment: headless Chromium 158 with **software WebGL (SwiftShader)**, production build via
`vite preview`, local network. These are lab observations, not real-device or field data.

| Check | Result |
|---|---|
| `npm run lint` | clean |
| `npm run build` | passes |
| Browser suite (`npm run test:browser`) | **77 / 77** passing (69-test baseline kept; 8 new in `tests/w12-3.spec.js`) |
| Viewports 320 / 390 / 430 / 768 / 1024 / 1440 / 1920 | WebGL scene ready, 0 px horizontal overflow, 0 page errors |
| axe (WCAG 2.0/2.1/2.2 A+AA) at 390 and 1440 | 0 violations |
| Reduced motion | poster visible, 0 canvases |
| Forced WebGL failure | poster visible, 0 canvases |
| Scroll away and back | stage opacity returns to 1 |
| LCP (lab) | 444 ms desktop / 424 ms mobile (W12.2: 376 / 364 ms; the inscription now fades in, and real webfonts load) |
| CLS (lab) | 0.006 desktop / 0.0095 mobile (W12.2: 0.0056 / 0.0095, but W12.2 never loaded its fonts) |

Weight: `three` 489.5 kB (122 kB gzip) loads lazily after first paint and never under reduced
motion; scene 6.9 kB; page JS 6.6 kB; page CSS 10.9 kB. Webfonts on `/w12/a`: Instrument Sans 30 kB +
Newsreader optical-size roman 132 kB + italic 147 kB. The optical-size files are a deliberate
trade-off for the display cut; a `wght`-only subset (58 kB) is the obvious saving if the founder
prefers lighter. Poster 19.7 kB at 1440 × 900 (DPR 1).

**Not measured here:** real-device frame rates (software WebGL delivers ~6–9 screencast fps,
which says nothing about a phone GPU), field LCP/INP, Safari/WebKit rendering.

## 8. Evidence (`artifacts/w12-3/`, regenerate with `node scripts/capture-w12-3.mjs`)

- `hero-*.png`, `chapter-*.png`, `full-*.png` — seven viewports.
- `compare-hero-{390,768,1440,1920}.png` — W12.2 (`20a1dc7`) vs W12.3 side by side.
- `motion-{00,25,50,75,100}.png` — fixed scroll positions; `scroll-return-1440.png`.
- `screencast-desktop-1440/`, `screencast-mobile-390/` — real-time DevTools screencast frames.
- `reduced-motion-390.png`, `fallback-1440.png`, `report.json`.

## 9. Open questions for founder review

1. The identity direction (folded-plane S + constructed wordmark) — approve, refine or replace.
2. Display font weight: optical-size Newsreader (current) vs. the lighter `wght` file.
3. Whether the sculpture should carry a brand colour accent beyond the champagne inlay.
4. The larger cinematic scroll sequence is intentionally deferred to the next round.
