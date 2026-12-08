import { useEffect, useRef } from 'react';

/*
 * Decorative sculpture stage.
 *
 * The poster image is rendered from the same scene, camera and frame aspect as
 * the live WebGL canvas (see scripts/render-sculpture-poster.mjs), so the
 * swap is pixel-matched at every viewport. It is the complete experience for
 * reduced-motion visitors (Three.js is never downloaded) and the fallback when
 * WebGL is unavailable or the context is lost.
 */
export default function Sculpture({ reducedMotion }) {
  const host = useRef(null);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const node = host.current;
    let disposed = false;
    let cleanup = () => {};
    import('./sculptureScene')
      .then(({ mountSculpture }) => {
        if (!disposed && node) cleanup = mountSculpture(node, { reducedMotion });
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cleanup();
    };
  }, [reducedMotion]);

  return (
    <div ref={host} className="sp-sculpture" data-testid="sculpture" aria-hidden="true">
      <img
        className="sp-fallback"
        src="/w12/sculpture-960.webp"
        srcSet="/w12/sculpture-640.webp 640w, /w12/sculpture-960.webp 960w, /w12/sculpture-1440.webp 1440w"
        sizes="(max-width: 760px) 80vw, 46vh"
        width="960"
        height="1200"
        alt=""
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
