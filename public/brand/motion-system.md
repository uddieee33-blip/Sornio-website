# Sornio website motion system — W05 refinement

A centralized, reusable motion system so every animation on the site feels like it belongs to the same product. JavaScript tokens live in `src/motion/tokens.js`; the same values are exposed as CSS custom properties in `src/styles.css` (`--ease-out`, `--dur-fast`, …). Keep the two in sync.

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

## Rules

- **Compositor-friendly only.** Animate `transform` and `opacity`. Never animate layout properties in a loop.
- **Reveals are once-only and never gate content.** `[data-reveal]` elements fade/rise once via `useRevealObserver`; without IntersectionObserver or under reduced motion they are visible immediately.
- **Scroll-linked work is rAF-throttled and suspended offscreen.** `useScrollProgress` drives the clarity assembly by mutating DOM nodes directly (no React re-render per scroll frame) and always removes listeners and pending frames on cleanup.
- **Timed sequences trigger in view.** `useInView` starts once-only sequences (for example the transaction-flow graphic) when the scene is substantially visible.
- **The 3D scene suspends itself.** `OrbitScene` pauses rendering when offscreen or when the document is hidden, caps device pixel ratio at 1.4, and disposes all GPU resources on unmount.
- **No scroll hijacking.** The page scrolls naturally; motion follows the user's scroll position rather than controlling it.
- **Reduced motion is a complete experience.** Every animated scene has a static end state: the assembly sits assembled, the flow shows its final numbers, the 3D scene renders one static frame, and the hero entrance is skipped. The `.motion-reduced` shell class and the `prefers-reduced-motion` media query both enforce this.

## Hooks (`src/motion/`)

- `usePrefersReducedMotion` — tracks the media query, including live changes.
- `useRevealObserver` — once-only `.is-inview` reveals for `[data-reveal]`.
- `useInView` — boolean viewport entry for timed sequences.
- `useScrollProgress` — 0–1 sticky-section progress with direct-DOM callbacks and reset support.
- `tokens.js` — easing/duration constants for imperative animation work.
