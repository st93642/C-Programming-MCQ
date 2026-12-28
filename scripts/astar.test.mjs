import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { astarPreset, gridHeuristic, runAstar } from '../assets/labs3d/sim-astar.mjs';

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

test('presets include a detour, an open route and an unreachable goal', () => {
  assert.equal(verify(astarPreset('barrier'), 'manhattan').distance, 17);
  assert.equal(verify(astarPreset('open'), 'zero').distance, 7);
  assert.equal(verify(astarPreset('sealed'), 'manhattan').distance, null);
  assert.equal(verify({ width: 1, height: 1, start: 0, goal: 0, walls: [] }, 'zero').distance, 0);
});

test('both heuristics agree with independent BFS on deterministic obstacle grids', () => {
  let seed = 814;
  for (let trial = 0; trial < 120; trial++) {
    const width = 3 + trial % 6, height = 3 + trial % 4, goal = width * height - 1;
    const walls = [];
    for (let i = 1; i < goal; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if (seed % 5 === 0) walls.push(i);
    }
    const map = { width, height, start: 0, goal, walls };
    for (const mode of ['zero', 'manhattan']) verify(map, mode);
    const distance = bfsDistance(map);
    if (distance !== null) assert.ok(gridHeuristic(0, goal, width, 'manhattan') <= distance);
  }
});

test('invalid grids, endpoints, walls and modes are rejected', () => {
  const map = astarPreset('open');
  for (const override of [{ width: 0 }, { height: 21 }, { start: -1 }, { goal: 70 },
    { walls: [map.start] }, { walls: [1.5] }, { mode: 'weighted' }, { walls: null }]) {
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
