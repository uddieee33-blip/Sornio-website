import * as THREE from 'three';

/*
 * Sornio tri-fin sculpture (W12.3).
 *
 * Three sculpted blades rise from one machined collar and twist around a
 * turned needle spine. Each blade has an airfoil cross-section (thick at the spine,
 * finishing in a softly rounded knife edge), a sail-like tapering silhouette,
 * a slight camber and a helical sweep. Materials are deliberately different —
 * brushed titanium, graphite ceramic and ivory ceramic — so the object reads
 * as one form in three values. The only warm metal is a fine inlay on the
 * collar.
 *
 * Framing is aspect-independent: the camera always frames the same "contain"
 * box (FRAME_ASPECT), so the pre-rendered poster image shown before WebGL is
 * ready (and to reduced-motion visitors) matches the live canvas exactly at
 * any viewport size.
 */

export const FRAME_ASPECT = 4 / 5;
const BASE_FOV = 23;
const REST_ROTATION = -0.4;

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

const BLADE = {
  height: 4.5,
  width: 0.84,
  thickness: 0.118,
  rootRadius: 0.012,
  twist: 0.98,
  camber: 0.2,
};

/** Blade half-width envelope along the height (v in 0..1): a sail that swells low and tapers to a fine tip. */
function bladeWidth(v) {
  const swell = Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.98)), 0.62);
  const taper = 1 - 0.8 * Math.pow(v, 1.55);
  // The last 12 % closes to a true point so tips never read as ribbons or flags.
  const close = v > 0.88 ? Math.pow(1 - (v - 0.88) / 0.12, 0.8) : 1;
  return (BLADE.width * (0.4 + 0.6 * swell) * taper + 0.01) * close;
}

/** Airfoil half-thickness across the blade (x: 0 at spine, 1 at the outer edge). */
function bladeHalfThickness(x, v) {
  const t = BLADE.thickness * (1 - 0.6 * v);
  // Linear taper towards the edge, finished with a rounded bead over the last 7 %.
  const taper = t * (0.4 + 0.6 * (1 - x));
  const e = Math.max(0, x - 0.93) / 0.07;
  return taper * Math.sqrt(Math.max(0, 1 - e * e));
}

function createBladeGeometry(nv = 120, nu = 48) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const cols = nu + 1;

  for (let i = 0; i <= nv; i += 1) {
    const v = i / nv;
    const y = BLADE.height * v;
    const w = bladeWidth(v);
    const theta = BLADE.twist * smooth(Math.min(1, v * 1.08));
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    // A gentle outward lean in the upper half gives the silhouette a drawn curve rather than a straight taper.
    const lean = 0.1 * Math.sin(Math.PI * v) - 0.05 * v;

    for (let j = 0; j <= nu; j += 1) {
      const phi = (j / nu) * Math.PI * 2;
      const x = (1 - Math.cos(phi)) / 2;
      const side = phi <= Math.PI ? 1 : -1;
      const d = side * bladeHalfThickness(x, v) + BLADE.camber * x * x * (0.55 + 0.45 * (1 - v));
      const r = BLADE.rootRadius + w * x + lean * x;
      // Radial (r) and tangential (d) coordinates in the blade's rotating frame.
      positions.push(r * cos - d * sin, y - 0.12 * x * (1 - v) * (1 - v), r * sin + d * cos);
      uvs.push(j / nu, v);
    }
  }

  for (let i = 0; i < nv; i += 1) {
    for (let j = 0; j < nu; j += 1) {
      const a = i * cols + j;
      const b = a + cols;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  // Close the fine tip.
  const tipCenter = positions.length / 3;
  const top = nv * cols;
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (let j = 0; j < nu; j += 1) {
    cx += positions[(top + j) * 3];
    cy += positions[(top + j) * 3 + 1];
    cz += positions[(top + j) * 3 + 2];
  }
  positions.push(cx / nu, cy / nu + 0.01, cz / nu);
  uvs.push(0.5, 1);
  for (let j = 0; j < nu; j += 1) indices.push(top + j, tipCenter, top + j + 1);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Real tangents: brushed (anisotropic) titanium otherwise falls back to
  // screen-space derivatives, which shimmer as fine moiré on curved blades.
  geometry.computeTangents();
  return geometry;
}

/** Machined collar: chamfered disc rising into a fillet that receives the spine. */
function createCollarGeometry() {
  const profile = [
    [0.0, -0.3],
    [0.6, -0.3],
    [0.64, -0.27],
    [0.645, -0.2],
    [0.645, -0.075],
    [0.632, -0.045],
    [0.5, -0.03],
    [0.26, 0.0],
    [0.15, 0.05],
    [0.105, 0.12],
    [0.092, 0.2],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const geometry = new THREE.LatheGeometry(profile, 128);
  geometry.computeTangents();
  return geometry;
}

function createShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0,0,0,0.55)');
  gradient.addColorStop(0.32, 'rgba(0,0,0,0.3)');
  gradient.addColorStop(0.7, 'rgba(0,0,0,0.08)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * A dark photographic studio for image-based lighting: a black cove with a large
 * overhead softbox, a tall key strip on the left, a cool rim strip behind right
 * and a faint warm floor bounce. Metal and clearcoat surfaces reflect these as
 * long, soft gradients instead of the generic box reflections of a room preset.
 */
function createStudio() {
  const studio = new THREE.Scene();
  const disposables = [];
  const add = (geometry, material, setup) => {
    const mesh = new THREE.Mesh(geometry, material);
    setup(mesh);
    studio.add(mesh);
    disposables.push(geometry, material);
  };
  const glow = (r, g, b, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r * k, g * k, b * k), side: THREE.DoubleSide });

  add(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0b0b0a, side: THREE.BackSide }), () => {});
  add(new THREE.PlaneGeometry(9, 6), glow(1, 0.98, 0.95, 5), (m) => {
    m.position.set(-1, 9, 2);
    m.rotation.x = Math.PI / 2;
  });
  add(new THREE.PlaneGeometry(2.2, 11), glow(1, 0.96, 0.9, 8), (m) => {
    m.position.set(-8, 2, 5);
    m.lookAt(0, 0.5, 0);
  });
  add(new THREE.PlaneGeometry(1.4, 10), glow(0.82, 0.88, 1, 4.2), (m) => {
    m.position.set(7.5, 2.5, -6);
    m.lookAt(0, 0.5, 0);
  });
  add(new THREE.PlaneGeometry(5, 7), glow(1, 0.99, 0.97, 2.6), (m) => {
    m.position.set(4.5, 1.5, 8.5);
    m.lookAt(0, 0.5, 0);
  });
  add(new THREE.PlaneGeometry(14, 14), glow(0.5, 0.44, 0.38, 0.18), (m) => {
    m.position.set(0, -4.5, 0);
    m.rotation.x = -Math.PI / 2;
  });
  return { studio, dispose: () => disposables.forEach((d) => d.dispose()) };
}

