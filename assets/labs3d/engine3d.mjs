/* ==========================================================================
   Shared Three.js Studio Viewport Engine for C & C++ Study Compendium
   Enforces:
   - Software-WebGL detection & fenceSync afterDraw() loop pacing
   - Studio RoomEnvironment + PMREMGenerator on every device
   - Warm/cool 3-point lighting + horizon-matched FogExp2 + theme sync
   - Composite 3-8 part procedural THREE.Group builders + CanvasTexture labels
   - Collapsible Bottom Control Dock (no backdrop-filter over WebGL)
   - Zero-GC pre-allocated scratch vectors & clean pause when tab is hidden
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const _v3a = new THREE.Vector3();
export const _v3b = new THREE.Vector3();
export const _color = new THREE.Color();

let cachedSoftGl = null;

export function detectSoftwareGl() {
  if (cachedSoftGl !== null) return cachedSoftGl;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftGl;
  } catch {
    cachedSoftGl = true;
    return true;
  }
}

export function isDarkTheme() {
  return document.documentElement.classList.contains('dark');
}

export const sceneColors = Object.freeze({
  primary: 0x5a43d9,
  primaryDeep: 0x4838ab,
  primaryLight: 0x998ae7,
  teal: 0x087661,
  tealDeep: 0x0c5d55,
  tealLight: 0x66aa9d,
  amber: 0x98570c,
  amberDeep: 0x744617,
  amberLight: 0xbf9768,
  red: 0xc53030,
  redDeep: 0x952a31,
  redLight: 0xdb7f7f,
  blue: 0x2874e6,
  blueDeep: 0x245bb4,
  blueLight: 0x7aa9f0,
  pink: 0xc23a84,
  pinkDeep: 0x92326e,
  pinkLight: 0xd985b3,
  orange: 0xc25e0a,
  orangeDeep: 0x924c16,
  orangeLight: 0xd99b67,
  cyan: 0x0e7490,
  cyanDeep: 0x115b77,
  cyanLight: 0x6aa9ba,
  neutralDeep: 0x4a5070,
  neutral: 0x59627a,
  neutralMid: 0x7b819c,
  neutralLight: 0x9aa0b8,
  white: 0xffffff
});

const darkSceneColors = {
  primary: 0xb4a7ff,
  primaryDeep: 0x766eaa,
  primaryLight: 0xcbc1ff,
  teal: 0x5eead4,
  tealDeep: 0x40988f,
  tealLight: 0x8ef0e1,
  amber: 0xf6ad55,
  amberDeep: 0x9f7240,
  amberLight: 0xf9c688,
  red: 0xfc8181,
  redDeep: 0xa2565b,
  redLight: 0xfda7a7,
  blue: 0x8fb8f5,
  blueDeep: 0x5f79a3,
  blueLight: 0xb1cdf8,
  pink: 0xf09ac8,
  pinkDeep: 0x9b6687,
  pinkLight: 0xf5b8d9,
  orange: 0xfba36a,
  orangeDeep: 0xa26c4d,
  orangeLight: 0xfcbf97,
  cyan: 0x67d4e8,
  cyanDeep: 0x468a9b,
  cyanLight: 0x95e1ef,
  neutralDeep: 0x343854,
  neutral: 0x4a5070,
  neutralMid: 0x6b7194,
  neutralLight: 0xb1b8cf,
  white: 0xffffff
};

const sceneRole = new Map();
const toDark = new Map();
for (const key of Object.keys(sceneColors)) {
  sceneRole.set(sceneColors[key], key.replace(/(Deep|Light|Mid)$/, ''));
  toDark.set(sceneColors[key], darkSceneColors[key]);
}

const labelTheme = {
  light: {
    surface: '#ffffff', ink: '#0d0f22', muted: '#1c2038',
    accent: { primary: '#5a43d9', teal: '#087661', amber: '#98570c', red: '#c53030', blue: '#2874e6', pink: '#c23a84', orange: '#c25e0a', cyan: '#0e7490', neutral: '#59627a' },
    soft: { primary: '#efecff', teal: '#e8f0ee', amber: '#f6efe3', red: '#f9e8e8', blue: '#e5eefc', pink: '#f8e7f0', orange: '#f8ece2', cyan: '#e2eef2' }
  },
  dark: {
    surface: '#191c30', ink: '#e6ecf2', muted: '#b1b8cf',
    accent: { primary: '#b4a7ff', teal: '#5eead4', amber: '#f6ad55', red: '#fc8181', blue: '#8fb8f5', pink: '#f09ac8', orange: '#fba36a', cyan: '#67d4e8', neutral: '#b1b8cf' },
    soft: { primary: '#312d53', teal: '#233947', amber: '#383035', red: '#392a3b', blue: '#2c3550', pink: '#3b3048', orange: '#3d3239', cyan: '#25394d' }
  }
};

/* Optional procedural Web Audio click/step cues (zero external files) */
let audioCtx = null;
let soundEnabled = false;

