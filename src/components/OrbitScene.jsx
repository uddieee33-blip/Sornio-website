import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const MAX_PIXEL_RATIO = 1.25;
const MIN_PIXEL_RATIO = 0.7;
// The scene is calm by design: cap the idle frame rate so a slow drift never
// competes with the page's own interactions.
const MIN_FRAME_INTERVAL = 30;

/**
 * Software rasterisers (SwiftShader, llvmpipe) deliver a correct but slow
 * frame. Detect them once so the scene can drop to a cheaper render budget
 * instead of heating a weak GPU for a decorative study.
 */
function detectSoftwareRenderer(renderer) {
  try {
    const gl = renderer.getContext();
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    const name = extension
      ? String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

const clamp01 = (value) => Math.max(0, Math.min(1, value));

/**
 * A small, deliberately crafted real-time scene: a stepped graphite monolith
 * on a reflective floor, joined by a copper seam and a single orbit ring.
 *
 * It is a brand study, not a product demo — core page content never depends
 * on WebGL. The scene:
 *  - lights the materials with a real image-based environment (PMREM) so the
 *    metal and clearcoat read as physical rather than flat,
 *  - responds to the pointer and to scroll with a slow camera dolly,
 *  - adapts its render resolution to the device's sustained frame rate,
 *  - suspends when offscreen or when the tab is hidden, and
 *  - disposes every geometry, material, texture and the renderer on unmount.
 */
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
    let scrollProgress = 0;
    let softwareRenderer = false;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    let frameSamples = [];
    let qualityLock = 0;

    const scene = new Scene();
    scene.fog = new Fog(0x191c18, 9.5, 24);
    const camera = new PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.set(0, 0.55, 9.4);

    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      softwareRenderer = detectSoftwareRenderer(renderer);
      if (softwareRenderer) {
        pixelRatio = Math.min(pixelRatio, 0.8);
        renderer.setPixelRatio(pixelRatio);
      } else {
        renderer.setPixelRatio(pixelRatio);
      }
      renderer.setSize(host.clientWidth, host.clientHeight, false);
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);
    } catch {
      return undefined;
    }

    // Image-based lighting: a neutral room baked to a PMREM gives the metals
    // and clearcoat coherent reflections without shipping an HDR file.
    let environment = null;
    let pmrem = null;
    try {
      pmrem = new PMREMGenerator(renderer);
      environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = environment;
      scene.environmentIntensity = 0.5;
    } catch {
      environment = null;
    }

    const assembly = new Group();
    scene.add(assembly);

    scene.add(new AmbientLight(0x9aa08c, 0.55));
    const keyLight = new DirectionalLight(0xffe7c4, 2.6);
    keyLight.position.set(-4, 6, 5);
    scene.add(keyLight);
    const rimLight = new PointLight(0xc97858, 20, 16);
    rimLight.position.set(3.6, -0.8, 2.6);
    scene.add(rimLight);

    // Standard PBR for the broad plates keeps the frame affordable; the clearcoat
    // physical treatment is reserved for the core and the copper accent.
    const graphite = new MeshStandardMaterial({ color: 0x2b2f28, metalness: 0.55, roughness: 0.36, envMapIntensity: 0.9 });
    const obsidian = new MeshPhysicalMaterial({ color: 0x141713, metalness: 0.42, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1 });
    const softMetal = new MeshStandardMaterial({ color: 0xcbbfa8, metalness: 0.9, roughness: 0.24, envMapIntensity: 1.1 });
    const copper = new MeshPhysicalMaterial({ color: 0xc97858, metalness: 0.85, roughness: 0.28, clearcoat: 0.3, envMapIntensity: 1.2 });

    const plate = (width, height, depth, y, material, radius = 0.035) => {
      const mesh = new Mesh(new RoundedBoxGeometry(width, height, depth, 4, radius), material);
      mesh.position.set(0, y, 0);
      assembly.add(mesh);
      return mesh;
    };

    // A stepped plinth rises to a single tall core — one quiet, precise mass.
    plate(3.5, 0.3, 2.0, -1.42, obsidian, 0.05);
    plate(3.05, 0.17, 1.6, -1.16, graphite);
    plate(2.5, 0.16, 1.26, -0.9, graphite);
    plate(1.9, 0.15, 0.94, -0.66, softMetal, 0.03);
    const seam = plate(2.52, 0.022, 1.28, -1.03, copper, 0.01);
    seam.material = copper;
    const core = new Mesh(new RoundedBoxGeometry(0.92, 1.55, 0.92, 5, 0.05), obsidian);
    core.position.set(0, 0.28, 0.05);
    assembly.add(core);
    const coreSeam = new Mesh(new RoundedBoxGeometry(0.94, 0.02, 0.94, 2, 0.008), copper);
    coreSeam.position.set(0, 0.62, 0.05);
    assembly.add(coreSeam);

    // Reflective floor plus a warm pool of light — a controlled studio, not a void.
    const floor = new Mesh(new CircleGeometry(9, 72), new MeshPhysicalMaterial({ color: 0x141713, metalness: 0.5, roughness: 0.42, clearcoat: 0.4, envMapIntensity: 0.7 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.6;
    scene.add(floor);

    const poolTexture = new CanvasTexture((() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const context = canvas.getContext('2d');
      const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
      gradient.addColorStop(0, 'rgba(226,178,138,0.55)');
      gradient.addColorStop(0.45, 'rgba(190,132,96,0.18)');
      gradient.addColorStop(1, 'rgba(190,132,96,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
      return canvas;
    })());
    poolTexture.colorSpace = SRGBColorSpace;
    const pool = new Mesh(
      new CircleGeometry(4.4, 64),
      new MeshBasicMaterial({ map: poolTexture, transparent: true, blending: AdditiveBlending, depthWrite: false }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = -1.58;
    scene.add(pool);

    // One orbit ring and a short copper arc, tilted like a gyroscope.
    const ring = new Mesh(new TorusGeometry(2.2, 0.012, 8, 180), new MeshBasicMaterial({ color: 0xc2b69e, transparent: true, opacity: 0.34 }));
    ring.rotation.x = Math.PI / 2.25;
    ring.position.z = -0.45;
    assembly.add(ring);
    const arc = new Mesh(new TorusGeometry(2.2, 0.022, 8, 90, 1.15), copper);
    arc.rotation.set(Math.PI / 2.25, 0, 0.3);
    arc.position.z = -0.4;
    assembly.add(arc);

    // Four small work objects orbit the core, connected by copper links.
    const satellites = [
      { angle: 0.4, radius: 1.55, y: 0.5, size: 0.28, material: softMetal },
      { angle: 1.9, radius: 1.7, y: 0.1, size: 0.22, material: copper },
      { angle: 3.4, radius: 1.45, y: -0.35, size: 0.25, material: softMetal },
      { angle: 5.0, radius: 1.8, y: 0.32, size: 0.2, material: graphite },
    ];
    const satelliteMeshes = satellites.map((satellite) => {
      const mesh = new Mesh(new RoundedBoxGeometry(satellite.size, satellite.size, satellite.size, 3, 0.03), satellite.material);
      assembly.add(mesh);
      const link = new Mesh(new CylinderGeometry(0.012, 0.012, 1, 6), copper);
      assembly.add(link);
      return { mesh, link, ...satellite };
    });

    const resize = () => {
      if (disposed || !renderer) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const updateScroll = () => {
      if (disposed) return;
      const bounds = host.getBoundingClientRect();
      const height = Math.max(1, bounds.height);
      scrollProgress = clamp01(-bounds.top / height);
      if (inView && reducedMotion) renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      updateScroll();
    });
    resizeObserver.observe(host);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      host.dataset.sceneVisible = String(inView);
      if (inView && !reducedMotion && !frame) frame = requestAnimationFrame(render);
      if (!inView && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (inView && reducedMotion) {
        updateScroll();
        renderer.render(scene, camera);
      }
    }, { threshold: 0.01 });
    visibilityObserver.observe(host);

    const onPointer = (event) => {
      if (event.pointerType !== 'mouse' || reducedMotion) return;
      const box = host.getBoundingClientRect();
      pointerX = ((event.clientX - box.left) / box.width - 0.5) * 0.32;
      pointerY = ((event.clientY - box.top) / box.height - 0.5) * 0.2;
      if (inView && !frame) frame = requestAnimationFrame(render);
    };
    const pointerSurface = host.parentElement ?? host;
    pointerSurface.addEventListener('pointermove', onPointer, { passive: true });

    const onDocumentVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!document.hidden && inView && !reducedMotion && !frame) {
        frame = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onDocumentVisibility);
    window.addEventListener('scroll', updateScroll, { passive: true });

    let lastTime = performance.now();
    let lastPaint = 0;
    function render() {
      frame = 0;
      if (disposed || !renderer || document.hidden || !inView) return;
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;

      // Skip frames that arrive faster than the calm idle cadence. Animation
      // is time-based, so the drift stays smooth while the GPU is left alone.
      if (!reducedMotion && now - lastPaint < MIN_FRAME_INTERVAL) {
        frame = requestAnimationFrame(render);
        return;
      }
      lastPaint = now;

      // Adaptive resolution: nudge the pixel ratio toward the device's
      // sustained budget, so a weak GPU still gets a smooth scene.
      if (!reducedMotion && delta > 0) {
        frameSamples.push(delta);
        if (frameSamples.length >= 40) {
          const average = frameSamples.reduce((sum, value) => sum + value, 0) / frameSamples.length;
          frameSamples = [];
          if (now > qualityLock) {
            if (average > 26 && pixelRatio > MIN_PIXEL_RATIO) {
              pixelRatio = Math.max(MIN_PIXEL_RATIO, pixelRatio - 0.25);
              renderer.setPixelRatio(pixelRatio);
              resize();
              qualityLock = now + 1200;
            } else if (average < 13 && pixelRatio < Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)) {
              pixelRatio = Math.min(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO), pixelRatio + 0.25);
              renderer.setPixelRatio(pixelRatio);
              resize();
              qualityLock = now + 1200;
            }
          }
        }
      }
      host.dataset.quality = pixelRatio.toFixed(2);
      host.dataset.renderer = softwareRenderer ? 'software' : 'hardware';

      currentX += (pointerY - currentX) * 0.035;
      currentY += (pointerX - currentY) * 0.035;
      assembly.rotation.x = -0.24 + currentX;
      assembly.rotation.y = -0.14 + currentY + (reducedMotion ? 0 : now * 0.00006);
      assembly.position.y = reducedMotion ? 0 : Math.sin(now * 0.0005) * 0.035;

      satelliteMeshes.forEach(({ mesh, link, angle, radius, y }, index) => {
        const theta = angle + now * 0.00022 * (index % 2 ? 1 : -1);
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius * 0.55 - 0.2;
        mesh.position.set(x, y, z);
        mesh.rotation.set(now * 0.0004 + index, now * 0.0003, 0);
        const length = Math.hypot(x, y) * 0.5;
        link.scale.y = length;
        link.position.set(x * 0.5, y * 0.5, z * 0.5 + 0.05);
        link.rotation.z = Math.atan2(y, x) + Math.PI / 2;
      });

      // Scroll-linked camera: the study recedes as the chapter leaves.
      const targetZ = 9.4 + scrollProgress * 2.6;
      const targetY = 0.55 + scrollProgress * 1.1;
      camera.position.z += (targetZ - camera.position.z) * 0.06;
      camera.position.y += (targetY - camera.position.y) * 0.06;
      camera.lookAt(0, -0.15, 0);

      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    }

    resize();
    updateScroll();
    renderer.render(scene, camera);
    if (reducedMotion) renderer.render(scene, camera);
    else frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      pointerSurface.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onDocumentVisibility);
      window.removeEventListener('scroll', updateScroll);
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material?.dispose?.();
      });
      poolTexture.dispose();
      environment?.dispose?.();
      pmrem?.dispose?.();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reducedMotion]);

  return <div ref={hostRef} className="orbit-scene" data-hero-depth="0.22" data-testid="orbit-scene" aria-hidden="true"><div className="orbit-fallback"><span/><span/><span/><i/></div></div>;
}
