import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  astarPreset,
  compareGraphSearches,
  gridHeuristic,
  predecessorArrow,
  runAstar
} from '../assets/labs3d/sim-astar.mjs';

function bfsDistance({ width, height, start, goal, walls }) {
  const queue = [start], distance = new Map([[start, 0]]), blocked = new Set(walls);
  for (let head = 0; head < queue.length; head++) {
    const at = queue[head];
    if (at === goal) return distance.get(at);
    for (let next = 0; next < width * height; next++) {
      const gap = Math.abs(at % width - next % width) +
        Math.abs(Math.floor(at / width) - Math.floor(next / width));
      if (gap !== 1 || blocked.has(next) || distance.has(next)) continue;
      distance.set(next, distance.get(at) + 1);
      queue.push(next);
    }
  }
  return null;
}

function verify(map, mode) {
  const result = runAstar({ ...map, mode });
  const expected = bfsDistance(map);
  assert.equal(result.distance, expected);
  assert.equal(result.hops, expected);
  assert.equal(result.cost, expected);
  assert.equal(result.found, expected !== null);
  assert.deepEqual(result, runAstar({ ...map, mode }));
  const last = result.frames.at(-1);
  assert.equal(last.phase, result.found ? 'found' : 'failed');
  assert.equal(new Set(last.closed).size, result.expanded);
  if (result.found) {
    assert.equal(result.path[0], map.start);
    assert.equal(result.path.at(-1), map.goal);
    assert.equal(result.path.length, expected + 1);
    result.path.forEach((at, i) => {
      assert.ok(!map.walls.includes(at));
      if (i) assert.equal(Math.abs(at % map.width - result.path[i - 1] % map.width) +
        Math.abs(Math.floor(at / map.width) - Math.floor(result.path[i - 1] / map.width)), 1);
    });
  } else assert.deepEqual(result.path, []);
  return result;
}

test('presets include a detour, an open route, a weighted comparison and an unreachable goal', () => {
  assert.equal(verify(astarPreset('barrier'), 'manhattan').distance, 17);
  assert.equal(verify(astarPreset('barrier'), 'bfs').distance, 17);
  assert.equal(verify(astarPreset('open'), 'zero').distance, 7);
  assert.equal(verify(astarPreset('sealed'), 'manhattan').distance, null);
  assert.equal(verify(astarPreset('sealed'), 'bfs').distance, null);
  assert.equal(verify({ width: 1, height: 1, start: 0, goal: 0, walls: [] }, 'zero').distance, 0);
});

test('weighted preset separates BFS fewest-hop route from Dijkstra and A* cheapest weighted route', () => {
  const weightedMap = astarPreset('weighted');
  const { bfs, zero: dijkstra, manhattan: astar } = compareGraphSearches(weightedMap);

  assert.equal(bfs.found, true);
  assert.equal(dijkstra.found, true);
  assert.equal(astar.found, true);

  // BFS crosses the rough bridge: fewest hops (7), higher weighted cost (15)
  assert.equal(bfs.hops, 7);
  assert.equal(bfs.cost, 15);
  assert.ok(bfs.path.includes(24) && bfs.path.includes(25));

  // Dijkstra and A* detour around the rough bridge: more hops (11), lower weighted cost (11)
  assert.equal(dijkstra.hops, 11);
  assert.equal(dijkstra.cost, 11);
  assert.equal(astar.hops, 11);
  assert.equal(astar.cost, 11);
  assert.ok(!astar.path.includes(24) && !astar.path.includes(25));

  // Admissible Manhattan heuristic expands strictly fewer cells than Dijkstra on weighted preset
  assert.ok(astar.expanded < dijkstra.expanded, `A* (${astar.expanded}) should expand fewer than Dijkstra (${dijkstra.expanded})`);

  // Predecessor chain matches final path and yields valid arrows
  const lastFrame = astar.frames.at(-1);
  for (let i = 1; i < astar.path.length; i++) {
    const cell = astar.path[i];
    const prev = astar.path[i - 1];
    assert.equal(lastFrame.parent[cell], prev);
    assert.ok(['\u2190', '\u2192', '\u2191', '\u2193'].includes(predecessorArrow(cell, prev, weightedMap.width)));
  }
  assert.ok(astar.frames.every(frame => typeof frame.message === 'string' && frame.message.length > 0));
});

