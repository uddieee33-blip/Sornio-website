import { useEffect, useRef, useState } from 'react';
import { WORKED_BILL, formatPaise, formatRupees } from '../data/productCapabilities';

/**
 * Experience A — The Signature Three.js Transaction Stage.
 *
 * Evolves W09 Concept A's approved ₹1,129.80 / 113-tick precision plate into
 * a machined, physically lit 3D instrument:
 *   - Chamfered dark anodized-aluminum transaction slab with recessed high-DPI face
 *   - 113 real extruded/instanced 3D scale bars (each = ₹10; every 10th lit in champagne)
 *   - Two stacked architectural wafer plates underneath (Stock deduction & Financial ledger)
 *     that separate cleanly in Z-depth when switching to "Record layers" or scrolling
 *     past the hero — transforming one counter bill into a complete business record.
 *
 * Performance & fallback contract:
 *   - Zero external HDRIs or texture downloads (procedural softbox PMREM studio lighting).
 *   - Dynamic `import('three')` so narrow phones, reduced-motion, and WebGL-disabled
 *     devices stay featherweight and render the razor-sharp static HTML plate directly.
 *   - Pauses immediately when scrolled offscreen or when tab is hidden.
 *   - Explicitly disposes all geometries, materials, textures, PMREM, and renderer on unmount.
 */

const TICKS = WORKED_BILL.ticksCount; // 113 × ₹10 = ₹1,130 framing ₹1,129.80

function canRunWebGL3D(reducedMotion) {
  if (typeof window === 'undefined') return false;
  if (reducedMotion) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Constrained phone viewports use the crisp layered architectural HTML plate
  // for instant legibility, sharpness, and low battery draw.
  if (window.innerWidth < 640) return false;
  if (navigator.connection?.saveData) return false;
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2', { antialias: true }) ||
      probe.getContext('webgl', { antialias: true }) ||
      probe.getContext('experimental-webgl');
    if (!gl) return false;
    gl.getExtension?.('WEBGL_lose_context')?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}

function createRoundedRectShape(THREE, width, height, radius) {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function paintBillFaceCanvas(canvas) {
  const w = 1536;
  const h = 920;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep machined obsidian surface with ultra-subtle top-left studio sheen
  const bg = ctx.createLinearGradient(0, 0, w * 0.85, h);
  bg.addColorStop(0, '#10151A');
  bg.addColorStop(0.42, '#0A0E12');
  bg.addColorStop(1, '#070A0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle localized warm champagne ambient pool behind the figure & scale channel
  const glow = ctx.createRadialGradient(w * 0.52, h * 0.66, 20, w * 0.52, h * 0.66, w * 0.48);
  glow.addColorStop(0, 'rgba(63, 214, 196, 0.085)');
  glow.addColorStop(0.65, 'rgba(63, 214, 196, 0.02)');
  glow.addColorStop(1, 'rgba(63, 214, 196, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Crisp inner hairline border
  ctx.strokeStyle = 'rgba(236, 232, 224, 0.20)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Top metallic catchline
  const topLine = ctx.createLinearGradient(20, 20, w - 20, 20);
  topLine.addColorStop(0, 'rgba(236, 232, 224, 0.08)');
  topLine.addColorStop(0.32, 'rgba(236, 232, 224, 0.34)');
  topLine.addColorStop(0.68, 'rgba(63, 214, 196, 0.38)');
  topLine.addColorStop(1, 'rgba(236, 232, 224, 0.08)');
  ctx.strokeStyle = topLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, 21);
  ctx.lineTo(w - 20, 21);
  ctx.stroke();

  const padX = 96;

  // Header row: status dot + "Today's bill" and invoice number
  ctx.fillStyle = '#C3A97C';
  ctx.beginPath();
  ctx.arc(padX + 8, 126, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#A8B4BF';
  ctx.font = '500 32px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Today’s bill', padX + 28, 126);

  ctx.fillStyle = '#8F9BA6';
  ctx.font = '400 28px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(WORKED_BILL.number, w - padX, 126);

  // Subtle rule below header
  ctx.strokeStyle = 'rgba(236, 232, 224, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, 180);
  ctx.lineTo(w - padX, 180);
  ctx.stroke();

  // Giant razor-sharp rupee numeral: ₹ 1,129 .80
  const baseLineY = 445;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.fillStyle = '#b3aea4';
  ctx.font = '400 102px "Schibsted Grotesk Variable", "Helvetica Neue", Arial, sans-serif';
  const curW = ctx.measureText('₹').width;
  ctx.fillText('₹', padX, baseLineY - 26);

  ctx.fillStyle = '#F5F9FC';
  ctx.font = '600 248px "Archivo Variable", "Helvetica Neue", Arial, sans-serif';
  const intText = '1,129';
  const intX = padX + curW + 18;
  ctx.fillText(intText, intX, baseLineY);
  const intW = ctx.measureText(intText).width;

  ctx.fillStyle = '#b3aea4';
  ctx.font = '500 84px "Archivo Variable", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('.80', intX + intW + 12, baseLineY - 4);

  // Right-aligned live split summary beside numeral (subtle, calm)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8F9BA6';
  ctx.font = '400 24px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('3 ITEMS · 6 UNITS', w - padX, 290);
  ctx.fillStyle = '#C3A97C';
  ctx.fillText('PAISE EXACT', w - padX, 332);
  ctx.fillStyle = '#9BA7B2';
  ctx.font = '400 23px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Cash · UPI · Credit', w - padX, 384);

  // Recessed machined trough background where the 113 3D InstancedMesh bars sit
  const troughX = padX;
  const troughY = 540;
  const troughW = w - padX * 2;
  const troughH = 196;

  ctx.fillStyle = '#050709';
  ctx.fillRect(troughX, troughY, troughW, troughH);

  ctx.strokeStyle = 'rgba(236, 232, 224, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(troughX, troughY, troughW, troughH);

  // Baseline rail inside trough
  ctx.strokeStyle = 'rgba(63, 214, 196, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(troughX + 18, troughY + troughH - 22);
  ctx.lineTo(troughX + troughW - 18, troughY + troughH - 22);
  ctx.stroke();

  // Footer row
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9AA6B2';
  ctx.font = '400 28px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Each bar is ₹10  ·  113 ticks', padX, 816);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8F9BA6';
  ctx.font = '400 25px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('CGST 2.5% · SGST 2.5%', w - padX, 816);
}

