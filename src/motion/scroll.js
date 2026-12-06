import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { LENIS } from './tokens';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.9, overwrite: 'auto' });

let lenis = null;
let rafBound = false;

/**
 * Smooth scrolling is a desktop, pointer-fine, motion-tolerant enhancement.
 * Touch devices, coarse pointers, small screens and reduced-motion users keep
 * the browser's native scroll behaviour, which remains fully accessible.
 */
export function supportsSmoothScroll() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return false;
  if (window.matchMedia('(max-width: 920px)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  return true;
}

/**
 * Starts Lenis and binds it to GSAP's ticker so ScrollTrigger and the 3D
 * scene share one animation frame instead of competing listeners.
 * Returns the Lenis instance, or null when native scrolling is preferred.
 */
export function initSmoothScroll() {
  if (lenis) return lenis;
  if (!supportsSmoothScroll()) {
    document.documentElement.dataset.scrollMode = 'native';
    window.__sornioMotion = {
      ...(window.__sornioMotion ?? {}),
      lenis: false,
      scrollMode: 'native',
      gsap: true,
      scrollTrigger: true,
    };
    return null;
  }

  lenis = new Lenis({
    duration: LENIS.duration,
    easing: LENIS.easing,
    wheelMultiplier: LENIS.wheelMultiplier,
    touchMultiplier: LENIS.touchMultiplier,
    lerp: LENIS.lerp,
    smoothWheel: true,
    touchInertia: true,
    respectReducedMotion: true,
    anchors: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  if (!rafBound) {
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    rafBound = true;
  }

  document.documentElement.dataset.scrollMode = 'lenis';
  window.__sornioMotion = {
    ...(window.__sornioMotion ?? {}),
    lenis: true,
    scrollMode: 'lenis',
    gsap: true,
    scrollTrigger: true,
  };
  return lenis;
}

/** Stops Lenis, removes the shared ticker callback and restores native scroll. */
export function destroySmoothScroll() {
  if (!lenis) return;
  lenis.destroy();
  lenis = null;
  document.documentElement.dataset.scrollMode = 'native';
}

export function getLenis() {
  return lenis;
}

/** Scrolls to a target through Lenis when available, otherwise natively. */
export function scrollTo(target, options = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.1, ...options });
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
  else target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}
