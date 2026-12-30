import {
  ROUGH_TERRAIN_COST,
  astarPreset,
  cellWeight,
  compareGraphSearches,
  gridHeuristic,
  hasNonUnitWeights,
  predecessorArrow,
  runAstar
} from './sim-astar.mjs';

export function initAstarLab(panel, { renderConceptCheck }) {
  panel.innerHTML =
    '<div class="lab-panel-head">' +
      '<div>' +
        '<span class="kicker">DSA &amp; Graph Search &middot; Interactive 2D Grid</span>' +
        '<h2>Graph Search &amp; A* Pathfinding Lab</h2>' +
      '</div>' +
      '<span class="lab-meta-inline">4-neighbor grid &middot; BFS vs Dijkstra vs A*</span>' +
    '</div>' +
    '<p class="lab-goal"><strong>Goal:</strong> Compare BFS (fewest hops), Dijkstra (lowest weighted cost, h = 0), and A* (admissible Manhattan heuristic) on unit-cost and weighted grids.</p>' +
    '<div class="lab-subcard">' +
      '<div class="astar-controls">' +
        '<label>Map <select id="astar-map">' +
          '<option value="barrier">Barrier detour (unit cost)</option>' +
          '<option value="weighted">Weighted detour (BFS vs Dijkstra/A*)</option>' +
          '<option value="open">Open field (unit cost)</option>' +
          '<option value="sealed">Sealed goal</option>' +
          '<option value="custom">Custom map</option>' +
        '</select></label>' +
        '<label>Algorithm <select id="astar-mode">' +
          '<option value="manhattan">A* (Manhattan heuristic)</option>' +
          '<option value="zero">Dijkstra (h = 0, lowest cost)</option>' +
          '<option value="bfs">BFS (unweighted, fewest hops)</option>' +
        '</select></label>' +
        '<label>Grid tool <select id="astar-tool">' +
          '<option value="inspect">Inspect</option>' +
          '<option value="wall">Toggle wall</option>' +
          '<option value="weight">Toggle rough terrain (cost 5)</option>' +
          '<option value="start">Move start</option>' +
          '<option value="goal">Move goal</option>' +
        '</select></label>' +
        '<button type="button" class="btn btn-secondary" id="astar-restore">Restore map</button>' +
      '</div>' +
      '<p class="astar-assumptions" id="astar-assumptions"></p>' +
      '<div class="astar-metrics" id="astar-metrics" aria-label="Search metrics"></div>' +
      '<div class="astar-scroll" role="region" aria-label="Pathfinding grid" tabindex="0"><div id="astar-grid" role="grid" aria-label="Pathfinding cells"></div></div>' +
      '<div class="astar-controls astar-step-bar">' +
        '<button type="button" class="btn btn-secondary" id="astar-prev">Previous</button>' +
        '<button type="button" class="btn btn-secondary" id="astar-next">Next</button>' +
        '<button type="button" class="btn btn-primary" id="astar-play">Play</button>' +
        '<button type="button" class="btn btn-secondary" id="astar-reset">Reset search</button>' +
        '<label>Speed <select id="astar-speed"><option value="1000">Slow</option><option value="600" selected>Normal</option><option value="300">Fast</option></select></label>' +
      '</div>' +
      '<label for="astar-step">Search step</label><input id="astar-step" type="range" min="0" max="1" value="0">' +
      '<p id="astar-status" class="lab-status" role="status"></p>' +
      '<p id="astar-comparison" class="card-meta"></p>' +
      '<div class="astar-compare-wrap" id="astar-compare-wrap" hidden>' +
        '<table class="astar-compare-table" aria-label="BFS, Dijkstra, and A* comparison on current map">' +
          '<thead><tr><th scope="col">Algorithm</th><th scope="col">Expanded</th><th scope="col">Path hops</th><th scope="col">Path cost</th><th scope="col">Optimizes</th></tr></thead>' +
          '<tbody id="astar-compare-body"></tbody>' +
        '</table>' +
      '</div>' +
      '<p class="astar-legend">Legend &middot; S start &middot; G goal &middot; # wall &middot; 5 rough terrain (cost 5) &middot; O frontier &middot; X expanded &middot; C current &middot; P final path &middot; arrows point to predecessor</p>' +
      '<p id="astar-notice" role="status"></p>' +
      '<p id="astar-inspect" class="astar-inspect"></p>' +
      '<p class="card-meta">Arrow keys move across the grid; Enter or Space applies the selected tool. Moves are 4-neighbor starting from (0, 0) at top left.</p>' +
    '</div>' +
    '<div class="lab-subcard astar-prediction" id="astar-prediction" hidden>' +
      '<h3 class="lab-subcard-title">Predict before revealing the weighted routes</h3>' +
      '<p class="card-meta">On the Weighted detour map, entering a normal cell costs 1 and entering a rough-terrain cell (5) costs 5. Predict both routes before running BFS, Dijkstra, and A*.</p>' +
      '<div class="astar-predict-grid">' +
        '<label>Fewest-hop route (BFS) <select id="astar-pred-bfs">' +
          '<option value="">Choose a prediction</option>' +
          '<option value="fewer">BFS uses fewer hops</option>' +
          '<option value="same">Both returned routes use the same number of hops</option>' +
          '<option value="more">BFS uses more hops</option>' +
          '<option value="none">Neither search can reach the goal</option>' +
        '</select></label>' +
        '<label>Lowest-cost route (Dijkstra &amp; A*) <select id="astar-pred-cost">' +
          '<option value="">Choose a prediction</option>' +
          '<option value="bfs">The BFS route costs less</option>' +
          '<option value="same">Both returned routes have the same cost</option>' +
          '<option value="weighted">The lowest-cost route costs less</option>' +
          '<option value="none">Neither search can reach the goal</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="astar-controls">' +
        '<button type="button" class="btn btn-secondary" id="astar-pred-check">Check prediction</button>' +
      '</div>' +
      '<p id="astar-pred-feedback" class="study-status-msg" role="status"></p>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title" id="astar-frontier-heading">Next frontier cells in priority order</h3><ol id="astar-frontier" class="astar-frontier"></ol>' +
    '</div>' +
    '<div class="lab-subcard">' +
      '<h3 class="lab-subcard-title">Try a challenge</h3>' +
      '<ol class="lab-lesson-list">' +
        '<li>Switch to <strong>Weighted detour</strong>, predict the routes, then finish the searches to compare their hops and costs.</li>' +
        '<li>Compare expansion counts between Dijkstra (h = 0) and A* (Manhattan) on both Barrier detour and Weighted detour. The goal counts as expanded.</li>' +
        '<li>Paint rough terrain cells (cost 5) with the Grid tool and watch when the lowest-cost route switches around them.</li>' +
      '</ol>' +
      '<details class="tutorial-deep"><summary>Worked guidance</summary><div class="tutorial-deep-body"><p>BFS uses a FIFO queue and counts edges only, so it guarantees the fewest hops even when those cells are expensive. Dijkstra orders the frontier by cumulative cost g(n), and A* orders by f(n) = g(n) + h(n). Because every move costs at least 1, Manhattan distance is a lower bound on remaining cost, so A* finds the same minimum weighted cost as Dijkstra. The number of expanded cells depends on the map and tie breaking. Both algorithms can expand the same number.</p></div></details>' +
      '<p class="card-meta"><a href="dsa.html#ch-graphs">Graph algorithms tutorial</a> &middot; <a href="dsa.html?topic=graphs#quizzes">Graph quiz practice</a> &middot; <a href="labs.html#panel-graph3d">3D Graph Algorithms lab</a> &middot; Reference: <a href="https://web.stanford.edu/class/ee365/lectures/astar.pdf" target="_blank" rel="noopener noreferrer">Stanford EE365 A* lecture</a></p>' +
    '</div>';

  const el = id => panel.querySelector('#astar-' + id);
  let baseMap = 'barrier';
  let map = astarPreset(baseMap);
  let mode = 'manhattan';
  let result;
  let comparison;
  let step = 0;
  let selected = map.start;
  let timer = null;
  let visible = !panel.hidden;
  const cells = [];

  function clearPrediction() {
    el('pred-bfs').value = '';
    el('pred-cost').value = '';
    el('pred-feedback').textContent = '';
  }

  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    el('play').textContent = 'Play';
  }

  function coord(i) {
    return '(' + (i % map.width) + ', ' + Math.floor(i / map.width) + ')';
  }

  function buildGrid() {
    el('grid').textContent = '';
    cells.length = 0;
    for (let half = 0; half < 2; half++) {
      const label = document.createElement('div');
      label.className = 'astar-half-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = 'Columns ' + (half * 5) + ' to ' + (half * 5 + 4);
      label.style.gridRow = String(1 + half * (map.height + 1));
      el('grid').appendChild(label);
    }
    for (let y = 0; y < map.height; y++) {
      const row = document.createElement('div');
      row.className = 'astar-row';
      row.setAttribute('role', 'row');
      for (let x = 0; x < map.width; x++) {
        const i = y * map.width + x;
        const cell = document.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.style.setProperty('--astar-col', String((x % 5) + 1));
        cell.style.setProperty('--astar-row', String(y + 2 + Math.floor(x / 5) * (map.height + 1)));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.tabIndex = i === selected ? 0 : -1;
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
        cell.appendChild(btn);
        row.appendChild(cell);
        cells.push(btn);
      }
      el('grid').appendChild(row);
    }
  }

  function useCell(i) {
    selected = i;
    const tool = el('tool').value;
    if (tool === 'inspect') { render(); return; }
    if ((tool === 'wall' && (i === map.start || i === map.goal)) ||
        (tool === 'weight' && (i === map.start || i === map.goal || map.walls.includes(i))) ||
        ((tool === 'start' || tool === 'goal') && (map.walls.includes(i) || i === (tool === 'start' ? map.goal : map.start)))) {
      el('notice').textContent = 'Choose a valid open cell for this tool.';
      render();
      return;
    }
    const nextWeights = { ...(map.weights || {}) };
    if (tool === 'wall') {
      if (map.walls.includes(i)) {
        map.walls = map.walls.filter(w => w !== i);
      } else {
        map.walls = [...map.walls, i];
        delete nextWeights[i];
      }
    } else if (tool === 'weight') {
      if (nextWeights[i] > 1) delete nextWeights[i];
      else nextWeights[i] = ROUGH_TERRAIN_COST;
    } else if (tool === 'start') {
      map.start = i;
      delete nextWeights[i];
    } else {
      map.goal = i;
      delete nextWeights[i];
    }
    map.weights = nextWeights;
    el('map').value = 'custom';
    clearPrediction();
    el('notice').textContent = 'Map updated. Search reset.';
    rebuild();
  }

  function rebuild() {
    stop();
    comparison = compareGraphSearches(map);
    result = comparison[mode];
    step = 0;
    el('step').max = Math.max(0, result.frames.length - 1);
    render();
  }

  function renderMetrics(frame) {
    const weighted = hasNonUnitWeights(map.weights);
    const finished = step === result.frames.length - 1;
    const hopsText = finished ? (result.found ? String(result.hops) : 'None') : 'Searching';
    const costText = finished ? (result.found ? String(result.cost) : 'None') : 'Searching';
    const metricItems = [
      ['Expanded', String(frame.closed.length)],
      ['Frontier', String(frame.open.length)],
      ['Path length (hops)', hopsText],
      ['Path cost', weighted || !finished ? costText : (result.found ? String(result.cost) : 'None')]
    ];
    el('metrics').innerHTML = metricItems.map(([label, val]) =>
      '<div class="astar-metric"><span class="astar-metric-label">' + label + '</span><strong class="astar-metric-val">' + val + '</strong></div>'
    ).join('');
  }

  function renderCompareTable() {
    const body = el('compare-body');
    const wrap = el('compare-wrap');
    const finished = step === result.frames.length - 1;
    const weighted = hasNonUnitWeights(map.weights);
    wrap.hidden = !(finished && weighted);
    if (wrap.hidden) {
      body.textContent = '';
      return;
    }
    const rows = [
      { key: 'bfs', label: 'BFS (unweighted)', goal: 'Fewest hops', res: comparison.bfs },
      { key: 'zero', label: 'Dijkstra (h = 0)', goal: 'Lowest cost', res: comparison.zero },
      { key: 'manhattan', label: 'A* (Manhattan)', goal: 'Lowest cost (guided)', res: comparison.manhattan }
    ];
    body.innerHTML = rows.map(row => {
      const active = row.key === mode ? ' class="is-active-algo"' : '';
      const hops = row.res.found ? String(row.res.hops) : 'No path';
      const cost = row.res.found ? String(row.res.cost) : 'No path';
      return '<tr' + active + '><td>' + row.label + '</td><td>' + row.res.expanded + '</td><td>' + hops + '</td><td>' + cost + '</td><td>' + row.goal + '</td></tr>';
    }).join('');
  }

  function render() {
    const frame = result.frames[step];
    const open = new Set(frame.open);
    const closed = new Set(frame.closed);
    const path = new Set(frame.path);
    const walls = new Set(map.walls);
    const weighted = hasNonUnitWeights(map.weights);

    el('assumptions').textContent = weighted
      ? 'Assumptions: Normal cell entry costs 1; rough terrain (5) costs 5. BFS minimizes hops and ignores weights. Dijkstra and A* minimize total cost; Manhattan distance stays admissible because every step costs at least 1.'
      : 'Assumptions: Every 4-neighbor move costs 1. BFS, Dijkstra (h = 0), and A* (Manhattan) all find the shortest path length, while A* uses Manhattan distance to prune expansions.';

    el('prediction').hidden = baseMap !== 'weighted' && !weighted;

    cells.forEach((btn, i) => {
      const state = walls.has(i) ? 'wall' : path.has(i) ? 'path' : i === frame.current ? 'current' :
        closed.has(i) ? 'expanded' : open.has(i) ? 'open' : 'unseen';
      const w = cellWeight(i, map.weights);
      const isRough = w > 1 && !walls.has(i);
      const mark = i === map.start ? 'S' : i === map.goal ? 'G' :
        ({ wall: '#', path: 'P', current: 'C', expanded: 'X', open: 'O', unseen: '·' })[state];
      const arrow = frame.parent[i] !== -1 && i !== map.start && !walls.has(i)
        ? predecessorArrow(i, frame.parent[i], map.width)
        : '';

      btn.textContent = '';
      const mainSpan = document.createElement('span');
      mainSpan.className = 'astar-mark';
      mainSpan.textContent = mark;
      btn.appendChild(mainSpan);
      if (isRough) {
        const wSpan = document.createElement('span');
        wSpan.className = 'astar-weight';
        wSpan.textContent = String(w);
        btn.appendChild(wSpan);
      }
      if (arrow) {
        const aSpan = document.createElement('span');
        aSpan.className = 'astar-pred';
        aSpan.setAttribute('aria-hidden', 'true');
        aSpan.textContent = arrow;
        btn.appendChild(aSpan);
      }

      btn.className = 'astar-cell is-' + state + (isRough ? ' is-rough' : '') + (i === selected ? ' is-selected' : '');
      btn.parentElement.setAttribute('aria-selected', i === selected ? 'true' : 'false');
      const marker = i === map.start ? ', start' : i === map.goal ? ', goal' : '';
      const weightDesc = isRough ? ', entry cost ' + w : '';
      const predDesc = frame.parent[i] !== -1 ? ', predecessor ' + coord(frame.parent[i]) : '';
      const scoreDesc = frame.g[i] === null
        ? ''
        : mode === 'bfs'
          ? ', hops ' + frame.g[i] + (frame.cost && frame.cost[i] !== null ? ', cost ' + frame.cost[i] : '')
          : ', g ' + frame.g[i] + ', h ' + gridHeuristic(i, map.goal, map.width, mode);
      btn.setAttribute('aria-label', coord(i) + marker + ', ' + state + weightDesc + scoreDesc + predDesc);
    });

    const gVal = frame.g[selected];
    const wSelected = cellWeight(selected, map.weights);
    const predIdx = frame.parent[selected];
    const predText = predIdx !== -1 ? ' · predecessor ' + coord(predIdx) : '';
    if (gVal === null) {
      el('inspect').textContent = 'Selected ' + coord(selected) + ' · cell cost ' + wSelected + ' · Not discovered yet.';
    } else if (mode === 'bfs') {
      const cVal = frame.cost ? frame.cost[selected] : gVal;
      el('inspect').textContent = 'Selected ' + coord(selected) + ' · cell cost ' + wSelected + ' · hops = ' + gVal + ' · weighted cost = ' + cVal + predText;
    } else {
      const hVal = gridHeuristic(selected, map.goal, map.width, mode);
      el('inspect').textContent = 'Selected ' + coord(selected) + ' · cell cost ' + wSelected + ' · g = ' + gVal + ' · h = ' + hVal + ' · f = ' + (gVal + hVal) + predText;
    }

    el('frontier-heading').textContent = mode === 'bfs'
      ? 'Next frontier cells in FIFO queue order'
      : 'Next open cells in priority order';
    const frontier = el('frontier');
    frontier.textContent = '';
    if (!frame.open.length) {
      const empty = document.createElement('li');
      empty.textContent = mode === 'bfs' ? 'Queue empty' : 'Open set empty';
      frontier.appendChild(empty);
    } else {
      frame.open.slice(0, 6).forEach(i => {
        const item = document.createElement('li');
        if (mode === 'bfs') {
          const cVal = frame.cost ? frame.cost[i] : frame.g[i];
          item.textContent = coord(i) + ' · hops ' + frame.g[i] + (weighted ? ' (cost ' + cVal + ')' : '');
        } else {
          const estimate = gridHeuristic(i, map.goal, map.width, mode);
          item.textContent = coord(i) + ' · g ' + frame.g[i] + ' + h ' + estimate + ' = f ' + (frame.g[i] + estimate);
        }
        frontier.appendChild(item);
      });
    }

    el('status').textContent = 'Step ' + step + ' of ' + (result.frames.length - 1) + ' · ' + frame.message +
      ' Frontier ' + frame.open.length + ' · Expanded ' + frame.closed.length + '.';

    if (step === result.frames.length - 1) {
      if (!result.found) {
        el('comparison').textContent = 'Comparison · A*: ' + comparison.manhattan.expanded + ' expanded, Dijkstra: ' +
          comparison.zero.expanded + ' expanded, BFS: ' + comparison.bfs.expanded + ' expanded. Neither finds a path.';
      } else if (weighted) {
        el('comparison').textContent = 'Comparison · BFS: ' + comparison.bfs.hops + ' hops, cost ' + comparison.bfs.cost + ' (' + comparison.bfs.expanded + ' expanded) · ' +
          'Dijkstra: ' + comparison.zero.hops + ' hops, cost ' + comparison.zero.cost + ' (' + comparison.zero.expanded + ' expanded) · ' +
          'A*: ' + comparison.manhattan.hops + ' hops, cost ' + comparison.manhattan.cost + ' (' + comparison.manhattan.expanded + ' expanded).';
      } else {
        el('comparison').textContent = 'Comparison · Manhattan: ' + comparison.manhattan.expanded + ' expanded, zero: ' +
          comparison.zero.expanded + ' expanded, BFS: ' + comparison.bfs.expanded + ' expanded. Both find length ' + result.distance + '.';
      }
    } else {
      el('comparison').textContent = 'Finish the search to compare BFS, Dijkstra, and A* expansion counts and costs.';
    }

    renderMetrics(frame);
    renderCompareTable();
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stop();
      return;
    }
    if (step === result.frames.length - 1) advance(0);
    el('play').textContent = 'Pause';
    timer = window.setInterval(() => {
      advance(step + 1);
      if (step === result.frames.length - 1) stop();
    }, Number(el('speed').value));
  }

  el('pred-check').addEventListener('click', () => {
    const bfsGuess = el('pred-bfs').value;
    const costGuess = el('pred-cost').value;
    const fb = el('pred-feedback');
    if (!bfsGuess || !costGuess) {
      fb.textContent = 'Choose a prediction for both BFS and Dijkstra/A* before checking.';
      return;
    }
    const bfs = comparison.bfs, weighted = comparison.zero;
    const hops = !bfs.found ? 'none' : bfs.hops < weighted.hops ? 'fewer' :
      bfs.hops > weighted.hops ? 'more' : 'same';
    const cost = !bfs.found ? 'none' : bfs.cost < weighted.cost ? 'bfs' :
      bfs.cost > weighted.cost ? 'weighted' : 'same';
    const detail = bfs.found
      ? 'BFS: ' + bfs.hops + ' hops, cost ' + bfs.cost + '. Dijkstra: ' +
        weighted.hops + ' hops, cost ' + weighted.cost + '. A*: ' +
        comparison.manhattan.hops + ' hops, cost ' + comparison.manhattan.cost + '.'
      : 'The goal is unreachable for all three searches.';
    fb.textContent = (bfsGuess === hops && costGuess === cost ? 'Correct! ' : 'Not quite. ') +
      detail + ' Step through the searches to inspect the routes.';
  });

  el('map').addEventListener('change', () => {
    if (el('map').value === 'custom') return;
    baseMap = el('map').value;
    map = astarPreset(baseMap);
    selected = map.start;
    el('notice').textContent = '';
    clearPrediction();
    rebuild();
  });
  el('restore').addEventListener('click', () => {
    map = astarPreset(baseMap);
    selected = map.start;
    el('map').value = baseMap;
    el('notice').textContent = 'Original map restored.';
    clearPrediction();
    rebuild();
  });
  el('mode').addEventListener('change', () => { mode = el('mode').value; rebuild(); });
  el('prev').addEventListener('click', () => { stop(); advance(step - 1); });
  el('next').addEventListener('click', () => { stop(); advance(step + 1); });
  el('reset').addEventListener('click', () => { stop(); advance(0); });
  el('step').addEventListener('input', () => { stop(); advance(Number(el('step').value)); });
  el('play').addEventListener('click', () => { if (timer !== null) stop(); else play(); });
  el('speed').addEventListener('change', () => { if (timer !== null) { stop(); play(); } });

  buildGrid();
  rebuild();

  const slot = document.createElement('div');
  panel.appendChild(slot);
  renderConceptCheck(slot, 'astar-check', {
    prompt: 'Why is Manhattan distance a lower bound on this grid?',
    options: [
      'It counts the minimum horizontal and vertical moves without walls (and every move costs at least 1).',
      'It includes the cost of every wall.',
      'It always equals the actual path length.'
    ],
    correct: 0,
    explanation: 'Walls and rough terrain can only increase path cost above 1 per step. Unobstructed Manhattan distance never overestimates the remaining cost, keeping A* optimal.'
  });
  return { setVisible(value) { visible = value; if (!value) stop(); } };
}
