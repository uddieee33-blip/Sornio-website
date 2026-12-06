import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Unified GSAP + ScrollTrigger choreography for W10 Luminous Precision.
 *
 * Rules:
 * - Never gates essential content when reduced motion is enabled.
 * - Uses compositor-only transforms and opacity.
 * - Runs all page-level triggers inside one `gsap.context()` so route changes
 *   and unmounts clean up completely without leaked listeners.
 */
export function initLuminousChoreography(root, { reducedMotion = false } = {}) {
  if (!root || typeof window === 'undefined') {
    return { refresh: () => {}, kill: () => {} };
  }

  const revealTargets = Array.from(root.querySelectorAll('[data-lp-reveal]'));
  const lineTargets = Array.from(root.querySelectorAll('[data-lp-line]'));
  const heroStagger = Array.from(root.querySelectorAll('[data-lp-hero]'));

  if (reducedMotion) {
    gsap.set([...revealTargets, ...heroStagger], { clearProps: 'all', opacity: 1, y: 0 });
    gsap.set(lineTargets, { clearProps: 'all', scaleX: 1, opacity: 1 });
    window.__sornioMotion = {
      ...(window.__sornioMotion ?? {}),
      choreography: 'static',
      activeTriggers: 0,
    };
    return { refresh: () => {}, kill: () => {} };
  }

  const ctx = gsap.context(() => {
    // Immediate subtle hero settle — never dims above-the-fold H1/copy below full legibility
    // so first paint, LCP, and contrast are crisp at every millisecond.
    if (heroStagger.length) {
      gsap.fromTo(
        heroStagger,
        { y: 12 },
        {
          y: 0,
          duration: 0.48,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    }

    // Section reveals: gentle upward settle once in view, never hiding essential content.
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
        return;
      }
      const delay = Number(el.dataset.lpDelay || 0);
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.56,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        },
      );
    });

    // Hairline architectural rules draw horizontally on arrival.
    lineTargets.forEach((el) => {
      gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        },
      );
    });
  }, root);

  const updateMeta = () => {
    window.__sornioMotion = {
      ...(window.__sornioMotion ?? {}),
      choreography: 'gsap',
      activeTriggers: ScrollTrigger.getAll().length,
    };
  };
  updateMeta();

  return {
    refresh: () => {
      ScrollTrigger.refresh();
      updateMeta();
    },
    kill: () => {
      ctx.revert();
      updateMeta();
    },
  };
}
