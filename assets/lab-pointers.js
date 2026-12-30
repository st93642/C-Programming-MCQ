/* ==========================================================================
   Lab A: Pointer & Memory Visualizer
   Stack & heap cells, hex addresses, animated SVG arrows, sizeof(int) steps,
   code line highlight, Play/Pause/Prev/Next/Reset, 4 presets including UB.
   ========================================================================== */
(function () {
  'use strict';

  var L = window.mcqLabs;
  if (!L) return;

  var PRESETS = {
    basics: {
      id: 'basics',
      label: 'Pointer Basics',
      subtitle: 'Address-of (&x), dereference (*p), and indirect write.',
      code: [
        'int x = 42;',
        'int* p = &x;',
        'int y = *p;',
        '*p = 99;',
        '// x is now 99; y is still 42'
      ],
      steps: [
        {
          line: 1,
          label: 'Allocate x',
          desc: 'Stack variable x is created at 0x7ff0 with value 42 (sizeof(int) = 4 bytes).',
          cells: [
            { id: 'x', region: 'stack', frame: 'main', name: 'x', type: 'int', addr: '0x7ff0', value: '42', changed: true }
          ],
          arrows: []
        },
        {
          line: 2,
          label: 'p = &x',
          desc: 'Pointer p stores the address of x (0x7ff0). Its arrow now points to cell x.',
          cells: [
            { id: 'x', region: 'stack', frame: 'main', name: 'x', type: 'int', addr: '0x7ff0', value: '42' },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff8', value: '0x7ff0', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'x', label: 'p -> x', kind: 'main' }
          ]
        },
        {
          line: 3,
          label: 'y = *p',
          desc: 'Dereferencing *p reads the int stored at 0x7ff0 (42) and copies it into y.',
          cells: [
            { id: 'x', region: 'stack', frame: 'main', name: 'x', type: 'int', addr: '0x7ff0', value: '42', read: true },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff8', value: '0x7ff0' },
            { id: 'y', region: 'stack', frame: 'main', name: 'y', type: 'int', addr: '0x8000', value: '42', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'x', label: '*p == 42', kind: 'ok' }
          ]
        },
        {
          line: 4,
          label: '*p = 99',
          desc: 'Writing through *p modifies the memory at 0x7ff0 directly. x becomes 99, while y keeps its copied value 42.',
          cells: [
            { id: 'x', region: 'stack', frame: 'main', name: 'x', type: 'int', addr: '0x7ff0', value: '99', changed: true },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff8', value: '0x7ff0' },
            { id: 'y', region: 'stack', frame: 'main', name: 'y', type: 'int', addr: '0x8000', value: '42' }
          ],
          arrows: [
            { from: 'p', to: 'x', label: 'writes 99', kind: 'main' }
          ]
        },
        {
          line: 5,
          label: 'Done',
          desc: 'Summary: x is 99 because p aliased &x. y is 42 because y received a copy of the value at line 3.',
          cells: [
            { id: 'x', region: 'stack', frame: 'main', name: 'x', type: 'int', addr: '0x7ff0', value: '99' },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff8', value: '0x7ff0' },
            { id: 'y', region: 'stack', frame: 'main', name: 'y', type: 'int', addr: '0x8000', value: '42' }
          ],
          arrows: [
            { from: 'p', to: 'x', label: 'p -> x', kind: 'main' }
          ]
        }
      ]
    },
    swap: {
      id: 'swap',
      label: 'Swap: Pointer vs Value',
      subtitle: 'Why swapVal leaves caller variables untouched while swapPtr swaps them.',
      code: [
        'int a = 3, b = 7;',
        'swapVal(a, b);   // copies',
        '  // inside: x=7, y=3 (discarded)',
        'swapPtr(&a, &b); // addresses',
        '  // *px = 7, *py = 3',
        '// main: a is 7, b is 3'
      ],
      steps: [
        {
          line: 1,
          label: 'Init a, b',
          desc: 'main() places a = 3 at 0x7ff0 and b = 7 at 0x7ff4.',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '3', changed: true },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '7', changed: true }
          ],
          arrows: []
        },
        {
          line: 2,
          label: 'Call swapVal',
          desc: 'swapVal(a, b) creates local copies x = 3 and y = 7 in a separate stack frame.',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '3' },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '7' },
            { id: 'x', region: 'stack', frame: 'swapVal', name: 'x (copy)', type: 'int', addr: '0x7fb0', value: '3', changed: true },
            { id: 'y', region: 'stack', frame: 'swapVal', name: 'y (copy)', type: 'int', addr: '0x7fb4', value: '7', changed: true }
          ],
          arrows: []
        },
        {
          line: 3,
          label: 'Swap copies',
          desc: 'Local copies x and y swap to 7 and 3, then swapVal returns and its frame is popped. main: a=3, b=7 unchanged.',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '3' },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '7' },
            { id: 'x', region: 'stack', frame: 'swapVal', name: 'x (copy)', type: 'int', addr: '0x7fb0', value: '7', changed: true },
            { id: 'y', region: 'stack', frame: 'swapVal', name: 'y (copy)', type: 'int', addr: '0x7fb4', value: '3', changed: true }
          ],
          arrows: []
        },
        {
          line: 4,
          label: 'Call swapPtr',
          desc: 'swapPtr(&a, &b) receives addresses: px = 0x7ff0 (points to a) and py = 0x7ff4 (points to b).',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '3' },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '7' },
            { id: 'px', region: 'stack', frame: 'swapPtr', name: 'px', type: 'int*', addr: '0x7fa0', value: '0x7ff0', changed: true },
            { id: 'py', region: 'stack', frame: 'swapPtr', name: 'py', type: 'int*', addr: '0x7fa8', value: '0x7ff4', changed: true }
          ],
          arrows: [
            { from: 'px', to: 'a', label: '&a', kind: 'main' },
            { from: 'py', to: 'b', label: '&b', kind: 'alt' }
          ]
        },
        {
          line: 5,
          label: 'Swap via *px, *py',
          desc: 'temp = *px (3); *px = *py (7); *py = temp (3). Writes go straight into main() stack cells.',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '7', changed: true },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '3', changed: true },
            { id: 'px', region: 'stack', frame: 'swapPtr', name: 'px', type: 'int*', addr: '0x7fa0', value: '0x7ff0' },
            { id: 'py', region: 'stack', frame: 'swapPtr', name: 'py', type: 'int*', addr: '0x7fa8', value: '0x7ff4' }
          ],
          arrows: [
            { from: 'px', to: 'a', label: '*px = 7', kind: 'ok' },
            { from: 'py', to: 'b', label: '*py = 3', kind: 'ok' }
          ]
        },
        {
          line: 6,
          label: 'After return',
          desc: 'swapPtr returns and its frame is popped. main now holds a = 7 and b = 3.',
          cells: [
            { id: 'a', region: 'stack', frame: 'main', name: 'a', type: 'int', addr: '0x7ff0', value: '7' },
            { id: 'b', region: 'stack', frame: 'main', name: 'b', type: 'int', addr: '0x7ff4', value: '3' }
          ],
          arrows: []
        }
      ]
    },
    array: {
      id: 'array',
      label: 'Array Decay & Arithmetic',
      subtitle: 'p + 1 advances by sizeof(int) = 4 bytes, not 1 byte.',
      code: [
        'int arr[4] = {10, 20, 30, 40};',
        'int* p = arr;      // &arr[0]',
        'p = p + 1;         // +sizeof(int)',
        '*(p + 2) = 99;     // arr[3]'
      ],
      steps: [
        {
          line: 1,
          label: 'Init arr[4]',
          desc: 'Contiguous 16-byte block on the stack: arr[0] at 0x7ff0 through arr[3] at 0x7ffc (each int is 4 bytes).',
          cells: [
            { id: 'a0', region: 'stack', frame: 'arr', name: 'arr[0]', type: 'int', addr: '0x7ff0', value: '10', changed: true },
            { id: 'a1', region: 'stack', frame: 'arr', name: 'arr[1]', type: 'int', addr: '0x7ff4', value: '20', changed: true },
            { id: 'a2', region: 'stack', frame: 'arr', name: 'arr[2]', type: 'int', addr: '0x7ff8', value: '30', changed: true },
            { id: 'a3', region: 'stack', frame: 'arr', name: 'arr[3]', type: 'int', addr: '0x7ffc', value: '40', changed: true }
          ],
          arrows: []
        },
        {
          line: 2,
          label: 'p = arr (decay)',
          desc: 'Array expression arr decays to &arr[0] (0x7ff0). p points to the first element.',
          cells: [
            { id: 'a0', region: 'stack', frame: 'arr', name: 'arr[0]', type: 'int', addr: '0x7ff0', value: '10' },
            { id: 'a1', region: 'stack', frame: 'arr', name: 'arr[1]', type: 'int', addr: '0x7ff4', value: '20' },
            { id: 'a2', region: 'stack', frame: 'arr', name: 'arr[2]', type: 'int', addr: '0x7ff8', value: '30' },
            { id: 'a3', region: 'stack', frame: 'arr', name: 'arr[3]', type: 'int', addr: '0x7ffc', value: '40' },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x8010', value: '0x7ff0', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'a0', label: '&arr[0]', kind: 'main' }
          ]
        },
        {
          line: 3,
          label: 'p = p + 1',
          desc: 'Pointer arithmetic scales by sizeof(int) = 4. 0x7ff0 + 1 * 4 = 0x7ff4, so p now points to arr[1] (20).',
          cells: [
            { id: 'a0', region: 'stack', frame: 'arr', name: 'arr[0]', type: 'int', addr: '0x7ff0', value: '10' },
            { id: 'a1', region: 'stack', frame: 'arr', name: 'arr[1]', type: 'int', addr: '0x7ff4', value: '20', read: true },
            { id: 'a2', region: 'stack', frame: 'arr', name: 'arr[2]', type: 'int', addr: '0x7ff8', value: '30' },
            { id: 'a3', region: 'stack', frame: 'arr', name: 'arr[3]', type: 'int', addr: '0x7ffc', value: '40' },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x8010', value: '0x7ff4', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'a1', label: '+4 bytes', kind: 'main' }
          ]
        },
        {
          line: 4,
          label: '*(p + 2) = 99',
          desc: 'p + 2 evaluates to 0x7ff4 + 2 * 4 = 0x7ffc (arr[3]). Dereferencing writes 99 into arr[3]. p itself stays at 0x7ff4.',
          cells: [
            { id: 'a0', region: 'stack', frame: 'arr', name: 'arr[0]', type: 'int', addr: '0x7ff0', value: '10' },
            { id: 'a1', region: 'stack', frame: 'arr', name: 'arr[1]', type: 'int', addr: '0x7ff4', value: '20' },
            { id: 'a2', region: 'stack', frame: 'arr', name: 'arr[2]', type: 'int', addr: '0x7ff8', value: '30' },
            { id: 'a3', region: 'stack', frame: 'arr', name: 'arr[3]', type: 'int', addr: '0x7ffc', value: '99', changed: true },
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x8010', value: '0x7ff4' }
          ],
          arrows: [
            { from: 'p', to: 'a1', label: 'p', kind: 'main' },
            { from: 'p', to: 'a3', label: '*(p+2)=99', kind: 'ok' }
          ]
        }
      ]
    },
    heap: {
      id: 'heap',
      label: 'Heap & Dangling Pointer (UB)',
      subtitle: 'malloc, write, free, and why use-after-free is undefined behavior.',
      code: [
        'int* p = (int*)malloc(sizeof(int));',
        '*p = 77;',
        'free(p);         // heap released',
        '*p = 13;         // UB: use-after-free!',
        'p = NULL;        // safe fix after free'
      ],
      steps: [
        {
          line: 1,
          label: 'malloc(sizeof(int))',
          desc: 'malloc reserves 4 uninitialized bytes on the heap at 0x2000. Stack pointer p holds 0x2000.',
          cells: [
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff0', value: '0x2000', changed: true },
            { id: 'h0', region: 'heap', frame: 'heap', name: '*p', type: 'int', addr: '0x2000', value: '?? (uninit)', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'h0', label: 'owns heap', kind: 'alt' }
          ]
        },
        {
          line: 2,
          label: '*p = 77',
          desc: 'Valid write: 77 is stored in the allocated heap block at 0x2000.',
          cells: [
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff0', value: '0x2000' },
            { id: 'h0', region: 'heap', frame: 'heap', name: '*p', type: 'int', addr: '0x2000', value: '77', changed: true }
          ],
          arrows: [
            { from: 'p', to: 'h0', label: '*p == 77', kind: 'ok' }
          ]
        },
        {
          line: 3,
          label: 'free(p)',
          desc: 'The heap block at 0x2000 is returned to the allocator. p STILL holds 0x2000, making it a dangling pointer.',
          cells: [
            { id: 'p', region: 'stack', frame: 'main', name: 'p (dangling)', type: 'int*', addr: '0x7ff0', value: '0x2000', dangling: true },
            { id: 'h0', region: 'heap', frame: 'heap', name: 'FREED', type: 'freed', addr: '0x2000', value: 'released', freed: true }
          ],
          arrows: [
            { from: 'p', to: 'h0', label: 'DANGLING', kind: 'ub' }
          ]
        },
        {
          line: 4,
          label: '*p = 13 (UB)',
          desc: 'UNDEFINED BEHAVIOR (use-after-free): Writing to freed memory 0x2000 may corrupt allocator metadata, silently overwrite another object, or crash.',
          ub: true,
          cells: [
            { id: 'p', region: 'stack', frame: 'main', name: 'p (dangling)', type: 'int*', addr: '0x7ff0', value: '0x2000', dangling: true },
            { id: 'h0', region: 'heap', frame: 'heap', name: 'UB WRITE', type: 'freed', addr: '0x2000', value: '13? / crash', freed: true }
          ],
          arrows: [
            { from: 'p', to: 'h0', label: 'UB: use-after-free', kind: 'ub' }
          ]
        },
        {
          line: 5,
          label: 'p = NULL (fix)',
          desc: 'Best practice right after free(p): set p = NULL (or nullptr in C++) so p no longer points at freed heap memory.',
          cells: [
            { id: 'p', region: 'stack', frame: 'main', name: 'p', type: 'int*', addr: '0x7ff0', value: 'NULL (0x0)', changed: true },
            { id: 'h0', region: 'heap', frame: 'heap', name: 'FREED', type: 'freed', addr: '0x2000', value: 'released', freed: true }
          ],
          arrows: []
        }
      ]
    }
  };

  var PRESET_ORDER = ['basics', 'swap', 'array', 'heap'];

  function buildMemorySvg(step) {
    var pal = L.svgPalette();
    var stackCells = [];
    var heapCells = [];
    for (var i = 0; i < step.cells.length; i++) {
      if (step.cells[i].region === 'heap') heapCells.push(step.cells[i]);
      else stackCells.push(step.cells[i]);
    }

    var maxRows = Math.max(stackCells.length, heapCells.length, 1);
    var cellH = 62;
    var gapY = 18;
    var topY = 58;
    var svgH = Math.max(250, topY + maxRows * (cellH + gapY) + 34);
    var svgW = 660;
    var stackX = 36;
    var heapX = 384;
    var cellW = 240;

    var pos = {};
    for (var s = 0; s < stackCells.length; s++) {
      pos[stackCells[s].id] = {
        x: stackX,
        y: topY + s * (cellH + gapY),
        w: cellW,
        h: cellH,
        region: 'stack'
      };
    }
    for (var h = 0; h < heapCells.length; h++) {
      pos[heapCells[h].id] = {
        x: heapX,
        y: topY + h * (cellH + gapY),
        w: cellW,
        h: cellH,
        region: 'heap'
      };
    }

    var parts = [];
    parts.push(
      '<svg class="lab-canvas lab-svg-ptr" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" ' +
      'aria-label="Stack and heap memory diagram for step: ' + L.esc(step.label) + '">'
    );
    parts.push('<defs>');
    parts.push(
      '<pattern id="ptr-grid" width="24" height="24" patternUnits="userSpaceOnUse">' +
      '<path d="M 24 0 L 0 0 0 24" fill="none" stroke="' + pal.canvasGrid + '" stroke-width="0.75" opacity="0.35"></path>' +
      '</pattern>'
    );
    var markerMap = {
      main: pal.arrowMain,
      alt: pal.arrowAlt,
      ok: pal.arrowOk,
      ub: pal.arrowUb
    };
    for (var mk in markerMap) {
      parts.push(
        '<marker id="ptr-head-' + mk + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="' + markerMap[mk] + '"></path>' +
        '</marker>'
      );
    }
    parts.push('</defs>');
    parts.push('<rect width="' + svgW + '" height="' + svgH + '" rx="10" fill="' + pal.canvasBg + '"></rect>');
    parts.push('<rect width="' + svgW + '" height="' + svgH + '" rx="10" fill="url(#ptr-grid)"></rect>');

    // Region headers
    parts.push(
      '<text x="' + (stackX + cellW / 2) + '" y="30" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" font-weight="700" fill="' + pal.stackText + '">STACK (auto lifetime)</text>'
    );
    parts.push(
      '<text x="' + (heapX + cellW / 2) + '" y="30" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" font-weight="700" fill="' + pal.heapText + '">HEAP (malloc / free)</text>'
    );
    parts.push(
      '<line x1="330" y1="20" x2="330" y2="' + (svgH - 18) + '" stroke="' + pal.cardBorder + '" stroke-dasharray="5,5" stroke-width="1.2"></line>'
    );

    if (heapCells.length === 0) {
      parts.push(
        '<rect x="' + heapX + '" y="' + topY + '" width="' + cellW + '" height="62" rx="8" fill="none" stroke="' + pal.cardBorder + '" stroke-dasharray="6,4" stroke-width="1.5"></rect>' +
        '<text x="' + (heapX + cellW / 2) + '" y="' + (topY + 35) + '" text-anchor="middle" font-family="Source Sans 3, system-ui, sans-serif" font-size="12" fill="' + pal.muted + '">No heap allocations</text>'
      );
    }

    // Memory cells
    for (var c = 0; c < step.cells.length; c++) {
      var cell = step.cells[c];
      var p = pos[cell.id];
      var fill = cell.region === 'heap' ? pal.heapBg : pal.stackBg;
      var stroke = cell.region === 'heap' ? pal.heapBorder : pal.stackBorder;
      var valInk = pal.ink;
      var dash = '';
      var sw = 1.8;

      if (cell.freed) {
        fill = pal.freedBg;
        stroke = pal.freedBorder;
        valInk = pal.freedText;
        dash = ' stroke-dasharray="6,4"';
        sw = 2.2;
      } else if (cell.dangling) {
        fill = pal.freedBg;
        stroke = pal.freedBorder;
        valInk = pal.freedText;
        sw = 2.4;
      } else if (cell.changed) {
        fill = pal.changedBg;
        stroke = pal.changedBorder;
        sw = 2.5;
      } else if (cell.read) {
        fill = pal.badgeOnBg;
        stroke = pal.badgeOnStroke;
        valInk = pal.badgeOnInk;
        sw = 2.4;
      }

      parts.push(
        '<g class="signal-transition">' +
        '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + '></rect>' +
        '<text x="' + (p.x + 12) + '" y="' + (p.y + 20) + '" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="' + (cell.read ? pal.badgeOnInk : pal.muted) + '">' + L.esc(cell.addr) + '  ' + L.esc(cell.type) + '</text>' +
        '<text x="' + (p.x + p.w - 12) + '" y="' + (p.y + 20) + '" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" fill="' + (cell.read ? pal.badgeOnInk : pal.muted) + '">' + L.esc(cell.frame) + '</text>' +
        '<text x="' + (p.x + 12) + '" y="' + (p.y + 45) + '" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" font-weight="700" fill="' + valInk + '">' + L.esc(cell.name) + ' = ' + L.esc(cell.value) + '</text>' +
        '</g>'
      );
    }

    // Pointer arrows
    for (var a = 0; a < step.arrows.length; a++) {
      var arr = step.arrows[a];
      var from = pos[arr.from];
      var to = pos[arr.to];
      if (!from || !to) continue;
      var color = markerMap[arr.kind] || pal.arrowMain;
      var dashed = arr.kind === 'ub' ? ' stroke-dasharray="6,4"' : '';
      var d = '';
      var lx = 0;
      var ly = 0;

      if (from.region === 'stack' && to.region === 'heap') {
        var sx1 = from.x + from.w;
        var sy1 = from.y + from.h / 2;
        var tx1 = to.x - 2;
        var ty1 = to.y + to.h / 2;
        var midX = (sx1 + tx1) / 2;
        d = 'M ' + sx1 + ' ' + sy1 + ' C ' + midX + ' ' + sy1 + ', ' + midX + ' ' + ty1 + ', ' + tx1 + ' ' + ty1;
        lx = midX;
        ly = (sy1 + ty1) / 2 - 12;
      } else {
        // Same-column curved arrow on the left gutter (or right gutter for alternate arrow)
        var onRight = a % 2 === 1;
        if (onRight) {
          var sx2 = from.x + from.w;
          var sy2 = from.y + from.h / 2;
          var tx2 = to.x + to.w + 2;
          var ty2 = to.y + to.h / 2;
          var ctrlR = from.x + from.w + 42;
          d = 'M ' + sx2 + ' ' + sy2 + ' C ' + ctrlR + ' ' + sy2 + ', ' + ctrlR + ' ' + ty2 + ', ' + tx2 + ' ' + ty2;
          lx = ctrlR - 14;
          ly = (sy2 + ty2) / 2;
        } else {
          var sx3 = from.x;
          var sy3 = from.y + from.h / 2;
          var tx3 = to.x - 2;
          var ty3 = to.y + to.h / 2;
          var ctrlL = 6;
          d = 'M ' + sx3 + ' ' + sy3 + ' C ' + ctrlL + ' ' + sy3 + ', ' + ctrlL + ' ' + ty3 + ', ' + tx3 + ' ' + ty3;
          lx = from.x + 8;
          ly = Math.min(sy3, ty3) - 36;
          if (ly < 46) ly = (sy3 + ty3) / 2;
        }
      }

      parts.push(
        '<path class="wire-transition' + (arr.kind === 'ok' ? ' wire-active' : '') + '" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round"' + dashed + ' marker-end="url(#ptr-head-' + arr.kind + ')"></path>'
      );
      if (arr.label) {
        var bw = Math.max(58, arr.label.length * 7 + 14);
        var bx = Math.max(bw / 2 + 4, Math.min(svgW - bw / 2 - 4, lx));
        var by = Math.max(46, Math.min(svgH - 18, ly));
        parts.push(
          '<rect x="' + (bx - bw / 2) + '" y="' + (by - 10) + '" width="' + bw + '" height="20" rx="5" fill="' + pal.cardBg + '" stroke="' + color + '" stroke-width="1.3"></rect>' +
          '<text x="' + bx + '" y="' + (by + 4) + '" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="' + (arr.kind === 'ub' ? pal.freedText : color) + '">' + L.esc(arr.label) + '</text>'
        );
      }
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function buildMemoryCompact(step) {
    var pal = L.svgPalette();
    var byId = {};
    step.cells.forEach(function (cell) { byId[cell.id] = cell; });
    var html = '<div class="ptr-compact" role="group" aria-label="Stack and heap memory diagram for step: ' + L.esc(step.label) + '">';
    ['stack', 'heap'].forEach(function (region) {
      var cells = step.cells.filter(function (cell) { return (cell.region === 'heap') === (region === 'heap'); });
      html += '<div class="ptr-compact-title" style="color:' + (region === 'heap' ? pal.heapText : pal.stackText) + '">' +
        (region === 'heap' ? 'HEAP (malloc / free)' : 'STACK (auto lifetime)') + '</div>';
      if (!cells.length) html += '<div class="ptr-compact-cell">No heap allocations</div>';
      cells.forEach(function (cell) {
        var fill = region === 'heap' ? pal.heapBg : pal.stackBg;
        var stroke = region === 'heap' ? pal.heapBorder : pal.stackBorder;
        var ink = pal.ink;
        var meta = pal.muted;
        if (cell.freed || cell.dangling) {
          fill = pal.freedBg; stroke = pal.freedBorder; ink = pal.freedText;
        } else if (cell.changed) {
          fill = pal.changedBg; stroke = pal.changedBorder;
        } else if (cell.read) {
          fill = pal.badgeOnBg; stroke = pal.badgeOnStroke; ink = pal.badgeOnInk; meta = pal.badgeOnInk;
        }
        html += '<div class="ptr-compact-cell' + (cell.freed || cell.dangling ? ' is-dashed' : '') +
          '" style="background:' + fill + ';border-color:' + stroke + ';color:' + ink + '">' +
          '<div class="ptr-compact-meta" style="color:' + meta + '"><span>' + L.esc(cell.addr) + ' ' + L.esc(cell.type) + '</span><span>' + L.esc(cell.frame) + '</span></div>' +
          '<div class="ptr-compact-value">' + L.esc(cell.name) + ' = ' + L.esc(cell.value) + '</div>';
        step.arrows.forEach(function (arr) {
          var to = byId[arr.to];
          if (arr.from !== cell.id || !to) return;
          html += '<div class="ptr-compact-link">&#8594; ' + L.esc(to.name) + ' (' + L.esc(to.addr) + ')' +
            (arr.label ? ': ' + L.esc(arr.label) : '') + '</div>';
        });
        html += '</div>';
      });
    });
    return html + '</div>';
  }

  function mount(root) {
    var state = {
      preset: 'basics',
      stepIdx: 0,
      playing: false,
      timer: null
    };

    function stopPlay() {
      state.playing = false;
      if (state.timer !== null) {
        window.clearTimeout(state.timer);
        state.timer = null;
      }
    }

    function scheduleNext() {
      if (!state.playing) return;
      var preset = PRESETS[state.preset];
      if (state.stepIdx >= preset.steps.length - 1) {
        stopPlay();
        render();
        return;
      }
      state.timer = window.setTimeout(function () {
        state.stepIdx = Math.min(state.stepIdx + 1, preset.steps.length - 1);
        render();
        scheduleNext();
      }, 1300);
    }

    function render() {
      var preset = PRESETS[state.preset];
      var step = preset.steps[state.stepIdx];
      var total = preset.steps.length;
      var pct = total > 1 ? Math.round((state.stepIdx / (total - 1)) * 100) : 100;

      var presetBtns = '';
      for (var i = 0; i < PRESET_ORDER.length; i++) {
        var pid = PRESET_ORDER[i];
        var pr = PRESETS[pid];
        var active = pid === state.preset;
        presetBtns +=
          '<button type="button" class="lab-chip" data-ptr-preset="' + pid + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          L.esc(pr.label) + '</button>';
      }

      var traceRows = '';
      for (var r = 0; r < preset.steps.length; r++) {
        var st = preset.steps[r];
        var rowCls = r === state.stepIdx ? (st.ub ? 'is-ub-row' : 'is-active') : '';
        traceRows +=
          '<tr class="' + rowCls + '" data-ptr-jump="' + r + '">' +
          '<td><button type="button" class="trace-jump-btn' + (r === state.stepIdx ? ' is-active' : '') + '" data-ptr-jump="' + r + '"' + (r === state.stepIdx ? ' aria-current="step"' : '') + ' aria-label="Jump to step ' + (r + 1) + '">' + (r + 1) + '</button></td>' +
          '<td data-label="Action"><code>' + L.esc(st.label) + '</code></td>' +
          '<td data-label="Explanation">' + L.esc(st.desc) + '</td>' +
          '</tr>';
      }

      var statusCls = step.ub ? 'lab-status is-ub' : (state.stepIdx === total - 1 ? 'lab-status is-ok' : 'lab-status');
      var statusHead = step.ub ? 'UNDEFINED BEHAVIOR: ' : 'Step ' + (state.stepIdx + 1) + ' of ' + total + ': ';

      L.renderLabContent(root,
        '<div class="lab-panel-head">' +
          '<div>' +
            '<span class="kicker">Lab A</span>' +
            '<h2>Pointer &amp; Memory Visualizer</h2>' +
          '</div>' +
          '<span class="badge badge-accent">sizeof(int) = 4 bytes</span>' +
        '</div>' +
        '<p class="lab-guide"><strong>What to do:</strong> pick a preset below, then walk through execution with <b>Prev</b>, <b>Next</b>, or <b>Play</b>. Click any row in the step trace table to jump straight to that state. Watch how pointer arithmetic scales by <code>sizeof(int)</code> and how <code>free(p)</code> turns <code>p</code> into a dangling pointer.</p>' +
        '<div class="lab-preset-row" role="group" aria-label="Pointer lab presets">' + presetBtns + '</div>' +
        '<div class="lab-step-bar" role="group" aria-label="Trace playback controls">' +
          '<button type="button" class="btn btn-secondary" data-ptr-action="prev"' + (state.stepIdx === 0 ? ' disabled' : '') + '>Prev</button>' +
          '<button type="button" class="btn btn-primary" data-ptr-action="play">' + (state.playing ? 'Pause' : 'Play') + '</button>' +
          '<button type="button" class="btn btn-secondary" data-ptr-action="next"' + (state.stepIdx >= total - 1 ? ' disabled' : '') + '>Next</button>' +
          '<button type="button" class="btn btn-ghost" data-ptr-action="reset">Reset</button>' +
          '<span class="lab-step-counter">Step ' + (state.stepIdx + 1) + ' / ' + total + '</span>' +
        '</div>' +
        '<div class="progress-track" aria-hidden="true"><span class="progress-fill' + (state.playing ? ' is-animated' : '') + '" style="width:' + pct + '%"></span></div>' +
        '<div class="' + statusCls + '" role="status" aria-live="' + (state.playing ? 'off' : 'polite') + '"><strong>' + L.esc(statusHead) + '</strong>' + L.esc(step.desc) + '</div>' +
        '<div class="lab-split">' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Code Listing</h3>' +
            L.renderCodeListing(preset.code, step.line, Boolean(step.ub)) +
          '</div>' +
          '<div class="lab-subcard">' +
            '<h3 class="lab-subcard-title">Memory Map (Stack &amp; Heap)</h3>' +
            '<div class="lab-scroll ptr-diagram" tabindex="0" role="region" aria-label="Stack and heap memory diagram">' +
              buildMemorySvg(step) + buildMemoryCompact(step) +
            '</div>' +
            '<div class="lab-legend" style="margin-top:0.65rem">' +
              '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-stack"></span>Stack frame</span>' +
              '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-heap"></span>Heap allocation</span>' +
              '<span class="lab-legend-item"><span class="legend-swatch legend-swatch-freed"></span>Freed / dangling / UB</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="Pointer step trace table">' +
          '<table class="trace-table lab-stack-table">' +
            '<thead><tr><th>Step</th><th>Action</th><th>Explanation</th></tr></thead>' +
            '<tbody>' + traceRows + '</tbody>' +
          '</table>' +
        '</div>');
    }

    root.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var presetBtn = target.closest('[data-ptr-preset]');
      if (presetBtn) {
        stopPlay();
        state.preset = presetBtn.getAttribute('data-ptr-preset');
        state.stepIdx = 0;
        render();
        return;
      }

      var actionBtn = target.closest('[data-ptr-action]');
      if (actionBtn) {
        var action = actionBtn.getAttribute('data-ptr-action');
        var total = PRESETS[state.preset].steps.length;
        if (action === 'prev') {
          stopPlay();
          state.stepIdx = Math.max(0, state.stepIdx - 1);
          render();
        } else if (action === 'next') {
          stopPlay();
          state.stepIdx = Math.min(total - 1, state.stepIdx + 1);
          render();
        } else if (action === 'reset') {
          stopPlay();
          state.stepIdx = 0;
          render();
        } else if (action === 'play') {
          if (state.playing) {
            stopPlay();
            render();
          } else {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              L.showMotionNotice(actionBtn);
              return;
            }
            if (state.stepIdx >= total - 1) state.stepIdx = 0;
            state.playing = true;
            render();
            scheduleNext();
          }
        }
        return;
      }

      var jumpEl = target.closest('[data-ptr-jump]');
      if (jumpEl) {
        stopPlay();
        state.stepIdx = parseInt(jumpEl.getAttribute('data-ptr-jump'), 10) || 0;
        render();
      }
    });

    document.addEventListener('mcq:labs-theme', function () {
      render();
    });

    document.addEventListener('mcq:lab-change', function (ev) {
      if (ev.detail && ev.detail.lab !== 'pointers' && state.playing) {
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

  L.register('pointers', mount);
})();