test('BFS, Dijkstra and A* handle equal costs, unequal costs, ties, and unreachable weighted goals deterministically', () => {
  const adjacent = compareGraphSearches({ width: 2, height: 1, start: 0, goal: 1, walls: [] });
  assert.equal(adjacent.zero.expanded, 2);
  assert.equal(adjacent.manhattan.expanded, 2);
  // Equal-cost grid: all 3 agree on hops and cost
  const equalMap = { width: 5, height: 4, start: 0, goal: 19, walls: [6, 11], weights: {} };
  const eq = compareGraphSearches(equalMap);
  assert.equal(eq.bfs.hops, 7);
  assert.equal(eq.bfs.cost, 7);
  assert.equal(eq.zero.cost, 7);
  assert.equal(eq.manhattan.cost, 7);

  // Tie case: two distinct paths with identical weighted cost 4 (diamond around wall at center)
  const tieMap = { width: 3, height: 3, start: 0, goal: 8, walls: [4], weights: { 1: 1, 2: 1, 3: 1, 6: 1 } };
  const tieA = compareGraphSearches(tieMap);
  const tieB = compareGraphSearches(tieMap);
  assert.deepEqual(tieA.manhattan.path, tieB.manhattan.path);
  assert.equal(tieA.manhattan.cost, 4);
  assert.equal(tieA.zero.cost, 4);
  assert.equal(tieA.bfs.hops, 4);

  // Unequal costs with expensive direct cell vs cheaper 3-step detour
  const unequalMap = { width: 3, height: 2, start: 0, goal: 2, walls: [], weights: { 1: 9 } };
  const uneq = compareGraphSearches(unequalMap);
  assert.equal(uneq.bfs.hops, 2);
  assert.equal(uneq.bfs.cost, 10);
  assert.equal(uneq.zero.hops, 4);
  assert.equal(uneq.zero.cost, 4);
  assert.equal(uneq.manhattan.hops, 4);
  assert.equal(uneq.manhattan.cost, 4);

  // Unreachable weighted goal
  const sealedWeighted = { width: 4, height: 3, start: 0, goal: 11, walls: [7, 10], weights: { 1: 5, 2: 5 } };
  const sealed = compareGraphSearches(sealedWeighted);
  for (const res of [sealed.bfs, sealed.zero, sealed.manhattan]) {
    assert.equal(res.found, false);
    assert.equal(res.hops, null);
    assert.equal(res.cost, null);
    assert.deepEqual(res.path, []);
    assert.equal(res.frames.at(-1).phase, 'failed');
  }
});

test('all algorithms agree with independent BFS on deterministic unit-cost obstacle grids', () => {
  let seed = 814;
  for (let trial = 0; trial < 120; trial++) {
    const width = 3 + trial % 6, height = 3 + trial % 4, goal = width * height - 1;
    const walls = [];
    for (let i = 1; i < goal; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if (seed % 5 === 0) walls.push(i);
    }
    const map = { width, height, start: 0, goal, walls };
    for (const mode of ['bfs', 'zero', 'manhattan']) verify(map, mode);
    const distance = bfsDistance(map);
    if (distance !== null) assert.ok(gridHeuristic(0, goal, width, 'manhattan') <= distance);
  }
});

test('invalid grids, endpoints, walls, weights and modes are rejected', () => {
  const map = astarPreset('open');
  for (const override of [{ width: 0 }, { height: 21 }, { start: -1 }, { goal: 70 },
    { walls: [map.start] }, { walls: [1.5] }, { mode: 'weighted' }, { walls: null },
    { weights: { 0: 0 } }, { weights: { 0: -2 } }, { weights: { 0: 1.5 } }, { weights: { 999: 5 } }]) {
    assert.throws(() => runAstar({ ...map, ...override }), RangeError);
  }
});

test('lab and tutorial counts agree with the navigation', () => {
  const html = readFileSync(new URL('../labs.html', import.meta.url), 'utf8');
  const tabs = [...html.matchAll(/data-lab="([^"]+)"\s+data-category="([^"]+)"/g)];
  const tracks = [...html.matchAll(/data-track-lab="([^"]+)"\s+data-track-cat="([^"]+)"/g)];
  assert.equal(new Set(tabs.map(match => match[1])).size, 26);
  assert.equal(tracks.length, 27);
  assert.ok(tabs.some(match => match[1] === 'astar' && match[2] === 'dsa'));
  assert.ok(tracks.some(match => match[1] === 'astar' && match[2] === 'dsa'));
  for (const [kind, matches] of [['lab', tabs], ['track', tracks]]) {
    const categories = {};
    for (const match of matches) categories[match[2]] = (categories[match[2]] || 0) + 1;
    for (const [category, count] of Object.entries(categories)) {
      const label = new RegExp('data-' + kind + '-filter="' + category + '"[^>]*>[^<]*\\(' + count + '\\)');
      assert.match(html, label);
    }
  }
});
