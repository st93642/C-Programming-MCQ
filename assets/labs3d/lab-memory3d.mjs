/* ==========================================================================
   Lab E: 3D Memory Architecture & Call Stack Tower (Three.js)
   ========================================================================== */
import * as THREE from 'three';
import {
  sceneColors,
  createLabelMaterial,
  createStudioViewport,
  createCompositeSlab,
  createContactShadowDisc,
  createCurvedTube,
  createLabelTexture,
  clearGroup,
  playTone,
  setSoundEnabled,
  isSoundEnabled
} from './engine3d.mjs';
import { MEMORY_SCENARIOS, summarizeMemoryStep } from './sim-logic.mjs';

const COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight },
  waiting: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid },
  returning: { body: sceneColors.cyanDeep, accent: sceneColors.cyanLight, labelBg: sceneColors.cyanDeep, labelAccent: sceneColors.cyanLight },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight },
  allocated: { body: sceneColors.pinkDeep, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight },
  freed: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight },
  coalesced: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight }
};

export function initMemory3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'recursion';
  let stepIdx = 0;
  let exploded = 0.0;
  let targetExploded = 0.0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab E &middot; Memory Model &amp; Ownership</span>' +
        '<h2>Memory Architecture &amp; Call Stack</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="mem3d-metric-stack">1 frame &middot; 32 B</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Drag to orbit, scroll to zoom, and click any memory block to inspect its address and lifetime. Step through execution or separate frames with Exploded View.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Memory architecture scenarios">' +
      Object.values(MEMORY_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-mem-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="memory3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="mem3d-hud-title">Recursive Call Stack</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="mem3d-hud-step">Step 1 / 7</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="mem3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="mem3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="mem3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="mem3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="mem3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="mem3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="mem3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="mem3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="mem3d-explode">' +
            '<span>Exploded: <strong id="mem3d-explode-val">0%</strong></span>' +
            '<input type="range" id="mem3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="stack">Stack</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="heap">Heap</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="mem3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="mem3d-sound" aria-pressed="false">Audio Off</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="mem3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="mem3d-inspect">Click any Stack Frame or Heap Block above to inspect its memory address, segment, and ownership metadata.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized C / C++ Code</h3>' +
        '<div id="mem3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="mem3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="mem3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="mem3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="mem3d-check-slot"></div>';

  const mountEl = panel.querySelector('#mem3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: '3D Memory Architecture and Call Stack Tower interactive viewport',
    cameraPos: [0.4, 5.4, 11.4],
    target: [0, 1.45, 0],
    minDistance: 4.5,
    maxDistance: 21
  });

  const dynamicGroup = new THREE.Group();
  const staticStage = new THREE.Group();
  let stackMeshes = [];
  let heapMeshes = [];
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    // Build grounded Stack & Heap architectural plinths (bottom-center pivot on floor y=0)
    const buildPlinth = (x, title, sub, accentHex, accentCss) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.24, 2.7),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(3.92, 0.06, 2.82),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.25, metalness: 0.75 })
      );
      rail.position.y = 0.26;
      g.add(rail);

      const tex = createLabelTexture(title, sub, {
        width: 512,
        height: 120,
        titleSize: 36,
        subSize: 22,
        bg: sceneColors.neutralDeep,
        accent: accentCss,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.3, 0.65),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.22;
      sign.position.set(0, 0.42, 1.62);
      g.add(sign);

      const shadow = createContactShadowDisc(2.5);
      shadow.position.y = 0.015;
      g.add(shadow);

      g.position.set(x, 0, 0);
      staticStage.add(g);
    };

    buildPlinth(-2.55, 'CALL STACK (LIFO)', 'High -> Low Hex (RSP)', sceneColors.primary, sceneColors.primary);
    buildPlinth(2.55, 'DYNAMIC HEAP', 'malloc / new / free', sceneColors.pink, sceneColors.pink);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      // Smoothly position stack slabs with exploded separation
      for (let i = 0; i < stackMeshes.length; i++) {
        const item = stackMeshes[i];
        const targetY = 0.34 + i * (1.04 + exploded * 0.52);
        const targetX = -2.55 - exploded * 0.35;
        item.mesh.position.y = THREE.MathUtils.damp(item.mesh.position.y, targetY, 9, dt);
        item.mesh.position.x = THREE.MathUtils.damp(item.mesh.position.x, targetX, 9, dt);
        if (Math.abs(item.mesh.position.y - targetY) > 0.005) animating = true;
      }

      // Smoothly position heap slabs with exploded separation
      for (let i = 0; i < heapMeshes.length; i++) {
        const item = heapMeshes[i];
        const targetY = 0.34 + i * (1.04 + exploded * 0.48);
        const targetX = 2.55 + exploded * 0.35;
        item.mesh.position.y = THREE.MathUtils.damp(item.mesh.position.y, targetY, 9, dt);
        item.mesh.position.x = THREE.MathUtils.damp(item.mesh.position.x, targetX, 9, dt);
        if (Math.abs(item.mesh.position.y - targetY) > 0.005) animating = true;
      }

      // Animate pointer beam energy pulses along Bezier curves
      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.45 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
        animating = true;
      }

      return animating;
    });
  }

  function rebuild3dScene(step) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    stackMeshes = [];
    heapMeshes = [];
    pulseBeads = [];
    const pickables = [];
    const labels = [];
    const anchorMap = new Map();

    // Build stack frames bottom-up (main at bottom, active calls stacked upward for clear tower reading)
    for (let i = 0; i < step.stack.length; i++) {
      const f = step.stack[i];
      const pal = COLORS[f.state] || COLORS.waiting;
      const slab = createCompositeSlab({
        width: 3.1,
        height: 0.76,
        depth: 1.95,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: f.state === 'active' || f.state === 'danger' || f.state === 'returning',
        title: `${f.fn}`,
        subtitle: `${f.addr} | ${f.vars}`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          segment: 'Call Stack',
          title: f.fn,
          addr: f.addr,
          detail: `${f.vars} (Frame size: ${f.bytes} B, Return/Tag: ${f.ret})`
        }
      });
      const y = 0.34 + i * (1.04 + exploded * 0.52);
      slab.position.set(-2.55 - exploded * 0.35, y, 0);
      dynamicGroup.add(slab);
      stackMeshes.push({ mesh: slab, data: f });
      pickables.push(slab);
      anchorMap.set(f.id, new THREE.Vector3(-1.0, y + 0.38, 0));
      labels.push({
        title: f.fn,
        sub: `${f.addr} · ${f.vars}`,
        tone: f.state === 'danger' ? 'danger' : (f.state === 'ok' || f.state === 'returning') ? 'ok' : f.state === 'active' ? 'active' : 'default',
        compact: true,
        object: slab,
        offsetY: 0.54,
        inspect: slab.userData.inspect
      });
    }

    // Build heap slabs
    for (let i = 0; i < step.heap.length; i++) {
      const h = step.heap[i];
      const pal = COLORS[h.state] || COLORS.allocated;
      const widthScale = Math.min(3.35, 2.3 + (h.size / 192) * 1.0);
      const slab = createCompositeSlab({
        width: widthScale,
        height: 0.74,
        depth: 1.95,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: h.state === 'allocated' || h.state === 'freed',
        title: h.label,
        subtitle: `${h.addr} | ${h.size} bytes`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          segment: 'Dynamic Heap',
          title: h.label,
          addr: h.addr,
          detail: `State: ${h.state.toUpperCase()} (${h.size} bytes contiguous span)`
        }
      });
      const y = 0.34 + i * (1.04 + exploded * 0.48);
      slab.position.set(2.55 + exploded * 0.35, y, 0);
      dynamicGroup.add(slab);
      heapMeshes.push({ mesh: slab, data: h });
      pickables.push(slab);
      anchorMap.set(h.id, new THREE.Vector3(1.1, y + 0.38, 0));
      labels.push({
        title: h.label,
        sub: `${h.addr} · ${h.size}B`,
        tone: h.state === 'freed' ? 'danger' : (h.state === 'coalesced' || h.state === 'ok' || h.state === 'returning') ? 'ok' : h.state === 'active' ? 'active' : 'purple',
        compact: true,
        object: slab,
        offsetY: 0.54,
        inspect: slab.userData.inspect
      });
    }

    // Build 3D curved pointer beams
    for (let i = 0; i < step.beams.length; i++) {
      const b = step.beams[i];
      const p1 = anchorMap.get(b.from);
      const p2 = anchorMap.get(b.to);
      if (!p1 || !p2) continue;
      const beamColor = b.kind === 'danger' ? sceneColors.red : b.kind === 'ok' ? sceneColors.teal : sceneColors.primary;
      const tube = createCurvedTube(p1, p2, {
        color: beamColor,
        arcHeight: 1.0 + i * 0.35,
        radius: 0.06,
        emissiveIntensity: 0.45
      });
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 14, 14),
        new THREE.MeshStandardMaterial({
          color: sceneColors.white,
          emissive: new THREE.Color(beamColor),
          emissiveIntensity: 0.85,
          roughness: 0.2
        })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.31 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, (info) => {
      const inspectEl = panel.querySelector('#mem3d-inspect');
      inspectEl.innerHTML =
        `<strong>${L.esc(info.segment)}: ${L.esc(info.title)}</strong> &middot; ` +
        `<code>${L.esc(info.addr)}</code> &middot; ${L.esc(info.detail)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderUI() {
    const sc = MEMORY_SCENARIOS[scenarioId];
    const step = sc.steps[stepIdx];
    const summary = summarizeMemoryStep(scenarioId, stepIdx);

    panel.querySelector('#mem3d-hud-title').textContent = sc.label;
    panel.querySelector('#mem3d-hud-step').textContent = `Step ${stepIdx + 1} / ${sc.steps.length}`;
    panel.querySelector('#mem3d-metric-stack').textContent =
      `${summary.stackFrames} stack frame${summary.stackFrames === 1 ? '' : 's'} (${summary.stackBytes} B) / ${summary.heapLiveBytes} B live heap`;

    const statusEl = panel.querySelector('#mem3d-status');
    statusEl.className = 'lab-status' + (summary.hasHazard ? ' is-ub' : stepIdx === sc.steps.length - 1 ? ' is-ok' : '');
    statusEl.innerHTML = `<strong>${L.esc(step.label)}:</strong> ${L.esc(step.desc)}`;

    panel.querySelector('#mem3d-code').innerHTML = L.renderCodeListing(sc.code, step.line, Boolean(step.ub));
    panel.querySelector('#mem3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#mem3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#mem3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelector('#mem3d-prev').disabled = stepIdx === 0;
    panel.querySelector('#mem3d-next').disabled = stepIdx >= sc.steps.length - 1;
    panel.querySelector('#mem3d-play').textContent = playing ? 'Pause' : 'Play';

    const chips = panel.querySelectorAll('[data-mem-scenario]');
    chips.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-mem-scenario') === scenarioId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#mem3d-check-slot'), `memory3d-${scenarioId}`, sc.check);
    rebuild3dScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = panel.querySelector('#mem3d-play');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function togglePlay() {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = MEMORY_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      const cur = MEMORY_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        playTone(360 + stepIdx * 45, 0.05, 'sine', 0.03);
        renderUI();
      } else {
        stopPlay();
      }
    }, 1500);
  }

  panel.addEventListener('click', (ev) => {
    const scBtn = ev.target.closest('[data-mem-scenario]');
    if (scBtn) {
      stopPlay();
      scenarioId = scBtn.getAttribute('data-mem-scenario');
      stepIdx = 0;
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-cam]');
    if (camBtn && viewport) {
      const preset = camBtn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.4, 5.2, 10.6], [0, 1.8, 0]);
      else if (preset === 'stack') viewport.flyTo([-4.8, 4.4, 6.2], [-2.55, 2.0, 0]);
      else if (preset === 'heap') viewport.flyTo([5.2, 4.2, 6.4], [2.55, 1.5, 0]);
    }
  });

  panel.querySelector('#mem3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(340, 0.04, 'sine', 0.03);
      renderUI();
    }
  });

  panel.querySelector('#mem3d-next').addEventListener('click', () => {
    stopPlay();
    const sc = MEMORY_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(460, 0.04, 'sine', 0.03);
      renderUI();
    }
  });

  panel.querySelector('#mem3d-play').addEventListener('click', togglePlay);

  panel.querySelector('#mem3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    targetExploded = 0;
    panel.querySelector('#mem3d-explode').value = '0';
    panel.querySelector('#mem3d-explode-val').textContent = '0%';
    if (viewport) viewport.flyTo([0.4, 5.2, 10.6], [0, 1.8, 0]);
    renderUI();
  });

  panel.querySelector('#mem3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value) || 0;
    targetExploded = val / 100;
    panel.querySelector('#mem3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelector('#mem3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  panel.querySelector('#mem3d-sound').addEventListener('click', (ev) => {
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Audio On' : 'Audio Off';
    if (next) playTone(520, 0.06, 'sine', 0.03);
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#mem3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#mem3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#mem3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (MEMORY_SCENARIOS[id]) {
        stopPlay();
        scenarioId = id;
        stepIdx = 0;
        renderUI();
      }
    }
  };
}
