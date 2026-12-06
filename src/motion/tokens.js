/**
 * Central motion tokens for the Sornio website.
 *
 * These values are mirrored as CSS custom properties in `src/styles.css`
 * (`--ease-out`, `--dur-fast`, …). Keep the two in sync: JavaScript uses
 * this module for imperative animation work (scroll progress, the 3D
 * scene), CSS uses the custom properties for declarative transitions.
 *
 * Rules of the system (see `public/brand/motion-system.md`):
 * - Prefer compositor-friendly transforms and opacity.
 * - Reveals are short, once-only, and never gate content.
 * - Scroll-linked work is rAF-throttled, suspended offscreen, and
 *   cleaned up on unmount or when reduced motion is enabled.
 * - Reduced motion always yields a complete static presentation.
 */
export const MOTION = {
  ease: {
    out: 'cubic-bezier(.22,.61,.21,1)',
    inOut: 'cubic-bezier(.45,.05,.2,1)',
    soft: 'cubic-bezier(.2,.72,.24,1)',
  },
  duration: {
    fast: 160,
    base: 320,
    slow: 640,
    scene: 900,
  },
  stagger: 70,
};
