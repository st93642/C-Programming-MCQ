/* ==========================================================================
   Lab D: Expression Trace & STL Complexity Lab
   (i) Step traces: 10 == 10 == 10, ++i vs i++, short-circuit && and ||, loop.
   (ii) STL container visualizer: vector, list, deque, map, unordered_map.
   ========================================================================== */
(function () {
  'use strict';

  var L = window.mcqLabs;
  if (!L) return;

  /* -------------------- Part (i): Expression Traces -------------------- */

  function buildTraces(shortX, shortFlag) {
    var safeDiv = shortX !== 0;
    var rhsTrue = safeDiv && (10 / shortX > 1);
    return {
      chained: {
        id: 'chained',
        label: '10 == 10 == 10',
        code: [
          'int r = (10 == 10 == 10);',
          '// == is left-associative:',
          '// ((10 == 10) == 10)'
        ],
        steps: [
          {
            line: 1,
            tokens: [{ t: '10 == 10', cls: 'is-focus' }, { t: '==' }, { t: '10' }],
            vars: [{ k: 'r', v: '?' }],
            desc: 'C and C++ do NOT chain equality like math. The == operator is left-associative, so it groups as (10 == 10) == 10.'
          },
          {
            line: 2,
            tokens: [{ t: '1', cls: 'is-result' }, { t: '==' }, { t: '10' }],
            vars: [{ k: 'lhs', v: '1 (true)', changed: true }, { k: 'r', v: '?' }],
            desc: 'Evaluate the left sub-expression (10 == 10): it is true, which has integer value 1.'
          },
          {
            line: 3,
            tokens: [{ t: '1 == 10', cls: 'is-focus' }, { t: '->' }, { t: '0', cls: 'is-result' }],
            vars: [{ k: 'r', v: '0 (false)', changed: true }],
            desc: 'Now evaluate 1 == 10: that is false (0)! To test three-way equality, write (a == b && b == c).'
          }
        ]
      },
      inc: {
        id: 'inc',
        label: '++i vs i++',
        code: [
          'int i = 5;',
          'int a = ++i; // prefix',
          'int b = i++; // postfix',
          '// final: i=7, a=6, b=6'
        ],
        steps: [
          {
            line: 1,
            tokens: [{ t: 'i = 5', cls: 'is-result' }],
            vars: [{ k: 'i', v: '5', changed: true }, { k: 'a', v: '?' }, { k: 'b', v: '?' }],
            desc: 'Initialize i to 5.'
          },
          {
            line: 2,
            tokens: [{ t: '++i', cls: 'is-focus' }, { t: 'inc first ->' }, { t: '6', cls: 'is-result' }],
            vars: [{ k: 'i', v: '6', changed: true }, { k: 'a', v: '6', changed: true }, { k: 'b', v: '?' }],
            desc: 'Prefix ++i increments i from 5 to 6 FIRST, then yields the updated value 6, which is assigned to a.'
          },
          {
            line: 3,
            tokens: [{ t: 'i++', cls: 'is-focus' }, { t: 'yield old 6', cls: 'is-result' }, { t: 'then i -> 7' }],
            vars: [{ k: 'i', v: '7', changed: true }, { k: 'a', v: '6' }, { k: 'b', v: '6', changed: true }],
            desc: 'Postfix i++ saves the old value (6) to yield for b, while incrementing i to 7. Both a and b end up 6, and i is 7.'
          },
          {
            line: 4,
            tokens: [{ t: 'i = 7' }, { t: 'a = 6', cls: 'is-result' }, { t: 'b = 6', cls: 'is-result' }],
            vars: [{ k: 'i', v: '7' }, { k: 'a', v: '6' }, { k: 'b', v: '6' }],
            desc: 'Done: prefix increments before returning; postfix returns the previous value and increments as a side effect.'
          }
        ]
      },
      short: {
        id: 'short',
        label: 'Short-circuit && and ||',
        code: [
          'int x = ' + shortX + ';',
          'bool ok = (x != 0) && (10 / x > 1);',
          'bool flag = ' + (shortFlag ? 'true' : 'false') + ';',
          'bool go = flag || expensive();'
        ],
        steps: [
          {
            line: 1,
            tokens: [{ t: 'x = ' + shortX, cls: 'is-focus' }],
            vars: [{ k: 'x', v: String(shortX), changed: true }, { k: 'ok', v: '?' }, { k: 'flag', v: String(Boolean(shortFlag)) }],
            desc: 'Set x = ' + shortX + '. Try toggling x between 0 and 5 above to watch short-circuiting change!'
          },
          {
            line: 2,
            tokens: safeDiv
              ? [{ t: 'x != 0 (true)', cls: 'is-result' }, { t: '&&' }, { t: '10 / 5 > 1 (' + rhsTrue + ')', cls: 'is-focus' }]
              : [{ t: 'x != 0 (false)', cls: 'is-result' }, { t: '&&' }, { t: '10 / x > 1 (SKIPPED)', cls: 'is-skip' }],
            vars: [{ k: 'x', v: String(shortX) }, { k: 'ok', v: String(rhsTrue), changed: true }, { k: 'flag', v: String(Boolean(shortFlag)) }],
            desc: safeDiv
              ? 'Left side (x != 0) is true, so && MUST evaluate (10 / x > 1) -> 2 > 1 -> true. No division by zero.'
              : 'Left side (x != 0) is false, so && short-circuits and NEVER evaluates (10 / x > 1), safely preventing division by zero!'
          },
          {
            line: 3,
            tokens: [{ t: 'flag = ' + Boolean(shortFlag), cls: 'is-focus' }],
            vars: [{ k: 'x', v: String(shortX) }, { k: 'ok', v: String(rhsTrue) }, { k: 'flag', v: String(Boolean(shortFlag)) }],
            desc: 'Now inspect logical OR (||) with flag = ' + Boolean(shortFlag) + '.'
          },
          {
            line: 4,
            tokens: shortFlag
              ? [{ t: 'flag (true)', cls: 'is-result' }, { t: '||' }, { t: 'expensive() (SKIPPED)', cls: 'is-skip' }]
              : [{ t: 'flag (false)', cls: 'is-focus' }, { t: '||' }, { t: 'expensive() (CALLED)', cls: 'is-result' }],
            vars: [{ k: 'go', v: shortFlag ? 'true (skipped RHS)' : 'depends on expensive()', changed: true }],
            desc: shortFlag
              ? 'Left side of || is true, so the whole expression is guaranteed true. expensive() is never called.'
              : 'Left side of || is false, so || MUST evaluate expensive() on the right-hand side.'
          }
        ]
      },
      loop: {
        id: 'loop',
        label: 'Loop Iteration Stepper',
        code: [
          'int sum = 0;',
          'for (int i = 0; i < 4; ++i) {',
          '  sum += i;',
          '}',
          '// returns sum = 6'
        ],
        steps: [
          { line: 1, tokens: [{ t: 'sum = 0', cls: 'is-result' }], vars: [{ k: 'sum', v: '0', changed: true }, { k: 'i', v: '-' }], desc: 'Initialize accumulator sum = 0 before entering the for-loop.' },
          { line: 2, tokens: [{ t: 'init: i = 0', cls: 'is-focus' }, { t: '0 < 4 (true)', cls: 'is-result' }], vars: [{ k: 'sum', v: '0' }, { k: 'i', v: '0', changed: true }], desc: 'Loop init sets i = 0. Condition 0 < 4 is true, so enter the body.' },
          { line: 3, tokens: [{ t: 'sum = 0 + 0', cls: 'is-focus' }, { t: '-> 0', cls: 'is-result' }], vars: [{ k: 'sum', v: '0', changed: true }, { k: 'i', v: '0' }], desc: 'Iteration 1 body: sum += 0 -> sum = 0.' },
          { line: 2, tokens: [{ t: '++i -> 1', cls: 'is-focus' }, { t: '1 < 4 (true)', cls: 'is-result' }], vars: [{ k: 'sum', v: '0' }, { k: 'i', v: '1', changed: true }], desc: 'Increment i to 1. Condition 1 < 4 is true.' },
          { line: 3, tokens: [{ t: 'sum = 0 + 1', cls: 'is-focus' }, { t: '-> 1', cls: 'is-result' }], vars: [{ k: 'sum', v: '1', changed: true }, { k: 'i', v: '1' }], desc: 'Iteration 2 body: sum += 1 -> sum = 1.' },
          { line: 2, tokens: [{ t: '++i -> 2', cls: 'is-focus' }, { t: '2 < 4 (true)', cls: 'is-result' }], vars: [{ k: 'sum', v: '1' }, { k: 'i', v: '2', changed: true }], desc: 'Increment i to 2. Condition 2 < 4 is true.' },
          { line: 3, tokens: [{ t: 'sum = 1 + 2', cls: 'is-focus' }, { t: '-> 3', cls: 'is-result' }], vars: [{ k: 'sum', v: '3', changed: true }, { k: 'i', v: '2' }], desc: 'Iteration 3 body: sum += 2 -> sum = 3.' },
          { line: 2, tokens: [{ t: '++i -> 3', cls: 'is-focus' }, { t: '3 < 4 (true)', cls: 'is-result' }], vars: [{ k: 'sum', v: '3' }, { k: 'i', v: '3', changed: true }], desc: 'Increment i to 3. Condition 3 < 4 is true.' },
          { line: 3, tokens: [{ t: 'sum = 3 + 3', cls: 'is-focus' }, { t: '-> 6', cls: 'is-result' }], vars: [{ k: 'sum', v: '6', changed: true }, { k: 'i', v: '3' }], desc: 'Iteration 4 body: sum += 3 -> sum = 6.' },
          { line: 2, tokens: [{ t: '++i -> 4', cls: 'is-focus' }, { t: '4 < 4 (false)', cls: 'is-skip' }], vars: [{ k: 'sum', v: '6' }, { k: 'i', v: '4', changed: true }], desc: 'Increment i to 4. Condition 4 < 4 is false, so exit loop.' },
          { line: 5, tokens: [{ t: 'loop done' }, { t: 'sum = 6', cls: 'is-result' }], vars: [{ k: 'sum', v: '6' }], desc: 'Loop finished after 4 iterations (0 + 1 + 2 + 3 = 6).' }
        ]
      }
    };
  }

  /* -------------------- Part (ii): STL Containers -------------------- */

  var CONTAINERS = {
    vector: {
      id: 'vector',
      name: 'std::vector<int>',
      layout: 'Contiguous array in heap memory',
      insertFront: 'O(n)',
      insertFrontNote: 'Shifts every existing element right by 1 slot.',
      randomAccess: 'O(1)',
      randomAccessNote: 'Direct pointer math: base + i * sizeof(int).',
      valueLookup: 'O(n)',
      valueLookupNote: 'std::find scans linearly from begin() to end().',
      associative: false
    },
    list: {
      id: 'list',
      name: 'std::list<int>',
      layout: 'Doubly-linked heap nodes (prev/next pointers)',
      insertFront: 'O(1)',
      insertFrontNote: 'Allocates one node and updates head pointers; no shifting.',
      randomAccess: 'O(n)',
      randomAccessNote: 'No operator[]. Must walk nodes one by one from head.',
      valueLookup: 'O(n)',
      valueLookupNote: 'std::find walks every node sequentially.',
      associative: false
    },
    deque: {
      id: 'deque',
      name: 'std::deque<int>',
      layout: 'Block map pointing to fixed-size contiguous chunks',
      insertFront: 'Amortized O(1)',
      insertFrontNote: 'Uses spare slot at front of first block (allocates new block when full).',
      randomAccess: 'O(1)',
      randomAccessNote: 'Two lookups: map[chunk] + offset inside chunk.',
      valueLookup: 'O(n)',
      valueLookupNote: 'std::find scans elements linearly across chunks.',
      associative: false
    },
    map: {
      id: 'map',
      name: 'std::map<int, char>',
      layout: 'Ordered balanced BST (typically red-black tree)',
      insertFront: 'N/A (keyed insert: O(log n))',
      insertFrontNote: 'Ordered by key; there is no insert-front operation.',
      randomAccess: 'N/A',
      randomAccessNote: 'No positional random access by integer index.',
      valueLookup: 'Key lookup: O(log n)',
      valueLookupNote: 'Follows left/right branches in balanced tree.',
      associative: true
    },
    unordered_map: {
      id: 'unordered_map',
      name: 'std::unordered_map<int, char>',
      layout: 'Hash table (bucket array with collision chains)',
      insertFront: 'N/A (keyed insert: avg O(1), worst O(n))',
      insertFrontNote: 'Placed by hash(key) % buckets; no insert-front operation.',
      randomAccess: 'N/A',
      randomAccessNote: 'No positional random access by integer index.',
      valueLookup: 'Key lookup: avg O(1), worst O(n)',
      valueLookupNote: 'Hashes key to jump to bucket, then scans chain.',
      associative: true
    }
  };

  var CONTAINER_ORDER = ['vector', 'list', 'deque', 'map', 'unordered_map'];

  function buildStlSvg(cid, data, hl) {
    var pal = L.svgPalette();
    var W = 620;
    var H = 220;
    var inner = '';

    if (cid === 'vector') {
      var arr = data.vector;
      var boxW = 68;
      var startX = 28;
      var y = 84;
      inner += '<text x="28" y="42" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + pal.ink + '">Contiguous block (addr = base + i * 4)</text>';
      for (var i = 0; i < arr.length; i++) {
        var bx = startX + i * (boxW + 6);
        var active = hl.indices && hl.indices.indexOf(i) !== -1;
        var hit = hl.hit === i;
        var fill = hit ? pal.badgeOnBg : (active ? pal.changedBg : pal.stackBg);
        var stroke = hit ? pal.badgeOnStroke : (active ? pal.changedBorder : pal.stackBorder);
        var ink = hit ? pal.badgeOnInk : pal.ink;
        inner +=
          '<rect x="' + bx + '" y="' + y + '" width="' + boxW + '" height="54" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (active || hit ? 2.5 : 1.6) + '"></rect>' +
          '<text x="' + (bx + boxW / 2) + '" y="' + (y + 33) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="15" font-weight="700" fill="' + ink + '">' + arr[i] + '</text>' +
          '<text x="' + (bx + boxW / 2) + '" y="' + (y + 72) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11" fill="' + pal.muted + '">[' + i + '] 0x' + (0x1000 + i * 4).toString(16) + '</text>';
      }
      if (hl.shifted) {
        inner += '<text x="28" y="185" font-family="Source Sans 3, system-ui, sans-serif" font-size="12.5" font-weight="700" fill="' + pal.arrowMain + '">All existing elements shifted right by 1 slot: O(n)</text>';
      }
    } else if (cid === 'list') {
      var list = data.list;
      var nw = 66;
      var gap = 24;
      var lx = 24;
      var ly = 86;
      inner += '<text x="24" y="42" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + pal.ink + '">Doubly-linked heap nodes (scattered addresses)</text>';
      inner += '<defs><marker id="lst-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + pal.arrowAlt + '"></path></marker></defs>';
      for (var li = 0; li < list.length; li++) {
        var nx = lx + li * (nw + gap);
        var act = hl.indices && hl.indices.indexOf(li) !== -1;
        var lhit = hl.hit === li;
        var nfill = lhit ? pal.badgeOnBg : (act ? pal.changedBg : pal.heapBg);
        var nstroke = lhit ? pal.badgeOnStroke : (act ? pal.changedBorder : pal.heapBorder);
        var nink = lhit ? pal.badgeOnInk : pal.ink;
        var addr = (0x4100 + ((li * 53) % 240)).toString(16);
        inner +=
          '<rect x="' + nx + '" y="' + ly + '" width="' + nw + '" height="52" rx="8" fill="' + nfill + '" stroke="' + nstroke + '" stroke-width="' + (act || lhit ? 2.5 : 1.6) + '"></rect>' +
          '<text x="' + (nx + nw / 2) + '" y="' + (ly + 32) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="15" font-weight="700" fill="' + nink + '">' + list[li] + '</text>' +
          '<text x="' + (nx + nw / 2) + '" y="' + (ly + 70) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="' + pal.muted + '">0x' + addr + '</text>';
        if (li < list.length - 1) {
          inner += '<line x1="' + (nx + nw + 2) + '" y1="' + (ly + 26) + '" x2="' + (nx + nw + gap - 2) + '" y2="' + (ly + 26) + '" stroke="' + pal.arrowAlt + '" stroke-width="2" marker-end="url(#lst-arr)" marker-start="url(#lst-arr)"></line>';
        }
      }
      inner += '<text x="24" y="185" font-family="Source Sans 3, system-ui, sans-serif" font-size="12" fill="' + pal.muted + '">head -&gt; node 0. Insert front relinks head in O(1); index/value access walks nodes in O(n).</text>';
    } else if (cid === 'deque') {
      H = 240;
      inner += '<text x="24" y="34" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + pal.ink + '">Block map (top) -> fixed-size chunks (bottom, 3 slots each)</text>';
      inner += '<defs><marker id="dq-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + pal.arrowMain + '"></path></marker></defs>';
      var blocks = data.deque;
      for (var bi = 0; bi < blocks.length; bi++) {
        var mapX = 96 + bi * 190;
        var chunkX = 34 + bi * 192;
        inner +=
          '<rect x="' + mapX + '" y="52" width="66" height="32" rx="6" fill="' + pal.stackBg + '" stroke="' + pal.stackBorder + '" stroke-width="1.6"></rect>' +
          '<text x="' + (mapX + 33) + '" y="73" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11.5" font-weight="700" fill="' + pal.stackText + '">map[' + bi + ']</text>' +
          '<line x1="' + (mapX + 33) + '" y1="84" x2="' + (chunkX + 84) + '" y2="124" stroke="' + pal.arrowMain + '" stroke-width="1.8" marker-end="url(#dq-arr)"></line>';
        for (var si = 0; si < 3; si++) {
          var v = blocks[bi][si];
          var sx = chunkX + si * 56;
          var flatKey = bi + ':' + si;
          var isHl = hl.slots && hl.slots.indexOf(flatKey) !== -1;
          var isHit = hl.hitSlot === flatKey;
          var sfill = isHit ? pal.badgeOnBg : (isHl ? pal.changedBg : (v === null ? pal.cardBg : pal.heapBg));
          var sstroke = isHit ? pal.badgeOnStroke : (isHl ? pal.changedBorder : (v === null ? pal.cardBorder : pal.heapBorder));
          var sink = isHit ? pal.badgeOnInk : (v === null ? pal.muted : pal.ink);
          inner +=
            '<rect x="' + sx + '" y="128" width="52" height="50" rx="5" fill="' + sfill + '" stroke="' + sstroke + '" stroke-width="' + (isHl || isHit ? 2.4 : 1.5) + '"' + (v === null ? ' stroke-dasharray="4,3"' : '') + '></rect>' +
            '<text x="' + (sx + 26) + '" y="159" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13.5" font-weight="700" fill="' + sink + '">' + (v === null ? 'free' : v) + '</text>';
        }
      }
      inner += '<text x="24" y="210" font-family="Source Sans 3, system-ui, sans-serif" font-size="12" fill="' + pal.muted + '">Front spare slots allow O(1) push_front without shifting; map math gives O(1) d[i].</text>';
    } else if (cid === 'map') {
      H = 294;
      var nodes = data.mapNodes;
      inner += '<text x="24" y="30" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + pal.ink + '">Red-black tree (ordered by key, O(log n) insert &amp; lookup)</text>';
      for (var ei = 0; ei < nodes.length; ei++) {
        var nd = nodes[ei];
        if (nd.parent !== null) {
          var par = nodes[nd.parent];
          inner += '<line x1="' + par.x + '" y1="' + par.y + '" x2="' + nd.x + '" y2="' + nd.y + '" stroke="' + pal.wireOff + '" stroke-width="2"></line>';
        }
      }
      for (var ni = 0; ni < nodes.length; ni++) {
        var n = nodes[ni];
        var isV = hl.keys && hl.keys.indexOf(n.key) !== -1;
        var isH = hl.hitKey === n.key;
        var fillN = isH ? pal.badgeOnBg : (n.color === 'R' ? pal.nodeRedBg : pal.nodeBlackBg);
        var strokeN = isH ? pal.badgeOnStroke : (isV ? pal.changedBorder : (n.color === 'R' ? pal.nodeRedStroke : pal.nodeBlackStroke));
        var txtN = isH ? pal.badgeOnInk : (n.color === 'R' ? pal.badgeOnInk : '#e6ecf2');
        inner +=
          '<g>' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="21" fill="' + fillN + '" stroke="' + strokeN + '" stroke-width="' + (isV || isH ? 3.2 : 2) + '"></circle>' +
            '<text x="' + n.x + '" y="' + (n.y + 5) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + txtN + '">' + n.key + '</text>' +
          '</g>';
      }
      inner += '<text x="24" y="278" font-family="Source Sans 3, system-ui, sans-serif" font-size="12" fill="' + pal.muted + '">No insert-front and no positional index operator[]. Keys stay sorted (in-order traversal).</text>';
    } else if (cid === 'unordered_map') {
      H = 250;
      var buckets = data.buckets;
      inner += '<text x="24" y="30" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12.5" font-weight="700" fill="' + pal.ink + '">Hash table: bucket = key % 5 (avg O(1), worst O(n) on collisions)</text>';
      for (var bk = 0; bk < buckets.length; bk++) {
        var by = 52 + bk * 36;
        var bh = hl.bucket === bk;
        inner +=
          '<rect x="34" y="' + by + '" width="88" height="28" rx="5" fill="' + (bh ? pal.changedBg : pal.stackBg) + '" stroke="' + (bh ? pal.changedBorder : pal.stackBorder) + '" stroke-width="' + (bh ? 2.4 : 1.5) + '"></rect>' +
          '<text x="78" y="' + (by + 19) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11.5" font-weight="700" fill="' + pal.stackText + '">bucket ' + bk + '</text>';
        var chain = buckets[bk];
        for (var ci = 0; ci < chain.length; ci++) {
          var cx = 152 + ci * 104;
          var chHit = hl.hitKey === chain[ci];
          inner +=
            '<line x1="' + (ci === 0 ? 122 : cx - 30) + '" y1="' + (by + 14) + '" x2="' + cx + '" y2="' + (by + 14) + '" stroke="' + pal.arrowAlt + '" stroke-width="1.8"></line>' +
            '<rect x="' + cx + '" y="' + by + '" width="74" height="28" rx="5" fill="' + (chHit ? pal.badgeOnBg : pal.heapBg) + '" stroke="' + (chHit ? pal.badgeOnStroke : pal.heapBorder) + '" stroke-width="' + (chHit ? 2.4 : 1.5) + '"></rect>' +
            '<text x="' + (cx + 37) + '" y="' + (by + 19) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11.5" font-weight="700" fill="' + (chHit ? pal.badgeOnInk : pal.ink) + '">k=' + chain[ci] + '</text>';
        }
        if (chain.length === 0) {
          inner += '<text x="148" y="' + (by + 19) + '" font-family="JetBrains Mono, ui-monospace, monospace" font-size="11" fill="' + pal.muted + '">(empty)</text>';
        }
      }
      inner += '<text x="24" y="238" font-family="Source Sans 3, system-ui, sans-serif" font-size="12" fill="' + pal.muted + '">No insert-front and no positional index operator[]. Notice keys 12 and 22 collide in bucket 2.</text>';
    }

    return (
      '<svg class="lab-canvas lab-svg-stl" viewBox="0 0 ' + W + ' ' + H + '" role="img" ' +
      'aria-label="Memory layout diagram for ' + L.esc(CONTAINERS[cid].name) + '">' +
        L.svgGridDefs('stl-grid-' + cid, pal) +
        '<rect width="' + W + '" height="' + H + '" rx="10" fill="' + pal.canvasBg + '"></rect>' +
        '<rect width="' + W + '" height="' + H + '" rx="10" fill="url(#stl-grid-' + cid + ')"></rect>' +
        inner +
      '</svg>'
    );
  }

  function initialStlData() {
    return {
      vector: [10, 20, 30, 40, 50],
      list: [10, 20, 30, 40],
      deque: [
        [null, 10, 20],
        [30, 40, 50]
      ],
      mapNodes: [
        { key: 30, color: 'B', x: 310, y: 74, parent: null },
        { key: 15, color: 'R', x: 185, y: 138, parent: 0 },
        { key: 45, color: 'B', x: 435, y: 138, parent: 0 },
        { key: 10, color: 'B', x: 120, y: 202, parent: 1 },
        { key: 22, color: 'B', x: 250, y: 202, parent: 1 },
        { key: 50, color: 'R', x: 500, y: 202, parent: 2 }
      ],
      buckets: [
        [10],
        [11],
        [12, 22],
        [],
        [14]
      ]
    };
  }

  function mount(root) {
    var state = {
      mode: 'expr', // 'expr' | 'stl'
      traceId: 'chained',
      shortX: 0,
      shortFlag: 1,
      stepIdx: 0,
      playing: false,
      timer: null,
      containerId: 'vector',
      stlData: initialStlData(),
      stlHl: {},
      stlMsg: 'Pick a container and run an operation to see how layout governs Big-O complexity.',
      nextVal: 5
    };

    function stopPlay() {
      state.playing = false;
      if (state.timer !== null) {
        window.clearTimeout(state.timer);
        state.timer = null;
      }
    }

    function scheduleNext() {
      if (!state.playing || state.mode !== 'expr') return;
      var tr = buildTraces(state.shortX, state.shortFlag)[state.traceId];
      if (state.stepIdx >= tr.steps.length - 1) {
        stopPlay();
        render();
        return;
      }
      state.timer = window.setTimeout(function () {
        state.stepIdx = Math.min(state.stepIdx + 1, tr.steps.length - 1);
        render();
        scheduleNext();
      }, 1250);
    }

    function renderExprPart() {
      var traces = buildTraces(state.shortX, state.shortFlag);
      var tr = traces[state.traceId];
      var total = tr.steps.length;
      if (state.stepIdx >= total) state.stepIdx = total - 1;
      var step = tr.steps[state.stepIdx];
      var pct = total > 1 ? Math.round((state.stepIdx / (total - 1)) * 100) : 100;

      var ids = ['chained', 'inc', 'short', 'loop'];
      var presetHtml = ids.map(function (id) {
        return '<button type="button" class="lab-chip" data-tr-preset="' + id + '" aria-pressed="' + (state.traceId === id ? 'true' : 'false') + '">' + L.esc(traces[id].label) + '</button>';
      }).join('');

      var shortControls = '';
      if (state.traceId === 'short') {
        shortControls =
          '<div class="lab-preset-row" role="group" aria-label="Short-circuit inputs">' +
            '<button type="button" class="lab-chip" data-tr-toggle="x" aria-pressed="' + (state.shortX !== 0 ? 'true' : 'false') + '">x = ' + state.shortX + (state.shortX === 0 ? ' (div zero guarded)' : ' (safe divide)') + '</button>' +
            '<button type="button" class="lab-chip" data-tr-toggle="flag" aria-pressed="' + (state.shortFlag ? 'true' : 'false') + '">flag = ' + (state.shortFlag ? 'true' : 'false') + '</button>' +
          '</div>';
      }

      var tokHtml = step.tokens.map(function (tk) {
        return '<span class="expr-token' + (tk.cls ? ' ' + tk.cls : '') + '">' + L.esc(tk.t) + '</span>';
      }).join('');

      var varHtml = step.vars.map(function (vr) {
        return '<span class="var-pill' + (vr.changed ? ' is-changed' : '') + '"><strong>' + L.esc(vr.k) + '</strong> = ' + L.esc(vr.v) + '</span>';
      }).join('');

      var rows = tr.steps.map(function (st, idx) {
        return (
          '<tr class="' + (idx === state.stepIdx ? 'is-active' : '') + '" data-tr-jump="' + idx + '">' +
            '<td><button type="button" class="trace-jump-btn' + (idx === state.stepIdx ? ' is-active' : '') + '" data-tr-jump="' + idx + '"' + (idx === state.stepIdx ? ' aria-current="step"' : '') + '>' + (idx + 1) + '</button></td>' +
            '<td>' + L.esc(st.desc) + '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<div class="lab-preset-row" role="group" aria-label="Expression trace presets">' + presetHtml + '</div>' +
        shortControls +
        '<div class="lab-step-bar" role="group" aria-label="Trace playback controls">' +
          '<button type="button" class="btn btn-secondary" data-tr-action="prev"' + (state.stepIdx === 0 ? ' disabled' : '') + '>Prev</button>' +
          '<button type="button" class="btn btn-primary" data-tr-action="play">' + (state.playing ? 'Pause' : 'Play') + '</button>' +
          '<button type="button" class="btn btn-secondary" data-tr-action="next"' + (state.stepIdx >= total - 1 ? ' disabled' : '') + '>Next</button>' +
          '<button type="button" class="btn btn-ghost" data-tr-action="reset">Reset</button>' +
          '<span class="lab-step-counter">Step ' + (state.stepIdx + 1) + ' / ' + total + '</span>' +
        '</div>' +
        '<div class="progress-track" aria-hidden="true"><span class="progress-fill' + (state.playing ? ' is-animated' : '') + '" style="width:' + pct + '%"></span></div>' +
        '<div class="lab-status is-ok" role="status" aria-live="' + (state.playing ? 'off' : 'polite') + '"><strong>Step ' + (state.stepIdx + 1) + ': </strong>' + L.esc(step.desc) + '</div>' +
        '<div class="lab-split">' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Code Listing</h3>' +
            L.renderCodeListing(tr.code, step.line, false) +
          '</div>' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Active Sub-expression</h3>' +
            '<div class="expr-eval-box">' + tokHtml + '</div>' +
            '<h3 class="lab-subcard-title" style="margin-top:0.85rem">Variables</h3>' +
            '<div class="var-pills">' + varHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="Expression step trace table"><table class="trace-table"><thead><tr><th>Step</th><th>Evaluation</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderStlPart() {
      var c = CONTAINERS[state.containerId];
      var picker = CONTAINER_ORDER.map(function (cid) {
        return '<button type="button" class="lab-chip" data-stl-select="' + cid + '" aria-pressed="' + (state.containerId === cid ? 'true' : 'false') + '"><code>' + L.esc(CONTAINERS[cid].name.replace(/<.*>/, '')) + '</code></button>';
      }).join('');

      var opsHtml = '';
      if (c.associative) {
        opsHtml =
          '<button type="button" class="btn btn-primary" data-stl-op="keyInsert">Keyed Insert (' + (c.id === 'map' ? 'O(log n)' : 'avg O(1)') + ')</button>' +
          '<button type="button" class="btn btn-secondary" data-stl-op="keyLookup">Keyed Lookup: find()</button>' +
          '<button type="button" class="btn btn-ghost" data-stl-op="reset">Reset</button>';
      } else {
        opsHtml =
          '<button type="button" class="btn btn-primary" data-stl-op="insertFront">Insert Front (' + L.esc(c.insertFront) + ')</button>' +
          '<button type="button" class="btn btn-secondary" data-stl-op="randomAccess">Access [index 2] (' + L.esc(c.randomAccess) + ')</button>' +
          '<button type="button" class="btn btn-secondary" data-stl-op="findValue">std::find(40) (' + L.esc(c.valueLookup) + ')</button>' +
          '<button type="button" class="btn btn-ghost" data-stl-op="reset">Reset</button>';
      }

      var compareRows = CONTAINER_ORDER.map(function (cid) {
        var cc = CONTAINERS[cid];
        return (
          '<tr class="' + (cid === state.containerId ? 'is-active' : '') + '">' +
            '<td><code>' + L.esc(cc.name) + '</code></td>' +
            '<td>' + L.esc(cc.insertFront) + '</td>' +
            '<td>' + L.esc(cc.randomAccess) + '</td>' +
            '<td>' + L.esc(cc.valueLookup) + '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<div class="lab-preset-row" role="group" aria-label="STL containers">' + picker + '</div>' +
        '<p class="stl-meta-note"><strong>Layout:</strong> ' + L.esc(c.layout) + (c.associative ? ' (No insert front in associative containers: insertion is positioned by key.)' : '') + '</p>' +
        '<div class="complexity-grid">' +
          '<div class="complexity-tile"><span class="complexity-tile-label">' + (c.associative ? 'Keyed Insert' : 'Insert Front') + '</span><span class="complexity-tile-val">' + L.esc(c.insertFront) + '</span><span class="complexity-tile-note">' + L.esc(c.insertFrontNote) + '</span></div>' +
          '<div class="complexity-tile"><span class="complexity-tile-label">Random Access [i]</span><span class="complexity-tile-val">' + L.esc(c.randomAccess) + '</span><span class="complexity-tile-note">' + L.esc(c.randomAccessNote) + '</span></div>' +
          '<div class="complexity-tile"><span class="complexity-tile-label">' + (c.associative ? 'Key Lookup find()' : 'Value Lookup std::find') + '</span><span class="complexity-tile-val">' + L.esc(c.valueLookup) + '</span><span class="complexity-tile-note">' + L.esc(c.valueLookupNote) + '</span></div>' +
        '</div>' +
        '<div class="lab-step-bar" role="group" aria-label="Container operations">' + opsHtml + '</div>' +
        '<div class="lab-status is-ok" role="status" aria-live="polite"><strong>Action: </strong>' + L.esc(state.stlMsg) + '</div>' +
        '<div class="lab-scroll" tabindex="0" role="region" aria-label="Scrollable STL container layout diagram">' +
          buildStlSvg(state.containerId, state.stlData, state.stlHl) +
        '</div>' +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="STL container complexity comparison table">' +
          '<table>' +
            '<thead><tr><th>Container</th><th>Insert Front</th><th>Random Access</th><th>Lookup</th></tr></thead>' +
            '<tbody>' + compareRows + '</tbody>' +
          '</table>' +
        '</div>'
      );
    }

    function runStlOp(op) {
      var cid = state.containerId;
      var d = state.stlData;
      if (op === 'reset') {
        state.stlData = initialStlData();
        state.stlHl = {};
        state.nextVal = 5;
        state.stlMsg = 'Container reset to initial sample data.';
        render();
        return;
      }

      if (cid === 'vector') {
        if (op === 'insertFront') {
          if (d.vector.length >= 7) d.vector.pop();
          var shifted = d.vector.length;
          d.vector.unshift(state.nextVal);
          state.nextVal = Math.max(1, state.nextVal - 1);
          var idxs = [];
          for (var i = 0; i < d.vector.length; i++) idxs.push(i);
          state.stlHl = { indices: idxs, hit: 0, shifted: true };
          state.stlMsg = 'vector::insert(begin(), ' + d.vector[0] + ') shifted ' + shifted + ' element(s) right. Complexity: O(n).';
        } else if (op === 'randomAccess') {
          state.stlHl = { hit: 2 };
          state.stlMsg = 'vector[2] jumps directly to base + 2 * sizeof(int) -> ' + d.vector[2] + '. Complexity: O(1).';
        } else if (op === 'findValue') {
          var fi = d.vector.indexOf(40);
          var scanned = [];
          var end = fi === -1 ? d.vector.length : fi + 1;
          for (var k = 0; k < end; k++) scanned.push(k);
          state.stlHl = { indices: scanned, hit: fi };
          state.stlMsg = 'std::find(begin, end, 40) inspected ' + scanned.length + ' element(s)' + (fi !== -1 ? ' and found 40 at index ' + fi : '') + '. Complexity: O(n).';
        }
      } else if (cid === 'list') {
        if (op === 'insertFront') {
          if (d.list.length >= 6) d.list.pop();
          d.list.unshift(state.nextVal);
          state.nextVal = Math.max(1, state.nextVal - 1);
          state.stlHl = { hit: 0 };
          state.stlMsg = 'list::push_front(' + d.list[0] + ') allocated 1 node and relinked head pointer. No shifts! Complexity: O(1).';
        } else if (op === 'randomAccess') {
          state.stlHl = { indices: [0, 1, 2], hit: 2 };
          state.stlMsg = 'std::list has no operator[]. Reaching index 2 walked 3 nodes from head -> ' + d.list[2] + '. Complexity: O(n).';
        } else if (op === 'findValue') {
          var lfi = d.list.indexOf(40);
          var lscan = [];
          var lend = lfi === -1 ? d.list.length : lfi + 1;
          for (var m = 0; m < lend; m++) lscan.push(m);
          state.stlHl = { indices: lscan, hit: lfi };
          state.stlMsg = 'std::find(40) traversed ' + lscan.length + ' linked nodes. Complexity: O(n).';
        }
      } else if (cid === 'deque') {
        if (op === 'insertFront') {
          if (d.deque[0][0] === null) {
            d.deque[0][0] = state.nextVal;
            state.stlHl = { hitSlot: '0:0' };
            state.stlMsg = 'deque::push_front(' + state.nextVal + ') wrote directly into the spare front slot of block 0! Amortized O(1).';
          } else {
            d.deque[0][0] = state.nextVal;
            state.stlHl = { hitSlot: '0:0', slots: ['0:0'] };
            state.stlMsg = 'Front slot already occupied; in a full deque a new block is allocated and linked in map[]. Amortized O(1).';
          }
          state.nextVal = Math.max(1, state.nextVal - 1);
        } else if (op === 'randomAccess') {
          state.stlHl = { hitSlot: '1:0' };
          state.stlMsg = 'deque[2] uses map[chunk] + offset to jump straight to value ' + d.deque[1][0] + '. Complexity: O(1).';
        } else if (op === 'findValue') {
          state.stlHl = { slots: ['0:1', '0:2', '1:0', '1:1'], hitSlot: '1:1' };
          state.stlMsg = 'std::find(40) scanned linearly across chunks to find 40 in block 1, slot 1. Complexity: O(n).';
        }
      } else if (cid === 'map') {
        if (op === 'keyInsert') {
          var exists = d.mapNodes.some(function (n) { return n.key === 18; });
          if (!exists) {
            d.mapNodes.push({ key: 18, color: 'R', x: 222, y: 232, parent: 4 });
            state.stlHl = { keys: [30, 15, 22], hitKey: 18 };
            state.stlMsg = 'map.insert({18, \'x\'}) walked root 30 -> 15 -> 22 -> left child 18 (3 comparisons). No insert-front exists. Complexity: O(log n).';
          } else {
            state.stlHl = { keys: [30, 15, 22], hitKey: 18 };
            state.stlMsg = 'Key 18 is already in the balanced tree; found along path 30 -> 15 -> 22 -> 18. Complexity: O(log n).';
          }
        } else if (op === 'keyLookup') {
          state.stlHl = { keys: [30, 15, 22], hitKey: 22 };
          state.stlMsg = 'map.find(22) followed 30 -> left (15) -> right (22). Complexity: O(log n).';
        }
      } else if (cid === 'unordered_map') {
        if (op === 'keyInsert') {
          var has27 = d.buckets[2].indexOf(27) !== -1;
          if (!has27) d.buckets[2].push(27);
          state.stlHl = { bucket: 2, hitKey: 27 };
          state.stlMsg = 'unordered_map.insert({27, \'z\'}) hashed 27 % 5 = bucket 2 (colliding with 12 and 22). Average O(1), worst O(n) with heavy collisions. No insert-front exists.';
        } else if (op === 'keyLookup') {
          state.stlHl = { bucket: 2, hitKey: 22 };
          state.stlMsg = 'unordered_map.find(22) jumped to bucket 2 (22 % 5 = 2), then scanned the collision chain (12 -> 22). Average O(1), worst O(n).';
        }
      }
      render();
    }

    function render() {
      L.renderLabContent(root,
        '<div class="lab-panel-head">' +
          '<div>' +
            '<span class="kicker">Lab D</span>' +
            '<h2>Expression Trace &amp; STL Complexity Lab</h2>' +
          '</div>' +
          '<div class="segmented" role="group" aria-label="Lab D mode">' +
            '<button type="button" data-d-mode="expr" aria-pressed="' + (state.mode === 'expr' ? 'true' : 'false') + '">Expression Traces</button>' +
            '<button type="button" data-d-mode="stl" aria-pressed="' + (state.mode === 'stl' ? 'true' : 'false') + '">STL Complexity</button>' +
          '</div>' +
        '</div>' +
        '<p class="lab-guide"><strong>What to do:</strong> switch between <b>Expression Traces</b> (evaluation order, increments, short-circuiting, loops) and <b>STL Complexity</b> (contiguous vs node/block/tree/hash-bucket layouts and exact Big-O costs).</p>' +
        (state.mode === 'expr' ? renderExprPart() : renderStlPart()));
    }

    root.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var modeBtn = target.closest('[data-d-mode]');
      if (modeBtn) {
        stopPlay();
        state.mode = modeBtn.getAttribute('data-d-mode');
        render();
        return;
      }

      var preset = target.closest('[data-tr-preset]');
      if (preset) {
        stopPlay();
        state.traceId = preset.getAttribute('data-tr-preset');
        state.stepIdx = 0;
        render();
        return;
      }

      var tog = target.closest('[data-tr-toggle]');
      if (tog) {
        stopPlay();
        var which = tog.getAttribute('data-tr-toggle');
        if (which === 'x') state.shortX = state.shortX === 0 ? 5 : 0;
        if (which === 'flag') state.shortFlag = state.shortFlag ? 0 : 1;
        render();
        return;
      }

      var act = target.closest('[data-tr-action]');
      if (act) {
        var action = act.getAttribute('data-tr-action');
        var total = buildTraces(state.shortX, state.shortFlag)[state.traceId].steps.length;
        if (action === 'prev') { stopPlay(); state.stepIdx = Math.max(0, state.stepIdx - 1); render(); }
        else if (action === 'next') { stopPlay(); state.stepIdx = Math.min(total - 1, state.stepIdx + 1); render(); }
        else if (action === 'reset') { stopPlay(); state.stepIdx = 0; render(); }
        else if (action === 'play') {
          if (state.playing) { stopPlay(); render(); }
          else {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { L.showMotionNotice(act); return; }
            if (state.stepIdx >= total - 1) state.stepIdx = 0;
            state.playing = true; render(); scheduleNext();
          }
        }
        return;
      }

      var jump = target.closest('[data-tr-jump]');
      if (jump) {
        stopPlay();
        state.stepIdx = parseInt(jump.getAttribute('data-tr-jump'), 10) || 0;
        render();
        return;
      }

      var stlSel = target.closest('[data-stl-select]');
      if (stlSel) {
        state.containerId = stlSel.getAttribute('data-stl-select');
        state.stlHl = {};
        state.stlMsg = 'Viewing ' + CONTAINERS[state.containerId].name + ': ' + CONTAINERS[state.containerId].layout + '.';
        render();
        return;
      }

      var stlOp = target.closest('[data-stl-op]');
      if (stlOp) {
        runStlOp(stlOp.getAttribute('data-stl-op'));
      }
    });

    document.addEventListener('mcq:labs-theme', function () {
      render();
    });

    document.addEventListener('mcq:lab-change', function (ev) {
      if (ev.detail && ev.detail.lab !== 'trace' && state.playing) {
        stopPlay();
        render();
      }
    });
    function stopForMotion() {
      if (state.playing) { stopPlay(); render(); }
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopForMotion(); });
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', stopForMotion);

    render();
  }

  L.register('trace', mount);
})();