function paintSubPlateCanvas(canvas, kind) {
  const w = 1536;
  const h = 920;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = kind === 'stock' ? '#0E151B' : '#0B1015';
  ctx.fillRect(0, 0, w, h);

  // Highlighted bottom ledge strip so exposed text is unmistakable when cascaded
  const ledgeY = 720;
  ctx.fillStyle = kind === 'stock' ? '#101B21' : '#0E141A';
  ctx.fillRect(20, ledgeY, w - 40, h - ledgeY - 20);

  ctx.strokeStyle = kind === 'stock' ? 'rgba(63, 214, 196, 0.48)' : 'rgba(183, 194, 204, 0.34)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.strokeStyle = kind === 'stock' ? 'rgba(63, 214, 196, 0.28)' : 'rgba(236, 232, 224, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, ledgeY);
  ctx.lineTo(w - 20, ledgeY);
  ctx.stroke();

  const padX = 76;
  ctx.textBaseline = 'middle';

  // Position key text along the bottom exposed lip so it reads effortlessly when layers cascade
  if (kind === 'stock') {
    ctx.fillStyle = '#C3A97C';
    ctx.font = '500 28px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('STOCK  ·', padX, 822);

    ctx.fillStyle = '#E9EFF4';
    ctx.font = '500 34px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Atta 5kg  18→16   ·   Tea 500g  14→13   ·   Milk 1L  24→21', padX + 158, 822);

    ctx.fillStyle = '#C3A97C';
    ctx.font = '500 32px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('−6 UNITS', w - padX, 822);
  } else {
    ctx.fillStyle = '#b3aea4';
    ctx.font = '500 28px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LEDGER ·', padX, 822);

    ctx.fillStyle = '#E9EFF4';
    ctx.font = '500 34px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Cash ₹600.00   ·   UPI ₹329.80 (unverified)   ·   Credit ₹200', padX + 158, 822);

    ctx.fillStyle = '#C3A97C';
    ctx.font = '500 32px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('BALANCED', w - padX, 822);
  }
}

function createStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#06080a');

  // Overhead daylight softbox strip for clean anodized chamfer reflections
  const softboxMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dceaf6').multiplyScalar(2.4) });
  const topBox = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), softboxMat);
  topBox.position.set(-2, 6, 4);
  topBox.lookAt(0, 0, 0);
  envScene.add(topBox);

  // Subtle warm champagne side bounce strip
  const accentBounceMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#c3a97c').multiplyScalar(1.35) });
  const sideStrip = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.4), accentBounceMat);
  sideStrip.position.set(6, 1.2, 3);
  sideStrip.lookAt(0, 0, 0);
  envScene.add(sideStrip);

  const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fc2df').multiplyScalar(1.1) });
  const rimStrip = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), rimMat);
  rimStrip.position.set(0, -5, -4);
  rimStrip.lookAt(0, 0, 0);
  envScene.add(rimStrip);

  const envRT = pmrem.fromScene(envScene, 0.04);
  topBox.geometry.dispose();
  sideStrip.geometry.dispose();
  rimStrip.geometry.dispose();
  softboxMat.dispose();
  accentBounceMat.dispose();
  rimMat.dispose();
  pmrem.dispose();

  return envRT;
}

