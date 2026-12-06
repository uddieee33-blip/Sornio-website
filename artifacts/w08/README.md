# W08 — Signature digital experience & premium creative art direction

Delivery record for the W08 pass on branch `arena/d549610d-sornio-website`. Starting point: the recovered W05 refinement candidate `fd378e54c36e7fef1852fe675c65efcc6d8eb8c5` (PR #3), fast-forwarded onto this session branch. This is an execution pass on the existing product, not a restart.

## 1. Recovery status

| Item | Status |
|---|---|
| W05 baseline `fd378e54…` | Recovered — fast-forwarded onto this branch; PR #3 is the authoritative predecessor. |
| W06 candidate `00a5f7e9…` | **Unrecoverable.** `git cat-file` finds no object, `git fsck --lost-found` finds no dangling commit, and no remote ref (branch or `refs/pull/*`) contains it. It was never published. |
| W07 implementation | **None exists.** `git log --all --grep=W06/W07` returns nothing; the newest commit on any ref is the W05 refinement `fd378e5`. |
| W06/W07 incorporated? | No — there was no W06/W07 code to incorporate. W08 is built directly on the latest recoverable implementation (W05 refinement). |

Repository evidence: `git ls-remote origin` lists only `main`, four `arena/*` branches and `refs/pull/1..3`. `arena/7db65ad5` (PR #3) is the newest lineage.

## 2. Reference website inspection

**Apple — https://www.apple.com/ — accessible.** Inspected the live homepage content and structure. Qualities translated into Sornio's original identity:

- Product-first modular storytelling: each chapter is one product, one message, one image, one clear action. Sornio's chapters already follow this; W08 reinforces one-message-per-chapter and removes decorative noise.
- Restrained, confident typography: short headlines, generous spacing, a small number of type treatments. Sornio keeps a two-voice system plus one editorial serif and reserves accent colour for emphasis.
- Calm composition and generous negative space; imagery carries the emotion while type stays quiet. Sornio's hero keeps the product/study as the focal point with room around it.
- Clear navigation and predictable hierarchy; nothing competes with the product. Sornio retains a single sticky header with one primary action.

Limitation: the inspection was of the accessible page content/structure and established design language; the agent did not render Apple's page visually, so no pixel-level claims are made. No Apple layout, asset, code or branding was reproduced.

**Sofpeo — https://sofpeo.com/ — not accessible.** Two `fetch_page` attempts failed (`Failed to fetch page`), and a web search did not surface the site. **No observations are made and none were invented.** This is a reported limitation, not a silently skipped step.

## 3. Design intelligence execution

The mandated **UI/UX Pro Max skill is not installed in this environment**: there is no `.claude/skills` directory and no `scripts/search.py`, so the suggested command `python scripts/search.py "premium retail SaaS dark cinematic" --design-system …` cannot run. Rather than fabricate search output, the design-system evaluation was performed directly against Sornio's existing system (`src/dark-signature.css`, `src/styles.css`, `public/brand/*.md`).

Accepted recommendations (applied):

- Deepen the dark cinematic system with graphites/obsidian and a single warm metallic accent — already present; W08 extends it with a physical, image-based-lit 3D study.
- Editorial serif counterpoint for the human/brand moments — adopted as licensed **Fraunces Variable** (opsz + wght, normal + italic).
- Premium material/lighting treatment and depth — adopted via PMREM environment lighting, clearcoat on the focal mass, and a scroll-linked camera.
- Consistent motion language with masked reveals and parallax — adopted via GSAP ScrollTrigger, with strict reduced-motion and content-availability guards.
- Performance budget: adaptive resolution, capped DPR, suspension and disposal — adopted and measured.

Rejected / not applied:

- Generic purple-and-black AI palette, neon/rainbow colour, bento grids, dot-grid wallpaper, liquid glass, sparkle icons, decorative terminal windows, arbitrary side borders — audited and avoided (decorative sparkle icons were removed).
- Inter / Geist / Space Grotesk as default type — not used; the pairing is chosen for the brand (DM Sans + Manrope + Fraunces).
- New competing animation libraries — none introduced; GSAP/Lenis/Three.js are the coordinated stack.
- Long pinned scroll sequences and scroll hijacking — rejected; Lenis smooths, ScrollTrigger only scrubs short ranges, and reduced-motion users get native scrolling.

## 4. Implemented creative improvements

- **Coordinated motion stack**: Lenis (capable desktops only) bridged to a single GSAP ticker shared with ScrollTrigger; no duplicate frame loops.
- **Masked heading reveals** on the hero and every chapter/editorial heading, once-only, with a `revealAll()` safety net and full reduced-motion resolution.
- **Layered parallax** on the large compositional exhibits (confidence map, product focus, industry scene, GST invoice, device exhibit) and **hero depth** on the 3D scene and stage annotations as the first chapter leaves.
- **Chapter markers** rise quietly on entry — a distinct treatment from the headings, avoiding a single repeated fade-up.
- **Typography**: Fraunces Variable for the editorial serif accents and pull lines; optical sizing enabled; verified loaded and applied.
- **Craft audit**: decorative sparkle icons replaced with the brand mark; gradients retained only as controlled lighting, not decoration.

## 5. Three.js / GSAP / Lenis refinements

- **Three.js** (`src/components/OrbitScene.jsx`): rebuilt as a stepped graphite/obsidian monolith with a copper seam, a copper orbit ring and four linked work objects on a reflective floor with a warm light pool. Lighting is image-based (PMREM `RoomEnvironment`) with a key directional and a warm rim point light; materials are PBR (clearcoat on the focal mass and copper). The camera dollies with scroll progress; the pointer drives a soft parallax. **Adaptive quality**: DPR is capped, software rasterisers are detected and downgraded, and sustained frame time nudges the pixel ratio between 0.7 and the cap. The scene is lazy-loaded, suspends offscreen and when the tab is hidden, and disposes all geometries, materials, textures, the PMREM and the renderer. A complete static orbital fallback remains for WebGL failure.
- **GSAP + ScrollTrigger** (`src/motion/choreography.js`): masked reveals, parallax, hero depth and chapter markers, all once-only or scrubbed, all reverted on unmount.
- **Lenis** (`src/motion/scroll.js`): 1.05 s smoothing, anchor handling, `respectReducedMotion`, and a `scrollTo` helper. It is started only for fine-pointer, hover-capable, non-touch viewports wider than 920 px; otherwise `data-scroll-mode="native"`. Diagnostics are exposed at `window.__sornioMotion` for tests.

## 6. Design system update

`public/brand/motion-system.md` now documents the W08 stack, tokens, rules and hooks. Key additions: Lenis configuration, GSAP easing aliases, the software-renderer/adaptive-quality policy, the shared-ticker rule, and the `revealAll()` content guarantee. `src/motion/tokens.js` and the CSS custom properties were extended in sync.

## 7. Visual evidence

24 screenshots and one continuous scroll recording were captured from the real local production build (`npm run evidence:w08`), with per-capture scene and motion diagnostics in `evidence-manifest.json`:

- `desktop/homepage-1440.png`, `desktop/homepage-1920.png`, `desktop/homepage-full.png`
- `ipad/homepage-820.png`, `tablet/homepage-768.png`, `mobile/homepage-390.png`, `mobile/homepage-320.png`
- `desktop/motion-graphics-gathering.png`, `desktop/motion-graphics-assembled.png`
- `desktop/numbers-story.png`, `desktop/india-story.png`, `desktop/product-concept.png`, `desktop/platforms.png`, `desktop/closing.png`
- `desktop/3d-static-fallback.png`, `desktop/reduced-motion-homepage.png`, `desktop/reduced-motion-numbers.png`
- `desktop/page-{our-story,product,downloads,whats-new,support}.png`, `mobile/navigation-open.png`, `mobile/download-center.png`
- `video/motion-demonstration.webm`

Every capture recorded `document.scrollWidth == viewport width` (no horizontal overflow) at all six viewport widths. Motion diagnostics confirm Lenis is active on desktop and native on iPad/tablet/mobile, and that GSAP/ScrollTrigger are present throughout. The 3D scene reports a live canvas at every size, a software renderer classification, and adaptive quality between 0.70 and 0.80 under SwiftShader.

## 8. Performance results (local production preview, SwiftShader)

`npm run measure:production` (three fresh contexts per profile) — `artifacts/w08/performance/performance.json`:

| Profile | Median LCP | Max CLS | Transferred | Long tasks |
|---|---|---|---|---|
| Desktop 1440×1000 | **176 ms** | 0.0034 | 484 KB | 2 |
| Mobile 390×844 (touch) | **184 ms** | 0.0000 | 484 KB | 2 |

Bundle (gzip): JS **136 KB** + CSS **18 KB**; lazy Three.js chunk **122 KB**; fonts **DM Sans 36 KB + Manrope 24 KB + Fraunces 80 KB + Fraunces italic 66 KB**. These are synthetic, unthrottled loopback lab measurements — **not Lighthouse scores, field data or real-device guarantees**. The two long tasks per run are the initial 3D/PMREM setup. No stable 60 fps claim is made; the scene is frame-time adaptive and suspends offscreen.

## 9. Accessibility & browser verification

- `npm run test:browser` — **28/28 pass** (23 carried over + 5 new: motion-stack capability gating, Lenis programmatic-scroll safety, masked heading reveal, adaptive 3D quality, reduced-motion heading completeness). Existing tests were extended, not weakened.
- axe-core (`@axe-core/playwright`, WCAG 2.2 A/AA + best-practice tags): **0 violations** at desktop 1440, iPad portrait 820 and mobile 390 (`artifacts/w08/accessibility/axe-report.json`), and 0 violations across the five editorial routes (`editorial-routes-axe-report.json`). Automated rules do not establish full conformance.
- Keyboard/Escape/focus-ring, 44 px touch targets, WebGL-failure fallback, reduced-motion end states and company-route history behaviour all re-verified.
- Limitation: **no physical iPhone/iPad or Safari/WebKit device was tested**; verification is Chromium emulation only.

## 10. Publication

- Branch: `arena/d549610d-sornio-website`
- Starting SHA: `fd378e54c36e7fef1852fe675c65efcc6d8eb8c5` (W05 refinement, PR #3)
- Implementation SHA: `04b64a6cac5228f05dafe743571cd306b33ea762` (W08 commit)
- Documentation SHA: `cdfe39fc8cfc3dce6d57b956009a0180beffc54c`
- Exact-head GitHub Actions: **passed** — run [47655290106](https://github.com/uddieee33-blip/Sornio-website/actions/runs/47655290106), job 2m32s (lint + build + 28 browser/accessibility tests)
- PR: **#4** — https://github.com/uddieee33-blip/Sornio-website/pull/4
- Vercel preview: **https://jdc-3390-git-arena-d549610d-sornio-website-uddieee-chhabra.vercel.app** — the Vercel GitHub integration reports the deployment **Ready** and the `Vercel` PR check **passed**; the URL is branch-scoped to `arena-d549610d`.
- Verification limitation: the preview is behind **Vercel deployment protection** (SSO login), so neither the sandbox (restricted egress) nor the page fetcher could load its contents anonymously; the connected Vercel token also lacks scope to read the `jdc-3390` project (its account lists no projects). Verification therefore rests on the passing Vercel GitHub check, the bot deployment report, and the branch-scoped URL — not on an independent page load.
- No merge to `main`, no production launch, no fabricated release content.

## 11. Independent review (honest scope)

The agent has no human visual-display capability, so this review is based on structure, computed geometry, automated checks and measured diagnostics rather than a subjective look at the rendered pixels.

- **Readability**: body/heading contrast passes axe at three viewports; masked headings settle to their complete readable state under reduced motion; every capture recorded no horizontal overflow and no clipped document width.
- **Composition**: the hero keeps one focal point (the 3D study + product frame) with the headline and a single action; chapters keep one message and one visual each; the editorial pages reuse a shared rhythm rather than a card template.
- **Originality**: the 3D study, the vector industry scenes, the capability/flow graphics and the conceptual GST invoice are original and labelled as concepts; no reference layout, asset or code was copied.
- **Motion quality**: reveals are once-only, parallax/hero-depth are scrubbed over short ranges, and the 3D scene is frame-time adaptive and suspends offscreen. Frame-rate smoothness on real hardware was **not** measured.
- **Performance**: median LCP 176–184 ms and CLS ≤ 0.0034 in unthrottled loopback Chromium; no Lighthouse or field claim.

## 12. Remaining limitations

- Sofpeo could not be inspected (site unreachable); no observations were fabricated.
- The UI/UX Pro Max skill and `scripts/search.py` are not installed, so the suggested search command could not be run; the design evaluation was performed directly.
- All measurements are synthetic, software-rendered, unthrottled loopback Chromium; no Lighthouse run, field RUM, or real-device/Safari validation is claimed.
- Product screenshots remain conceptual and labelled; no approved R25 captures were available, so none are presented as real.
- No privacy or terms pages were created: no approved legal copy exists for this pre-launch product, and fabricating policy text would violate the content-integrity rules. The existing honest "no analytics / no data collection / no support channel" statements are preserved; policy pages should be added only from founder-approved legal content.
- The Vercel preview could not be loaded anonymously (deployment protection); see §10.
