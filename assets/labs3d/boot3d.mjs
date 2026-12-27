/* ==========================================================================
   Interactive Labs & Guided Curriculum Orchestrator
   Mounts interactive simulation labs, attaches Concept Checks to all 12 labs,
   manages localStorage mastery progress, domain filter bar, and keyboard H toggle.
   ========================================================================== */
import { initMemory3dLab } from './lab-memory3d.mjs';
import { initOop3dLab } from './lab-oop3d.mjs';
import { initStl3dLab } from './lab-stl3d.mjs';
import { initCpu3dLab } from './lab-cpu3d.mjs';
import { initOs3dLab } from './lab-os3d.mjs';
import { initConc3dLab } from './lab-conc3d.mjs';
import { initDs3dLab } from './lab-ds3d.mjs';
import { initSoc3dLab } from './lab-soc3d.mjs';
import { initComp3dLab } from './lab-comp3d.mjs';
import { initTempl3dLab } from './lab-templ3d.mjs';
import { initSched3dLab } from './lab-sched3d.mjs';
import { initNet3dLab } from './lab-net3d.mjs';
import { initGraph3dLab } from './lab-graph3d.mjs';
import { initDp3dLab } from './lab-dp3d.mjs';
import { initPat3dLab } from './lab-pat3d.mjs';
import { initCpp203dLab } from './lab-cpp203d.mjs';
import { initLinux3dLab } from './lab-linux3d.mjs';
import { initRoute3dLab } from './lab-route3d.mjs';
import { initAdvDsa3dLab } from './lab-advdsa3d.mjs';
import { initAstarLab } from './lab-astar.mjs';
import { initAllocatorLab } from './lab-allocator.mjs';
import { initOptimizerLab } from './lab-optimizer.mjs';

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
  const solvedCount = Object.values(state).filter(Boolean).length;
  const totalChecks = 26; // At least 1 verified check per lab
  const pct = Math.min(100, Math.round((solvedCount / totalChecks) * 100));

  const statEl = document.getElementById('labs-mastery-stat');
  const fillEl = document.getElementById('labs-mastery-fill');
  if (statEl) statEl.textContent = `${solvedCount} / ${totalChecks} labs verified (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  // Update check markers on curriculum cards
  document.querySelectorAll('[data-track-lab]').forEach((card) => {
    const labId = card.getAttribute('data-track-lab');
    const done = Object.keys(state).some((k) => state[k] && (k === `core-${labId}` || k.startsWith(`${labId}-`)));
    const status = card.querySelector('.tutorial-card-status');
    if (status) {
      status.textContent = done ? 'Completed' : 'Interactive Lab';
      status.classList.toggle('is-done', done);
    }
  });
}

function renderConceptCheck(container, checkId, checkData) {
  if (!container || !checkData) return;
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
  const tabs = document.querySelectorAll('.lab-tab[role="tab"]');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.getAttribute('data-lab-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      let firstVisibleId = null;
      let activeStillVisible = false;
      tabs.forEach((t) => {
        const cat = t.getAttribute('data-category') || 'core';
        const show = f === 'all' || cat === f;
        t.hidden = !show;
        if (show) {
          const lid = t.getAttribute('data-lab');
          if (!firstVisibleId) firstVisibleId = lid;
          if (t.getAttribute('aria-selected') === 'true') activeStillVisible = true;
        }
      });
      if (!activeStillVisible && firstVisibleId && window.mcqLabs) {
        window.mcqLabs.selectLab(firstVisibleId, { updateHash: true });
      }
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

function bindCurriculumJumpLinks(controllers) {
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
        if (scenario && controllers[target] && typeof controllers[target].selectScenario === 'function') {
          controllers[target].selectScenario(scenario);
        }
        const panel = document.getElementById(`panel-${target}`);
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function boot3d() {
  const L = window.mcqLabs;
  if (!L) return;

  const controllers = {};
  const helpers = { renderConceptCheck };

  function mount3d(id, initFn) {
    L.register(id, (panel) => {
      const ctrl = initFn(panel, helpers);
      controllers[id] = ctrl;
      if (ctrl && typeof ctrl.setVisible === 'function') {
        ctrl.setVisible(!panel.hidden);
      }
    });
  }

  mount3d('memory3d', initMemory3dLab);
  mount3d('oop3d', initOop3dLab);
  mount3d('stl3d', initStl3dLab);
  mount3d('templ3d', initTempl3dLab);
  mount3d('cpp203d', initCpp203dLab);
  mount3d('comp3d', initComp3dLab);
  mount3d('optimizer', initOptimizerLab);
  mount3d('conc3d', initConc3dLab);
  mount3d('cpu3d', initCpu3dLab);
  mount3d('sched3d', initSched3dLab);
  mount3d('os3d', initOs3dLab);
  mount3d('allocator', initAllocatorLab);
  mount3d('linux3d', initLinux3dLab);
  mount3d('net3d', initNet3dLab);
  mount3d('route3d', initRoute3dLab);
  mount3d('ds3d', initDs3dLab);
  mount3d('graph3d', initGraph3dLab);
  mount3d('astar', initAstarLab);
  mount3d('dp3d', initDp3dLab);
  mount3d('pat3d', initPat3dLab);
  mount3d('advdsa3d', initAdvDsa3dLab);
  mount3d('soc3d', initSoc3dLab);

  function syncActive3d(activeId) {
    Object.entries(controllers).forEach(([id, ctrl]) => {
      if (ctrl && typeof ctrl.setVisible === 'function') {
        ctrl.setVisible(id === activeId);
      }
    });
  }

  document.addEventListener('mcq:lab-change', (ev) => {
    const activeId = ev.detail && ev.detail.lab;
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

  bindFilterBar();
  bindTutorialFilterBar();
  bindCurriculumJumpLinks(controllers);
  attachCoreLabChecks();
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
