/* ==========================================================================
   Interactive Labs & Guided Curriculum Orchestrator
   Mounts interactive simulation labs, attaches Concept Checks to all 12 labs,
   manages localStorage mastery progress, domain filter bar, and keyboard H toggle.
   ========================================================================== */
import { installLabPlaybackPolicy } from './motion-policy.mjs';
import { initAstarLab } from './lab-astar.mjs';
import { initAllocatorLab } from './lab-allocator.mjs';
import { initOptimizerLab } from './lab-optimizer.mjs';

const LAB_LOADERS = {
  'memory3d': () => import('./lab-memory3d.mjs').then(module => module.initMemory3dLab),
  'oop3d': () => import('./lab-oop3d.mjs').then(module => module.initOop3dLab),
  'stl3d': () => import('./lab-stl3d.mjs').then(module => module.initStl3dLab),
  'cpu3d': () => import('./lab-cpu3d.mjs').then(module => module.initCpu3dLab),
  'os3d': () => import('./lab-os3d.mjs').then(module => module.initOs3dLab),
  'conc3d': () => import('./lab-conc3d.mjs').then(module => module.initConc3dLab),
  'ds3d': () => import('./lab-ds3d.mjs').then(module => module.initDs3dLab),
  'soc3d': () => import('./lab-soc3d.mjs').then(module => module.initSoc3dLab),
  'comp3d': () => import('./lab-comp3d.mjs').then(module => module.initComp3dLab),
  'templ3d': () => import('./lab-templ3d.mjs').then(module => module.initTempl3dLab),
  'sched3d': () => import('./lab-sched3d.mjs').then(module => module.initSched3dLab),
  'net3d': () => import('./lab-net3d.mjs').then(module => module.initNet3dLab),
  'graph3d': () => import('./lab-graph3d.mjs').then(module => module.initGraph3dLab),
  'dp3d': () => import('./lab-dp3d.mjs').then(module => module.initDp3dLab),
  'pat3d': () => import('./lab-pat3d.mjs').then(module => module.initPat3dLab),
  'cpp203d': () => import('./lab-cpp203d.mjs').then(module => module.initCpp203dLab),
  'linux3d': () => import('./lab-linux3d.mjs').then(module => module.initLinux3dLab),
  'route3d': () => import('./lab-route3d.mjs').then(module => module.initRoute3dLab),
  'advdsa3d': () => import('./lab-advdsa3d.mjs').then(module => module.initAdvDsa3dLab),
};

const PROGRESS_KEY = 'mcq-labs-mastery-v1';

const CORE_LAB_CHECKS = {
  pointers: {
    id: 'core-pointers',
    prompt: 'If int arr[4] starts at 0x7ff0 and sizeof(int) is 4 bytes, what address does (arr + 2) evaluate to?',
    options: [
      '0x7ff2 (adds raw 2 bytes)',
      '0x7ff8 (adds 2 * sizeof(int) = 8 bytes)',
      '0x7ff4 (adds 1 * sizeof(int))',
      '0x8000 (adds 16 bytes)'
    ],
    correct: 1,
    explanation: 'Pointer arithmetic scales by sizeof(T): arr + 2 advances by 2 * 4 = 8 bytes from 0x7ff0 to 0x7ff8.'
  },
  bits: {
    id: 'core-bits',
    prompt: 'How do you compute the 8-bit two\'s complement negation (-x) of a binary number x?',
    options: [
      'Flip only the sign bit (MSB)',
      'Invert every bit (~x) and add 1',
      'Shift right by 1 bit',
      'XOR with 0x0F'
    ],
    correct: 1,
    explanation: 'Two\'s complement negation is (~x) + 1 (mod 256), which ensures x + (-x) wraps cleanly to 0 with a single representation of zero.'
  },
  gates: {
    id: 'core-gates',
    prompt: 'Why is NAND considered a functionally complete (universal) logic gate?',
    options: [
      'Because NAND uses fewer electrons than AND',
      'Because NOT, AND, and OR (and therefore every Boolean circuit) can be constructed using only NAND gates',
      'Because NAND outputs 1 whenever both inputs are 1',
      'Because NAND can store state without flip-flops'
    ],
    correct: 1,
    explanation: 'Wiring both NAND inputs together yields NOT; inverting NAND yields AND; and applying De Morgan\'s law yields OR.'
  },
  trace: {
    id: 'core-trace',
    prompt: 'In C++, what does the expression (10 == 10 == 10) evaluate to?',
    options: [
      'true (1) because all three values equal 10',
      'false (0) because (10 == 10) becomes true (1), and (1 == 10) is false',
      'A compile-time syntax error',
      '10'
    ],
    correct: 1,
    explanation: 'Equality (==) is left-associative in C++: (10 == 10) evaluates to true (promoted to 1), then 1 == 10 evaluates to false (0).'
  }
};

