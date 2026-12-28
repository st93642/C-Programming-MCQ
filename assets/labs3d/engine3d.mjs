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

  const bg = opts.bg || '#070d1a';
  const fg = opts.fg || '#ffffff';
  const subFg = opts.subFg || '#e2e8f0';
  const accent = opts.accent || '#3b82f6';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Clean precision frame + crisp top accent bar
  const bw = Math.max(4, Math.round(4 * scale));
  ctx.strokeStyle = accent;
  ctx.lineWidth = bw;
  ctx.strokeRect(bw / 2, bw / 2, w - bw, h - bw);

  ctx.fillStyle = accent;
  ctx.fillRect(bw, bw, w - bw * 2, Math.round(10 * scale));

  const titlePx = Math.round((opts.titleSize || 44) * scale);
  const subPx = Math.round((opts.subSize || 30) * scale);
  const padX = Math.round(24 * scale);

  ctx.fillStyle = fg;
  ctx.font = `700 ${titlePx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(title).slice(0, 30), w / 2, subtitle ? h * 0.40 : h * 0.54, w - padX);

  if (subtitle) {
    ctx.fillStyle = subFg;
    ctx.font = `700 ${subPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.fillText(String(subtitle).slice(0, 38), w / 2, h * 0.74, w - padX);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.max(opts.anisotropy || 8, 8);
  tex.needsUpdate = true;
  return tex;
}

export function createGridFloorTexture(dark) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = dark ? '#0b1220' : '#dde6f2';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(51, 65, 85, 0.18)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = dark ? 'rgba(96, 165, 250, 0.24)' : 'rgba(29, 78, 216, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  return tex;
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
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.58)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.22)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0.0)');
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
    opacity: 0.55,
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
    color: opts.collarColor || 0x334155,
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
    color: opts.bodyColor || 0x1e3a8a,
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
    color: opts.accentColor || 0x60a5fa,
    roughness: 0.44,
    metalness: 0.32,
    emissive: new THREE.Color(opts.accentColor || 0x60a5fa),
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
      bg: opts.labelBg || '#070d1a',
      fg: opts.labelFg || '#ffffff',
      subFg: opts.labelSubFg || '#e2e8f0',
      accent: opts.labelAccent || '#3b82f6',
      anisotropy: opts.anisotropy || 8
    });
    const plateMat = new THREE.MeshBasicMaterial({
      map: tex,
      toneMapped: false,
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
    color: 0x334155,
    roughness: 0.26,
    metalness: 0.8
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 1.02, 0.14, 24), baseMat);
  base.position.y = 0.07;
  base.castShadow = true;
  group.add(base);

  const ringMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor || 0x38bdf8,
    roughness: 0.2,
    metalness: 0.7,
    emissive: new THREE.Color(opts.accentColor || 0x38bdf8),
    emissiveIntensity: opts.active ? 0.55 : 0.14
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.055, 12, 28), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.18;
  group.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: opts.bodyColor || 0x1d4ed8,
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
    bg: opts.labelBg || '#070d1a',
    fg: '#ffffff',
    subFg: '#e2e8f0',
    accent: opts.labelAccent || '#38bdf8',
    anisotropy: opts.anisotropy || 8
  });
  const capMat = new THREE.MeshBasicMaterial({
    map: tex,
    toneMapped: false
  });
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r * 0.78, 24), capMat);
  cap.rotation.x = -Math.PI / 2;
  cap.position.y = 0.535;
  group.add(cap);

  // Front face badge so it reads crisply from side orbit angles too
  const frontBadge = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.15, r * 0.72), capMat);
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
    color: opts.color || 0x3b82f6,
    roughness: 0.25,
    metalness: 0.55,
    emissive: new THREE.Color(opts.color || 0x3b82f6),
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
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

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
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.95);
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

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
  rimLight.position.set(-7, 6, -8);
  scene.add(rimLight);

  // Grounded Studio Workbench Stage
  const floorGeo = new THREE.PlaneGeometry(46, 46);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.04
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  function applyTheme() {
    const dark = isDarkTheme();
    const bgHex = dark ? 0x070d1a : 0xdde6f2;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, dark ? 0.022 : 0.019);
    scene.environmentIntensity = dark ? 0.45 : 0.72;
    renderer.toneMappingExposure = dark ? 0.96 : 0.94;
    hemi.intensity = dark ? 0.74 : 0.72;
    keyLight.intensity = dark ? 1.2 : 1.18;
    hemi.color.setHex(dark ? 0xc7d2fe : 0xe2e8f0);
    hemi.groundColor.setHex(dark ? 0x1e293b : 0x64748b);
    if (floorMat.map) floorMat.map.dispose();
    const tex = createGridFloorTexture(dark);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    floorMat.map = tex;
    floorMat.needsUpdate = true;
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
      const free = candidates.find((candidate) => assigned.every((other) =>
        Math.abs(candidate.x - other.x) >= (p.ew + other.ew) / 2 + 8 ||
        Math.abs(candidate.y - other.y) >= (p.eh + other.eh) / 2 + 8
      ));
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
  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    contextLost = true;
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
    const restoreFocus = document.activeElement === contextMessage;
    contextMessage?.remove();
    contextMessage = null;
    canvas.hidden = false;
    labelsLayer.hidden = !labelsVisible;
    if (restoreFocus) canvas.focus();
    requestRender();
  });

  document.addEventListener('mcq:labs-theme', applyTheme);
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
