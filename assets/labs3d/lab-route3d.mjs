/* ==========================================================================
   Lab S: Network Routing, Subnetting, ARP, Recursive DNS & NAT/PAT 3D Lab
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
import {
  ROUTING_SCENARIOS,
  SAMPLE_ROUTING_TABLE,
  matchCidrRoute,
  summarizeRoutingStep
} from './expansion-logic.mjs';

const ROUTE_PALETTE = {
  active: { body: sceneColors.primary, accent: sceneColors.primaryLight, labelBg: sceneColors.primaryDeep, labelAccent: sceneColors.primaryLight, tone: 'active' },
  ok: { body: sceneColors.tealDeep, accent: sceneColors.tealLight, labelBg: sceneColors.tealDeep, labelAccent: sceneColors.tealLight, tone: 'ok' },
  purple: { body: sceneColors.pink, accent: sceneColors.pinkLight, labelBg: sceneColors.pinkDeep, labelAccent: sceneColors.pinkLight, tone: 'purple' },
  warn: { body: sceneColors.amberDeep, accent: sceneColors.amberLight, labelBg: sceneColors.amberDeep, labelAccent: sceneColors.amberLight, tone: 'warn' },
  danger: { body: sceneColors.redDeep, accent: sceneColors.redLight, labelBg: sceneColors.redDeep, labelAccent: sceneColors.redLight, tone: 'danger' },
  muted: { body: sceneColors.neutral, accent: sceneColors.neutralLight, labelBg: sceneColors.neutralDeep, labelAccent: sceneColors.neutralMid, tone: 'default' }
};

export function initRoute3dLab(panel, helpers) {
  const L = window.mcqLabs;
  let scenarioId = 'cidr_lpm';
  let stepIdx = 0;
  let playing = false;
  let playTimer = null;
  let dockCollapsed = false;

  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">Computer Networking &middot; L2/L3 Routing &amp; Name Resolution</span>' +
        '<h2>CIDR Longest-Prefix Match, ARP Hops, Recursive DNS &amp; NAT/PAT</h2>' +
      '</div>' +
      '<div class="lab-meta-inline">' +
        '<span data-role="metric">Dst: 10.20.4.88 &middot; Candidates: 4</span>' +
      '</div>' +
    '</div>' +
    '<p class="lab-guide">' +
      '<strong>How to explore:</strong> Trace bitwise Longest-Prefix Match routing, watch L2 MAC rewrites vs preserved L3 IPs across a router hop, walk a recursive DNS tree, and inspect stateful PAT port translation.' +
    '</p>' +
    '<div class="lab-preset-row" role="group" aria-label="Networking routing and DNS scenarios">' +
      Object.values(ROUTING_SCENARIOS).map((sc) =>
        `<button type="button" class="lab-chip" data-route-scenario="${sc.id}" aria-pressed="${sc.id === scenarioId ? 'true' : 'false'}">${L.esc(sc.label)}</button>`
      ).join('') +
    '</div>' +
    '<div class="lab3d-stage" data-testid="route3d-stage">' +
      '<div class="lab3d-hud-top">' +
        '<span class="lab3d-hud-title" data-role="hud-title">CIDR Longest-Prefix Match</span>' +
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
          '<div class="lab3d-dock-group" data-role="cidr-presets" role="group" aria-label="Interactive CIDR lookup presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cidr-test="10.20.4.88">Test 10.20.4.88</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cidr-test="10.20.99.5">Test 10.20.99.5</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cidr-test="198.51.100.2">Test 198.51.100.2</button>' +
          '</div>' +
          '<div class="lab3d-dock-group" role="group" aria-label="Camera presets">' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="overview">Overview</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-cam="top">Top Down</button>' +
            '<button type="button" class="lab-chip lab3d-btn-sm" data-action="labels" aria-pressed="true">Labels: ON</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-status" data-role="status" role="status" aria-live="polite"></div>' +
    '<div class="lab3d-inspect-bar" data-role="inspect">Click any router, DNS server, or subnet node above (or click a CIDR Test IP in the dock) to inspect exact route matching.</div>' +
    '<div class="lab-split">' +
      '<div class="lab-subcard">' +
        '<h3 class="lab-subcard-title">Synchronized Forwarding &amp; Lookup Trace</h3>' +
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
    ariaLabel: 'Network routing, subnetting, ARP, DNS, and NAT/PAT 3D viewport',
    cameraPos: [0.0, 5.4, 13.0],
    target: [0, 1.2, 0],
    minDistance: 4.5,
    maxDistance: 24
  });

  const staticStage = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  let pulseBeads = [];

  const nodePositions = [
    new THREE.Vector3(-5.1, 0.9, 0.2),
    new THREE.Vector3(-1.7, 0.9, -0.45),
    new THREE.Vector3(1.7, 0.9, -0.45),
    new THREE.Vector3(5.1, 0.9, 0.2)
  ];

  if (viewport) {
    viewport.scene.add(staticStage);
    viewport.scene.add(dynamicGroup);

    const floorDeck = new THREE.Mesh(
      new THREE.BoxGeometry(13.4, 0.16, 4.2),
      new THREE.MeshStandardMaterial({ color: sceneColors.neutralDeep, roughness: 0.78, metalness: 0.18 })
    );
    floorDeck.position.set(0, 0.08, -0.1);
    floorDeck.receiveShadow = true;
    staticStage.add(floorDeck);

    const hopLabels = ['HOP 1', 'HOP 2', 'HOP 3', 'HOP 4'];
    nodePositions.forEach((pos, idx) => {
      const shadow = createContactShadowDisc(1.55);
      shadow.position.set(pos.x, 0.17, pos.z);
      staticStage.add(shadow);

      const tex = createLabelTexture(hopLabels[idx], `Node ${idx + 1}`, {
        width: 320,
        height: 96,
        titleSize: 28,
        subSize: 20,
        bg: sceneColors.neutralDeep,
        accent: sceneColors.primary,
        anisotropy: viewport.maxAnisotropy
      });
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 0.52),
        createLabelMaterial(tex)
      );
      sign.rotation.x = -Math.PI * 0.24;
      sign.position.set(pos.x, 0.35, pos.z + 1.32);
      staticStage.add(sign);
    });

    viewport.onUpdate((dt, elapsed) => {
      let animating = false;
      for (let i = 0; i < pulseBeads.length; i++) {
        const b = pulseBeads[i];
        const t = (elapsed * 0.58 + b.phase) % 1;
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

    step.nodes.forEach((nd, i) => {
      const pal = ROUTE_PALETTE[nd.tone] || ROUTE_PALETTE.active;
      const pos = nodePositions[i];
      const h = nd.tone === 'ok' ? 1.25 : 0.98;
      const slab = createCompositeSlab({
        width: 2.35,
        height: h,
        depth: 1.65,
        bodyColor: pal.body,
        accentColor: pal.accent,
        glow: nd.tone !== 'muted',
        title: nd.title,
        subtitle: nd.sub,
        labelBg: pal.labelBg,
        labelAccent: pal.labelAccent,
        anisotropy: viewport.maxAnisotropy,
        inspect: {
          zone: `NETWORK NODE ${i + 1}`,
          title: nd.title,
          detail: `${nd.sub} (${step.label})`
        }
      });
      slab.position.set(pos.x, 0.2 + h * 0.5, pos.z);
      dynamicGroup.add(slab);
      pickables.push(slab);

      labels.push({
        title: nd.title,
        sub: nd.sub,
        object: slab,
        offsetY: h * 0.5 + 0.62,
        compact: true,
        tone: pal.tone,
        inspect: slab.userData.inspect
      });
    });

    if (Array.isArray(step.activePath) && step.activePath.length === 2) {
      const [fromIdx, toIdx] = step.activePath;
      const a = nodePositions[fromIdx].clone();
      const b = nodePositions[toIdx].clone();
      a.y = 1.35;
      b.y = 1.35;
      const targetPal = ROUTE_PALETTE[step.nodes[toIdx].tone] || ROUTE_PALETTE.active;
      const tube = createCurvedTube(a, b, {
        color: targetPal.accent,
        arcHeight: 2.85,
        radius: 0.065,
        emissiveIntensity: 0.55
      });
      dynamicGroup.add(tube);

      for (let k = 0; k < 2; k++) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 16, 16),
          new THREE.MeshStandardMaterial({ color: targetPal.accent, emissive: targetPal.accent, emissiveIntensity: 0.85, roughness: 0.2 })
        );
        dynamicGroup.add(bead);
        pulseBeads.push({ mesh: bead, curve: tube.userData.curve, phase: k * 0.5 });
      }
    }

    viewport.setContinuous(pulseBeads.length > 0);
    viewport.setInteractables(pickables, handlePick);
    viewport.setLabels(labels);
    viewport.requestRender();
  }

  function render() {
    const info = summarizeRoutingStep(scenarioId, stepIdx);
    const sc = info.scenario;
    const step = info.step;

    q('[data-role="cidr-presets"]').hidden = scenarioId !== 'cidr_lpm';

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

    panel.querySelectorAll('[data-route-scenario]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-route-scenario') === scenarioId ? 'true' : 'false');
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
    if (!ROUTING_SCENARIOS[nextId]) return;
    stopPlay();
    scenarioId = nextId;
    stepIdx = 0;
    if (helpers && helpers.renderConceptCheck) {
      helpers.renderConceptCheck(q('[data-role="check-slot"]'), `route3d-${scenarioId}`, ROUTING_SCENARIOS[scenarioId].check);
    }
    render();
  }

  panel.querySelectorAll('[data-route-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectScenario(btn.getAttribute('data-route-scenario'));
      playTone(460, 0.05);
    });
  });

  panel.querySelectorAll('[data-cidr-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ip = btn.getAttribute('data-cidr-test');
      const res = matchCidrRoute(ip, SAMPLE_ROUTING_TABLE);
      if (!res || !res.winner) return;
      const matchedList = res.matches.map((m) => m.cidr).join(', ');
      q('[data-role="inspect"]').innerHTML =
        `<strong>Live CIDR LPM Lookup (${L.esc(ip)})</strong> - Matched [${L.esc(matchedList)}] -> Longest Prefix Winner: <strong>${L.esc(res.winner.cidr)}</strong> via ${L.esc(res.winner.nextHop)}.`;
      playTone(580, 0.05);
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
    const sc = ROUTING_SCENARIOS[scenarioId];
    if (stepIdx < sc.steps.length - 1) {
      stepIdx++;
      playTone(540, 0.06);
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
    const sc = ROUTING_SCENARIOS[scenarioId];
    if (stepIdx >= sc.steps.length - 1) stepIdx = 0;
    playing = true;
    q('[data-action="play"]').textContent = 'Pause';
    render();
    playTimer = window.setInterval(() => {
      const cur = ROUTING_SCENARIOS[scenarioId];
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
      if (preset === 'overview') viewport.flyTo([0.0, 5.4, 13.0], [0, 1.2, 0]);
      else if (preset === 'top') viewport.flyTo([0.0, 12.2, 3.0], [0, 0.5, 0]);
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
