import { useEffect, useRef } from 'react';

/** Decorative scene. The SVG remains visible until a WebGL frame has rendered. */
export default function Sculpture({ reducedMotion }) {
  const host = useRef(null);
  useEffect(() => {
    const node = host.current;
    let disposed = false;
    let cleanup = () => {};
    import('./sculptureScene').then(({ mountSculpture }) => {
      if (!disposed && node) cleanup = mountSculpture(node, { reducedMotion });
    }).catch(() => {});
    return () => { disposed = true; cleanup(); };
  }, [reducedMotion]);
  return <div ref={host} className="sp-sculpture" aria-hidden="true">
    <svg className="sp-fallback" viewBox="0 0 700 520" focusable="false"><defs><linearGradient id="sp-metal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d2cec5"/><stop offset=".48" stopColor="#736e68"/><stop offset="1" stopColor="#343331"/></linearGradient></defs><g fill="url(#sp-metal)" stroke="#b7afa1" strokeWidth="1"><path d="M60 210 445 55 640 127 255 282Z"/><path d="M60 300 445 145 640 217 255 372Z"/><path d="M60 390 445 235 640 307 255 462Z"/></g><path d="M350 10 350 500" stroke="#c9bfae" strokeWidth="1" opacity=".7"/></svg>
  </div>;
}
