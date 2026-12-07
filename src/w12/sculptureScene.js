import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function mountSculpture(host, { reducedMotion }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch { return () => {}; }
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.05);
  scene.environment = environment.texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(7.1, 6.1, 11.5);
  camera.lookAt(0, 0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  host.appendChild(renderer.domElement);
  const sculpture = new THREE.Group();
  scene.add(sculpture);
  const shape = new THREE.Shape();
  shape.moveTo(-3.25, -1.1); shape.lineTo(2.4, -1.1); shape.lineTo(3.2, 1.1); shape.lineTo(-2.45, 1.1); shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.105, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.025 });
  geometry.rotateX(-Math.PI / 2);
  const metal = new THREE.MeshStandardMaterial({ color: 0xaaa69d, metalness: 0.68, roughness: 0.36 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x474643, metalness: 0.56, roughness: 0.49 });
  [-1.15, 0, 1.15].forEach((y, i) => { const plate = new THREE.Mesh(geometry, [metal, dark]); plate.position.set(i * 0.10, y, 0); sculpture.add(plate); });
  const spineGeo = new THREE.BoxGeometry(0.018, 4.45, 0.018);
  const spineMat = new THREE.MeshStandardMaterial({ color: 0xc6b9a0, metalness: 0.5, roughness: 0.4 });
  const spine = new THREE.Mesh(spineGeo, spineMat); spine.position.set(.22, 0, 0); sculpture.add(spine);
  scene.add(new THREE.HemisphereLight(0xe7e4de, 0x24231f, 2.2));
  const key = new THREE.DirectionalLight(0xfff5e3, 4); key.position.set(-4, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb6c3d1, 2); rim.position.set(4, 1, -7); scene.add(rim);
  let raf = 0; let active = true; let visible = true; let progress = 0;
  const draw = () => { if (!active || !visible) return; sculpture.rotation.y = -0.12 + progress * 0.22; sculpture.rotation.z = progress * .035; renderer.render(scene, camera); host.classList.add('sp-sculpture--ready'); };
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w / h < 1 ? 14.2 : 11.5; camera.updateProjectionMatrix(); draw(); };
  const schedule = () => { if (!raf && active && visible) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  const onScroll = () => { if (reducedMotion) return; const rect = host.getBoundingClientRect(); progress = Math.max(0, Math.min(1, -rect.top / Math.max(window.innerHeight, 1))); schedule(); };
  const onVisibility = () => { visible = !document.hidden; if (visible) { draw(); } else { cancelAnimationFrame(raf); raf = 0; } };
  const onLost = (event) => { event.preventDefault(); host.classList.remove('sp-sculpture--ready'); visible = false; cancelAnimationFrame(raf); };
  const onRestored = () => { visible = true; resize(); };
  const observer = new ResizeObserver(resize); observer.observe(host);
  window.addEventListener('scroll', onScroll, { passive: true }); document.addEventListener('visibilitychange', onVisibility);
  renderer.domElement.addEventListener('webglcontextlost', onLost); renderer.domElement.addEventListener('webglcontextrestored', onRestored);
  resize();
  return () => { active = false; cancelAnimationFrame(raf); observer.disconnect(); window.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVisibility); renderer.domElement.removeEventListener('webglcontextlost', onLost); renderer.domElement.removeEventListener('webglcontextrestored', onRestored); host.classList.remove('sp-sculpture--ready'); geometry.dispose(); metal.dispose(); dark.dispose(); spineGeo.dispose(); spineMat.dispose(); environment.dispose(); room.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove(); };
}