function loadMastery() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveMastery(state) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function updateMasteryUI() {
  const state = loadMastery();
  const solvedCount = window.labCatalog.countLabs(state);
  const totalChecks = Object.keys(window.labCatalog.labs).length;
  const pct = Math.min(100, Math.round((solvedCount / totalChecks) * 100));

  const statEl = document.getElementById('labs-mastery-stat');
  const fillEl = document.getElementById('labs-mastery-fill');
  if (statEl) statEl.textContent = `${solvedCount} / ${totalChecks} labs verified (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  // Update check markers on curriculum cards
  document.querySelectorAll('[data-track-lab]').forEach((card) => {
    const labId = card.getAttribute('data-track-lab');
    const done = window.labCatalog.trackComplete(card.getAttribute('data-track-id') || labId, state);
    const status = card.querySelector('.tutorial-card-status');
    if (status) {
      status.textContent = done ? 'Completed' : 'Interactive Lab';
      status.classList.toggle('is-done', done);
    }
  });
}

function renderConceptCheck(container, checkId, checkData) {
  if (!container || !checkData) return;
  // Playback can call this on every frame. Preserve the existing controls and focus.
  if (container.firstElementChild?.getAttribute('data-check-id') === checkId) return;
  const L = window.mcqLabs;
  const mastery = loadMastery();
  const solved = Boolean(mastery[checkId]);

  container.innerHTML =
    '<div class="concept-check" data-check-id="' + L.esc(checkId) + '">' +
      '<div class="concept-check-head">' +
        '<span class="kicker">Check Your Understanding</span>' +
        '<span class="concept-check-state ' + (solved ? 'is-done' : '') + '">' + (solved ? 'Verified' : 'Quick Challenge') + '</span>' +
      '</div>' +
      '<p class="concept-check-q">' + L.esc(checkData.prompt) + '</p>' +
      '<div class="concept-check-opts">' +
        checkData.options.map((opt, idx) =>
          `<button type="button" class="concept-opt-btn" data-opt-idx="${idx}">${String.fromCharCode(65 + idx)}. ${L.esc(opt)}</button>`
        ).join('') +
      '</div>' +
      '<div class="concept-check-fb" role="status" aria-live="polite"></div>' +
    '</div>';

  container.querySelectorAll('.concept-opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = Number(btn.getAttribute('data-opt-idx'));
      const isCorrect = picked === checkData.correct;
      container.querySelectorAll('.concept-opt-btn').forEach((b) => {
        b.classList.remove('is-correct', 'is-incorrect');
      });
      btn.classList.add(isCorrect ? 'is-correct' : 'is-incorrect');
      const fb = container.querySelector('.concept-check-fb');
      if (isCorrect) {
        fb.className = 'concept-check-fb is-ok';
        fb.innerHTML = `<strong>Correct!</strong> ${L.esc(checkData.explanation)}`;
        const next = loadMastery();
        next[checkId] = true;
        saveMastery(next);
        const stateBadge = container.querySelector('.concept-check-state');
        if (stateBadge) {
          stateBadge.textContent = 'Verified';
          stateBadge.classList.add('is-done');
        }
        updateMasteryUI();
      } else {
        fb.className = 'concept-check-fb is-err';
        fb.innerHTML = '<strong>Not quite.</strong> Inspect the simulation state above and try another option.';
      }
    });
  });
}

function attachCoreLabChecks() {
  Object.entries(CORE_LAB_CHECKS).forEach(([labId, check]) => {
    const panel = document.getElementById(`panel-${labId}`);
    if (!panel || panel.querySelector('.concept-check')) return;
    const slot = document.createElement('div');
    slot.id = `check-slot-${labId}`;
    panel.appendChild(slot);
    renderConceptCheck(slot, check.id, check);
  });
}

function bindFilterBar() {
  const filterBtns = document.querySelectorAll('[data-lab-filter]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.mcqLabs.setLabFilter(btn.getAttribute('data-lab-filter'), true);
    });
  });
}

function bindTutorialFilterBar() {
  const filterBtns = document.querySelectorAll('[data-track-filter]');
  const cards = document.querySelectorAll('.tutorial-card[data-track-cat]');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.getAttribute('data-track-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      cards.forEach((c) => {
        const cat = c.getAttribute('data-track-cat') || 'all';
        c.hidden = !(f === 'all' || cat === f);
      });
    });
  });
}

function bindCurriculumJumpLinks(selectScenario) {
  document.querySelectorAll('[data-jump-lab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-jump-lab');
      const scenario = btn.getAttribute('data-jump-scenario');
      if (window.mcqLabs && typeof window.mcqLabs.selectLab === 'function') {
        const targetTab = document.getElementById(`tab-${target}`);
        if (targetTab && targetTab.hidden) {
          const allBtn = document.querySelector('[data-lab-filter="all"]');
          if (allBtn) allBtn.click();
        }
        window.mcqLabs.selectLab(target, { updateHash: true });
        if (scenario) selectScenario(target, scenario);
        const panel = document.getElementById(btn.getAttribute('data-jump-guided') || `panel-${target}`);
        if (panel) panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
  });
}

function boot3d() {
  const L = window.mcqLabs;
  if (!L) return;

  const controllers = {};
  const helpers = { renderConceptCheck };
  const pending = new Set(), loaded = new Map(), initialized = new Set(), scenarios = new Map();

  function applyScenario(id) {
    if (!scenarios.has(id) || !initialized.has(id)) return;
    const scenario = scenarios.get(id);
    scenarios.delete(id);
    if (typeof controllers[id]?.selectScenario === 'function') controllers[id].selectScenario(scenario);
  }

  function initialize(id, panel, initFn) {
    if (initialized.has(id)) return;
    try {
      panel.replaceChildren();
      const ctrl = initFn(panel, helpers);
      controllers[id] = ctrl;
      initialized.add(id);
      if (ctrl && typeof ctrl.setVisible === 'function') {
        ctrl.setVisible(!panel.hidden);
      }
      applyScenario(id);
    } catch (error) {
      showLoadError(panel);
    }
  }

  function showLoadError(panel) {
    panel.replaceChildren();
    const message = document.createElement('p'), retry = document.createElement('button');
    message.textContent = 'This lab could not be loaded.';
    retry.type = 'button'; retry.className = 'btn btn-secondary'; retry.textContent = 'Reload page';
    retry.addEventListener('click', () => window.location.reload());
    panel.append(message, retry);
  }

  function loadLab(id, panel) {
    if (initialized.has(id) || pending.has(id)) return;
    if (loaded.has(id)) { if (!panel.hidden) initialize(id, panel, loaded.get(id)); return; }
    panel.textContent = 'Loading lab...';
    panel.setAttribute('aria-busy', 'true');
    pending.add(id);
    LAB_LOADERS[id]().then(initFn => {
      loaded.set(id, initFn);
      // Avoid creating a viewport for a panel the learner has already left.
      if (!panel.hidden) initialize(id, panel, initFn);
    }).catch(() => showLoadError(panel)).finally(() => {
      pending.delete(id);
      panel.removeAttribute('aria-busy');
    });
  }

  for (const [id, initFn] of Object.entries({ astar: initAstarLab, allocator: initAllocatorLab, optimizer: initOptimizerLab })) {
    L.register(id, panel => initialize(id, panel, initFn));
  }
  for (const id of Object.keys(LAB_LOADERS)) L.register(id, panel => loadLab(id, panel));

  function syncActive3d(activeId) {
    Object.entries(controllers).forEach(([id, ctrl]) => {
      if (ctrl && typeof ctrl.setVisible === 'function') {
        ctrl.setVisible(!document.hidden && id === activeId);
      }
    });
  }

  const playbackPolicy = installLabPlaybackPolicy();
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotionVisibility() {
    playbackPolicy.restoreAll();
    const selected = document.querySelector('.lab-tab[aria-selected="true"]')?.getAttribute('data-lab');
    syncActive3d(null);
    if (!document.hidden) syncActive3d(selected);
    if (!motionPreference.matches) document.querySelectorAll('[data-motion-notice]').forEach(node => node.remove());
  }
  document.addEventListener('visibilitychange', syncMotionVisibility);
  motionPreference.addEventListener('change', syncMotionVisibility);

  document.addEventListener('mcq:lab-change', (ev) => {
    const activeId = ev.detail && ev.detail.lab;
    playbackPolicy.restoreAll();
    if (LAB_LOADERS[activeId] && loaded.has(activeId) && !initialized.has(activeId)) {
      const panel = document.getElementById('panel-' + activeId);
      if (panel) loadLab(activeId, panel);
    }
    syncActive3d(activeId);
    attachCoreLabChecks();
  });

  // Keyboard shortcut 'H' toggles Cinema / Zen dock on active 3D lab
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'h' && ev.key !== 'H') return;
    const tag = (ev.target && ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const activeTab = document.querySelector('.lab-tab[aria-selected="true"]');
    const id = activeTab ? activeTab.getAttribute('data-lab') : null;
    if (id && controllers[id] && typeof controllers[id].toggleDock === 'function') {
      controllers[id].toggleDock();
    }
  });

  window.addEventListener('storage', updateMasteryUI);
  bindFilterBar();
  bindTutorialFilterBar();
  bindCurriculumJumpLinks((id, scenario) => { scenarios.set(id, scenario); applyScenario(id); });
  attachCoreLabChecks();
  // Classic core labs mount on DOMContentLoaded. Keep guided practice after
  // their exploratory controls even when this module runs before that event.
  if (document.readyState === 'interactive') {
    document.addEventListener('DOMContentLoaded', () => window.mountGuidedLabs?.(renderConceptCheck), { once: true });
  } else {
    window.mountGuidedLabs?.(renderConceptCheck);
  }
  updateMasteryUI();

  // Sync initial active lab
  const currentTab = document.querySelector('.lab-tab[aria-selected="true"]');
  if (currentTab) {
    syncActive3d(currentTab.getAttribute('data-lab'));
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot3d);
} else {
  boot3d();
}
