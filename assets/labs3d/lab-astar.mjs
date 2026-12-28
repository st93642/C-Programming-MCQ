import { astarPreset, gridHeuristic, runAstar } from './sim-astar.mjs';

export function initAstarLab(panel, { renderConceptCheck }) {
  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">DSA &amp; Graph Search &middot; Interactive 2D Grid</span>' +
        '<h2>A* Pathfinding Lab</h2>' +
      '</div>' +
      '<span class="lab-meta-inline">4-neighbor grid &middot; Manhattan vs Dijkstra (h = 0)</span>' +
    '</div>' +
    '<p class="lab-guide"><strong>How to use:</strong> Build a grid, compare Manhattan distance with a zero heuristic, and inspect how the search chooses its next cell. Moves are horizontal or vertical (cost 1). Walls cannot be crossed. Coordinates start at (0, 0) in the top left.</p>' +
    '<div class="lab-subcard">' +
      '<div class="astar-controls">' +
        '<label>Map <select id="astar-map"><option value="barrier">Barrier detour</option><option value="open">Open field</option><option value="sealed">Sealed goal</option><option value="custom">Custom map</option></select></label>' +
        '<label>Heuristic <select id="astar-mode"><option value="manhattan">Manhattan</option><option value="zero">Zero (Dijkstra)</option></select></label>' +
        '<label>Grid tool <select id="astar-tool"><option value="inspect">Inspect</option><option value="wall">Toggle wall</option><option value="start">Move start</option><option value="goal">Move goal</option></select></label>' +
        '<button type="button" class="btn btn-secondary" id="astar-restore">Restore map</button>' +
      '</div>' +
      '<p class="astar-legend">Legend &middot; S start &middot; G goal &middot; # wall &middot; O open &middot; X expanded &middot; C current &middot; P final path</p>' +
      '<p class="card-meta">Use arrow keys to move around the grid. Press Enter or Space to apply the selected tool.</p>' +
      '<div class="astar-scroll" role="region" aria-label="Scrollable pathfinding grid" tabindex="0"><div id="astar-grid" role="grid" aria-label="Pathfinding cells"></div></div>' +
      '<p id="astar-notice" role="status"></p>' +
      '<p id="astar-inspect" class="astar-inspect"></p>' +
      '<h3 class="lab-subcard-title">Next open cells in priority order</h3><ol id="astar-frontier" class="astar-frontier"></ol>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<div class="astar-controls">' +
        '<button type="button" class="btn btn-secondary" id="astar-prev">Previous</button>' +
        '<button type="button" class="btn btn-secondary" id="astar-next">Next</button>' +
        '<button type="button" class="btn btn-primary" id="astar-play">Play</button>' +
        '<button type="button" class="btn btn-secondary" id="astar-reset">Reset search</button>' +
        '<label>Speed <select id="astar-speed"><option value="1000">Slow</option><option value="600" selected>Normal</option><option value="300">Fast</option></select></label>' +
      '</div>' +
      '<label for="astar-step">Search step</label><input id="astar-step" type="range" min="0" max="1" value="0">' +
      '<p id="astar-status" class="lab-status" role="status"></p>' +
      '<p id="astar-comparison" class="card-meta"></p>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title">Try a challenge</h3>' +
      '<ol class="lab-lesson-list"><li>On the barrier map, predict the shortest path length before playing.</li>' +
      '<li>Compare the number of expanded cells with both heuristics. The goal counts as expanded.</li>' +
      '<li>Seal the goal or move it into a reachable area. Explain why the search stops.</li></ol>' +
      '<details class="tutorial-deep"><summary>Worked guidance</summary><div class="tutorial-deep-body"><p>The barrier map requires a detour through the bottom row. Both heuristics find a shortest path. A zero heuristic orders cells by distance already traveled. Manhattan distance estimates the remaining moves without crossing walls.</p></div></details>' +
      '<p class="card-meta"><a href="dsa.html#ch-graphs">Graph algorithms tutorial</a> &middot; <a href="dsa.html?topic=graphs#quizzes">Graph quiz practice</a> &middot; <a href="labs.html#panel-graph3d">3D Graph Algorithms lab</a> &middot; Reference: <a href="https://web.stanford.edu/class/ee365/lectures/astar.pdf" target="_blank" rel="noopener noreferrer">Stanford EE365 A* lecture</a></p>' +
    '</div>';
  const el = id => panel.querySelector('#astar-' + id);
  let baseMap = 'barrier', map = astarPreset(baseMap), mode = 'manhattan';
  let result, comparison, step = 0, selected = map.start, timer = null, visible = !panel.hidden;
  const cells = [];
  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    el('play').textContent = 'Play';
  }
  function coord(i) { return '(' + i % map.width + ', ' + Math.floor(i / map.width) + ')'; }
  function buildGrid() {
    el('grid').textContent = '';
    cells.length = 0;
    for (let y = 0; y < map.height; y++) {
      const row = document.createElement('div');
      row.className = 'astar-row'; row.setAttribute('role', 'row');
      for (let x = 0; x < map.width; x++) {
        const i = y * map.width + x, cell = document.createElement('div');
        cell.setAttribute('role', 'gridcell');
        const btn = document.createElement('button');
        btn.type = 'button'; btn.tabIndex = i === selected ? 0 : -1;
        btn.addEventListener('focus', () => {
          cells.forEach(b => { b.tabIndex = b === btn ? 0 : -1; });
        });
        btn.addEventListener('keydown', event => {
          const dx = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          const dy = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
          if (!dx && !dy && !['Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const nx = Math.max(0, Math.min(map.width - 1, x + dx));
          const ny = Math.max(0, Math.min(map.height - 1, y + dy));
          const target = event.key === 'Home' ? 0 : event.key === 'End' ? cells.length - 1 : ny * map.width + nx;
          cells[target].focus();
        });
        btn.addEventListener('click', () => useCell(i));
        cell.appendChild(btn); row.appendChild(cell); cells.push(btn);
      }
      el('grid').appendChild(row);
    }
  }
  function useCell(i) {
    selected = i;
    const tool = el('tool').value;
    if (tool === 'inspect') { render(); return; }
    if ((tool === 'wall' && (i === map.start || i === map.goal)) ||
        (tool !== 'wall' && (map.walls.includes(i) || i === (tool === 'start' ? map.goal : map.start)))) {
      el('notice').textContent = 'Choose an empty cell for this tool.';
      render(); return;
    }
    if (tool === 'wall') {
      map.walls = map.walls.includes(i) ? map.walls.filter(w => w !== i) : [...map.walls, i];
    } else if (tool === 'start') map.start = i;
    else map.goal = i;
    el('map').value = 'custom';
    el('notice').textContent = 'Map updated. Search reset.';
    rebuild();
  }
  function rebuild() {
    stop();
    result = runAstar({ ...map, mode });
    const other = runAstar({ ...map, mode: mode === 'zero' ? 'manhattan' : 'zero' });
    comparison = mode === 'zero' ? { zero: result, manhattan: other } : { zero: other, manhattan: result };
    step = 0; el('step').max = result.frames.length - 1;
    render();
  }
  function render() {
    const frame = result.frames[step], open = new Set(frame.open), closed = new Set(frame.closed);
    const path = new Set(frame.path), walls = new Set(map.walls);
    cells.forEach((btn, i) => {
      const state = walls.has(i) ? 'wall' : path.has(i) ? 'path' : i === frame.current ? 'current' :
        closed.has(i) ? 'expanded' : open.has(i) ? 'open' : 'unseen';
      const mark = i === map.start ? 'S' : i === map.goal ? 'G' :
        ({ wall: '#', path: 'P', current: 'C', expanded: 'X', open: 'O', unseen: '·' })[state];
      btn.textContent = mark;
      btn.className = 'astar-cell is-' + state + (i === selected ? ' is-selected' : '');
      btn.parentElement.setAttribute('aria-selected', i === selected ? 'true' : 'false');
      const marker = i === map.start ? ', start' : i === map.goal ? ', goal' : '';
      btn.setAttribute('aria-label', coord(i) + marker + ', ' + state +
        (frame.g[i] === null ? '' : ', g ' + frame.g[i] + ', h ' + gridHeuristic(i, map.goal, map.width, mode)));
    });
    const g = frame.g[selected], h = gridHeuristic(selected, map.goal, map.width, mode);
    el('inspect').textContent = 'Selected ' + coord(selected) + (g === null
      ? ' · No path cost discovered yet.' : ' · g = ' + g + ' · h = ' + h + ' · f = ' + (g + h));
    const frontier = el('frontier');
    frontier.textContent = '';
    if (!frame.open.length) {
      const empty = document.createElement('li');
      empty.textContent = 'Open set empty'; frontier.appendChild(empty);
    } else {
      frame.open.slice(0, 5).forEach(i => {
        const item = document.createElement('li'), estimate = gridHeuristic(i, map.goal, map.width, mode);
        item.textContent = coord(i) + ' · g ' + frame.g[i] + ' + h ' + estimate + ' = f ' + (frame.g[i] + estimate);
        frontier.appendChild(item);
      });
    }
    const message = frame.phase === 'ready' ? 'Ready to select the start.' :
      frame.phase === 'found' ? 'Goal selected. Shortest path length ' + result.distance + '.' :
      frame.phase === 'failed' ? 'Open set empty. No path exists.' :
      'Expanded ' + coord(frame.current) + '. Updated ' + frame.relaxed.length + ' neighbor costs.';
    el('status').textContent = 'Step ' + step + ' of ' + (result.frames.length - 1) + ' · ' + message +
      ' Open ' + frame.open.length + ' · Expanded ' + frame.closed.length + '.';
    el('comparison').textContent = step === result.frames.length - 1
      ? 'Comparison · Manhattan: ' + comparison.manhattan.expanded + ' expanded, zero: ' + comparison.zero.expanded +
        ' expanded. ' + (result.found ? 'Both find length ' + result.distance + '.' : 'Neither finds a path.')
      : 'Finish the search to compare expansion counts.';
    el('step').value = step;
    el('prev').disabled = step === 0;
    el('next').disabled = step === result.frames.length - 1;
  }
  function advance(value) {
    step = Math.max(0, Math.min(result.frames.length - 1, value));
    render();
  }
  function play() {
    if (!visible) return;
    if (step === result.frames.length - 1) advance(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      advance(result.frames.length - 1); return;
    }
    el('play').textContent = 'Pause';
    timer = window.setInterval(() => {
      advance(step + 1);
      if (step === result.frames.length - 1) stop();
    }, Number(el('speed').value));
  }
  el('map').addEventListener('change', () => {
    if (el('map').value === 'custom') return;
    baseMap = el('map').value; map = astarPreset(baseMap); selected = map.start;
    el('notice').textContent = ''; rebuild();
  });
  el('restore').addEventListener('click', () => {
    map = astarPreset(baseMap); selected = map.start; el('map').value = baseMap;
    el('notice').textContent = 'Original map restored.'; rebuild();
  });
  el('mode').addEventListener('change', () => { mode = el('mode').value; rebuild(); });
  el('prev').addEventListener('click', () => { stop(); advance(step - 1); });
  el('next').addEventListener('click', () => { stop(); advance(step + 1); });
  el('reset').addEventListener('click', () => { stop(); advance(0); });
  el('step').addEventListener('input', () => { stop(); advance(Number(el('step').value)); });
  el('play').addEventListener('click', () => { if (timer !== null) stop(); else play(); });
  el('speed').addEventListener('change', () => { if (timer !== null) { stop(); play(); } });
  buildGrid(); rebuild();
  const slot = document.createElement('div');
  panel.appendChild(slot);
  renderConceptCheck(slot, 'astar-check', {
    prompt: 'Why is Manhattan distance a lower bound on this grid?',
    options: ['It counts the minimum horizontal and vertical moves without walls.', 'It includes the cost of every wall.', 'It always equals the actual path length.'],
    correct: 0,
    explanation: 'Walls can force a detour. The unobstructed horizontal and vertical distance cannot exceed the shortest permitted route.'
  });
  return { setVisible(value) { visible = value; if (!value) stop(); } };
}
