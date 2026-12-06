import { useEffect, useRef, useState } from 'react';

/**
 * Observes an element and reports when it enters the viewport.
 *
 * Used for once-only reveals and for triggering timed motion sequences
 * (for example the transaction-flow graphic). When IntersectionObserver
 * is unavailable the element is treated as visible from the start, so
 * content is never hidden behind a missing API.
 *
 * @param {{ threshold?: number, rootMargin?: string, once?: boolean }} [options]
 * @returns {[React.RefObject<HTMLElement>, boolean]}
 */
export function useInView({ threshold = 0.2, rootMargin = '0px 0px -40px 0px', once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(
    () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          setInView(false);
        }
      });
    }, { threshold, rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}