/**
 * Mount the sculpture into `host`. Options:
 * - reducedMotion: render one still frame and never animate.
 * - preserveDrawingBuffer / pixelRatio: used by the poster renderer script.
 * Returns a cleanup function.
 */
export function mountSculpture(
  host,
  { reducedMotion = false, preserveDrawingBuffer = false, pixelRatio, restRotation = REST_ROTATION } = {},
) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  renderer.setPixelRatio(pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { studio, dispose: disposeStudio } = createStudio();
  const environment = pmrem.fromScene(studio, 0.035);
  scene.environment = environment.texture;
  scene.environmentIntensity = 1;

  const camera = new THREE.PerspectiveCamera(BASE_FOV, FRAME_ASPECT, 0.1, 60);

  const titanium = new THREE.MeshPhysicalMaterial({
    color: 0xc4c1bb,
    metalness: 1,
    roughness: 0.3,
    anisotropy: 0.55,
    anisotropyRotation: Math.PI / 2,
  });
  const graphite = new THREE.MeshPhysicalMaterial({
    color: 0x1b1b1a,
    metalness: 0.05,
    roughness: 0.46,
    clearcoat: 0.85,
    clearcoatRoughness: 0.24,
  });
  const ivory = new THREE.MeshPhysicalMaterial({
    color: 0xd8d2c6,
    metalness: 0,
    roughness: 0.42,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
    sheen: 0.3,
    sheenColor: new THREE.Color(0xfff6e8),
    sheenRoughness: 0.6,
  });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xe1dfdb, metalness: 1, roughness: 0.14 });
  const collarMetal = new THREE.MeshPhysicalMaterial({
    color: 0x2a2927,
    metalness: 0.9,
    roughness: 0.38,
    anisotropy: 0.8,
  });
  const champagne = new THREE.MeshPhysicalMaterial({ color: 0xb79c6c, metalness: 1, roughness: 0.28 });
  const materials = [titanium, graphite, ivory, silver, collarMetal, champagne];

  const sculpture = new THREE.Group();
  const object = new THREE.Group();
  sculpture.add(object);
  scene.add(sculpture);

  const bladeGeometry = createBladeGeometry();
  const bladeMaterials = [titanium, ivory, graphite];
  bladeMaterials.forEach((material, i) => {
    const blade = new THREE.Mesh(bladeGeometry, material);
    blade.rotation.y = (i / 3) * Math.PI * 2;
    blade.position.y = 0.02;
    // Balanced asymmetry: three related heights rather than three copies.
    blade.scale.y = [1, 0.9, 0.8][i];
    blade.castShadow = true;
    // Thin twisted surfaces self-shadow with acne; the collar receives the blade shadows instead.
    object.add(blade);
  });

  // Spine: a turned needle with slight entasis that finishes in a true point
  // inside the blade crowns, so it reads as part of the casting, not a rod.
  const spineLength = BLADE.height * 0.74;
  const spineProfile = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const radius = 0.054 * Math.pow(1 - t, 0.82) * (1 + 0.18 * Math.sin(Math.PI * t));
    spineProfile.push(new THREE.Vector2(Math.max(radius, 0.0004), t * spineLength - 0.08));
  }
  const spineGeometry = new THREE.LatheGeometry(spineProfile, 48);
  spineGeometry.computeTangents?.();
  const spine = new THREE.Mesh(spineGeometry, silver);
  spine.castShadow = true;
  object.add(spine);

  const collarGeometry = createCollarGeometry();
  const collar = new THREE.Mesh(collarGeometry, collarMetal);
  collar.receiveShadow = true;
  collar.castShadow = true;
  object.add(collar);

  const inlayGeometry = new THREE.TorusGeometry(0.647, 0.0065, 10, 160);
  const inlay = new THREE.Mesh(inlayGeometry, champagne);
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = -0.14;
  object.add(inlay);

  // Centre the composition vertically around the origin.
  object.position.y = -(BLADE.height + 0.3) / 2 + 0.12;

  const shadowTexture = createShadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(3.4, 3.4);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = object.position.y - 0.305;
  scene.add(contactShadow);

  const key = new THREE.DirectionalLight(0xfff3e2, 1.6);
  key.position.set(-5, 7, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2;
  key.shadow.camera.right = 2;
  key.shadow.camera.top = 3.2;
  key.shadow.camera.bottom = -3.2;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.045;
  key.shadow.radius = 5;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9d4e2, 1.1);
  rim.position.set(5, 3, -6);
  scene.add(rim);

  let raf = 0;
  let active = true;
  let visible = !document.hidden;
  let inViewport = true;
  let targetProgress = 0;
  let currentProgress = 0;
  let lastFrame = 0;

  const pose = (progress) => {
    const p = smooth(clamp01(progress));
    sculpture.rotation.y = restRotation + p * 1.25;
    object.rotation.z = p * 0.035;
    const distance = 15.4 - p * 1.1;
    const elevation = 0.42 - p * 0.12;
    camera.position.set(Math.sin(0.32) * distance * Math.cos(elevation), Math.sin(elevation) * distance, Math.cos(0.32) * distance * Math.cos(elevation));
    camera.lookAt(0, -0.02 + p * 0.2, 0);
  };

  const draw = () => {
    if (!active || !visible || !inViewport) return;
    pose(currentProgress);
    renderer.render(scene, camera);
    host.dataset.progress = clamp01(currentProgress).toFixed(3);
    if (!host.classList.contains('sp-sculpture--ready')) host.classList.add('sp-sculpture--ready');
  };

  // Render on demand: the loop only runs while the pose is still settling.
  const loop = (now) => {
    raf = 0;
    if (!active) return;
    const dt = Math.min(Math.max(now - (lastFrame || now), 0), 100);
    lastFrame = now;
    // Frame-rate independent smoothing (time constant ~220 ms).
    currentProgress = lerp(currentProgress, targetProgress, 1 - Math.exp(-dt / 220));
    if (Math.abs(currentProgress - targetProgress) < 0.0005) currentProgress = targetProgress;
    draw();
    // Keep the clock running between frames; only a fresh start resets it.
    if (currentProgress !== targetProgress && canAnimate()) raf = requestAnimationFrame(loop);
  };

  const canAnimate = () => active && visible && inViewport && !reducedMotion;

  const schedule = () => {
    if (!raf && canAnimate()) {
      lastFrame = 0;
      raf = requestAnimationFrame(loop);
    }
  };

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    // "Contain" the reference frame: narrower hosts widen the vertical FOV so
    // the sculpture keeps the same size relative to the frame width.
    camera.fov =
      aspect >= FRAME_ASPECT
        ? BASE_FOV
        : (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) * (FRAME_ASPECT / aspect)) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    draw();
  };

  const updateTarget = () => {
    if (reducedMotion) return;
    // 0 at the top of the page (matching the poster); 1 once the hero has scrolled away.
    const span = Math.max(window.innerHeight * 1.1, 1);
    targetProgress = clamp01(window.scrollY / span);
    schedule();
  };

  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) {
      draw();
      schedule();
    }
  };

  const onLost = (event) => {
    event.preventDefault();
    host.classList.remove('sp-sculpture--ready');
    visible = false;
  };

  const onRestored = () => {
    visible = !document.hidden;
    resize();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const viewportObserver = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((entry) => entry.isIntersecting);
      if (inViewport) {
        draw();
        schedule();
      }
    },
    { rootMargin: '10% 0px 10% 0px' },
  );
  viewportObserver.observe(host);

  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', updateTarget, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  updateTarget();
  currentProgress = targetProgress;
  resize();

  return () => {
    active = false;
    if (raf) cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    viewportObserver.disconnect();
    window.removeEventListener('scroll', updateTarget);
    window.removeEventListener('resize', updateTarget);
    document.removeEventListener('visibilitychange', onVisibility);
    renderer.domElement.removeEventListener('webglcontextlost', onLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
    host.classList.remove('sp-sculpture--ready');
    [bladeGeometry, spineGeometry, collarGeometry, inlayGeometry, shadowGeometry].forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    shadowTexture.dispose();
    shadowMaterial.dispose();
    environment.dispose();
    disposeStudio();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