/**
 * Razor-sharp architectural HTML/CSS plate shown immediately on first paint,
 * on phones (<640px), when WebGL is disabled, and under reduced motion.
 */
function StaticTransactionPlate({ viewMode, animateTicks }) {
  const total = WORKED_BILL.totalPaise / 100;
  const whole = Math.floor(total);
  const paise = Math.round((total - whole) * 100);
  const expanded = viewMode === 'record';

  return (
    <div
      className={`lp-plate-stack ${expanded ? 'is-expanded' : ''} ${animateTicks ? 'is-live' : ''}`}
      data-testid="hero-static-plate"
    >
      <div className="lp-plate lp-plate--bill">
        <div className="lp-plate__head">
          <span className="lp-plate__label">
            <i className="lp-plate__pip" aria-hidden="true" />
            Today’s bill
          </span>
          <span className="lp-mono lp-plate__id">{WORKED_BILL.number}</span>
        </div>

        <div className="lp-plate__body">
          <p className="lp-plate__total">
            <span className="lp-plate__cur" aria-hidden="true">₹</span>
            <span className="lp-num lp-plate__int" aria-hidden="true">
              {formatRupees(whole).replace('₹', '')}
            </span>
            <span className="lp-num lp-plate__frac" aria-hidden="true">
              .{String(paise).padStart(2, '0')}
            </span>
          </p>
          <div className="lp-plate__meta" aria-hidden="true">
            <span className="lp-mono">3 items · 6 units</span>
            <span className="lp-mono lp-plate__exact">Paise exact</span>
          </div>
        </div>

        <div className="lp-plate__scale" aria-hidden="true">
          {Array.from({ length: TICKS }, (_, index) => (
            <i
              key={index}
              className={index % 10 === 0 ? 'is-ten' : undefined}
              style={{ '--i': index }}
            />
          ))}
        </div>

        <div className="lp-plate__foot">
          <span>Each bar is ₹10</span>
          <span className="lp-mono">CGST 2.5% · SGST 2.5%</span>
        </div>
      </div>

      {/* Stacked business record wafers revealed clearly in Record mode */}
      <div className="lp-plate-wafers" aria-hidden={!expanded}>
        <div className="lp-wafer lp-wafer--stock">
          <span className="lp-mono lp-wafer__tag">Stock</span>
          <span className="lp-wafer__text">Atta −2 · Tea −1 · Milk −3</span>
          <span className="lp-mono lp-wafer__val">−6 units</span>
        </div>
        <div className="lp-wafer lp-wafer--ledger">
          <span className="lp-mono lp-wafer__tag">Ledger</span>
          <span className="lp-wafer__text">Cash ₹600 · UPI ₹329.80 · Credit ₹200</span>
          <span className="lp-mono lp-wafer__val">Balanced</span>
        </div>
      </div>
    </div>
  );
}

