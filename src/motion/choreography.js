import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from './tokens';

gsap.registerPlugin(ScrollTrigger);

/**
 * W08 motion choreography.
 *
 * GSAP + ScrollTrigger own the scroll-linked storytelling layer: masked text
 * reveals, layered parallax and the hero's depth response. Lenis (see
 * `scroll.js`) supplies the smoothed scroll position; the 3D scene supplies
 * its own camera work. Everything here is an enhancement — the same effect
 * exposes `revealAll()` and honours reduced motion so the page is never
 * hidden behind an animation.
 */

let active = null;

/** Returns every animated layer to its complete, readable static state. */
export function revealAll() {
  gsap.set('[data-reveal-heading] .reveal-line-inner', { yPercent: 0, clearProps: 'transform' });
  gsap.set('[data-parallax]', { clearProps: 'transform' });
  gsap.set('[data-hero-depth]', { clearProps: 'transform' });
  gsap.set('[data-chapter-index]', { clearProps: 'transform,opacity' });
}

/**
 * Builds the scroll-linked choreography.
 * @param {{ reducedMotion?: boolean }} [options]
 * @returns {{ kill: () => void, refresh: () => void }}
 */
export function initChoreography({ reducedMotion = false } = {}) {
  if (active) active.kill();

  if (reducedMotion || typeof window === 'undefined') {
    revealAll();
    ScrollTrigger.refresh();
    active = { kill() {}, refresh() {} };
    return active;
  }

  const ctx = gsap.context(() => {
    // --- Masked text reveals -------------------------------------------------
    // Headings are split into clamped lines; each line rises out of its mask
    // once, when the heading approaches the viewport. Under reduced motion or
    // if ScrollTrigger is unavailable, revealAll() leaves the final state.
    gsap.utils.toArray('[data-reveal-heading]').forEach((heading) => {
      const lines = heading.querySelectorAll('.reveal-line-inner');
      if (!lines.length) return;
      gsap.set(lines, { yPercent: 112 });
      gsap.to(lines, {
        yPercent: 0,
        duration: 1.05,
        ease: MOTION.gsap.out,
        stagger: 0.1,
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
      });
    });

    // --- Layered parallax ----------------------------------------------------
    // Slow, scrubbed vertical drift for large compositional layers. The
    // distance is small so the page never feels detached from the scroll.
    gsap.utils.toArray('[data-parallax]').forEach((layer) => {
      const speed = Number(layer.dataset.parallax) || 0.1;
      gsap.fromTo(
        layer,
        { y: () => speed * 140 },
        {
          y: () => -speed * 140,
          ease: 'none',
          scrollTrigger: { trigger: layer, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      );
    });

    // --- Hero depth response -------------------------------------------------
    // As the first chapter leaves the viewport the hero's layered planes
    // recede at different rates, giving the opening a sense of spatial depth
    // without pinning or locking the scroll.
    const hero = document.querySelector('.hero');
    if (hero) {
      const depthLayers = gsap.utils.toArray('[data-hero-depth]');
      if (depthLayers.length) {
        gsap.fromTo(
          depthLayers,
          { transformOrigin: 'center center' },
          {
            yPercent: (index, target) => -(Number(target.dataset.heroDepth) || 0.1) * 120,
            scale: (index, target) => 1 + (Number(target.dataset.heroDepth) || 0.1) * 0.16,
            opacity: (index, target) => 1 - (Number(target.dataset.heroDepth) || 0.1) * 0.7,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.4 },
          },
        );
      }
    }

    // --- Chapter markers -----------------------------------------------------
    // A quiet rise for the ruled chapter indexes, distinct from the headings.
    gsap.utils.toArray('[data-chapter-index]').forEach((marker) => {
      gsap.fromTo(
        marker,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: MOTION.gsap.out,
          scrollTrigger: { trigger: marker, start: 'top 92%', once: true },
        },
      );
    });
  });

  // Safety net: if ScrollTrigger never produced a trigger (unsupported
  // environment, interrupted init), reveal everything rather than leave the
  // page masked.
  const safety = window.setTimeout(() => {
    if (!ScrollTrigger.getAll().length) revealAll();
  }, 2200);

  const kill = () => {
    window.clearTimeout(safety);
    ctx.revert();
    if (active) active = null;
  };

  const refresh = () => ScrollTrigger.refresh();

  active = { kill, refresh };
  return active;
}

/** Re-render triggers after fonts/images settle so positions stay accurate. */
export function refreshChoreography() {
  window.requestAnimationFrame(() => ScrollTrigger.refresh());
}
