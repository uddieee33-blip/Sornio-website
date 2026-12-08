import { useEffect, useRef } from 'react';

/**
 * Decorative scene. The SVG remains visible until a WebGL frame has rendered.
 * Reduced-motion visitors get the complete static SVG without loading Three.js.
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
    // The arrival transform is applied to this absolutely positioned host directly.
    // Animating a wrapper instead would make that zero-size wrapper the containing
    // block and collapse the sculpture to 0x0 for the duration of the arrival.
    <div ref={host} className="sp-sculpture" data-testid="sculpture" data-sculpture-arrive aria-hidden="true">
      {/* Traced from the WebGL rest pose at desktop so the crossfade to the live
          scene is a refinement, not a change of composition. */}
      <svg className="sp-fallback" viewBox="0 0 700 520" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id="sp-steel" x1="0" y1="0" x2="0.35" y2="1">
            <stop stopColor="#dedbd4" />
            <stop offset="1" stopColor="#8d8a84" />
          </linearGradient>
          <linearGradient id="sp-steel-front" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#a6a49f" />
            <stop offset="1" stopColor="#7d7b76" />
          </linearGradient>
          <linearGradient id="sp-graphite" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#3d3c39" />
            <stop offset="1" stopColor="#1a1a19" />
          </linearGradient>
          <linearGradient id="sp-panel" x1="0" y1="0" x2="0.4" y2="1">
            <stop stopColor="#ece7da" />
            <stop offset="0.62" stopColor="#d9d0bb" />
            <stop offset="1" stopColor="#c7ad78" />
          </linearGradient>
          <radialGradient id="sp-shadow">
            <stop stopColor="#000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="360" cy="492" rx="175" ry="34" fill="url(#sp-shadow)" />
        <path d="M280 33 L318 24 L437 384 L418 392 Z" fill="#2c2b29" />
        <path d="M286 34 L318 27 L432 384 L416 389 Z" fill="url(#sp-panel)" />
        <path d="M338 78 L365 352" stroke="#b8945a" strokeWidth="3" strokeLinecap="round" />
        <path d="M255 47 L268 41 L282 44 L270 50 Z" fill="#c9c6bf" />
        <path d="M255 47 L270 50 L333 433 L318 438 Z" fill="url(#sp-steel)" />
        <path d="M270 50 L282 44 L344 428 L333 433 Z" fill="#6f6d68" />
        <ellipse cx="347" cy="163" rx="121" ry="25" transform="rotate(-8 347 163)" fill="none" stroke="#c9a86a" strokeWidth="2.6" />
        <path d="M383 45 L396 40 L380 487 L366 480 Z" fill="url(#sp-graphite)" />
        <path d="M396 40 L428 30 L404 474 L380 487 Z" fill="url(#sp-steel-front)" />
        <path d="M383 45 L396 40 L428 30 L414 28 Z" fill="#55534f" />
      </svg>
    </div>
  );
}
