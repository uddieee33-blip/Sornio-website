import { useEffect, useRef } from 'react';

/**
 * Reports scroll progress (0–1) for a section containing a sticky child,
 * using rAF-throttled scroll/resize listeners.
 *
 * The callback receives the progress and the section element so scenes
 * can mutate DOM nodes directly (transforms, stroke offsets) without
 * triggering React re-renders on every scroll frame. Listeners and any
 * pending frame are always cleaned up.
 *
 * When `enabled` is false (for example under reduced motion) the
 * `onReset` callback runs once so the scene settles into its complete
 * static state; if no `onReset` is given, the progress callback is
 * invoked once with 0.
 *
 * @param {(progress: number, section: HTMLElement) => void} onProgress
 * @param {{ enabled?: boolean, onReset?: ((section: HTMLElement) => void) | null, stickySelector?: string }} [options]
 * @returns {React.RefObject<HTMLElement>}
 */
export function useScrollProgress(onProgress, { enabled = true, onReset = null, stickySelector = '[data-sticky]' } = {}) {
  const ref = useRef(null);
  const callbackRef = useRef(onProgress);
  const resetRef = useRef(onReset);

  useEffect(() => {
    callbackRef.current = onProgress;
  });
  useEffect(() => {
    resetRef.current = onReset;
  });

  useEffect(() => {
    const section = ref.current;
    if (!section) return undefined;

    const compute = () => {
      const box = section.getBoundingClientRect();
      const sticky = section.querySelector(stickySelector);
      const stickyHeight = sticky ? sticky.offsetHeight : 0;
      const travel = Math.max(1, section.offsetHeight - stickyHeight);
      const stickyTop = sticky ? Number.parseFloat(getComputedStyle(sticky).top) || 0 : 0;
      return Math.max(0, Math.min(1, (stickyTop - box.top) / travel));
    };

    if (!enabled) {
      if (resetRef.current) resetRef.current(section);
      else callbackRef.current(0, section);
      return undefined;
    }

    let frame = 0;
    const paint = () => {
      frame = 0;
      callbackRef.current(compute(), section);
    };
    const requestPaint = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('scroll', requestPaint, { passive: true });
    window.addEventListener('resize', requestPaint, { passive: true });
    return () => {
      window.removeEventListener('scroll', requestPaint);
      window.removeEventListener('resize', requestPaint);
      if (frame) window.cancelAnimationFrame(frame);
      if (resetRef.current) resetRef.current(section);
    };
  }, [enabled, stickySelector]);

  return ref;
}
