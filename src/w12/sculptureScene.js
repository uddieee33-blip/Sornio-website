import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * A single curved fin. The profile is a tapered blade with an S-curve spine,
 * extruded with a small bevel so edges catch the key light. Three fins are
 * arranged around a brass axis to form the signature tri-fold monolith.
 */
function createFinGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, -2.25);
  shape.bezierCurveTo(-0.58, -1.05, -0.18, 0.55, 0.3, 2.25);
  shape.lineTo(0.66, 2.25);
  shape.bezierCurveTo(0.38, 0.72, 0.02, -0.62, -0.3, -2.25);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.032,
    bevelThickness: 0.032,
    steps: 1,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -0.08);
  geometry.computeVertexNormals();
  return geometry;
}

function createShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0,0,0,0.62)');
  gradient.addColorStop(0.45, 'rgba(0,0,0,0.34)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function mountSculpture(host, { reducedMotion }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const cameraBase = { x: 6.6, y: 4.1, z: 10.6 };
  camera.position.set(cameraBase.x, cameraBase.y, cameraBase.z);
  camera.lookAt(0, 0, 0);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  host.appendChild(renderer.domElement);

  const sculpture = new THREE.Group();
  scene.add(sculpture);

  const steel = new THREE.MeshPhysicalMaterial({
    color: 0xd9d4c9,
    metalness: 0.88,
    roughness: 0.27,
    clearcoat: 0.42,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.3,
  });
  const graphite = new THREE.MeshPhysicalMaterial({
    color: 0x2c2c2a,
    metalness: 0.52,
    roughness: 0.4,
    clearcoat: 0.72,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.95,
  });
  const brass = new THREE.MeshPhysicalMaterial({
    color: 0xc9a86a,
    metalness: 1.0,
    roughness: 0.23,
    clearcoat: 0.28,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.45,
  });
  const edgeDark = new THREE.MeshPhysicalMaterial({
    color: 0x3a3835,
    metalness: 0.72,
    roughness: 0.34,
    clearcoat: 0.3,
    envMapIntensity: 1.0,
  });

  const finGeometry = createFinGeometry();
  const finMaterials = [
    [steel, edgeDark],
    [graphite, steel],
    [brass, edgeDark],
  ];
  const fins = [];
  const finBase = [];
  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI * 2 + 0.42;
    const radius = 0.58;
    const mesh = new THREE.Mesh(finGeometry, finMaterials[i]);
    mesh.position.set(Math.cos(angle) * radius, (i - 1) * 0.07, Math.sin(angle) * radius);
    mesh.rotation.set(0.05, -angle + Math.PI / 2, (i - 1) * 0.045);
    mesh.scale.set(1, i === 1 ? 1.07 : i === 2 ? 0.95 : 1, 1);
    sculpture.add(mesh);
    fins.push(mesh);
    finBase.push({
      position: mesh.position.clone(),
      rotation: mesh.rotation.clone(),
      scale: mesh.scale.clone(),
    });
  }

  const axisGeometry = new THREE.CapsuleGeometry(0.038, 3.7, 10, 20);
  const axis = new THREE.Mesh(axisGeometry, brass);
  axis.position.set(0, 0, 0);
  sculpture.add(axis);

  const ringGeometry = new THREE.TorusGeometry(1.18, 0.014, 12, 96);
  const ring = new THREE.Mesh(ringGeometry, brass);
  ring.position.set(0, 0.92, 0);
  ring.rotation.set(Math.PI / 2.15, 0.18, 0);
  sculpture.add(ring);

  const shadowTexture = createShadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(4.6, 2.2);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0.15, -2.52, 0.1);
  scene.add(contactShadow);

  scene.add(new THREE.HemisphereLight(0xf2efe7, 0x171614, 1.55));
  const key = new THREE.DirectionalLight(0xfff0d8, 3.4);
  key.position.set(-4.5, 6.5, 5.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcc9d8, 2.6);
  rim.position.set(5.5, 2.2, -6.5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.55);
  fill.position.set(0.5, -3.5, 4.5);
  scene.add(fill);

  let raf = 0;
  let active = true;
  let visible = true;
  let inViewport = true;
  let targetProgress = 0;
  let currentProgress = reducedMotion ? 0 : -0.12;
  let introStart = performance.now();

  const applyProgress = (progress) => {
    const p = clamp01(progress);
    sculpture.rotation.y = -0.52 + p * 1.18;
    sculpture.rotation.x = 0.07 + p * 0.14;
    sculpture.rotation.z = p * 0.045;
    sculpture.position.y = p * 0.34;
    sculpture.position.x = p * 0.12;

    fins.forEach((fin, i) => {
      const base = finBase[i];
      const spread = (i - 1) * p * 0.16;
      fin.position.set(
        base.position.x + Math.cos(base.rotation.y) * spread,
        base.position.y + p * 0.05,
        base.position.z + Math.sin(base.rotation.y) * spread,
      );
      fin.rotation.y = base.rotation.y + p * 0.28;
      fin.rotation.x = base.rotation.x + p * 0.06;
    });

    axis.rotation.y = p * 0.6;
    ring.rotation.z = p * 0.35;
    ring.position.y = 0.92 + p * 0.18;

    const portrait = camera.aspect < 1;
    camera.position.set(
      cameraBase.x - p * 0.7,
      cameraBase.y + p * 0.55,
      (portrait ? 13.6 : cameraBase.z) - p * 1.35,
    );
    camera.lookAt(0, p * 0.18, 0);
  };

  const draw = () => {
    if (!active || !visible || !inViewport) return;
    applyProgress(currentProgress);
    renderer.render(scene, camera);
    host.classList.add('sp-sculpture--ready');
    host.dataset.progress = clamp01(currentProgress).toFixed(3);
  };

  let lastFrame = performance.now();
  const loop = (now = performance.now()) => {
    if (!active) return;
    // Clamp dt so a resumed tab eases back instead of jumping.
    const dt = Math.min(Math.max(now - lastFrame, 0), 100);
    lastFrame = now;
    if (visible && inViewport && !document.hidden) {
      const intro = reducedMotion ? 1 : clamp01((now - introStart) / 1100);
      const easedIntro = 1 - Math.pow(1 - intro, 3);
      const goal = reducedMotion ? 0 : targetProgress;
      const from = reducedMotion ? 0 : -0.12 * (1 - easedIntro);
      // Frame-rate independent smoothing: ~0.085 per frame at 60 Hz
      // (time constant ~190 ms) on any refresh rate.
      const smoothing = 1 - Math.exp(-dt / 190);
      currentProgress = lerp(currentProgress, Math.max(goal, from), smoothing);
      draw();
    }
    raf = requestAnimationFrame(loop);
  };

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };

  const updateTarget = () => {
    if (reducedMotion) {
      targetProgress = 0;
      return;
    }
    const rect = host.getBoundingClientRect();
    const viewport = Math.max(window.innerHeight, 1);
    targetProgress = clamp01((viewport * 0.92 - rect.top) / (viewport * 1.35));
  };

  const onScroll = () => {
    updateTarget();
    if (reducedMotion) draw();
  };

  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) draw();
  };

  const onLost = (event) => {
    event.preventDefault();
    host.classList.remove('sp-sculpture--ready');
    visible = false;
  };

  const onRestored = () => {
    visible = true;
    resize();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const viewportObserver = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((entry) => entry.isIntersecting);
      if (inViewport) draw();
    },
    { rootMargin: '12% 0px 12% 0px' },
  );
  viewportObserver.observe(host);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  updateTarget();
  resize();
  if (reducedMotion) {
    draw();
  } else {
    raf = requestAnimationFrame(loop);
  }

  return () => {
    active = false;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    viewportObserver.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    document.removeEventListener('visibilitychange', onVisibility);
    renderer.domElement.removeEventListener('webglcontextlost', onLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
    host.classList.remove('sp-sculpture--ready');
    finGeometry.dispose();
    axisGeometry.dispose();
    ringGeometry.dispose();
    shadowGeometry.dispose();
    shadowTexture.dispose();
    shadowMaterial.dispose();
    steel.dispose();
    graphite.dispose();
    brass.dispose();
    edgeDark.dispose();
    environment.dispose();
    room.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
