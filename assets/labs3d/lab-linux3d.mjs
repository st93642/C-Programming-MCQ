/* ==========================================================================
   Lab R: Linux Kernel & I/O Internals 3D Lab
   fork() Copy-on-Write, File Descriptors & pipe(), epoll O(1) vs select O(n),
   and Container Namespaces + cgroups v2 isolation.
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
import { LINUX_SCENARIOS, summarizeLinuxStep } from './expansion-logic.mjs';

const LINUX_PALETTE = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  purple: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initLinux3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'fork_cow';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Linux Kernel &amp; Systems Programming</span>' +
        '<h2>fork() Copy-on-Write, Pipes, epoll &amp; Container Isolation</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span data-role="metric">Physical Frames Used: 1 &middot; COW Faults: 0</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Step through Linux virtual-to-physical COW page splits on fork(), kernel pipe ring buffers with dup2(), O(1) epoll ready queues vs O(n) select(), and namespaces + cgroups v2.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Linux kernel scenarios">' +
      Object.values(LINUX_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-linux-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="linux3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" data-role="hud-title">fork() &amp; Copy-on-Write</span>' +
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
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="kernel">Kernel Core</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="top">Top Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-action="labels" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" data-role="status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" data-role="inspect">Click any user-space process, kernel memory block, or cgroup quota above to inspect its state.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized POSIX / Linux C Trace</h3>' +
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
    ariaLabel: 'Linux kernel internals and I/O multiplexing 3D viewport',
    cameraPos: [0.0, 5.2, 12.4],
    target: [0, 1.35, 0],
    minDistance: 4.5,
    maxDistance: 22
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  const zoneCoords = {
    left: new THREE.Vector3(-4.2, 1.0, 0),
    mid: new THREE.Vector3(0.0, 1.2, 0),
    right: new THREE.Vector3(4.2, 1.0, 0)
  };

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const bases = [
      { x: -4.2, title: 'USER SPACE A', sub: 'Process / FDs / Sockets', accent: sceneColors.primary, css: sceneColors.primary },
      { x: 0.0, title: 'KERNEL SPACE', sub: 'RAM / Pipe / rdllist / NS', accent: sceneColors.pink, css: sceneColors.pink },
      { x: 4.2, title: 'USER SPACE B', sub: 'Child / Reader / Quota', accent: sceneColors.teal, css: sceneColors.teal }
    ];

    bases.forEach((b) => {
      const g = new THREE.Group();
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(3.1, 0.24, 2.45),
        new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.72, metalness: 0.2 })
      );
      pad.position.y = 0.12;
      pad.castShadow = true;
      pad.receiveShadow = true;
      g.add(pad);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.06, 2.55),
        new THREE.MeshStandardMaterial({ color: b.accent, roughness: 0.24, metalness: 0.78 })
      );
      trim.position.y = 0.26;
      g.add(trim);

      const tex = createLabelTexture(b.title, b.sub, {
        width: 512,
        height: 120,
        titleSize: 31,
        subSize: 21,
        bg: sceneColors.neutralDeep,
        accent: b.css,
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

      g.position.set(b.x, 0, 0);
      staticStage.add(g);
    });

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const bead = pulseBeads[i];
        const t = (elapsed * 0.58 + bead.phase) % 1;
        bead.curve.getPoint(t, bead.mesh.position);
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

    const specs = [
      { key: 'left', x: -4.2, h: 1.08, zone: 'USER SPACE A', title: step.leftTitle, sub: step.leftSub, tone: step.leftTone },
      { key: 'mid', x: 0.0, h: 1.48, zone: 'LINUX KERNEL', title: step.midTitle, sub: step.midSub, tone: step.midTone },
      { key: 'right', x: 4.2, h: 1.08, zone: 'USER SPACE B', title: step.rightTitle, sub: step.rightSub, tone: step.rightTone }
    ];

    specs.forEach((sp) => {
      const pal = LINUX_PALETTE[sp.tone] || LINUX_PALETTE.active;
      const slab = createCompositeSlab({
        width: 2.65,
        height: sp.h,
        depth: 1.85,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: sp.tone !== 'muted',
        title: sp.title,
        subtitle: sp.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: sp.zone,
          title: sp.title,
          detail: `${sp.sub} (${step.label})`
        }
      });
      slab.position.set(sp.x, 0.32 + sp.h * 0.5, 0);
      dynamicGroup.add(slab);
      pickables.push(slab);

      labels.push({
        title: sp.title,
        sub: sp.sub,
        object: slab,
        offsetY: sp.h * 0.5 + 0.65,
        compact: true,
        tone: pal.tone,
        inspect: slab.userData.inspect
      });
    });

    (step.links || []).forEach((lk, idx) => {
      const pal = LINUX_PALETTE[lk.tone] || LINUX_PALETTE.active;
      const a = zoneCoords[lk.from].clone();
      const b = zoneCoords[lk.to].clone();
      const dir = Math.sign(b.x - a.x) || 1;
      a.x += dir * 1.32;
      b.x -= dir * 1.32;
      const tube = createCurvedTube(a, b, {
        color: pal.accent,
        arcHeight: 2.45 + idx * 0.2,
        radius: 0.06,
        emissiveIntensity: 0.5
      });
      dynamicGroup.add(tube);

      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshStandardMaterial({ color: pal.accent, emissive: pal.accent, emissiveIntensity: 0.85, roughness: 0.2 })
      );
      dynamicGroup.add(bead);
      pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: idx * 0.4 });
    });

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeLinuxStep(scenarioId, stepIdx);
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

    panel.querySelectorAll('[data-linux-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-linux-scenario') === scenarioId ? 'true' : 'false');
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
    if (!LINUX_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(q('[data-role="check-slot"]'), `linux3d-${scenarioId}`, LINUX_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-linux-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-linux-scenario'));
      playTone(460, 0.05);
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
    const sc = LINUX_SCENARIOS[scenarioId];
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
    const sc = LINUX_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    q('[data-action="play"]').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = LINUX_SCENARIOS[scenarioId];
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
      if (preset === 'overview') viewport.flyTo([0.0, 5.2, 12.4], [0, 1.35, 0]);
      else if (preset === 'kernel') viewport.flyTo([0.0, 3.6, 7.2], [0, 1.35, 0]);
      else if (preset === 'top') viewport.flyTo([0.0, 11.4, 3.2], [0, 0.6, 0]);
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
