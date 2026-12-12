import { useEffect, useRef } from 'react';

/*
 * Decorative sculpture stage.
 *
 * The poster image is rendered from the same scene, camera and shot as the live
 * WebGL canvas (see scripts/render-sculpture-poster.mjs), so the swap is
 * pixel-matched. It is the complete experience for reduced-motion visitors
 * (Three.js is never downloaded) and the fallback when WebGL is unavailable or
 * the context is lost.
 *
 * The scene no longer listens to scroll: the chapter controller in
 * `actMotion.js` owns one normalized progress value and writes it through
 * `host.__setSculptureProgress`, exposed here once the scene has mounted.
 */
export default function Sculpture({ reducedMotion }) {
  const host = useRef(null);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const node = host.current;
    let disposed = false;
    let cleanup = () => {};
    // W13: the scene module (three.module, ~175 kB gzip) used to start fetching
    // during startup, competing with the webfonts for bandwidth in the exact
    // window the LCP headline paints. The poster is already on screen (the swap
    // is pixel-matched), so the import is deferred to browser idle — the scene
    // is typically ready a few hundred ms later, invisible to the visitor, and
    // the timeout guarantees it starts even when the main thread stays busy.
    const start = () =>
      import('./sculptureScene')
        .then(({ mountSculpture }) => {
          if (!disposed && node) {
            cleanup = mountSculpture(node, { reducedMotion });
            window.dispatchEvent(new CustomEvent('sornio:sculpture-ready'));
          }
        })
        .catch(() => {});
    let idleId = 0;
    let timerId = 0;
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(start, { timeout: 1200 });
    } else {
      timerId = window.setTimeout(start, 250);
    }
    return () => {
      disposed = true;
      if (idleId) window.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
      cleanup();
    };
  }, [reducedMotion]);

  return (
    <div ref={host} className="sp-sculpture" data-testid="sculpture" aria-hidden="true">
      <img
        className="sp-fallback"
        src="/w12/sculpture-960.webp"
        srcSet="/w12/sculpture-640.webp 640w, /w12/sculpture-960.webp 960w, /w12/sculpture-1440.webp 1440w"
        sizes="(max-width: 760px) 92vw, 46vw"
        width="960"
        height="1200"
        alt=""
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
