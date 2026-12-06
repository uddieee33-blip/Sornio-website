import { useEffect } from 'react';

/**
 * Adds `.is-inview` to every `[data-reveal]` element as it enters the
 * viewport (once-only). Under reduced motion — or without
 * IntersectionObserver — every target is revealed immediately so the
 * page is complete without animation.
 */
export function useRevealObserver(reducedMotion) {
  useEffect(() => {
    const targets = document.querySelectorAll('[data-reveal]');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-inview'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -36px 0px' });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [reducedMotion]);
}
