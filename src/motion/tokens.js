/**
 * Central motion tokens for the Sornio website.
 *
 * These values are mirrored as CSS custom properties in `src/styles.css`
 * (`--ease-out`, `--dur-fast`, …). Keep the two in sync: JavaScript uses
 * this module for imperative animation work (GSAP choreography, Lenis
 * smoothing, scroll progress, the 3D scene), CSS uses the custom properties
 * for declarative transitions.
 *
 * Rules of the system (see `public/brand/motion-system.md`):
 * - Prefer compositor-friendly transforms and opacity.
 * - Reveals are short, once-only, and never gate content.
 * - Scroll-linked work is rAF-throttled, suspended offscreen, and
 *   cleaned up on unmount or when reduced motion is enabled.
 * - Reduced motion always yields a complete static presentation.
 * - Lenis only smooths the scroll of capable, pointer-fine, non-touch
 *   desktops; every other visitor keeps native scrolling.
 */
export const MOTION = {
  ease: {
    out: 'cubic-bezier(.22,.61,.21,1)',
    inOut: 'cubic-bezier(.45,.05,.2,1)',
    soft: 'cubic-bezier(.2,.72,.24,1)',
  },
  // GSAP-readable easing aliases. GSAP accepts the cubic-bezier string form.
  gsap: {
    out: 'power3.out',
    inOut: 'power2.inOut',
    soft: 'power2.out',
    expo: 'expo.out',
  },
  duration: {
    fast: 160,
    base: 320,
    slow: 640,
    scene: 900,
  },
  stagger: 70,
};

/**
 * Lenis smoothing is deliberately conservative: a short duration and a
 * gentle easing curve keep the page feeling immediate while removing the
 * mechanical edge of raw wheel scrolling. Touch devices and reduced-motion
 * users never reach this path.
 */
export const LENIS = {
  duration: 1.05,
  // The classic Lenis smoothing curve.
  easing: (t) => Math.min(1, 1.0001 - Math.pow(2, -10 * t)),
  wheelMultiplier: 1,
  touchMultiplier: 1,
  lerp: 0.1,
};
