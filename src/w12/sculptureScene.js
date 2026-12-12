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
 * W12.4 turns the single rest pose into a short cinematic rail. One normalized
 * `progress` value (0 at the crown of the narrative, 1 at the close of its
 * second scene) drives every camera and material parameter, so the artwork
 * and the typography are always describing the same moment. Framing stays
 * aspect-independent: landscape frames the object against the inset column,
 * portrait frames it full-bleed, and both are described by the same shot
 * definitions, so a poster rendered at either aspect matches the live canvas.
 */

export const FRAME_ASPECT = 4 / 5;
const BASE_FOV = 23;
const PORTRAIT_FOV = 27;
const REST_ROTATION = -0.4;

/*
 * Shot list. Each keyframe is a complete description of the camera and the
 * object, so interpolating between two keys can never depend on the value a
 * previous frame left behind.
 *
 *   crown   the opening viewport: the object read as an architectural object,
 *           three-quarter front, slightly below eye level, calm light.
 *   turn    the first movement: the camera rises and circles; the key light
 *           swings round to open the titanium faces.
 *   close   an intimate detail: closer, low, looking up the spine, one blade
 *           edge catching the rim while the rest falls to graphite.
 *   release the object recedes and cools as the narrative hands over to the
 *           wider brand story — never a duplicate of the crown.
 *
 * W13 adds the colour-temperature arc: the key light is no longer a fixed warm
 * white swinging in space — it breathes from warm gallery light (crown) through
 * neutral daylight (turn) into an intimate amber (close) and back to a cooler
 * calm (release). Only `keyR/G/B` move; no new light, no new system.
 */
const SHOTS = [
  { at: 0.0, azim: 0.34, elev: 0.1, dist: 14.4, lookY: 0.06, spin: 0, roll: 0, exposure: 1.16, keyX: -5, keyY: 7, keyZ: 4.5, keyI: 1.55, keyR: 1.0, keyG: 0.953, keyB: 0.886, rimI: 1.1, envI: 1.0 },
  { at: 0.36, azim: -0.66, elev: 0.2, dist: 15.6, lookY: 0.02, spin: 0.62, roll: -0.025, exposure: 1.2, keyX: 3.5, keyY: 7.5, keyZ: 5.5, keyI: 1.8, keyR: 1.0, keyG: 0.985, keyB: 0.957, rimI: 1.4, envI: 1.06 },
  { at: 0.62, azim: -0.3, elev: 0.03, dist: 8.8, lookY: -0.5, spin: 1.0, roll: 0.02, exposure: 1.12, keyX: 4.5, keyY: 6, keyZ: 5.5, keyI: 1.45, keyR: 1.0, keyG: 0.918, keyB: 0.792, rimI: 1.75, envI: 1.0 },
  { at: 1.0, azim: -0.22, elev: 0.12, dist: 13.9, lookY: 0.08, spin: 1.55, roll: 0, exposure: 1.24, keyX: -3.5, keyY: 7.5, keyZ: 5, keyI: 1.5, keyR: 0.937, keyG: 0.961, keyB: 1.0, rimI: 1.2, envI: 1.02 },
];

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
  {
    reducedMotion = false,
    preserveDrawingBuffer = false,
    pixelRatio,
    restRotation = REST_ROTATION,
    // Tools (scripts/shot-lab.mjs) jump straight to a frame instead of easing to it.
    instantProgress = false,
  } = {},
) {
  // W12.9: get the context from the canvas we are about to use — the fix
  // OperationsModel has carried since W12.6. Constructing WebGLRenderer bare
  // makes three log "Error creating WebGL context" to the console before it
  // throws; the try/catch swallowed the throw and left the console error
  // behind. Pre-acquiring removes that path entirely: if the context is null
  // the rendered poster stays and nothing is logged. The canvas and context
  // are handed to the renderer so no second initialisation happens.
  const canvas = document.createElement('canvas');
  const contextAttributes = {
    alpha: true,
    antialias: true,
    depth: true,
    stencil: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: false,
  };
  let context;
  try {
    context = canvas.getContext('webgl2', contextAttributes) || canvas.getContext('webgl', contextAttributes);
  } catch {
    context = null;
  }
  if (!context) return () => {};
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      context,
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

  const camera = new THREE.PerspectiveCamera(BASE_FOV, FRAME_ASPECT, 0.1, 70);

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

  const shot = (progress) => {
    const p = clamp01(progress);
    let i = 0;
    while (i < SHOTS.length - 2 && p > SHOTS[i + 1].at) i += 1;
    const a = SHOTS[i];
    const b = SHOTS[i + 1];
    const t = smooth(clamp01((p - a.at) / (b.at - a.at || 1)));
    const out = {};
    for (const k of Object.keys(a)) out[k] = k === 'at' ? p : lerp(a[k], b[k], t);
    return out;
  };

  const pose = (progress) => {
    const s = shot(progress);
    const framing = host.clientWidth / Math.max(host.clientHeight, 1) >= FRAME_ASPECT ? 'landscape' : 'portrait';
    // Portrait frames are taller than they are wide, so the same camera would
    // crop the object; pull back and lower the look-at to keep air above it.
    const fit = framing === 'portrait' ? 1.22 : 1;
    const azim = s.azim;
    const d = s.dist * fit;
    sculpture.rotation.y = restRotation + s.spin;
    object.rotation.z = s.roll;
    camera.position.set(
      Math.sin(azim) * d * Math.cos(s.elev),
      Math.sin(s.elev) * d + (framing === 'portrait' ? 0.35 : 0),
      Math.cos(azim) * d * Math.cos(s.elev),
    );
    camera.lookAt(0, s.lookY - (framing === 'portrait' ? 0.3 : 0), 0);
    renderer.toneMappingExposure = s.exposure;
    key.position.set(s.keyX, s.keyY, s.keyZ);
    key.intensity = s.keyI;
    key.color.setRGB(s.keyR, s.keyG, s.keyB);
    rim.intensity = s.rimI;
    scene.environmentIntensity = s.envI;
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
    currentProgress = lerp(currentProgress, targetProgress, 1 - Math.exp(-dt / 150));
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
    const base = aspect >= FRAME_ASPECT ? BASE_FOV : PORTRAIT_FOV;
    camera.fov =
      aspect >= FRAME_ASPECT
        ? base
        : (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base / 2)) * (FRAME_ASPECT / aspect)) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    draw();
  };

  // Progress is owned by the chapter controller in Precision.jsx, which writes
  // a single 0..1 value for the whole act. The scene never reads scroll itself,
  // so nothing competes for the camera.
  const setProgress = (value) => {
    if (reducedMotion) return;
    targetProgress = clamp01(Number(value) || 0);
    if (instantProgress) currentProgress = targetProgress;
    schedule();
  };
  host.__setSculptureProgress = setProgress;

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
    delete host.__setSculptureProgress;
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

  document.addEventListener('visibilitychange', onVisibility);
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  resize();

  return () => {
    active = false;
    if (raf) cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    viewportObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    renderer.domElement.removeEventListener('webglcontextlost', onLost);
    renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
    host.classList.remove('sp-sculpture--ready');
    delete host.__setSculptureProgress;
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
