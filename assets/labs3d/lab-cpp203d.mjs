/* ==========================================================================
   Lab Q: Modern C++20/23 Interactive 3D Lab
   Concepts & requires, Lazy std::views Pipelines, co_yield Coroutines,
   and std::span / std::expected zero-copy value-based error handling.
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
import { CPP20_SCENARIOS, summarizeCpp20Step } from './expansion-logic.mjs';

const PALETTE = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  purple: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initCpp203dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'concepts';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Modern C++20/23 &middot; Zero-Cost Abstractions</span>' +
        '<h2>Concepts, Lazy Ranges, Coroutines &amp; std::span / expected</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span data-role="metric">Stage: Parse &middot; Runtime cost: 0 B</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Compare compile-time concept gates, zero-allocation lazy range pipelines, heap-suspended coroutine frames, and non-owning std::span views with std::expected error returns.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Modern C++20/23 scenarios">' +
      Object.values(CPP20_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-cpp20-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="cpp203d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" data-role="hud-title">C++20 Concepts &amp; requires</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" data-role="hud-step">Step 1 / 3</span>' +
      '</div>' +
      '<div class="lab3d-mount" data-role="canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" data-role="dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" data-role="dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" data-role="dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-action="prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" data-action="play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-action="next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" data-action="reset">Reset</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="center">Core Frame</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="top">Top Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-action="labels" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" data-role="status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" data-role="inspect">Click any C++20/23 stage block above to inspect its compile-time or runtime memory behavior.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized C++20/23 Code</h3>' +
        '<div data-role="code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" data-role="lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" data-role="lesson-summary"></p>' +
        '<ul class="lab-lesson-list" data-role="lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div data-role="check-slot"></div>';

  const q = (sel) => panel.querySelector(sel);
  const mountEl = q('[data-role="canvas-mount"]');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'Modern C++20/23 interactive 3D architecture viewport',
    cameraPos: [0.0, 5.1, 12.2],
    target: [0, 1.35, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  const stageXs = [-4.2, 0.0, 4.2];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const plinthMeta = [
      { x: -4.2, title: 'INPUT / CALLER', sub: 'Arguments & Source', accent: sceneColors.primary, css: sceneColors.primary },
      { x: 0.0, title: 'C++20 MECHANISM', sub: 'Gate / View / Frame', accent: sceneColors.pink, css: sceneColors.pink },
      { x: 4.2, title: 'OUTPUT / TARGET', sub: 'Codegen / Result', accent: sceneColors.teal, css: sceneColors.teal }
    ];

    plinthMeta.forEach((p) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(3.1, 0.24, 2.45),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.7, metalness: 0.22 })
      );
      base.position.y = 0.12;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.06, 2.55),
        new THREE.MeshStandardMaterial({ color: p.accent, roughness: 0.25, metalness: 0.75 })
      );
      rail.position.y = 0.26;
      g.add(rail);

      const tex = createLabelTexture(p.title, p.sub, {
        width: 512,
        height: 120,
        titleSize: 31,
        subSize: 21,
        bg: sceneColors.neutralDeep,
        accent: p.css,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.9, 0.58),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.22;
      sign.position.set(0, 0.42, 1.48);
      g.add(sign);

      const shadow = createContactShadowDisc(1.9);
      shadow.position.y = 0.015;
      g.add(shadow);

      g.position.set(p.x, 0, 0);
      staticStage.add(g);
    });

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.55 + b.phase) % 1;
        b.curve.getPoint(t, b.mesh.position);
        animating = true;
      }
      return animating;
    });
  }

  function rebuildScene(step) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    pulseBeads = [];
    const pickables = [];
    const labels = [];

    step.stages.forEach((st, i) => {
      const pal = PALETTE[st.tone] || PALETTE.active;
      const height = i === 1 ? 1.42 : 1.08;
      const slab = createCompositeSlab({
        width: 2.65,
        height,
        depth: 1.85,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: st.tone === 'ok' || st.tone === 'danger' || st.tone === 'active',
        title: st.title,
        subtitle: st.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: `STAGE ${i + 1}`,
          title: st.title,
          detail: `${st.sub} (${step.label})`
        }
      });
      slab.position.set(stageXs[i], 0.32 + height * 0.5, 0);
      dynamicGroup.add(slab);
      pickables.push(slab);

      labels.push({
        title: st.title,
        sub: st.sub,
        object: slab,
        offsetY: height * 0.5 + 0.65,
        compact: true,
        tone: pal.tone,
        inspect: slab.userData.inspect
      });
    });

    const addConduit = (fromIdx, toIdx, tone, animated) => {
      const pal = PALETTE[tone] || PALETTE.active;
      const p0 = new THREE.Vector3(stageXs[fromIdx] + (toIdx > fromIdx ? 1.35 : -1.35), 1.05, 0);
      const p1 = new THREE.Vector3(stageXs[toIdx] + (toIdx > fromIdx ? -1.35 : 1.35), 1.05, 0);
      const tube = createCurvedTube(p0, p1, {
        color: pal.accent,
        arcHeight: 2.35,
        radius: 0.06,
        emissiveIntensity: 0.5
      });
      dynamicGroup.add(tube);
      if (animated) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color: pal.accent, emissive: pal.accent, emissiveIntensity: 0.85, roughness: 0.2 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: fromIdx * 0.35 });
      }
    };

    if (step.flowDir === 'fwd') {
      addConduit(0, 1, step.stages[1].tone, true);
      addConduit(1, 2, step.stages[2].tone, true);
    } else if (step.flowDir === 'rev') {
      addConduit(1, 2, 'purple', true);
      addConduit(1, 0, 'ok', true);
    } else {
      addConduit(0, 1, 'danger', true);
    }

    labels.push({
      title: step.flowLabel,
      sub: step.metric,
      pos: [0, 3.15, 0],
      compact: true,
      tone: step.hazard ? 'danger' : 'active'
    });

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeCpp20Step(scenarioId, stepIdx);
    const sc = info.scenario;
    const step = info.step;

    q('[data-role="hud-title"]').textContent = sc.label;
    q('[data-role="hud-step"]').textContent = `Step ${info.stepIdx + 1} / ${info.totalSteps}`;
    q('[data-role="metric"]').textContent = step.metric;

    const statusEl = q('[data-role="status"]');
    statusEl.className = 'lab-status' + (info.hasHazard ? ' is-warn' : '');
    statusEl.textContent = `${step.label}: ${step.desc}`;

    q('[data-role="code"]').innerHTML = L.renderCodeListing(sc.code, step.line, info.hasHazard);
    q('[data-role="lesson-title"]').textContent = sc.lesson.title;
    q('[data-role="lesson-summary"]').textContent = sc.lesson.summary;
    q('[data-role="lesson-list"]').innerHTML = sc.lesson.takeaways.map((t) => `<li>${L.esc(t)}</li>`).join('');

    panel.querySelectorAll('[data-cpp20-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-cpp20-scenario') === scenarioId ? 'true' : 'false');
    });

    q('[data-action="prev"]').disabled = info.stepIdx === 0;
    q('[data-action="next"]').disabled = info.stepIdx === info.totalSteps - 1;

    rebuildScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = q('[data-action="play"]');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function selectScenario(nextId) {
    if (!CPP20_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(q('[data-role="check-slot"]'), `cpp203d-${scenarioId}`, CPP20_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-cpp20-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-cpp20-scenario'));
      playTone(480, 0.05);
    });
  });

  q('[data-action="prev"]').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      playTone(390, 0.05);
      render();
    }
  });

  q('[data-action="next"]').addEventListener('click', () => {
    stopPlay();
    const sc = CPP20_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(sc.steps[stepIdx].hazard ? 240 : 540, 0.06);
      render();
    }
  });

  q('[data-action="reset"]').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    render();
  });

  q('[data-action="play"]').addEventListener('click', () => {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = CPP20_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    q('[data-action="play"]').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = CPP20_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopPlay();
      }
    }, 1800);
  });

  panel.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!viewport) return;
      const preset = btn.getAttribute('data-cam');
      if (preset === 'overview') viewport.flyTo([0.0, 5.1, 12.2], [0, 1.35, 0]);
      else if (preset === 'center') viewport.flyTo([0.0, 3.6, 7.2], [0, 1.35, 0]);
      else if (preset === 'top') viewport.flyTo([0.0, 11.2, 3.2], [0, 0.6, 0]);
    });
  });

  const labelsToggle = q('[data-action="labels"]');
  labelsToggle.addEventListener('click', () => {
    const next = labelsToggle.getAttribute('aria-pressed') !== 'true';
    labelsToggle.setAttribute('aria-pressed', next ? 'true' : 'false');
    labelsToggle.textContent = next ? 'Labels: ON' : 'Labels: OFF';
    if (viewport) viewport.setLabelsVisible(next);
  });

  const dockWrap = q('[data-role="dock-wrap"]');
  const dockToggle = q('[data-role="dock-toggle"]');
  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    dockWrap.classList.toggle('is-collapsed', dockCollapsed);
    dockToggle.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    dockToggle.textContent = dockCollapsed ? 'Controls' : 'Hide Controls';
  };
  dockToggle.addEventListener('click', toggleDock);

  function handlePick(info) {
    q('[data-role="inspect"]').innerHTML =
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
