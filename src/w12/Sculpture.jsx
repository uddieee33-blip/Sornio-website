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
    // is pixel-matched), so the import starts only after the first paint.
    // W13.2: the controlled investigation (artifacts/w13-2/perf/) proved the
    // poster-first contract was still fragile: the scene's init long tasks
    // (4.6 s under software rendering) could starve the poster's OWN paint —
    // the image fetched at ~100 ms but painted at ~4.4 s behind the blocked
    // main thread. The import is therefore sequenced after the poster image is
    // decoded AND painted (img.decode() + double-rAF), so the visitor always
    // sees the poster before the heavy work begins. On fast hardware this
    // sequencing costs nothing; on weak hardware it is the difference between
    // an immediate poster and a blank stage. A 900 ms ceiling keeps the scene
    // starting even if decode hangs.
    const start = () => {
      if (started) return;
      started = true;
      import('./sculptureScene')
        .then(({ mountSculpture }) => {
          if (!disposed && node) {
            cleanup = mountSculpture(node, { reducedMotion });
            window.dispatchEvent(new CustomEvent('sornio:sculpture-ready'));
          }
        })
        .catch(() => {});
    };
    const afterPosterPainted = () => {
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(start);
      });
      cancelers.push(() => cancelAnimationFrame(raf1), () => cancelAnimationFrame(raf2));
    };
    let started = false;
    const cancelers = [];
    const poster = node.querySelector('img');
    let timerId = window.setTimeout(start, 900);
    cancelers.push(() => window.clearTimeout(timerId));
    if (poster) {
      const decoded = poster.decode ? poster.decode().catch(() => {}) : Promise.resolve();
      decoded.then(afterPosterPainted);
    } else {
      afterPosterPainted();
    }
    return () => {
      disposed = true;
      cancelers.forEach((fn) => fn());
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
