import { useEffect, useRef } from 'react';

/**
 * W12.6 · three.js is loaded on demand, not with the module.
 *
 * W12.5 imported three at the top of this file, so the sculpture's chunk
 * carried the whole library on the critical path. Measured on a 1440 viewport
 * with a CPU profile, first load produced an 882 ms long task, 860 ms of it
 * inside this module and almost all of that parsing and evaluating three.js
 * before a single shader was compiled. Nothing here needs three.js until the
 * sculpture is about to be seen, so the library is imported when the host is
 * one viewport away, and the shader program is compiled asynchronously through
 * KHR_parallel_shader_compile where the driver exposes it. The static
 * fallback stays visible throughout: no layout depends on the canvas.
 */
export default function OperationsModel() {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !window.WebGLRenderingContext) return undefined;
    let cancelled = false;
    let teardown;

    const start = async () => {
      let THREE;
      try {
        THREE = await import('three');
      } catch {
        return;
      }
      if (cancelled) return;
      teardown = await mount(THREE, el);
    };

    // Wait for the section to approach the viewport before paying for the
    // library. An observer rather than a timer: the chapter is inside the
    // homepage, so on a fast scroll the import starts sooner and on a bounce
    // it never starts at all.
    const arm = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          arm.disconnect();
          start();
        }
      },
      { rootMargin: '100% 0px' },
    );
    arm.observe(el);

    return () => {
      cancelled = true;
      arm.disconnect();
      teardown?.();
    };
  }, []);
  return <div ref={host} className="w11-operations-model" data-testid="operations-model" aria-hidden="true" />;
}

// A layered register: plates represent a transaction, stock, payment and records.
// It is a visual metaphor, not a rendering of the Sornio interface.
const CONTEXT_ATTRIBUTES = {
  alpha: true,
  antialias: true,
  depth: true,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: 'low-power',
  failIfMajorPerformanceCaveat: false,
};

async function mount(THREE, el) {

  // One context, created here and handed to three.js.
  //
  // W12.5 constructed `new THREE.WebGLRenderer()` directly. When WebGL is
  // unavailable (a strict policy, a disabled software rasteriser, a locked-down
  // GPU) three logs a console error of its own before throwing, so a try/catch
  // left a page error behind. The W12.6 first pass fixed that by probing with a
  // throwaway canvas and releasing it with WEBGL_lose_context — correct, but it
  // tore down the driver process only to initialise a second one immediately
  // after: measured 966 ms for the renderer after a 7 ms probe.
  //
  // Getting the context from the canvas we are about to use removes both
  // problems. There is no error path for three to log, because the renderer
  // never calls getContext itself; there is no second initialisation, because
  // there is no second context. If the context is null we return early and the
  // static fallback stays, which is the intended behaviour.
  const canvas = document.createElement('canvas');
  let context;
  try {
    context = canvas.getContext('webgl2', CONTEXT_ATTRIBUTES) || canvas.getContext('webgl', CONTEXT_ATTRIBUTES);
  } catch {
    context = null;
  }
  if (!context) return undefined;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return undefined;
  }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    camera.position.set(5.2, 4.5, 7.5); camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xe9e0d1, 0x18150f, 2));
    const key = new THREE.DirectionalLight(0xf4ead5, 3); key.position.set(3, 8, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xcbb290, 2.5); rim.position.set(-6, 3, -4); scene.add(rim);
    const group = new THREE.Group(); scene.add(group);
    const dark = new THREE.MeshStandardMaterial({ color: 0x3a352d, metalness: .78, roughness: .29 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xc9bda8, metalness: .85, roughness: .25 });
    const inset = new THREE.MeshStandardMaterial({ color: 0x191612, metalness: .5, roughness: .42 });
    const plates = [];
    for (let i = 0; i < 4; i++) {
      const layer = new THREE.Group(); layer.position.y = (i - 1.5) * .39;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, .14, 2.6), dark); layer.add(slab);
      const face = new THREE.Mesh(new THREE.BoxGeometry(3.35, .025, 2.15), inset); face.position.y = .08; layer.add(face);
      // Continuous machined register bars, aligned to the four operational layers.
      for (let j = 0; j < 3; j++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7 - j * .25, .035, .055), edge); bar.position.set(-.45, .11, -.55 + j * .42); layer.add(bar); }
      const marker = new THREE.Mesh(new THREE.BoxGeometry(.38, .04, .38), edge); marker.position.set(1.16, .12, .52); layer.add(marker);
      group.add(layer); plates.push(layer);
    }
    const rails = [];
    for (const x of [-1.72, 1.72]) for (const z of [-1.1, 1.1]) { const rail = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 2.45, 12), edge); rail.position.set(x, 0, z); group.add(rail); rails.push(rail); }
    let frame = 0, visible = false, disposed = false, progress = 0;
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const scroll = () => { const r = el.getBoundingClientRect(); progress = THREE.MathUtils.clamp((window.innerHeight - r.top) / (window.innerHeight + r.height), 0, 1); };
    const draw = () => { frame = 0; if (!visible || document.hidden || disposed) return; group.rotation.y = -.22 + progress * .7; group.rotation.x = .08 + progress * .12; plates.forEach((p,i) => { p.position.y = (i - 1.5) * (.35 + progress * .17); }); renderer.render(scene, camera); frame = requestAnimationFrame(draw); };
    // `ready` gates the first frame on the shader program being compiled, so the
    // frame that becomes visible is not also the frame that blocks for compile.
    let ready = false;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && ready && !frame) draw(); else if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; } });
    const ro = new ResizeObserver(resize); io.observe(el); ro.observe(el);
    const visibility = () => { if (!document.hidden && visible && !frame) draw(); };
    window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', visibility); resize(); scroll();
    // KHR_parallel_shader_compile lets the driver compile while the main thread
    // keeps painting. Only used when the context actually reports it: calling
    // compileAsync without the extension makes three.js log a warning of its
    // own, and a warning a visitor cannot act on is still noise in the console.
    // Without it, the first render compiles synchronously — measured 24 ms here.
    if (context.getExtension('KHR_parallel_shader_compile')) {
      try { await renderer.compileAsync(scene, camera); } catch { /* fall through to sync compile */ }
    }
    if (disposed) return undefined;
    ready = true;
    if (visible && !frame) draw();
    return () => { disposed = true; cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', visibility); group.traverse((o) => o.geometry?.dispose()); dark.dispose(); edge.dispose(); inset.dispose(); renderer.dispose(); renderer.domElement.remove(); };
}
