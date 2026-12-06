import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three';

/** A deliberately small, decorative real-time scene. Core page content never depends on WebGL. */
export default function OrbitScene({ reducedMotion = false }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !window.WebGLRenderingContext) return undefined;

    let renderer;
    let frame = 0;
    let disposed = false;
    let inView = false;
    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 8.5);

    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);
    } catch {
      return undefined;
    }

    const assembly = new Group();
    scene.add(assembly);
    scene.add(new AmbientLight(0xd9cfb9, 1.7));
    const keyLight = new DirectionalLight(0xffead0, 4.2);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);
    const rimLight = new PointLight(0xc66a49, 30, 12);
    rimLight.position.set(3, -1, 3);
    scene.add(rimLight);

    const graphite = new MeshStandardMaterial({ color: 0x3c4037, metalness: 0.72, roughness: 0.28 });
    const softMetal = new MeshStandardMaterial({ color: 0xc8bda6, metalness: 0.82, roughness: 0.24 });
    const copper = new MeshStandardMaterial({ color: 0xc66a49, metalness: 0.62, roughness: 0.32 });
    const darkMetal = new MeshStandardMaterial({ color: 0x252920, metalness: 0.65, roughness: 0.34 });

    const plate = (width, height, depth, y, material, z = 0) => {
      const mesh = new Mesh(new BoxGeometry(width, height, depth), material);
      mesh.position.set(0, y, z);
      assembly.add(mesh);
      const edges = new LineSegments(new EdgesGeometry(mesh.geometry), new LineBasicMaterial({ color: 0xe1d4be, transparent: true, opacity: 0.34 }));
      edges.position.copy(mesh.position);
      assembly.add(edges);
      return mesh;
    };

    // Three stacked operational layers resolve into one precise, quiet center.
    plate(3.05, 0.14, 1.48, -0.88, darkMetal);
    plate(2.52, 0.12, 1.18, -0.49, graphite, 0.04);
    plate(1.8, 0.12, 0.88, -0.1, softMetal, 0.08);
    const core = new Mesh(new BoxGeometry(0.76, 0.54, 0.76), graphite);
    core.position.set(0, 0.4, 0.12);
    assembly.add(core);
    const coreEdges = new LineSegments(new EdgesGeometry(core.geometry), new LineBasicMaterial({ color: 0xe6d8be, transparent: true, opacity: 0.8 }));
    coreEdges.position.copy(core.position);
    assembly.add(coreEdges);

    // Four small, distinct work objects orbit the central system, joined by copper links.
    const satellites = [
      [-1.45, 0.47, 0.2], [1.5, 0.55, -0.1], [-1.18, -0.17, 0.48], [1.22, -0.28, 0.32],
    ];
    satellites.forEach(([x, y, z], index) => {
      const size = index % 2 ? 0.24 : 0.31;
      const block = new Mesh(new BoxGeometry(size, size, size), index === 1 ? copper : softMetal);
      block.position.set(x, y, z);
      assembly.add(block);
      const connector = new Mesh(new CylinderGeometry(0.012, 0.012, Math.hypot(x, y) * 0.55, 6), copper);
      connector.position.set(x * 0.48, y * 0.48, z * 0.5 + 0.04);
      connector.rotation.z = Math.atan2(y, x) + Math.PI / 2;
      assembly.add(connector);
    });

    const ringGeometry = new TorusGeometry(2.13, 0.008, 4, 120);
    const orbit = new Mesh(ringGeometry, new MeshBasicMaterial({ color: 0xc2b69e, transparent: true, opacity: 0.37 }));
    orbit.rotation.x = Math.PI / 2.3;
    orbit.position.z = -0.56;
    assembly.add(orbit);
    const arc = new Mesh(new TorusGeometry(2.14, 0.018, 4, 56, 1.18), copper);
    arc.rotation.set(Math.PI / 2.3, 0, 0.28);
    arc.position.z = -0.52;
    assembly.add(arc);
    assembly.rotation.x = -0.28;
    assembly.rotation.y = -0.17;

    const resize = () => {
      if (disposed || !renderer) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      host.dataset.sceneVisible = String(inView);
      if (inView && !reducedMotion && !frame) frame = requestAnimationFrame(render);
      if (!inView && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (inView && reducedMotion) renderer.render(scene, camera);
    }, { threshold: 0.01 });
    visibilityObserver.observe(host);
    const onPointer = (event) => {
      if (event.pointerType !== 'mouse' || reducedMotion) return;
      const box = host.getBoundingClientRect();
      pointerX = ((event.clientX - box.left) / box.width - 0.5) * 0.34;
      pointerY = ((event.clientY - box.top) / box.height - 0.5) * 0.22;
      if (inView && !frame) frame = requestAnimationFrame(render);
    };
    const pointerSurface = host.parentElement ?? host;
    pointerSurface.addEventListener('pointermove', onPointer, { passive: true });
    const onDocumentVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!document.hidden && inView && !reducedMotion && !frame) frame = requestAnimationFrame(render);
    };
    document.addEventListener('visibilitychange', onDocumentVisibility);

    function render() {
      frame = 0;
      if (disposed || !renderer || document.hidden || !inView) return;
      currentX += (pointerY - currentX) * 0.035;
      currentY += (pointerX - currentY) * 0.035;
      assembly.rotation.x = -0.28 + currentX;
      assembly.rotation.y = -0.17 + currentY + (reducedMotion ? 0 : Math.sin(performance.now() * 0.00018) * 0.035);
      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    }

    resize();
    renderer.render(scene, camera);
    if (reducedMotion) renderer.render(scene, camera);
    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      pointerSurface.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onDocumentVisibility);
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reducedMotion]);

  return <div ref={hostRef} className="orbit-scene" data-testid="orbit-scene" aria-hidden="true"><div className="orbit-fallback"><span/><span/><span/><i/></div></div>;
}