export function HeroTransactionStage({ reducedMotion = false }) {
  const stageRef = useRef(null);
  const canvasHostRef = useRef(null);
  const modeRef = useRef('bill');
  const [viewMode, setViewMode] = useState('bill');
  const [webglReady, setWebglReady] = useState(false);
  const [quality, setQuality] = useState(1);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    modeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    const container = stageRef.current;
    const host = canvasHostRef.current;
    if (!container || !host) return undefined;

    if (!canRunWebGL3D(reducedMotion)) {
      window.__sornioHero3D = {
        active: false,
        mode: modeRef.current,
        fallback: true,
        reason: reducedMotion ? 'reduced-motion' : window.innerWidth < 640 ? 'mobile-static' : 'webgl-unavailable',
        paused: true,
        disposed: false,
        layerProgress: modeRef.current === 'record' ? 1 : 0,
      };
      return undefined;
    }

    let canceled = false;
    let renderer = null;
    let rafId = 0;
    let cleanupFns = [];

    const mountScene = async () => {
      try {
        const THREE = await import('three');
        if (canceled || !host || !container) return;

        const rect = host.getBoundingClientRect();
        const width = Math.max(320, Math.round(rect.width));
        const height = Math.max(240, Math.round(rect.height));

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
        const maxDpr = window.innerWidth < 1024 ? 1.5 : 2;
        let qualityScale = 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr) * qualityScale);
        renderer.setSize(width, height, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.domElement.className = 'lp-hero-canvas';
        renderer.domElement.setAttribute('aria-hidden', 'true');

        host.replaceChildren(renderer.domElement);

        const scene = new THREE.Scene();
        const envRT = createStudioEnvironment(THREE, renderer);
        scene.environment = envRT.texture;

        const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 40);
        camera.position.set(0, 0.08, 7.6);
        camera.lookAt(0, -0.02, 0);

        // Controlled diffuse studio lighting rig (zero circular face hotspot!)
        const ambient = new THREE.AmbientLight('#d4e0eb', 0.72);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight('#f2f7fc', 1.45);
        keyLight.position.set(-4.5, 5.5, 6.0);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight('#a9d5ee', 1.55);
        rimLight.position.set(5.2, 3.8, 2.2);
        scene.add(rimLight);

        const accentRim = new THREE.DirectionalLight('#c3a97c', 0.85);
        accentRim.position.set(-3.2, -4.4, 2.4);
        scene.add(accentRim);

        const assembly = new THREE.Group();
        scene.add(assembly);

        const SLAB_W = 4.72;
        const SLAB_H = 2.82;
        const SLAB_D = 0.13;

        // Shared geometries
        const slabShape = createRoundedRectShape(THREE, SLAB_W, SLAB_H, 0.10);
        const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
          depth: SLAB_D,
          bevelEnabled: true,
          bevelThickness: 0.024,
          bevelSize: 0.022,
          bevelSegments: 3,
          curveSegments: 10,
        });
        slabGeo.translate(0, 0, -SLAB_D / 2);

        const waferGeo = new THREE.ExtrudeGeometry(slabShape, {
          depth: 0.056,
          bevelEnabled: true,
          bevelThickness: 0.014,
          bevelSize: 0.014,
          bevelSegments: 2,
          curveSegments: 8,
        });
        waferGeo.translate(0, 0, -0.028);

        const faceGeo = new THREE.PlaneGeometry(SLAB_W - 0.06, SLAB_H - 0.06);

        // Machined dark anodized aluminum chassis with crisp chamfer catchlights
        const bodyMat = new THREE.MeshPhysicalMaterial({
          color: '#222b34',
          metalness: 0.84,
          roughness: 0.28,
          clearcoat: 0.24,
          clearcoatRoughness: 0.34,
          envMapIntensity: 1.55,
        });

        const waferBodyMat = new THREE.MeshPhysicalMaterial({
          color: '#1b242d',
          metalness: 0.78,
          roughness: 0.32,
          clearcoat: 0.16,
          clearcoatRoughness: 0.38,
          envMapIntensity: 1.35,
        });

        // High-DPI procedural CanvasTextures
        const billCanvas = document.createElement('canvas');
        paintBillFaceCanvas(billCanvas);
        const billTex = new THREE.CanvasTexture(billCanvas);
        billTex.colorSpace = THREE.SRGBColorSpace;
        billTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

        const stockCanvas = document.createElement('canvas');
        paintSubPlateCanvas(stockCanvas, 'stock');
        const stockTex = new THREE.CanvasTexture(stockCanvas);
        stockTex.colorSpace = THREE.SRGBColorSpace;
        stockTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

        const ledgerCanvas = document.createElement('canvas');
        paintSubPlateCanvas(ledgerCanvas, 'ledger');
        const ledgerTex = new THREE.CanvasTexture(ledgerCanvas);
        ledgerTex.colorSpace = THREE.SRGBColorSpace;
        ledgerTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

        // Redraw crisp canvas faces once web fonts finish loading
        document.fonts?.ready.then(() => {
          if (canceled) return;
          paintBillFaceCanvas(billCanvas);
          paintSubPlateCanvas(stockCanvas, 'stock');
          paintSubPlateCanvas(ledgerCanvas, 'ledger');
          billTex.needsUpdate = true;
          stockTex.needsUpdate = true;
          ledgerTex.needsUpdate = true;
          dirty = true;
        });

        const billFaceMat = new THREE.MeshPhysicalMaterial({
          map: billTex,
          emissive: new THREE.Color('#ffffff'),
          emissiveMap: billTex,
          emissiveIntensity: 0.42,
          metalness: 0.04,
          roughness: 0.62,
          clearcoat: 0.06,
          clearcoatRoughness: 0.58,
          envMapIntensity: 0.35,
        });

        const stockFaceMat = new THREE.MeshStandardMaterial({
          map: stockTex,
          emissive: new THREE.Color('#ffffff'),
          emissiveMap: stockTex,
          emissiveIntensity: 0.55,
          metalness: 0.06,
          roughness: 0.58,
        });

        const ledgerFaceMat = new THREE.MeshStandardMaterial({
          map: ledgerTex,
          emissive: new THREE.Color('#ffffff'),
          emissiveMap: ledgerTex,
          emissiveIntensity: 0.52,
          metalness: 0.06,
          roughness: 0.58,
        });

        // Primary Bill slab group
        const billGroup = new THREE.Group();
        const billBody = new THREE.Mesh(slabGeo, bodyMat);
        const billFace = new THREE.Mesh(faceGeo, billFaceMat);
        billFace.position.z = SLAB_D / 2 + 0.026;
        billGroup.add(billBody, billFace);

        // Crisp machined edge rim along top-left & front perimeter (reads like bead-blasted titanium)
        const edgeAccentGeo = new THREE.BoxGeometry(SLAB_W * 0.96, 0.012, 0.018);
        const edgeAccentMat = new THREE.MeshBasicMaterial({
          color: '#c3a97c',
          transparent: true,
          opacity: 0.65,
        });
        const edgeAccent = new THREE.Mesh(edgeAccentGeo, edgeAccentMat);
        edgeAccent.position.set(0, -SLAB_H / 2 - 0.016, SLAB_D * 0.25);
        billGroup.add(edgeAccent);

        // 113 slender extruded precision scale bars (InstancedMesh) matching Concept A's vernier clarity
        const barGeo = new THREE.BoxGeometry(1, 1, 1);
        const regularBarMat = new THREE.MeshStandardMaterial({
          color: '#7d8a96',
          metalness: 0.35,
          roughness: 0.42,
          emissive: new THREE.Color('#4a5560'),
          emissiveIntensity: 0.45,
        });
        const majorBarMat = new THREE.MeshStandardMaterial({
          color: '#c3a97c',
          metalness: 0.12,
          roughness: 0.28,
          emissive: new THREE.Color('#c3a97c'),
          emissiveIntensity: 0.85,
        });

        const majorIndices = [];
        const regularIndices = [];
        for (let i = 0; i < TICKS; i += 1) {
          if (i % 10 === 0) majorIndices.push(i);
          else regularIndices.push(i);
        }

        const regularBars = new THREE.InstancedMesh(barGeo, regularBarMat, regularIndices.length);
        const majorBars = new THREE.InstancedMesh(barGeo, majorBarMat, majorIndices.length);

        const faceW = SLAB_W - 0.06;
        const faceH = SLAB_H - 0.06;
        // Align tightly inside the canvas trough (padX=96/1536, troughY=540..736 / 920)
        const spanW = faceW * ((1536 - 96 * 2 - 44) / 1536);
        const stepX = spanW / (TICKS - 1);
        const baseLocalY = faceH * (0.5 - 712 / 920);
        const maxBarH = faceH * (138 / 920);
        const baseLocalZ = SLAB_D / 2 + 0.027;

        const dummy = new THREE.Object3D();

        const updateBars = (progress) => {
          for (let k = 0; k < regularIndices.length; k += 1) {
            const i = regularIndices[k];
            const localP = Math.max(0, Math.min(1, (progress - (i / TICKS) * 0.42) / 0.58));
            const eased = 1 - Math.pow(1 - localP, 3);
            const h = maxBarH * (0.12 + 0.30 * eased);
            const d = 0.016 + 0.024 * eased;
            dummy.position.set(-spanW / 2 + i * stepX, baseLocalY + h / 2, baseLocalZ + d / 2);
            dummy.scale.set(0.010, h, d);
            dummy.updateMatrix();
            regularBars.setMatrixAt(k, dummy.matrix);
          }
          regularBars.instanceMatrix.needsUpdate = true;

          for (let k = 0; k < majorIndices.length; k += 1) {
            const i = majorIndices[k];
            const localP = Math.max(0, Math.min(1, (progress - (i / TICKS) * 0.42) / 0.58));
            const eased = 1 - Math.pow(1 - localP, 3);
            const h = maxBarH * (0.24 + 0.76 * eased);
            const d = 0.026 + 0.056 * eased;
            dummy.position.set(-spanW / 2 + i * stepX, baseLocalY + h / 2, baseLocalZ + d / 2);
            dummy.scale.set(0.016, h, d);
            dummy.updateMatrix();
            majorBars.setMatrixAt(k, dummy.matrix);
          }
          majorBars.instanceMatrix.needsUpdate = true;
        };

        updateBars(0);
        billGroup.add(regularBars, majorBars);

        // Layer 2: Stock wafer + teal bottom edge catchline
        const stockGroup = new THREE.Group();
        const stockBody = new THREE.Mesh(waferGeo, waferBodyMat);
        const stockFace = new THREE.Mesh(faceGeo, stockFaceMat);
        stockFace.position.z = 0.043;
        const stockRim = new THREE.Mesh(edgeAccentGeo, edgeAccentMat);
        stockRim.position.set(0, -SLAB_H / 2 - 0.014, 0.02);
        stockGroup.add(stockBody, stockFace, stockRim);

        // Layer 3: Financial ledger wafer + subtle silver edge catchline
        const ledgerGroup = new THREE.Group();
        const ledgerBody = new THREE.Mesh(waferGeo, waferBodyMat);
        const ledgerFace = new THREE.Mesh(faceGeo, ledgerFaceMat);
        ledgerFace.position.z = 0.043;
        const ledgerRimMat = new THREE.MeshBasicMaterial({
          color: '#b7c2cc',
          transparent: true,
          opacity: 0.48,
        });
        const ledgerRim = new THREE.Mesh(edgeAccentGeo, ledgerRimMat);
        ledgerRim.position.set(0, -SLAB_H / 2 - 0.014, 0.02);
        ledgerGroup.add(ledgerBody, ledgerFace, ledgerRim);

        // Four precision corner guide rods spanning exactly from bill corner to ledger corner
        const pinGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 1, 6);
        pinGeo.rotateX(Math.PI / 2);
        const pinMat = new THREE.MeshBasicMaterial({
          color: '#c3a97c',
          transparent: true,
          opacity: 0,
        });
        const pinOffsets = [
          [-SLAB_W * 0.47, SLAB_H * 0.46],
          [SLAB_W * 0.47, SLAB_H * 0.46],
          [-SLAB_W * 0.47, -SLAB_H * 0.46],
          [SLAB_W * 0.47, -SLAB_H * 0.46],
        ];
        const pinStart = new THREE.Vector3();
        const pinEnd = new THREE.Vector3();
        const pins = pinOffsets.map(([px, py]) => {
          const pin = new THREE.Mesh(pinGeo, pinMat);
          pin.position.set(px, py, -0.35);
          assembly.add(pin);
          return { mesh: pin, px, py };
        });

        assembly.add(ledgerGroup, stockGroup, billGroup);

        // Subtle studio grounding shadow plane (soft dark radial disc — no heavy box shadow)
        const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
        let visible = true;
        let docHidden = document.hidden;
        let scrollFactor = 0;
        let currentLayer = 0;
        let barProgress = 0;
        let slowFrames = 0;
        let lastTime = performance.now();
        let dirty = true;

        const computeScrollFactor = () => {
          const box = container.getBoundingClientRect();
          // Smoothly separate plates subtly as user scrolls the hero out of view
          const progress = Math.max(0, Math.min(1, (-box.top + 80) / Math.max(260, box.height * 0.9)));
          scrollFactor = progress * 0.85;
          dirty = true;
        };

        const onPointerMove = (event) => {
          const box = container.getBoundingClientRect();
          const nx = ((event.clientX - box.left) / Math.max(1, box.width)) * 2 - 1;
          const ny = ((event.clientY - box.top) / Math.max(1, box.height)) * 2 - 1;
          pointer.targetX = Math.max(-1, Math.min(1, nx));
          pointer.targetY = Math.max(-1, Math.min(1, ny));
          dirty = true;
        };

        const onPointerLeave = () => {
          pointer.targetX = 0;
          pointer.targetY = 0;
          dirty = true;
        };

        const onResize = () => {
          if (!renderer || !host) return;
          const nextRect = host.getBoundingClientRect();
          const nw = Math.max(320, Math.round(nextRect.width));
          const nh = Math.max(240, Math.round(nextRect.height));
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh, false);
          dirty = true;
        };

        const onVisibility = () => {
          docHidden = document.hidden;
          updateHook();
          if (!docHidden && visible) {
            lastTime = performance.now();
            dirty = true;
            schedule();
          }
        };

        const io = new IntersectionObserver(
          (entries) => {
            visible = entries.some((e) => e.isIntersecting);
            setIsVisible(visible);
            updateHook();
            if (visible && !docHidden) {
              lastTime = performance.now();
              dirty = true;
              schedule();
            }
          },
          { threshold: 0.02 },
        );
        io.observe(container);

        const ro = new ResizeObserver(onResize);
        ro.observe(host);

        container.addEventListener('pointermove', onPointerMove, { passive: true });
        container.addEventListener('pointerleave', onPointerLeave, { passive: true });
        window.addEventListener('scroll', computeScrollFactor, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);

        const updateHook = () => {
          window.__sornioHero3D = {
            active: true,
            fallback: false,
            mode: modeRef.current,
            paused: !visible || docHidden,
            disposed: false,
            quality: qualityScale,
            layerProgress: Number(currentLayer.toFixed(3)),
            drawCalls: renderer?.info?.render?.calls ?? 0,
            ticks: TICKS,
          };
        };

        const renderFrame = (now) => {
          rafId = 0;
          if (canceled || !renderer || !visible || docHidden) {
            updateHook();
            return;
          }

          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;

          // Adaptive quality governor (protects constrained GPUs)
          if (dt > 0.042 && qualityScale > 0.75) {
            slowFrames += 1;
            if (slowFrames >= 12) {
              qualityScale = 0.75;
              renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr) * qualityScale);
              setQuality(qualityScale);
            }
          }

          // Animate the 113 precision scale bars rising on opening entrance
          if (barProgress < 1) {
            barProgress = Math.min(1, barProgress + dt * 1.15);
            updateBars(barProgress);
            dirty = true;
          }

          // Target layer expansion from explicit toggle OR hero scroll progress
          const modeTarget = modeRef.current === 'record' ? 1 : scrollFactor;
          const layerDiff = modeTarget - currentLayer;
          if (Math.abs(layerDiff) > 0.0008) {
            currentLayer += layerDiff * Math.min(1, dt * 6.5);
            dirty = true;
          } else {
            currentLayer = modeTarget;
          }

          // Smooth pointer parallax
          const pxDiff = pointer.targetX - pointer.x;
          const pyDiff = pointer.targetY - pointer.y;
          if (Math.abs(pxDiff) > 0.0008 || Math.abs(pyDiff) > 0.0008) {
            pointer.x += pxDiff * Math.min(1, dt * 5.2);
            pointer.y += pyDiff * Math.min(1, dt * 5.2);
            dirty = true;
          }

          // Gentle architectural tilt + readable terraced cascade when Record mode activates
          const baseYaw = -0.095 + currentLayer * -0.12;
          const basePitch = 0.045 + currentLayer * 0.13;
          assembly.rotation.y = baseYaw + pointer.x * 0.075;
          assembly.rotation.x = basePitch + pointer.y * 0.045;
          assembly.updateMatrixWorld();

          billGroup.position.set(
            currentLayer * -0.10,
            0.06 + currentLayer * 0.62,
            0.0 + currentLayer * 0.44,
          );
          stockGroup.position.set(
            currentLayer * 0.02,
            -0.055 - currentLayer * 0.01,
            -0.16 - currentLayer * 0.10,
          );
          ledgerGroup.position.set(
            currentLayer * 0.14,
            -0.145 - currentLayer * 0.66,
            -0.30 - currentLayer * 0.62,
          );

          // Camera pulls back gracefully when all 3 layers are fanned open so nothing clips
          camera.position.z = 7.35 + currentLayer * 1.95;
          camera.position.y = 0.04 + currentLayer * 0.06;
          camera.lookAt(0, -0.04, 0);

          // Connecting corner guide rods oriented strictly along the exact cascade vector
          pinMat.opacity = Math.max(0, (currentLayer - 0.14) * 0.52);
          pins.forEach(({ mesh, px, py }) => {
            mesh.visible = currentLayer > 0.14;
            if (!mesh.visible) return;
            pinStart.set(billGroup.position.x + px, billGroup.position.y + py, billGroup.position.z - 0.05);
            pinEnd.set(ledgerGroup.position.x + px, ledgerGroup.position.y + py, ledgerGroup.position.z + 0.02);
            mesh.position.copy(pinStart).add(pinEnd).multiplyScalar(0.5);
            mesh.scale.set(1, 1, Math.max(0.02, pinStart.distanceTo(pinEnd)));
            mesh.lookAt(pinEnd.clone().applyMatrix4(assembly.matrixWorld));
          });

          accentRim.intensity = 0.78 + currentLayer * 0.5;

          renderer.render(scene, camera);
          updateHook();

          // Keep scheduling while entrance, pointer, layer transition, or gentle active state runs;
          // throttle gently once completely settled in Bill mode.
          if (
            dirty ||
            barProgress < 1 ||
            Math.abs(modeTarget - currentLayer) > 0.001 ||
            Math.abs(pointer.targetX - pointer.x) > 0.001 ||
            Math.abs(pointer.targetY - pointer.y) > 0.001
          ) {
            dirty = false;
            schedule();
          }
        };

        const schedule = () => {
          if (!rafId && !canceled && visible && !docHidden) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        // Wake the render loop whenever React toggles viewMode
        const onModeWake = () => {
          dirty = true;
          lastTime = performance.now();
          schedule();
        };
        container.addEventListener('sornio:modechange', onModeWake);

        // Render initial frame synchronously so first screenshot is never empty
        updateBars(0.25);
        renderer.render(scene, camera);
        setQuality(qualityScale);
        setWebglReady(true);
        updateHook();
        schedule();

        cleanupFns = [
          () => {
            if (rafId) window.cancelAnimationFrame(rafId);
          },
          () => io.disconnect(),
          () => ro.disconnect(),
          () => container.removeEventListener('pointermove', onPointerMove),
          () => container.removeEventListener('pointerleave', onPointerLeave),
          () => container.removeEventListener('sornio:modechange', onModeWake),
          () => window.removeEventListener('scroll', computeScrollFactor),
          () => document.removeEventListener('visibilitychange', onVisibility),
          () => {
            slabGeo.dispose();
            waferGeo.dispose();
            faceGeo.dispose();
            edgeAccentGeo.dispose();
            barGeo.dispose();
            pinGeo.dispose();
            bodyMat.dispose();
            waferBodyMat.dispose();
            billFaceMat.dispose();
            stockFaceMat.dispose();
            ledgerFaceMat.dispose();
            edgeAccentMat.dispose();
            ledgerRimMat.dispose();
            regularBarMat.dispose();
            majorBarMat.dispose();
            pinMat.dispose();
            billTex.dispose();
            stockTex.dispose();
            ledgerTex.dispose();
            envRT.dispose();
            renderer?.dispose();
            host.replaceChildren();
            window.__sornioHero3D = {
              ...(window.__sornioHero3D ?? {}),
              active: false,
              paused: true,
              disposed: true,
            };
          },
        ];
      } catch {
        // Fail gracefully to the razor-sharp HTML static transaction plate
        setWebglReady(false);
        window.__sornioHero3D = {
          active: false,
          fallback: true,
          reason: 'webgl-error',
          paused: true,
          disposed: false,
          layerProgress: 0,
        };
      }
    };

    mountScene();

    return () => {
      canceled = true;
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
      setWebglReady(false);
    };
  }, [reducedMotion]);

  const handleModeChange = (nextMode) => {
    setViewMode(nextMode);
    modeRef.current = nextMode;
    stageRef.current?.dispatchEvent(new CustomEvent('sornio:modechange'));
  };

  return (
    <div
      ref={stageRef}
      className={`lp-hero-stage ${webglReady ? 'is-webgl' : 'is-static'}`}
      data-scene-mode={webglReady ? 'webgl' : 'static'}
      data-scene-visible={String(isVisible)}
      data-view-mode={viewMode}
      data-quality={String(quality)}
    >
      <p className="sr-only">
        Illustrative transaction surface showing sample bill {WORKED_BILL.number} totalling{' '}
        {formatPaise(WORKED_BILL.totalPaise)} across 113 scale bars of ₹10 each, linked in the same
        save to stock deductions (Atta −2, Tea −1, Milk −3) and balanced journal entries (Cash
        ₹600.00, UPI ₹329.80 unverified, Customer credit ₹200.00).
      </p>

      <div className="lp-hero-stage__viewport">
        {/* Static plate stays mounted as instant paint + fallback on phones / reduced-motion / no-WebGL */}
        <div className={`lp-hero-stage__fallback ${webglReady ? 'is-covered' : ''}`}>
          <StaticTransactionPlate viewMode={viewMode} animateTicks={!reducedMotion} />
        </div>

        {/* Three.js WebGL host overlaid seamlessly on capable desktop/tablet viewports */}
        <div ref={canvasHostRef} className="lp-hero-stage__canvas-host" aria-hidden="true" />
      </div>

      <div className="lp-hero-stage__bar">
        <div className="lp-seg" role="group" aria-label="Transaction visual layer mode">
          <button
            type="button"
            className={`lp-seg__btn ${viewMode === 'bill' ? 'is-active' : ''}`}
            aria-pressed={viewMode === 'bill'}
            onClick={() => handleModeChange('bill')}
          >
            Bill surface
          </button>
          <button
            type="button"
            className={`lp-seg__btn ${viewMode === 'record' ? 'is-active' : ''}`}
            aria-pressed={viewMode === 'record'}
            onClick={() => handleModeChange('record')}
          >
            Record layers
          </button>
        </div>
        <span className="lp-hero-stage__cap">
          Illustrative sample · ₹1,129.80
        </span>
      </div>
    </div>
  );
}
