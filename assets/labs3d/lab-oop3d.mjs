/* ==========================================================================
   Lab K: C++ OOP - Object Layout, Vtables & Dynamic Dispatch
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
import { OOP_SCENARIOS, summarizeOopStep } from './sim-logic.mjs';

const OOP_COLORS = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  vptr: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  base: { body: sceneColors.cyanDeep, accent: sceneColors.cyanLight, labelBg: sceneColors.cyanDeep, labelAccent: sceneColors.cyanLight, tone: 'ok' },
  derived: { body: sceneColors.primaryDeep, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  vtable: { body: sceneColors.blue, accent: sceneColors.blueLight, labelBg: sceneColors.blueDeep, labelAccent: sceneColors.blueLight, tone: 'purple' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initOop3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'vtable';
  let stepIdx = 0;
  let exploded = 0.0;
  let targetExploded = 0.0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Lab K &middot; C++ Object Model &amp; Polymorphism</span>' +
        '<h2>C++ OOP: Object Layout, Vtables &amp; Dynamic Dispatch</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span id="oop3d-metric">vtable dispatch &middot; 16 B object</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Step through virtual dispatch, object slicing, diamond inheritance, and virtual destructors. Separate object subfields with Exploded View or click any memory block to inspect its byte offset and binding.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="C++ OOP scenarios">' +
      Object.values(OOP_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-oop-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="oop3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" id="oop3d-hud-title">Virtual Dispatch (vtable)</span>' +
        '<span class="lab3d-hud-sep" aria-hidden="true">&middot;</span>' +
        '<span class="lab3d-hud-step" id="oop3d-hud-step">Step 1 / 3</span>' +
      '</div>' +
      '<div class="lab3d-mount" id="oop3d-canvas-mount"></div>' +
      '<div class="lab3d-dock-wrap" id="oop3d-dock-wrap">' +
        '<button type="button" class="lab3d-dock-toggle" id="oop3d-dock-toggle" aria-expanded="true">Hide Controls</button>' +
        '<div class="lab3d-dock" id="oop3d-dock">' +
          '<div class="lab3d-dock-group">' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="oop3d-prev">Prev</button>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="oop3d-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="oop3d-next">Next</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="oop3d-reset">Reset</button>' +
          '</div>' +
          '<label class="lab3d-slider-label" for="oop3d-explode">' +
            '<span>Exploded: <strong id="oop3d-explode-val">0%</strong></span>' +
            '<input type="range" id="oop3d-explode" min="0" max="100" value="0" />' +
          '</label>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="object">Object</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="vtable">Vtable</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" id="oop3d-labels-toggle" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" id="oop3d-status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" id="oop3d-inspect">Click any stack handle, object subfield, or vtable slab above to inspect its byte offset and runtime binding.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized C++ Class &amp; Dispatch Code</h3>' +
        '<div id="oop3d-code"></div>' +
      '</div>' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title" id="oop3d-lesson-title">Guided Lesson</h3>' +
        '<p class="lab-lesson-summary" id="oop3d-lesson-summary"></p>' +
        '<ul class="lab-lesson-list" id="oop3d-lesson-list"></ul>' +
      '</div>' +
    '</div>' +
    '<div id="oop3d-check-slot"></div>';

  const mountEl = panel.querySelector('#oop3d-canvas-mount');
  const viewport = createStudioViewport(mountEl, {
    ariaLabel: 'C++ OOP object memory layout and vtable dynamic dispatch viewport',
    cameraPos: [0.0, 5.2, 12.2],
    target: [0, 1.45, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let stackMeshes = [];
  let objectMeshes = [];
  let vtableMeshes = [];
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
        titleSize: 34,
        subSize: 22,
        bg: sceneColors.neutralDeep,
        accent: accentCss,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(width - 0.15, 0.62),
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

    buildPlinth(-4.1, 2.8, 'CALLER / STACK', 'Base* / Ref Handle', sceneColors.primary, sceneColors.primary);
    buildPlinth(0.0, 3.4, 'OBJECT MEMORY', 'vptr + Base + Derived', sceneColors.teal, sceneColors.teal);
    buildPlinth(4.1, 2.9, '.RODATA VTABLE', 'Static Function Table', sceneColors.pink, sceneColors.pink);

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      if (Math.abs(exploded - targetExploded) > 0.002) {
        exploded = THREE.MathUtils.damp(exploded, targetExploded, 8, dt);
        animating = true;
      } else {
        exploded = targetExploded;
      }

      for (let i = 0; i < stackMeshes.length; i++) {
        const y = 0.34 + i * (1.12 + exploded * 0.45);
        const x = -4.1 - exploded * 0.3;
        stackMeshes[i].position.y = THREE.MathUtils.damp(stackMeshes[i].position.y, y, 9, dt);
        stackMeshes[i].position.x = THREE.MathUtils.damp(stackMeshes[i].position.x, x, 9, dt);
        if (Math.abs(stackMeshes[i].position.y - y) > 0.005) animating = true;
      }

      for (let i = 0; i < objectMeshes.length; i++) {
        const y = 0.34 + i * (1.06 + exploded * 0.56);
        objectMeshes[i].position.y = THREE.MathUtils.damp(objectMeshes[i].position.y, y, 9, dt);
        if (Math.abs(objectMeshes[i].position.y - y) > 0.005) animating = true;
      }

      for (let i = 0; i < vtableMeshes.length; i++) {
        const y = 0.34 + i * (1.15 + exploded * 0.45);
        const x = 4.1 + exploded * 0.3;
        vtableMeshes[i].position.y = THREE.MathUtils.damp(vtableMeshes[i].position.y, y, 9, dt);
        vtableMeshes[i].position.x = THREE.MathUtils.damp(vtableMeshes[i].position.x, x, 9, dt);
        if (Math.abs(vtableMeshes[i].position.y - y) > 0.005) animating = true;
      }

      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.48 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
        animating = true;
      }

      return animating;
    });
  }

  function rebuildScene(step) {
    if (!viewport) return;
    clearGroup(dynamicGroup);
    stackMeshes = [];
    objectMeshes = [];
    vtableMeshes = [];
    pulseBeads = [];
    const pickables = [];
    const labels = [];
    const anchors = new Map();

    // Left plinth: Caller / Stack handles
    for (let i = 0; i < step.stack.length; i++) {
      const s = step.stack[i];
      const pal = OOP_COLORS[s.state] || OOP_COLORS.active;
      const slab = createCompositeSlab({
        width: 2.35,
        height: 0.72,
        depth: 1.7,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: s.state === 'active' || s.state === 'danger' || s.state === 'ok',
        title: s.title,
        subtitle: s.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: s.segment || 'Stack',
          title: s.title,
          detail: `${s.sub} (${s.bytes} B)`
        }
      });
      const y = 0.34 + i * (1.12 + exploded * 0.45);
      slab.position.set(-4.1 - exploded * 0.3, y, 0);
      dynamicGroup.add(slab);
      stackMeshes.push(slab);
      pickables.push(slab);
      anchors.set(s.id, new THREE.Vector3(-2.95, y + 0.38, 0));
      labels.push({
        title: s.title,
        sub: s.sub,
        tone: pal.tone,
        compact: true,
        object: slab,
        offsetY: 0.62,
        inspect: slab.userData.inspect
      });
    }

    // Center plinth: Object subfields stacked cleanly bottom-to-top
    for (let i = 0; i < step.objects.length; i++) {
      const o = step.objects[i];
      const pal = OOP_COLORS[o.state] || OOP_COLORS.base;
      const slab = createCompositeSlab({
        width: 2.95,
        height: 0.72,
        depth: 1.85,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: o.state === 'vptr' || o.state === 'active' || o.state === 'danger' || o.state === 'ok',
        title: o.title,
        subtitle: `${o.addr} | ${o.sub}`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: `Object Field (${o.owner})`,
          title: o.title,
          detail: `Offset/Addr: ${o.addr} · ${o.sub} (${o.bytes} B)`
        }
      });
      const y = 0.34 + i * (1.06 + exploded * 0.56);
      slab.position.set(0, y, 0);
      dynamicGroup.add(slab);
      objectMeshes.push(slab);
      pickables.push(slab);
      anchors.set(o.id, new THREE.Vector3(0, y + 0.38, 0));
      labels.push({
        title: o.title,
        sub: o.sub,
        tone: pal.tone,
        compact: true,
        object: slab,
        offsetY: 0.6,
        inspect: slab.userData.inspect
      });
    }

    // Right plinth: .rodata Vtables
    for (let i = 0; i < step.vtables.length; i++) {
      const vt = step.vtables[i];
      const pal = OOP_COLORS[vt.state] || OOP_COLORS.vtable;
      const slab = createCompositeSlab({
        width: 2.5,
        height: 0.76,
        depth: 1.75,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: vt.state === 'ok' || vt.state === 'danger' || vt.state === 'vtable',
        title: vt.title,
        subtitle: `${vt.addr} | ${vt.sub}`,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: '.rodata Vtable',
          title: vt.title,
          detail: `Address: ${vt.addr} · Entry: ${vt.sub}`
        }
      });
      const y = 0.34 + i * (1.15 + exploded * 0.45);
      slab.position.set(4.1 + exploded * 0.3, y, 0);
      dynamicGroup.add(slab);
      vtableMeshes.push(slab);
      pickables.push(slab);
      anchors.set(vt.id, new THREE.Vector3(2.85, y + 0.38, 0));
      labels.push({
        title: vt.title,
        sub: vt.sub,
        tone: pal.tone,
        compact: true,
        object: slab,
        offsetY: 0.64,
        inspect: slab.userData.inspect
      });
    }

    // Curved dispatch / pointer arcs
    for (let i = 0; i < step.beams.length; i++) {
      const b = step.beams[i];
      const rawP1 = anchors.get(b.from);
      const rawP2 = anchors.get(b.to);
      if (!rawP1 || !rawP2) continue;
      const p1 = rawP1.clone();
      const p2 = rawP2.clone();
      // Offset center-object endpoints toward the connecting side for clean geometry
      if (Math.abs(p1.x) < 0.2) p1.x = p2.x > 0 ? 1.48 : -1.48;
      if (Math.abs(p2.x) < 0.2) p2.x = p1.x < 0 ? -1.48 : 1.48;

      const color = b.kind === 'danger' ? sceneColors.red : b.kind === 'ok' ? sceneColors.teal : sceneColors.primary;
      const tube = createCurvedTube(p1, p2, {
        color,
        arcHeight: 0.95 + i * 0.32,
        arcZ: i % 2 === 0 ? 0.25 : -0.25,
        radius: 0.055,
        emissiveIntensity: 0.45
      });
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 14, 14),
        new THREE.MeshStandardMaterial({
          color: sceneColors.white,
          emissive: new THREE.Color(color),
          emissiveIntensity: 0.85,
          roughness: 0.2
        })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: i * 0.34 });
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, (info) => {
      const el = panel.querySelector('#oop3d-inspect');
      el.innerHTML = `<strong>${L.esc(info.zone)}: ${L.esc(info.title)}</strong> &middot; ${L.esc(info.detail)}`;
    });
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function renderUI() {
    const sc = OOP_SCENARIOS[scenarioId];
    const step = sc.steps[stepIdx];
    const summary = summarizeOopStep(scenarioId, stepIdx);

    panel.querySelector('#oop3d-hud-title').textContent = sc.label;
    panel.querySelector('#oop3d-hud-step').textContent = `Step ${stepIdx + 1} / ${sc.steps.length}`;
    panel.querySelector('#oop3d-metric').textContent = `${summary.dispatchTarget} · ${summary.objectBytes} B live`;

    const statusEl = panel.querySelector('#oop3d-status');
    statusEl.className = 'lab-status' + (summary.hasHazard ? ' is-ub' : stepIdx === sc.steps.length - 1 ? ' is-ok' : '');
    statusEl.innerHTML = `<strong>${L.esc(step.label)}:</strong> ${L.esc(step.desc)}`;

    panel.querySelector('#oop3d-code').innerHTML = L.renderCodeListing(sc.code, step.line, summary.hasHazard);
    panel.querySelector('#oop3d-lesson-title').textContent = sc.lesson.title;
    panel.querySelector('#oop3d-lesson-summary').textContent = sc.lesson.summary;
    panel.querySelector('#oop3d-lesson-list').innerHTML = sc.lesson.takeaways
      .map((t) => `<li>${L.esc(t)}</li>`)
      .join('');

    panel.querySelector('#oop3d-prev').disabled = stepIdx === 0;
    panel.querySelector('#oop3d-next').disabled = stepIdx >= sc.steps.length - 1;
    panel.querySelector('#oop3d-play').textContent = playing ? 'Pause' : 'Play';

    panel.querySelectorAll('[data-oop-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-oop-scenario') === scenarioId ? 'true' : 'false');
    });

    helpers.renderConceptCheck(panel.querySelector('#oop3d-check-slot'), `oop3d-${scenarioId}`, sc.check);
    rebuildScene(step);
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    const playBtn = panel.querySelector('#oop3d-play');
    if (playBtn) playBtn.textContent = 'Play';
  }

  function togglePlay() {
    if (playing) {
      stopPlay();
      return;
    }
    const sc = OOP_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    renderUI();
    playTimer = window.setInterval(() => {
      const cur = OOP_SCENARIOS[scenarioId];
      if (stepIdx < cur.steps.length - 1) {
        stepIdx++;
        playTone(400 + stepIdx * 55, 0.05, 'sine', 0.03);
        renderUI();
      } else {
        stopPlay();
      }
    }, 1700);
  }

  panel.addEventListener('click', (ev) => {
    const scBtn = ev.target.closest('[data-oop-scenario]');
    if (scBtn) {
      stopPlay();
      scenarioId = scBtn.getAttribute('data-oop-scenario');
      stepIdx = 0;
      playTone(480, 0.05, 'triangle', 0.03);
      renderUI();
      return;
    }
    const camBtn = ev.target.closest('[data-cam]');
    if (camBtn && viewport) {
      const p = camBtn.getAttribute('data-cam');
      if (p === 'overview') viewport.flyTo([0.0, 5.2, 12.2], [0, 1.45, 0]);
      else if (p === 'object') viewport.flyTo([0.2, 3.8, 7.2], [0, 1.5, 0]);
      else if (p === 'vtable') viewport.flyTo([5.4, 4.0, 7.4], [3.6, 1.2, 0]);
    }
  });

  panel.querySelector('#oop3d-prev').addEventListener('click', () => {
    stopPlay();
    if (stepIdx > 0) {
      stepIdx--;
      renderUI();
    }
  });
  panel.querySelector('#oop3d-next').addEventListener('click', () => {
    stopPlay();
    if (stepIdx < OOP_SCENARIOS[scenarioId].steps.length - 1) {
      stepIdx++;
      renderUI();
    }
  });
  panel.querySelector('#oop3d-play').addEventListener('click', togglePlay);
  panel.querySelector('#oop3d-reset').addEventListener('click', () => {
    stopPlay();
    stepIdx = 0;
    targetExploded = 0;
    panel.querySelector('#oop3d-explode').value = '0';
    panel.querySelector('#oop3d-explode-val').textContent = '0%';
    if (viewport) viewport.flyTo([0.0, 5.2, 12.2], [0, 1.45, 0]);
    renderUI();
  });

  panel.querySelector('#oop3d-explode').addEventListener('input', (ev) => {
    const val = Number(ev.target.value) || 0;
    targetExploded = val / 100;
    panel.querySelector('#oop3d-explode-val').textContent = `${val}%`;
    if (viewport) viewport.requestRender();
  });

  panel.querySelector('#oop3d-labels-toggle').addEventListener('click', (ev) => {
    if (!viewport) return;
    const next = !viewport.areLabelsVisible();
    viewport.setLabelsVisible(next);
    ev.target.setAttribute('aria-pressed', next ? 'true' : 'false');
    ev.target.textContent = next ? 'Labels: ON' : 'Labels: OFF';
  });

  const toggleDock = () => {
    dockCollapsed = !dockCollapsed;
    panel.querySelector('#oop3d-dock-wrap').classList.toggle('is-collapsed', dockCollapsed);
    const btn = panel.querySelector('#oop3d-dock-toggle');
    btn.setAttribute('aria-expanded', dockCollapsed ? 'false' : 'true');
    btn.textContent = dockCollapsed ? 'Show Controls' : 'Hide Controls';
  };
  panel.querySelector('#oop3d-dock-toggle').addEventListener('click', toggleDock);

  renderUI();

  return {
    setVisible(vis) {
      if (!vis) stopPlay();
      if (viewport) viewport.setActive(vis);
    },
    toggleDock,
    selectScenario(id) {
      if (OOP_SCENARIOS[id]) {
        stopPlay();
        scenarioId = id;
        stepIdx = 0;
        renderUI();
      }
    }
  };
}
