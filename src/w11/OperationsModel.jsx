import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// A layered register: plates represent a transaction, stock, payment and records.
// It is a visual metaphor, not a rendering of the Sornio interface.
export default function OperationsModel() {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !window.WebGLRenderingContext) return undefined;
    // Ask the browser for a context before handing a canvas to three.js. When
    // WebGL is blocked (a strict policy, a software-renderer fallback that has
    // been switched off, a locked-down GPU) `new WebGLRenderer()` logs a
    // console error of its own before throwing, so a caught exception is not
    // enough: the static fallback would be correct but the page would still
    // report an error a visitor's console should never contain. Probe first,
    // release the probe context, and leave the fallback untouched if it fails.
    let probe;
    try {
      const canvas = document.createElement('canvas');
      probe = canvas.getContext('webgl2') || canvas.getContext('webgl');
    } catch {
      probe = null;
    }
    if (!probe) return undefined;
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return undefined; }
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
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !frame) draw(); else if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; } });
    const ro = new ResizeObserver(resize); io.observe(el); ro.observe(el);
    const visibility = () => { if (!document.hidden && visible && !frame) draw(); };
    window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', visibility); resize(); scroll();
    return () => { disposed = true; cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', visibility); group.traverse(o => o.geometry?.dispose()); dark.dispose(); edge.dispose(); inset.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  return <div ref={host} className="w11-operations-model" data-testid="operations-model" aria-hidden="true" />;
}
