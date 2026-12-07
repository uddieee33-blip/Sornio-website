# W11 work in progress — implementation and evidence

## Provenance and skills

The active branch originally pointed to initial commit `7f069836eac474123136602d20176aa7f0b71e3c`. GitHub verified PR #6 open at `b33c4a35bacd5f42b24b0912f67920b065c93696`; it was fast-forwarded onto this session branch before changes. W10 remains recoverable at that SHA. GitHub also returned the R27 product capture source commit `6759709692af425c30ae346aef5cf72d16d2d2f4`. The asset guide documents synthetic in-memory fixtures and explicitly says the captures are not approved native marketing imagery.

No preinstalled SKILL.md files were found. UI/UX Pro Max was obtained from `nextlevelbuilder/ui-ux-pro-max-skill` at `ad81b313fe9708039bde40a286605540bab736e9`; frontend-design and webapp-testing were obtained from `anthropics/skills` at `c82f95bc9d46711013adb11f692bcd915f559ce0`. Their instructions were read and relevant skills copied to the session's `/home/user/.agents/skills`. This is a session installation, not a vendored dependency. The skill search scripts were inspected and run with Python; no downloaded installer was executed. No separate skill registry or verified maintained skills were established for every requested category. React/Vite, GSAP/ScrollTrigger, Three.js, Lenis and Playwright were already in the lockfile; their use is not equivalent to installing individual agent skills. The repository uses JSX, not TypeScript.

`docs/w11/design-search.txt` records actual generator and targeted search results. The generated master and homepage override live in `design-system/sornio-w11/`. The generator wrongly categorized this as a dashboard, so its app-shell, dense layout, light background, gold and Cormorant/Montserrat pairing were rejected. Adopted: adequate contrast and focus, touch controls, reduced motion, lazy loading, restrained scroll movement and layout reservation. Adapted: editorial marketing layout, existing self-hosted Instrument Sans and Newsreader, dark ink/graphite, muted green, spacious rhythm. The system is a working proposal, not founder-approved.

## Implementation status

This is an incomplete W11 draft, not a final creative qualification. The new home is composed around a product-led editorial direction; three new renderable W11 concepts were not produced or compared. Historical W09 concepts are not substitutes. Existing W10 secondary routes and product sections remain in use.

1. Layered parallax: desktop hero copy, background letter and interface move at different scroll rates; mobile is static. Needs dedicated motion evidence and acceptance testing.
2. Pinned heading: CSS sticky editorial heading, with independently scrolling text. Not a GSAP-pinned evolving multi-state chapter; needs further work.
3. 3D card zoom: desktop perspective/scale approach to a genuine R27 counter screenshot; requires visual transition testing and mobile-specific treatment.
4. Line reveal: GSAP staggered masked lines on desktop; semantic text remains visible without motion. Needs transition testing.
5. Sideways text: desktop GSAP horizontal translation, static readable sector carousel on mobile. Needs scroll acceptance tests.
6. Arc carousel: perspective-positioned cards with buttons, keyboard and swipe. Buttons and keyboard tested; touch and full accessibility need further testing.
7. Fixed 3D: lazy loaded existing W05 OrbitScene with a static fallback and its existing resource cleanup/offscreen suspension. It is *not* the requested newly designed fixed W11 centerpiece. Replace with a deliberate Sornio-specific model and choreography.
8. Stacking cards: CSS sticky cards reveal a connected workflow. Reduced motion renders them in normal flow. Needs transition testing and refinement.
9. Focus-frame slider: reused W10 ProductShowcase with real captures, tabs and user-triggered zoom, not a scroll-evolving focus-frame slider. Incomplete.
10. Scroll demo: reused W10 illustrative six-step flow; previously tested selection and scroll behavior, but its ordering and cinematic treatment need W11-specific qualification. Not live processing.

The 3D scene is reused rather than original to W11 and its visual treatment needs work. The new site still requires three genuine hero explorations, all ten individual effect tests and screenshots, three documented substantive refinement passes, motion walkthrough, side-by-side comparison, JS-off strategy, field performance, broader mobile/interaction and memory testing, and founder review. Some legacy W10-specific tests no longer apply to the reconstructed homepage, but were not changed or removed.

## Verification on this draft

- `npm ci`, `npm run build`, `npm run lint`: pass; build warns that the lazily loaded Three.js chunk exceeds 500 kB minified.
- Original browser suite: 40 pass / 5 fail in the first run. Four failures assert W10-specific hero/disclaimer details removed from the homepage. One axe failure found invalid ARIA and low contrast; both were fixed and the existing axe test was rerun successfully. The other four were not rerun or modified.
- New W11 Playwright tests: 3 pass (carousel button/keyboard, static reduced-motion/WebGL fallback, lazy 3D mount and route navigation). They are not full acceptance coverage for all ten effects.
- Eight widths 320, 375, 390, 430, 768, 1024, 1440, 1920: local headless Chromium screenshots and document-width checks, reduced motion; no overflow or page errors in that pass. See `artifacts/w11/`. Only selected screenshots were visually inspected, not every transition.
- Local unthrottled headless Chromium production preview, software rendering, three fresh contexts per width: initial LCP 420–492 ms and initial CLS 0–0.0095; `artifacts/w11/performance.json`. These are lab-only optimistic measurements, not field data or an INP audit. INP was not measured.
- No TypeScript check is configured. No complete Lighthouse audit, video, W10/W11 comparison, full ten-effect evidence, or production deployment verification was completed.

Vercel was turned off in the latest conversation state, so no deployment was created or verified. Never merge this draft to main or treat the current review as production approval.
