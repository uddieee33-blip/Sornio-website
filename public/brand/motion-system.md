# Sornio website motion system — W08

A centralized, reusable motion system so every animation on the site feels like it belongs to the same product. The system is a **coordinated stack**, not a collection of libraries:

- **Lenis** supplies a calm, short-duration smooth scroll on capable desktops.
- **GSAP + ScrollTrigger** own the scroll-linked storytelling layer.
- **Three.js** owns the spatial hero study, on its own render loop.
- **CSS** keeps the complete, readable end state for every scene and owns all reduced-motion rules.

JavaScript tokens live in `src/motion/tokens.js`; the same values are exposed as CSS custom properties in `src/styles.css` (`--ease-out`, `--dur-fast`, …). Keep the two in sync.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.22,.61,.21,1)` | Reveals, entrances, state changes |
| `--ease-in-out` | `cubic-bezier(.45,.05,.2,1)` | Long scene progress (assembly, flow line) |
| `--ease` | `cubic-bezier(.2,.72,.24,1)` | Legacy alias, kept for existing components |
| `--dur-fast` | `160ms` | Hover/pressed feedback |
| `--dur-base` | `320ms` | Component transitions |
| `--dur-slow` | `640ms` | Chapter reveals, station activation |
| `--dur-scene` | `900ms` | Hero opening sequence |
| `--dur-stagger` | `70ms` | Stagger step between grouped elements |

GSAP easing aliases (`power3.out`, `power2.inOut`) map to the same curves; Lenis uses a 1.05 s smoothing curve with a 0.1 lerp.

## The W08 stack

| Concern | Owner | File |
|---|---|---|
| Smooth scroll + anchor handling + GSAP ticker bridge | Lenis | `src/motion/scroll.js` |
| Masked heading reveals, parallax, hero depth, chapter markers | GSAP ScrollTrigger | `src/motion/choreography.js` |
| Camera choreography, IBL lighting, adaptive resolution | Three.js | `src/components/OrbitScene.jsx` |
| Once-only section reveals, sticky assembly progress, in-view timers | Custom hooks | `src/motion/use{RevealObserver,ScrollProgress,InView}.js` |

Lenis is started only when all of these hold: no `prefers-reduced-motion`, a fine pointer with hover, no coarse pointer, and a viewport wider than 920 px. Otherwise `document.documentElement.dataset.scrollMode` is `native` and the browser scroll natively. Lenis and ScrollTrigger share a single `gsap.ticker` callback, so there are no duplicate animation frames.

## Rules

- **Compositor-friendly only.** Animate `transform` and `opacity`. Never animate layout properties in a loop.
- **Reveals are once-only and never gate content.** Masked heading lines are hidden only after GSAP/ScrollTrigger are confirmed active, and `revealAll()` restores the complete heading if the stack fails or reduced motion is requested.
- **Scroll-linked work is scrubbed or rAF-throttled and suspended offscreen.** `useScrollProgress` drives the clarity assembly by mutating DOM nodes directly (no React re-render per scroll frame). GSAP parallax is scrubbed and self-cleans on `ctx.revert()`.
- **Timed sequences trigger in view.** `useInView` starts once-only sequences (for example the transaction-flow graphic) when the scene is substantially visible.
- **The 3D scene is adaptive and self-suspending.** `OrbitScene` caps device pixel ratio, detects software rasterisers, adjusts resolution from sustained frame time, pauses offscreen or when the tab is hidden, and disposes every geometry, material, texture and the renderer on unmount.
- **No scroll hijacking.** Lenis smooths the scroll position; it never pins the page. Programmatic and anchor scrolling still resolve immediately.
- **Reduced motion is a complete experience.** Every animated scene has a static end state: headings sit in their final position, the assembly sits assembled, the flow shows its final numbers, the 3D scene renders one static frame, and the hero entrance is skipped. The `.motion-reduced` shell class and the `prefers-reduced-motion` media query both enforce this.

## Hooks (`src/motion/`)

- `usePrefersReducedMotion` — tracks the media query, including live changes.
- `useRevealObserver` — once-only `.is-inview` reveals for `[data-reveal]`.
- `useInView` — boolean viewport entry for timed sequences.
- `useScrollProgress` — 0–1 sticky-section progress with direct-DOM callbacks and reset support.
- `scroll.js` — Lenis lifecycle, GSAP ticker bridge, `scrollTo` helper, motion diagnostics.
- `choreography.js` — GSAP ScrollTrigger scenes and the `revealAll()` safety net.
- `tokens.js` — easing/duration constants and the Lenis configuration.