export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function playTone(freq = 440, duration = 0.06, type = 'sine', gainVal = 0.04) {
  if (!soundEnabled) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors if autoplay policy blocks it.
  }
}

/* Procedural CanvasTexture helpers (2x supersampled SRGBColorSpace + high anisotropy) */
const LABEL_TITLE_FONT = '"Plus Jakarta Sans", system-ui, sans-serif';
const LABEL_SUB_FONT = '"JetBrains Mono", ui-monospace, monospace';
const labelTextures = new Set();
const labelListeners = new Set();
let labelFontsReady = !document.fonts;
if (document.fonts) {
  Promise.all([
    document.fonts.load('800 32px "Plus Jakarta Sans"'),
    document.fonts.load('700 32px "JetBrains Mono"')
  ]).catch(() => {}).then(() => {
    labelFontsReady = true;
    redrawLabels();
    for (const fn of labelListeners) fn();
  });
}

function redrawLabels() {
  for (const tex of labelTextures) tex.userData.draw();
}

function fitFont(ctx, weight, px, family, text, maxW) {
  ctx.font = `${weight} ${px}px ${family}`;
  const width = ctx.measureText(text).width;
  if (width > maxW) ctx.font = `${weight} ${Math.floor(px * maxW / width)}px ${family}`;
}

export function createLabelTexture(title, subtitle, opts = {}) {
  const baseW = opts.width || 512;
  const baseH = opts.height || 160;
  const scale = opts.scale || 2;
  const w = Math.round(baseW * scale);
  const h = Math.round(baseH * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const accentRole = sceneRole.get(opts.accent) || 'primary';
  const tintRole = sceneRole.get(opts.bg);
  const titleText = String(title).slice(0, 30);
  const subText = subtitle ? String(subtitle).slice(0, 38) : '';
  const titlePx = Math.round(Math.max(opts.titleSize || 44, baseH * (subText ? 0.34 : 0.5)) * scale);
  const subPx = Math.round(Math.max(opts.subSize || 30, baseH * 0.25) * scale);
  const maxW = w - Math.round((opts.round ? 56 : 32) * scale);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapNearestFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.max(opts.anisotropy || 8, 8);

  tex.userData.draw = () => {
    const theme = isDarkTheme() ? labelTheme.dark : labelTheme.light;
    const bw = Math.max(4, Math.round(7 * scale));
    const radius = opts.round ? Math.min(w, h) / 2 : Math.round(Math.min(baseW, baseH) * 0.14 * scale);
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.roundRect(bw / 2, bw / 2, w - bw, h - bw, radius);
    ctx.fillStyle = isDarkTheme() ? theme.soft[tintRole] || theme.surface : theme.surface;
    ctx.fill();
    ctx.strokeStyle = theme.accent[accentRole] || theme.accent.primary;
    ctx.lineWidth = bw;
    ctx.stroke();
    if (labelFontsReady) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = theme.ink;
      fitFont(ctx, 800, titlePx, LABEL_TITLE_FONT, titleText, maxW);
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, titlePx * 0.03);
      ctx.strokeStyle = theme.ink;
      const ty = subText ? h * 0.35 : h * 0.52;
      ctx.strokeText(titleText, w / 2, ty);
      ctx.fillText(titleText, w / 2, ty);
      if (subText) {
        ctx.fillStyle = theme.muted;
        fitFont(ctx, 700, subPx, LABEL_SUB_FONT, subText, maxW);
        ctx.fillText(subText, w / 2, h * 0.71);
      }
    }
    tex.needsUpdate = true;
  };
  tex.userData.draw();
  labelTextures.add(tex);
  tex.addEventListener('dispose', () => labelTextures.delete(tex));
  return tex;
}

export function createLabelMaterial(tex) {
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, alphaTest: 0.5, fog: false });
}

