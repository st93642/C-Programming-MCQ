/* ==========================================================================
   Lab N: C++ Templates, Move Semantics & Value Categories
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
import { TEMPLATE_SCENARIOS, summarizeTemplateStep } from './sim-logic.mjs';

const TEMPL_COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initTempl3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'move';
  let stepIdx = 0;
  let exploded = 0.0;
  let targetExploded = 0.0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab N &middot; Modern C++ Value Categories &amp; Generics</span>' +
        '<h2>C++ Templates, Move Semantics &amp; Value Categories</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="templ3d-metric">Copies: 0 &middot; Moves: 0</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Compare O(N) deep copies against O(1) pointer stealing with <code>std::move</code>, observe C++17 guaranteed copy elision (RVO), trace forwarding references, and watch <code>constexpr</code> fold recursion at compile time.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Templates and move semantics scenarios">' +
      Object.values(TEMPLATE_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-templ-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="templ3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="templ3d-hud-title">std::move vs Deep Copy</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="templ3d-hud-step">Step 1 / 3</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="templ3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="templ3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="templ3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="templ3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="templ3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="templ3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="templ3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="templ3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="templ3d-explode">' +
            '<span>Exploded: <strong id="templ3d-explode-val">0%</strong></span>' +
            '<input type="range" id="templ3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="source">Source</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="target">Target</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="templ3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="templ3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="templ3d-inspect">Click any source handle, heap/compiler block, or destination object above to inspect its ownership and byte size.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized Modern C++ Code</h3>' +
        '<div id="templ3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="templ3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="templ3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="templ3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="templ3d-check-slot"></div>';

  const mountEl = panel.querySelector('#templ3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'C++ templates, move semantics, and value categories viewport',
    cameraPos: [0.0, 5.2, 12.2],
    target: [0, 1.4, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let colMeshes = [[], [], []];
  let pulseBeads = [];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const buildPlinth = (x, width, title, sub, accentHex, accentCss) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.24, 2.4),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.1, 0.06, 2.5),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.25, metalness: 0.75 })
      );
      rail.position.y = 0.26;
      g.add(rail);

      const tex = createLabelTexture(title, sub, {
        width: 512,
        height: 120,
        titleSize: 33,
        subSize: 22,
        bg: sceneColors.neutralDeep,
        accent: accentCss,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(width - 0.15, 0.6),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.22;
      sign.position.set(0, 0.42, 1.48);
      g.add(sign);

      const shadow = createContactShadowDisc(width * 0.65);
      shadow.position.y = 0.015;
      g.add(shadow);

      g.position.set(x, 0, 0);
      staticStage.add(g);
    };

    buildPlinth(-4.1, 2.9, 'SOURCE / CALLER', 'Lvalue / Template Input', sceneColors.primary, sceneColors.primary);
    buildPlinth(0.0, 3.2, 'HEAP / COMPILER', 'Buffer / Instantiation', sceneColors.pink, sceneColors.pink);
    buildPlinth(4.1, 2.9, 'TARGET / OUTPUT', 'Owner / Binary Result', sceneColors.teal, sceneColors.teal);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      const xs = [-4.1 - exploded * 0.35, 0, 4.1 + exploded * 0.35];
      for (let c = 0; c < 3; c++) {
        for (let i = 0; i < colMeshes[c].length; i++) {
          const y = 0.36 + i * (1.12 + exploded * 0.52);
          colMeshes[c][i].position.y = THREE.MathUtils.damp(colMeshes[c][i].position.y, y, 9, dt);
          colMeshes[c][i].position.x = THREE.MathUtils.damp(colMeshes[c][i].position.x, xs[c], 9, dt);
          if (Math.abs(colMeshes[c][i].position.y - y) > 0.005) animating = true;
        }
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
    colMeshes = [[], [], []];
    pulseBeads = [];
    const pickables = [];
    const labels = [];
    const anchors = new Map();

    const cols = [
      { items: step.left, x: -4.1, zone: 'Source / Caller', w: 2.5 },
      { items: step.mid, x: 0.0, zone: 'Heap / Compiler', w: 2.7 },
      { items: step.right, x: 4.1, zone: 'Target / Output', w: 2.5 }
    ];

    cols.forEach((col, cIdx) => {
      for (let i = 0; i < col.items.length; i++) {
        const item = col.items[i];
        const pal = TEMPL_COLORS[item.state] || TEMPL_COLORS.active;
        const slab = createCompositeSlab({
          width: col.w,
          height: 0.78,
          depth: 1.7,
          bodyColor: pal.body,
          accentColor: pal.accent,
          glow: item.state === 'ok' || item.state === 'active' || item.state === 'warn',
          title: item.title,
          subtitle: item.sub,
          labelBg: pal.labelBg,
          labelAccent: pal.labelAccent,
          anisotropy: viewport.maxAnisotropy,
          inspect: {
            zone: col.zone,
            title: item.title,
            detail: `${item.sub} (${item.bytes} B)`
          }
        });
        const y = 0.36 + i * (1.12 + exploded * 0.52);
        slab.position.set(col.x, y, 0);
        dynamicGroup.add(slab);
        colMeshes[cIdx].push(slab);
        pickables.push(slab);
        anchors.set(item.id, new THREE.Vector3(col.x, y + 0.44, 0));
        labels.push({
          title: item.title,
          sub: item.sub,
          object: slab,
          offsetY: 0.84,
          compact: true,
          tone: pal.tone,
          inspect: slab.userData.inspect
        });
      }
    });

    for (let i = 0; i < step.links.length; i++) {
      const lk = step.links[i];
      const p1 = anchors.get(lk.from);
      const p2 = anchors.get(lk.to);
      if (!p1 || !p2) continue;
      const color = lk.kind === 'danger' ? sceneColors.redLight : lk.kind === 'warn' ? sceneColors.amberLight : lk.kind === 'ok' ? sceneColors.tealLight : sceneColors.primaryLight;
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
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.3 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeTemplateStep(scenarioId, stepIdx);
    const sc = info.scenario;
    const step = info.step;

    panel.querySelector('#templ3d-hud-title').textContent = sc.label;
    panel.querySelector('#templ3d-hud-step').textContent = `Step ${info.stepIdx + 1} / ${info.totalSteps}`;
    panel.querySelector('#templ3d-metric').textContent =
      `Element Copies: ${info.copies} · Moves: ${info.moves}`;

    const statusEl = panel.querySelector('#templ3d-status');
    statusEl.className = 'lab-status' + (info.hasHazard ? ' is-warn' : '');
    statusEl.textContent = `${step.label}: ${step.desc}`;

    panel.querySelector('#templ3d-code').innerHTML = L.renderCodeListing(sc.code, step.line, info.hasHazard);
    panel.querySelector('#templ3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#templ3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#templ3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelectorAll('[data-templ-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-templ-scenario') === scenarioId ? 'true' : 'false');
    });

    panel.querySelector('#templ3d-prev').disabled = info.stepIdx === 0;
    panel.querySelector('#templ3d-next').disabled = info.stepIdx === info.totalSteps - 1;

    rebuildScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = panel.querySelector('#templ3d-play');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function selectScenario(nextId) {
    if (!TEMPLATE_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(panel.querySelector('#templ3d-check-slot'), `templ3d-${scenarioId}`, TEMPLATE_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-templ-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-templ-scenario'));
      playTone(480, 0.05);
    });
  });

  panel.querySelector('#templ3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(390, 0.05);
      render();
    }
  });

  panel.querySelector('#templ3d-next').addEventListener('click', () => {
    stopPlay();
    const sc = TEMPLATE_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(sc.steps[stepIdx].hazard ? 260 : 540, 0.06);
      render();
    }
  });

  panel.querySelector('#templ3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    targetExploded = 0;
    panel.querySelector('#templ3d-explode').value = '0';
    panel.querySelector('#templ3d-explode-val').textContent = '0%';
    render();
  });

  panel.querySelector('#templ3d-play').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = TEMPLATE_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    panel.querySelector('#templ3d-play').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = TEMPLATE_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1800);
  });

  panel.querySelector('#templ3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value);
    targetExploded = val / 100;
    panel.querySelector('#templ3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 5.2, 12.2], [0, 1.4, 0]);
      else if (preset === 'source') viewport.flyTo([-4.2, 3.6, 8.2], [-3.2, 1.3, 0]);
      else if (preset === 'target') viewport.flyTo([4.2, 3.6, 8.2], [3.2, 1.3, 0]);
    });
  });

  const labelsToggle = panel.querySelector('#templ3d-labels-toggle');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = panel.querySelector('#templ3d-dock-wrap');
  const dockToggle = panel.querySelector('#templ3d-dock-toggle');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    panel.querySelector('#templ3d-inspect').innerHTML =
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
