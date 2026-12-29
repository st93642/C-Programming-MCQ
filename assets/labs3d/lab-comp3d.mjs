/* ==========================================================================
   Lab M: C++ Compilation, Object Files & Linker Pipeline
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
  playTone
} from './engine3d.mjs';
import { COMPILER_SCENARIOS, summarizeCompilerStep } from './sim-logic.mjs';

const COMP_COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

const STAGE_X = [-4.8, -1.6, 1.6, 4.8];

export function initComp3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'preprocess';
  let stepIdx = 0;
  let exploded = 0.0;
  let targetExploded = 0.0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab M &middot; C++ Toolchain &amp; Binary Linking</span>' +
        '<h2>C++ Compilation, Object Files &amp; Linker Pipeline</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="comp3d-metric">Stage: Preprocessor &middot; Clean build</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Step through preprocessing, AST/IR compilation, object file symbol tables, ODR collisions, and static vs dynamic linking. Click any artifact slab to inspect its symbol state and byte footprint.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Compilation and linking scenarios">' +
      Object.values(COMPILER_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-comp-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="comp3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="comp3d-hud-title">4-Stage Build Pipeline</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="comp3d-hud-step">Step 1 / 4</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="comp3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="comp3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="comp3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="comp3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="comp3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="comp3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="comp3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="comp3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="comp3d-explode">' +
            '<span>Spread: <strong id="comp3d-explode-val">0%</strong></span>' +
            '<input type="range" id="comp3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="compiler">Compiler</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="linker">Linker</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="comp3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="comp3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="comp3d-inspect">Click any source, object file, or linker artifact above to inspect its symbols and section size.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized C++ &amp; Build Trace</h3>' +
        '<div id="comp3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="comp3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="comp3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="comp3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="comp3d-check-slot"></div>';

  const mountEl = panel.querySelector('#comp3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'C++ compilation and linker pipeline viewport',
    cameraPos: [0.0, 5.2, 13.0],
    target: [0, 1.35, 0],
    minDistance: 5,
    maxDistance: 24
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let artifactMeshes = [];
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const plinthDefs = [
      { x: STAGE_X[0], title: '1. SOURCE / TU', sub: '.cpp & Headers', hex: sceneColors.primary, css: sceneColors.primary },
      { x: STAGE_X[1], title: '2. FRONTEND / LIB', sub: 'Preprocess & IR', hex: sceneColors.cyan, css: sceneColors.cyan },
      { x: STAGE_X[2], title: '3. OBJECT / SYMS', sub: '.o & Relocations', hex: sceneColors.pink, css: sceneColors.pink },
      { x: STAGE_X[3], title: '4. LINKER / ELF', sub: 'Final Binary', hex: sceneColors.teal, css: sceneColors.teal }
    ];

    for (const def of plinthDefs) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.45, 0.24, 2.3),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.06, 2.4),
        new THREE.MeshStandardMaterial({ color: def.hex, roughness: 0.25, metalness: 0.75 })
      );
      rail.position.y = 0.26;
      g.add(rail);

      const tex = createLabelTexture(def.title, def.sub, {
        width: 512,
        height: 120,
        titleSize: 32,
        subSize: 22,
        bg: sceneColors.neutralDeep,
        accent: def.css,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 0.58),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.22;
      sign.position.set(0, 0.42, 1.42);
      g.add(sign);

      const shadow = createContactShadowDisc(1.55);
      shadow.position.y = 0.015;
      g.add(shadow);

      g.position.set(def.x, 0, 0);
      staticStage.add(g);
    }

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      for (let i = 0; i < artifactMeshes.length; i++) {
        const entry = artifactMeshes[i];
        const targetY = 0.44 + (entry.active ? 0.42 : 0.0) + exploded * 0.65;
        const targetX = entry.baseX * (1 + exploded * 0.12);
        entry.mesh.position.y = THREE.MathUtils.damp(entry.mesh.position.y, targetY, 9, dt);
        entry.mesh.position.x = THREE.MathUtils.damp(entry.mesh.position.x, targetX, 9, dt);
        if (Math.abs(entry.mesh.position.y - targetY) > 0.005) animating = true;
      }

      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.5 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuildScene(step) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    artifactMeshes = [];
    pulseBeads = [];
    const pickables = [];
    const labels = [];
    const anchors = new Map();

    for (let i = 0; i < step.artifacts.length; i++) {
      const a = step.artifacts[i];
      const pal = COMP_COLORS[a.state] || COMP_COLORS.muted;
      const baseX = STAGE_X[a.stage] ?? 0;
      const active = a.state === 'active' || a.state === 'danger' || a.state === 'ok';
      const slab = createCompositeSlab({
        width: 2.15,
        height: active ? 0.92 : 0.62,
        depth: 1.65,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: active,
        title: a.title,
        subtitle: a.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: `Stage ${a.stage + 1}`,
          title: a.title,
          detail: `${a.sub} (${a.bytes ? a.bytes.toLocaleString() + ' B' : 'pending / failed'})`
        }
      });
      const y = 0.44 + (active ? 0.42 : 0.0) + exploded * 0.65;
      slab.position.set(baseX * (1 + exploded * 0.12), y, 0);
      dynamicGroup.add(slab);
      artifactMeshes.push({ mesh: slab, baseX, active });
      pickables.push(slab);
      anchors.set(a.id, new THREE.Vector3(baseX, y + 0.55, 0));
      labels.push({
        title: a.title,
        sub: a.sub,
        object: slab,
        offsetY: (a.stage % 2 === 0 ? 1.0 : 1.72) + (active ? 0.14 : 0),
        compact: true,
        tone: pal.tone,
        inspect: slab.userData.inspect
      });
    }

    for (let i = 0; i < step.links.length; i++) {
      const lk = step.links[i];
      const p1 = anchors.get(lk.from);
      const p2 = anchors.get(lk.to);
      if (!p1 || !p2) continue;
      const color = lk.kind === 'danger' ? sceneColors.redLight : lk.kind === 'ok' ? sceneColors.tealLight : sceneColors.primaryLight;
      const tube = createCurvedTube(p1, p2, {
        color,
        arcHeight: 1.15 + i * 0.25,
        radius: 0.055,
        emissiveIntensity: 0.45
      });
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.75, roughness: 0.2 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.28 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeCompilerStep(scenarioId, stepIdx);
    const sc = info.scenario;
    const step = info.step;

    panel.querySelector('#comp3d-hud-title').textContent = sc.label;
    panel.querySelector('#comp3d-hud-step').textContent = `Step ${info.stepIdx + 1} / ${info.totalSteps}`;
    panel.querySelector('#comp3d-metric').textContent =
      `Stage: ${info.activeStage.toUpperCase()} · ${info.hasHazard ? 'Build/Link Error' : 'Clean build'}`;

    const statusEl = panel.querySelector('#comp3d-status');
    statusEl.className = 'lab-status' + (info.hasHazard ? ' is-warn' : '');
    statusEl.textContent = `${step.label}: ${step.desc}`;

    panel.querySelector('#comp3d-code').innerHTML = L.renderCodeListing(sc.code, step.line, info.hasHazard);
    panel.querySelector('#comp3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#comp3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#comp3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelectorAll('[data-comp-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-comp-scenario') === scenarioId ? 'true' : 'false');
    });

    panel.querySelector('#comp3d-prev').disabled = info.stepIdx === 0;
    panel.querySelector('#comp3d-next').disabled = info.stepIdx === info.totalSteps - 1;

    rebuildScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = panel.querySelector('#comp3d-play');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function selectScenario(nextId) {
    if (!COMPILER_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(panel.querySelector('#comp3d-check-slot'), `comp3d-${scenarioId}`, COMPILER_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-comp-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-comp-scenario'));
      playTone(460, 0.05);
    });
  });

  panel.querySelector('#comp3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(390, 0.05);
      render();
    }
  });

  panel.querySelector('#comp3d-next').addEventListener('click', () => {
    stopPlay();
    const sc = COMPILER_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(sc.steps[stepIdx].hazard ? 220 : 540, 0.07);
      render();
    }
  });

  panel.querySelector('#comp3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    targetExploded = 0;
    panel.querySelector('#comp3d-explode').value = '0';
    panel.querySelector('#comp3d-explode-val').textContent = '0%';
    render();
  });

  panel.querySelector('#comp3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = COMPILER_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    panel.querySelector('#comp3d-play').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = COMPILER_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1800);
  });

  panel.querySelector('#comp3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value);
    targetExploded = val / 100;
    panel.querySelector('#comp3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 5.2, 13.0], [0, 1.35, 0]);
      else if (preset === 'compiler') viewport.flyTo([-2.8, 3.6, 8.6], [-2.4, 1.2, 0]);
      else if (preset === 'linker') viewport.flyTo([3.2, 3.8, 8.6], [2.6, 1.2, 0]);
    });
  });

  const labelsToggle = panel.querySelector('#comp3d-labels-toggle');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = panel.querySelector('#comp3d-dock-wrap');
  const dockToggle = panel.querySelector('#comp3d-dock-toggle');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    panel.querySelector('#comp3d-inspect').innerHTML =
      `<strong>${L.esc(info.zone)} &middot; ${L.esc(info.title)}</strong> - ${L.esc(info.detail)}`;
    playTone(620, 0.04);
  }

  selectScenario(scenarioId);

  return {
    selectScenario,
    setVisible(visible) {
      if (viewport) viewport.setActive(visible);
      if (!visible) stopPlay();
    },
    toggleDock
  };
}