let sharedShadowTex = null;
export function getContactShadowTexture() {
  if (sharedShadowTex) return sharedShadowTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(16, 17, 30, 0.58)');
  grad.addColorStop(0.55, 'rgba(16, 17, 30, 0.22)');
  grad.addColorStop(1, 'rgba(16, 17, 30, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  sharedShadowTex = tex;
  return tex;
}

export function createContactShadowDisc(radius = 1.1) {
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity: 0.3,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  return mesh;
}

/* Composite 4-part architectural memory/hardware slab (bottom-center pivot) */
export function createCompositeSlab(opts) {
  const w = opts.width || 2.6;
  const h = opts.height || 0.72;
  const d = opts.depth || 1.45;
  const group = new THREE.Group();

  // 1. Machined metallic base collar (roughness 0.28, metalness 0.75)
  const collarMat = new THREE.MeshStandardMaterial({
    color: opts.collarColor || sceneColors.neutral,
    roughness: 0.28,
    metalness: 0.75
  });
  const collar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08), collarMat);
  collar.position.y = 0.05;
  collar.castShadow = true;
  collar.receiveShadow = true;
  group.add(collar);

  // 2. Primary matte ceramic/anodized chassis (roughness 0.68 -> delta >= 0.40 vs collar)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: opts.bodyColor || sceneColors.primaryDeep,
    roughness: 0.68,
    metalness: 0.14,
    emissive: new THREE.Color(opts.emissive || 0x000000),
    emissiveIntensity: opts.emissiveIntensity || 0.0
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.18, d), bodyMat);
  body.position.y = 0.1 + (h - 0.18) / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 3. Top cap bevel trim (satin anodized accent - avoids specular glare washout)
  const trimMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor || sceneColors.primaryLight,
    roughness: 0.44,
    metalness: 0.32,
    emissive: new THREE.Color(opts.accentColor || sceneColors.primaryLight),
    emissiveIntensity: opts.glow ? 0.22 : 0.04
  });
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), trimMat);
  cap.position.y = h - 0.04;
  cap.castShadow = true;
  group.add(cap);

  // 4. Side corner bolts / pins (instanced/merged silhouette accent)
  const pinGeo = new THREE.CylinderGeometry(0.045, 0.045, h - 0.06, 10);
  const offsets = [
    [-w / 2 + 0.07, -d / 2 + 0.07],
    [w / 2 - 0.07, -d / 2 + 0.07],
    [-w / 2 + 0.07, d / 2 - 0.07],
    [w / 2 - 0.07, d / 2 - 0.07]
  ];
  for (let i = 0; i < offsets.length; i++) {
    const pin = new THREE.Mesh(pinGeo, collarMat);
    pin.position.set(offsets[i][0], h / 2, offsets[i][1]);
    group.add(pin);
  }

  // 5. Crisp unlit front CanvasTexture nameplate (2x supersampled, zero specular glare)
  if (opts.title) {
    const plateW = Math.max(0.46, w - 0.14);
    const plateH = Math.min(Math.max(0.38, h - 0.16), 0.68);
    const compact = plateW < 0.95;
    const tex = createLabelTexture(opts.title, opts.subtitle || '', {
      width: compact ? 256 : 512,
      height: compact ? 220 : 176,
      titleSize: compact ? 96 : 45,
      subSize: compact ? 46 : 31,
      bg: opts.labelBg,
      accent: opts.labelAccent || opts.accentColor || sceneColors.primary,
      anisotropy: opts.anisotropy || 8
    });
    const plateMat = new THREE.MeshBasicMaterial({
      map: tex,
      toneMapped: false,
      alphaTest: 0.5,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(plateW, plateH), plateMat);
    plate.position.set(0, compact ? Math.min(h * 0.52, 0.58) : h * 0.5, d / 2 + 0.015);
    group.add(plate);
  }

  group.userData.bodyMat = bodyMat;
  group.userData.trimMat = trimMat;
  group.userData.inspect = opts.inspect || null;
  return group;
}

/* Composite 5-part 3D Node Beacon for Data Structures (bottom-center pivot) */
export function createNodeBeacon(opts) {
  const r = opts.radius || 0.48;
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: sceneColors.neutral,
    roughness: 0.26,
    metalness: 0.8
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 1.02, 0.14, 24), baseMat);
  base.position.y = 0.07;
  base.castShadow = true;
  group.add(base);

  const ringMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor || sceneColors.primaryLight,
    roughness: 0.2,
    metalness: 0.7,
    emissive: new THREE.Color(opts.accentColor || sceneColors.primaryLight),
    emissiveIntensity: opts.active ? 0.55 : 0.14
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.055, 12, 28), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.18;
  group.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: opts.bodyColor || sceneColors.primary,
    roughness: 0.62,
    metalness: 0.15
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.36, 24), coreMat);
  core.position.y = 0.34;
  core.castShadow = true;
  group.add(core);

  const tex = createLabelTexture(String(opts.label), opts.sub || '', {
    width: 256,
    height: 256,
    titleSize: 88,
    subSize: 38,
    bg: opts.labelBg,
    accent: opts.labelAccent || opts.accentColor || sceneColors.primary,
    round: true,
    anisotropy: opts.anisotropy || 8
  });
  const capMat = createLabelMaterial(tex);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r * 0.78, 24), capMat);
  cap.rotation.x = -Math.PI / 2;
  cap.position.y = 0.535;
  group.add(cap);

  // Front face badge so it reads crisply from side orbit angles too
  const frontTex = createLabelTexture(String(opts.label), opts.sub || '', {
    width: 256,
    height: 160,
    titleSize: 64,
    subSize: 34,
    bg: opts.labelBg,
    accent: opts.labelAccent || opts.accentColor || sceneColors.primary,
    anisotropy: opts.anisotropy || 8
  });
  const frontBadge = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.15, r * 0.72), createLabelMaterial(frontTex));
  frontBadge.position.set(0, 0.34, r * 0.835);
  group.add(frontBadge);

  group.userData.ringMat = ringMat;
  group.userData.coreMat = coreMat;
  group.userData.inspect = opts.inspect || null;
  return group;
}

/* Curved 3D TubeGeometry connector between two 3D points */
export function createCurvedTube(p1, p2, opts = {}) {
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mid.y += opts.arcHeight ?? 1.1;
  if (opts.arcZ) mid.z += opts.arcZ;
  const curve = new THREE.QuadraticBezierCurve3(p1.clone(), mid, p2.clone());
  const geo = new THREE.TubeGeometry(curve, 24, opts.radius || 0.055, 10, false);
  const mat = new THREE.MeshStandardMaterial({
    color: opts.color || sceneColors.primary,
    roughness: 0.25,
    metalness: 0.55,
    emissive: new THREE.Color(opts.color || sceneColors.primary),
    emissiveIntensity: opts.emissiveIntensity ?? 0.35
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.curve = curve;
  return mesh;
}

/* Recursively dispose meshes inside a dynamic THREE.Group */
export function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let i = 0; i < mats.length; i++) {
          if (mats[i].map && mats[i].map !== sharedShadowTex) mats[i].map.dispose();
          mats[i].dispose();
        }
      }
    });
  }
}

/* ==========================================================================
   Main Reusable 3D Studio Viewport Controller
   ========================================================================== */
const MAX_LIVE_CONTEXTS = 4;
const liveContexts = [];

function claimContext(ctx) {
  const at = liveContexts.indexOf(ctx);
  if (at !== -1) liveContexts.splice(at, 1);
  liveContexts.push(ctx);
  while (liveContexts.length > MAX_LIVE_CONTEXTS) {
    const idle = liveContexts.find((c) => c !== ctx && !c.isActive());
    if (!idle) break;
    liveContexts.splice(liveContexts.indexOf(idle), 1);
    idle.release();
  }
}

export function createStudioViewport(mountEl, opts = {}) {
  const isSoftwareGl = detectSoftwareGl();

  // Check WebGL availability first
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false
    });
  } catch {
    mountEl.innerHTML =
      '<div class="lab3d-fallback"><strong>3D WebGL viewport unavailable</strong><span>Your browser disabled WebGL acceleration. Interactive step controls, code listings, and concept checks below remain fully usable.</span></div>';
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.className = 'lab3d-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('tabindex', '0');
  canvas.setAttribute('aria-label', (opts.ariaLabel || 'Interactive 3D simulation viewport') +
    '. Use arrow keys to orbit, plus or minus to zoom, and R to reset.');
  mountEl.innerHTML = '';
  mountEl.appendChild(canvas);

  const labelsLayer = document.createElement('div');
  labelsLayer.className = 'lab3d-labels-layer';
  labelsLayer.setAttribute('aria-hidden', 'false');
  mountEl.appendChild(labelsLayer);

  const scene = new THREE.Scene();
  let envRT = null;
  function buildEnvironment() {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();
  }
  buildEnvironment();

  const initW = Math.max(mountEl.clientWidth || 720, 320);
  const initH = Math.max(mountEl.clientHeight || 440, 320);
  const camera = new THREE.PerspectiveCamera(opts.fov || 40, initW / initH, 0.1, 120);
  const startCam = opts.cameraPos || [6.2, 5.2, 8.4];
  const startTarget = opts.target || [0, 1.3, 0];
  camera.position.set(startCam[0], startCam[1], startCam[2]);
  const updateCameraFov = () => {
    const baseFov = opts.fov || 40;
    const refAspect = 1.45;
    const effAspect = Math.max(camera.aspect, 0.68);
    const vFov = camera.aspect < refAspect
      ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) * (refAspect / effAspect)))
      : baseFov;
    camera.fov = Math.min(68, vFov);
    camera.updateProjectionMatrix();
  };
  updateCameraFov();
  renderer.setSize(initW, initH, false);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(startTarget[0], startTarget[1], startTarget[2]);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  controls.enableDamping = !isSoftwareGl && !reducedMotion.matches;
  controls.dampingFactor = 0.07;
  controls.minDistance = opts.minDistance || 3.5;
  controls.maxDistance = opts.maxDistance || 24;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.update();

  function onCanvasKeydown(event) {
    if (document.activeElement?.matches('input, textarea, select, button, [contenteditable="true"]')) return;
    const step = 0.08;
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    if (event.key === 'ArrowLeft') spherical.theta -= step;
    else if (event.key === 'ArrowRight') spherical.theta += step;
    else if (event.key === 'ArrowUp') spherical.phi = Math.max(0.08, spherical.phi - step);
    else if (event.key === 'ArrowDown') spherical.phi = Math.min(Math.PI * 0.48, spherical.phi + step);
    else if (event.key === '+' || event.key === '=' || event.key === '-') {
      const factor = event.key === '-' ? 1.1 : 0.9;
      spherical.radius = THREE.MathUtils.clamp(spherical.radius * factor, controls.minDistance, controls.maxDistance);
    } else if (event.key.toLowerCase() === 'r' || event.key === '0') {
      if (typeof opts.onReset === 'function') opts.onReset();
      else {
        camera.position.set(startCam[0], startCam[1], startCam[2]);
        controls.target.set(startTarget[0], startTarget[1], startTarget[2]);
        controls.update();
      }
      requestRender();
      event.preventDefault();
      return;
    } else return;
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
    controls.update();
    requestRender();
    event.preventDefault();
  }
  canvas.addEventListener('keydown', onCanvasKeydown);

  // Warm / Cool 3-Point Studio Lighting
  const hemi = new THREE.HemisphereLight(0xefecff, 0x4a5070, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.55);
  keyLight.position.set(8, 12, 7);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  const d = opts.shadowExtent || 9;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 32;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xb4a7ff, 0.72);
  rimLight.position.set(-7, 6, -8);
  scene.add(rimLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);
  let grid = null;

  const baseColors = new WeakMap();
  let themedDark = false;
  function syncMaterial(mat, dark) {
    let base = baseColors.get(mat);
    if (!base) {
      base = { color: mat.color?.getHex(), emissive: mat.emissive?.getHex(), dark: false };
      baseColors.set(mat, base);
    }
    if (base.dark === dark) return;
    base.dark = dark;
    if (toDark.has(base.color)) mat.color.setHex(dark ? toDark.get(base.color) : base.color);
    if (toDark.has(base.emissive)) mat.emissive.setHex(dark ? toDark.get(base.emissive) : base.emissive);
  }
  function syncSceneColors() {
    scene.traverse((obj) => {
      if (!obj.material || obj === grid || obj === floor) return;
      if (Array.isArray(obj.material)) obj.material.forEach((m) => syncMaterial(m, themedDark));
      else syncMaterial(obj.material, themedDark);
    });
  }

  function applyTheme() {
    const dark = isDarkTheme();
    const bgHex = dark ? 0x10111e : 0xf8f9fd;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, dark ? 0.022 : 0.019);
    scene.environmentIntensity = dark ? 0.45 : 0.72;
    renderer.toneMappingExposure = dark ? 0.96 : 0.94;
    hemi.intensity = dark ? 0.74 : 0.72;
    keyLight.intensity = dark ? 1.2 : 1.18;
    hemi.color.setHex(dark ? 0xd9d2ff : 0xefecff);
    hemi.groundColor.setHex(dark ? 0x252941 : 0x6b7194);
    floor.material.opacity = dark ? 0.3 : 0.12;
    if (grid) {
      scene.remove(grid);
      grid.dispose();
    }
    grid = new THREE.GridHelper(48, 32, dark ? 0x3c4266 : 0xcfd4e4, dark ? 0x252941 : 0xe4e6f0);
    grid.position.y = 0.005;
    scene.add(grid);
    themedDark = dark;
    redrawLabels();
    requestRender();
  }

  // Camera smooth transition target (cancelled on user drag)
  let camGoalPos = null;
  let camGoalTarget = null;
  function onMotionChange() {
    controls.enableDamping = !isSoftwareGl && !reducedMotion.matches && !effectsPaused;
    syncEffectsButton();
    if (reducedMotion.matches && camGoalPos && camGoalTarget) {
      camera.position.copy(camGoalPos);
      controls.target.copy(camGoalTarget);
      camGoalPos = null;
      camGoalTarget = null;
      controls.update();
    }
    requestRender();
  }
  reducedMotion.addEventListener('change', onMotionChange);
  controls.addEventListener('start', () => {
    camGoalPos = null;
    camGoalTarget = null;
  });

  // Render scheduling with fenceSync afterDraw() on software WebGL
  let active = false;
  let contextLost = false;
  let continuous = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let inStepFrame = false;
  let lastWidth = mountEl.clientWidth || 0;
  let lastHeight = mountEl.clientHeight || 0;
  mountEl.dataset.renderState = 'idle';
  let lastTime = performance.now();
  let animationTime = 0;
  let effectsPaused = false;
  const effectsButton = document.createElement('button');
  effectsButton.type = 'button';
  effectsButton.className = 'btn btn-ghost lab3d-btn-sm lab3d-effects-toggle';
  function syncEffectsButton() {
    effectsButton.disabled = reducedMotion.matches;
    effectsButton.textContent = reducedMotion.matches ? '3D effects off (reduced motion)' :
      effectsPaused ? 'Resume 3D effects' : 'Pause 3D effects';
  }
  effectsButton.addEventListener('click', () => {
    effectsPaused = !effectsPaused;
    controls.enableDamping = !isSoftwareGl && !reducedMotion.matches && !effectsPaused;
    if (effectsPaused && camGoalPos && camGoalTarget) {
      camera.position.copy(camGoalPos);
      controls.target.copy(camGoalTarget);
      camGoalPos = null;
      camGoalTarget = null;
      controls.update();
    }
    syncEffectsButton();
    requestRender();
  });
  syncEffectsButton();
  mountEl.insertAdjacentElement('afterend', effectsButton);
  const updateCallbacks = [];

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let attempts = 0;
      const poll = () => {
        attempts += 1;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && attempts < 10) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, renderDirty ? 0 : 90);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = window.setTimeout(cb, renderDirty ? 0 : 90);
    }
  }

  function stepFrame() {
    const now = performance.now();
    const elapsed = Math.min((now - lastTime) / 1000, 0.08);
    const still = reducedMotion.matches || effectsPaused;
    // Finish interpolated transforms in one frame when motion is paused.
    const dt = still ? 1 : elapsed;
    lastTime = now;
    if (!still) animationTime += elapsed;

    let stillAnimating = continuous;

    if (camGoalPos && camGoalTarget) {
      const lambda = 7.5;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, lambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, lambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, lambda, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, lambda, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, lambda, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, lambda, dt);
      if (
        camera.position.distanceTo(camGoalPos) < 0.03 &&
        controls.target.distanceTo(camGoalTarget) < 0.03
      ) {
        camera.position.copy(camGoalPos);
        controls.target.copy(camGoalTarget);
        camGoalPos = null;
        camGoalTarget = null;
      } else {
        stillAnimating = true;
      }
    }

    for (let i = 0; i < updateCallbacks.length; i++) {
      if (updateCallbacks[i](dt, animationTime) === true) {
        stillAnimating = true;
      }
    }

    inStepFrame = true;
    try {
      controls.update();
    } finally {
      inStepFrame = false;
    }
    syncSceneColors();
    renderer.render(scene, camera);
    updateProjectedLabels();
    return stillAnimating && !still;
  }

  function requestRender() {
    if (!active || contextLost || document.hidden) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    mountEl.dataset.renderState = 'busy';
    const schedule = () => {
      if (!active || contextLost || document.hidden) {
        renderBusy = false;
        mountEl.dataset.renderState = 'idle';
        return;
      }
      renderDirty = false;
      const keepGoing = stepFrame();
      const finish = () => {
        renderBusy = false;
        if (active && (keepGoing || renderDirty)) {
          requestRender();
        } else {
          mountEl.dataset.renderState = 'idle';
        }
      };
      if (isSoftwareGl) {
        afterDraw(finish);
      } else {
        finish();
      }
    };
    if (isSoftwareGl) {
      frameId = window.requestAnimationFrame(schedule);
    } else {
      frameId = window.requestAnimationFrame(schedule);
    }
  }

  controls.addEventListener('change', () => {
    if (inStepFrame) return;
    requestRender();
  });

  function onVisibilityChange() {
    if (document.hidden) {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderBusy = false;
      mountEl.dataset.renderState = 'idle';
    } else {
      lastTime = performance.now();
      requestRender();
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  function resize() {
    const w = mountEl.clientWidth;
    const h = mountEl.clientHeight;
    if (!w || !h) return;
    if (w === lastWidth && h === lastHeight) return;
    lastWidth = w;
    lastHeight = h;
    camera.aspect = w / h;
    updateCameraFov();
    renderer.setSize(w, h, false);
    requestRender();
  }

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(mountEl);
  }
  window.addEventListener('resize', resize);

  // Raycast click picking on interactables list + Crisp Screen-Space 3D Label Projection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let interactables = [];
  let onPick = null;
  let downPos = { x: 0, y: 0 };
  let labelRecords = [];
  let labelsVisible = true;

  function setLabels(items) {
    labelsLayer.innerHTML = '';
    labelRecords = [];
    if (!items || !items.length) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const tag = document.createElement(item.inspect ? 'button' : 'div');
      if (item.inspect) tag.type = 'button';
      const tone = item.tone || 'default';
      tag.className = `lab3d-pin lab3d-pin-${tone}` + (item.compact ? ' is-compact' : '');
      const titleSpan = document.createElement('span');
      titleSpan.className = 'lab3d-pin-title';
      titleSpan.textContent = item.title || '';
      tag.appendChild(titleSpan);
      if (item.sub) {
        const subSpan = document.createElement('span');
        subSpan.className = 'lab3d-pin-sub';
        subSpan.textContent = item.sub;
        tag.appendChild(subSpan);
      }
      if (item.inspect) {
        tag.addEventListener('click', (ev) => {
          ev.stopPropagation();
          playTone(580, 0.05, 'triangle', 0.03);
          if (onPick) onPick(item.inspect, item.object || null);
        });
      }
      labelsLayer.appendChild(tag);
      labelRecords.push({
        el: tag,
        object: item.object || null,
        pos: item.pos ? new THREE.Vector3(item.pos[0], item.pos[1], item.pos[2]) : new THREE.Vector3(),
        offsetY: item.offsetY ?? 0
      });
    }
    labelsLayer.hidden = !labelsVisible || contextLost;
    updateProjectedLabels();
  }

  function updateProjectedLabels() {
    if (!labelsVisible || labelRecords.length === 0) return;
    const w = mountEl.clientWidth;
    const h = mountEl.clientHeight;
    if (!w || !h) return;
    scene.updateMatrixWorld();

    const placed = [];
    for (let i = 0; i < labelRecords.length; i++) {
      const rec = labelRecords[i];
      if (rec.object) {
        rec.object.getWorldPosition(_v3a);
        _v3a.y += rec.offsetY;
      } else {
        _v3a.copy(rec.pos);
        _v3a.y += rec.offsetY;
      }
      _v3a.project(camera);
      if (_v3a.z < -1 || _v3a.z > 1) {
        if (rec.el === document.activeElement) canvas.focus();
        rec.el.hidden = true;
        continue;
      }
      rec.el.hidden = false;
      const ew = rec.el.offsetWidth || 140;
      const eh = rec.el.offsetHeight || 42;
      const x = (_v3a.x * 0.5 + 0.5) * w;
      const y = (-_v3a.y * 0.5 + 0.5) * h;
      const minX = ew * 0.5 + 10;
      const maxX = Math.max(minX, w - ew * 0.5 - 10);
      const minY = eh * 0.5 + 10;
      const maxY = Math.max(minY, h - eh * 0.5 - 10);
      placed.push({ rec, x: Math.max(minX, Math.min(maxX, x)), y: Math.max(minY, Math.min(maxY, y)), ew, eh, minX, maxX, minY, maxY });
    }

    placed.sort((a, b) => (b.ew * b.eh) - (a.ew * a.eh));
    const faces = [];
    scene.traverseVisible((obj) => {
      const map = obj.material && obj.material.map;
      if (!map || !labelTextures.has(map)) return;
      const pos = obj.geometry.attributes.position;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        _v3b.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld).project(camera);
        if (_v3b.z > 1) return;
        const sx = (_v3b.x * 0.5 + 0.5) * w;
        const sy = (-_v3b.y * 0.5 + 0.5) * h;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      if (x1 - x0 < 24 || y1 - y0 < 10) return;
      faces.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, ew: x1 - x0, eh: y1 - y0 });
    });
    const clear = (c, p, o, gap) => Math.abs(c.x - o.x) >= (p.ew + o.ew) / 2 + gap ||
      Math.abs(c.y - o.y) >= (p.eh + o.eh) / 2 + gap;
    const assigned = [];
    for (const p of placed) {
      const candidates = [];
      const step = 10;
      for (let y = p.minY; y <= p.maxY; y += step) {
        for (let x = p.minX; x <= p.maxX; x += step) {
          const dx = x - p.x;
          const dy = y - p.y;
          candidates.push({ x, y, distance: dx * dx + dy * dy });
        }
      }
      candidates.push({ x: p.x, y: p.y, distance: 0 });
      candidates.sort((a, b) => a.distance - b.distance);
      const free = candidates.find((c) => assigned.every((o) => clear(c, p, o, 8)) &&
        faces.every((o) => clear(c, p, o, 4))) ||
        candidates.find((c) => assigned.every((o) => clear(c, p, o, 8)));
      if (free) {
        p.x = free.x;
        p.y = free.y;
      }
      assigned.push(p);
    }

    for (let i = 0; i < placed.length; i++) {
      const p = placed[i];
      p.rec.el.style.opacity = '1';
      p.rec.el.style.pointerEvents = p.rec.el.tagName === 'BUTTON' ? 'auto' : 'none';
      p.rec.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  canvas.addEventListener('pointerdown', (ev) => {
    downPos.x = ev.clientX;
    downPos.y = ev.clientY;
  });

  canvas.addEventListener('pointerup', (ev) => {
    if (!onPick || interactables.length === 0) return;
    const dx = ev.clientX - downPos.x;
    const dy = ev.clientY - downPos.y;
    if (dx * dx + dy * dy > 36) return; // Ignore orbit drags
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur && !cur.userData.inspect && cur.parent) {
        cur = cur.parent;
      }
      if (cur && cur.userData.inspect) {
        playTone(580, 0.05, 'triangle', 0.03);
        onPick(cur.userData.inspect, cur);
        requestRender();
      }
    }
  });

  // WebGL context loss safety
  let contextMessage = null;
  const contextSlot = {
    released: false,
    lost: false,
    isActive: () => active,
    release() {
      contextSlot.released = true;
      contextLost = true;
      renderer.forceContextLoss();
    },
    restore() {
      if (contextSlot.released && contextSlot.lost) renderer.forceContextRestore();
    }
  };
  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    contextLost = true;
    contextSlot.lost = true;
    if (contextSlot.released) {
      if (active) window.setTimeout(contextSlot.restore, 0);
      return;
    }
    const restoreFocus = document.activeElement === canvas || labelsLayer.contains(document.activeElement);
    canvas.hidden = true;
    labelsLayer.hidden = true;
    contextMessage = document.createElement('div');
    contextMessage.className = 'lab3d-fallback';
    contextMessage.setAttribute('role', 'status');
    contextMessage.tabIndex = -1;
    contextMessage.textContent = 'The 3D viewport was interrupted. The step controls and text remain available.';
    mountEl.appendChild(contextMessage);
    if (restoreFocus) contextMessage.focus();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    contextSlot.released = false;
    contextSlot.lost = false;
    buildEnvironment();
    const restoreFocus = document.activeElement === contextMessage;
    contextMessage?.remove();
    contextMessage = null;
    canvas.hidden = false;
    labelsLayer.hidden = !labelsVisible;
    if (restoreFocus) canvas.focus();
    requestRender();
  });

  document.addEventListener('mcq:labs-theme', applyTheme);
  labelListeners.add(requestRender);
  claimContext(contextSlot);
  applyTheme();

  return {
    scene,
    camera,
    renderer,
    controls,
    isSoftwareGl,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    setActive(flag) {
      active = Boolean(flag);
      if (active) {
        claimContext(contextSlot);
        contextSlot.restore();
        lastTime = performance.now();
        resize();
        requestRender();
      } else {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        renderBusy = false;
        mountEl.dataset.renderState = 'idle';
      }
    },
    setContinuous(flag) {
      continuous = Boolean(flag);
      if (continuous && active) requestRender();
    },
    onUpdate(fn) {
      updateCallbacks.push(fn);
    },
    setInteractables(list, pickCb) {
      interactables = list || [];
      onPick = pickCb || null;
    },
    setLabels,
    setLabelsVisible(flag) {
      labelsVisible = Boolean(flag);
      labelsLayer.hidden = !labelsVisible || contextLost;
      if (labelsVisible) updateProjectedLabels();
    },
    areLabelsVisible() {
      return labelsVisible;
    },
    flyTo(pos, target) {
      if (reducedMotion.matches || effectsPaused) {
        camGoalPos = null;
        camGoalTarget = null;
        camera.position.set(pos[0], pos[1], pos[2]);
        controls.target.set(target[0], target[1], target[2]);
        controls.update();
        requestRender();
        return;
      }
      camGoalPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
      camGoalTarget = new THREE.Vector3(target[0], target[1], target[2]);
      requestRender();
    },
    requestRender,
    resize,
    dispose() {
      active = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('mcq:labs-theme', applyTheme);
      labelListeners.delete(requestRender);
      const slot = liveContexts.indexOf(contextSlot);
      if (slot !== -1) liveContexts.splice(slot, 1);
      grid.dispose();
      reducedMotion.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      contextMessage?.remove();
      effectsButton.remove();
      canvas.removeEventListener('keydown', onCanvasKeydown);
      controls.dispose();
      envRT.dispose();
      renderer.dispose();
    }
  };
}
