/* ==========================================================================
   Interactive Labs - Core Utilities & Accessible Tab Router
   Classic script (no modules, works over file:// and HTTP).
   ========================================================================== */
(function () {
  'use strict';

  var LAB_IDS = ['memory3d', 'oop3d', 'stl3d', 'templ3d', 'cpp203d', 'comp3d', 'optimizer', 'conc3d', 'cpu3d', 'sched3d', 'os3d', 'allocator', 'linux3d', 'net3d', 'route3d', 'ds3d', 'graph3d', 'astar', 'dp3d', 'pat3d', 'advdsa3d', 'soc3d', 'pointers', 'bits', 'gates', 'trace'];
  var LAZY_LABS = { memory3d: 1, oop3d: 1, stl3d: 1, templ3d: 1, cpp203d: 1, comp3d: 1, optimizer: 1, conc3d: 1, cpu3d: 1, sched3d: 1, os3d: 1, allocator: 1, linux3d: 1, net3d: 1, route3d: 1, ds3d: 1, graph3d: 1, astar: 1, dp3d: 1, pat3d: 1, advdsa3d: 1, soc3d: 1 };
  var activeLab = 'memory3d';
  var mounted = {};
  var modules = {};
  var booted = false;

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Lightweight C/C++ tokenizer for clean, high-contrast, XSS-safe syntax tinting. */
  var KEYWORDS = {
    'if': 1, 'else': 1, 'for': 1, 'while': 1, 'do': 1, 'return': 1,
    'break': 1, 'continue': 1, 'switch': 1, 'case': 1, 'default': 1,
    'const': 1, 'constexpr': 1, 'consteval': 1, 'inline': 1, 'extern': 1,
    'noexcept': 1, 'new': 1, 'delete': 1, 'sizeof': 1, 'nullptr': 1, 'NULL': 1,
    'true': 1, 'false': 1, 'class': 1, 'struct': 1, 'virtual': 1, 'override': 1,
    'public': 1, 'private': 1, 'protected': 1, 'this': 1, 'template': 1, 'typename': 1,
    'concept': 1, 'requires': 1, 'co_yield': 1, 'co_return': 1, 'co_await': 1
  };
  var TYPES = {
    'int': 1, 'void': 1, 'char': 1, 'bool': 1, 'double': 1, 'float': 1,
    'uint8_t': 1, 'int8_t': 1, 'uint32_t': 1, 'size_t': 1, 'pid_t': 1, 'std': 1, 'vector': 1,
    'list': 1, 'deque': 1, 'map': 1, 'unordered_map': 1, 'auto': 1,
    'mutex': 1, 'atomic': 1, 'lock_guard': 1, 'scoped_lock': 1, 'unique_lock': 1,
    'condition_variable': 1, 'queue': 1, 'priority_queue': 1, 'stack': 1,
    'string': 1, 'pair': 1, 'array': 1, 'shared_ptr': 1, 'unique_ptr': 1,
    'span': 1, 'expected': 1, 'unexpected': 1, 'views': 1, 'Generator': 1,
    'Buffer': 1, 'Box': 1, 'Proc': 1, 'ReadyQueue': 1, 'TrieNode': 1, 'Edge': 1, 'DSU': 1
  };
  var FUNCTIONS = {
    'malloc': 1, 'free': 1, 'printf': 1, 'swapVal': 1, 'swapPtr': 1,
    'expensive': 1, 'find': 1, 'insert': 1, 'push_front': 1, 'push_back': 1,
    'reserve': 1, 'erase': 1, 'main': 1, 'area': 1, 'speak': 1,
    'move': 1, 'forward': 1, 'makeBuffer': 1, 'compute': 1, 'helper': 1, 'fact': 1,
    'min': 1, 'max': 1, 'sort': 1, 'push': 1, 'pop': 1, 'front': 1, 'empty': 1,
    'dfs': 1, 'unite': 1, 'query': 1, 'update': 1, 'fib_memo': 1, 'fib_naive': 1,
    'fork': 1, 'pipe': 1, 'dup2': 1, 'epoll_create1': 1, 'epoll_ctl': 1, 'epoll_wait': 1, 'unshare': 1
  };

  var TOKEN_RE = /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#\s*\w+|\b0[xX][0-9a-fA-F]+\b|\b0[bB][01_]+\b|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  function highlightCpp(line) {
    var out = '';
    var last = 0;
    TOKEN_RE.lastIndex = 0;
    var m;
    while ((m = TOKEN_RE.exec(line)) !== null) {
      if (m.index > last) {
        out += esc(line.slice(last, m.index));
      }
      var tok = m[0];
      var cls = '';
      if (tok.indexOf('//') === 0 || tok.indexOf('/*') === 0) {
        cls = 'tok-cmt';
      } else if (tok.charAt(0) === '"' || tok.charAt(0) === "'") {
        cls = 'tok-str';
      } else if (tok.charAt(0) === '#') {
        cls = 'tok-pp';
      } else if (/^\d/.test(tok)) {
        cls = 'tok-num';
      } else if (KEYWORDS[tok]) {
        cls = 'tok-kw';
      } else if (TYPES[tok]) {
        cls = 'tok-type';
      } else if (FUNCTIONS[tok]) {
        cls = 'tok-fn';
      }
      out += cls ? '<span class="' + cls + '">' + esc(tok) + '</span>' : esc(tok);
      last = TOKEN_RE.lastIndex;
    }
    if (last < line.length) {
      out += esc(line.slice(last));
    }
    return out;
  }

  function renderCodeListing(lines, activeLine, ubLine) {
    var html = '<div class="code-trace" role="region" aria-label="Code listing" tabindex="0">';
    for (var i = 0; i < lines.length; i++) {
      var lineNo = i + 1;
      var cls = 'code-line';
      if (lineNo === activeLine) {
        cls += ubLine ? ' is-ub' : ' is-active';
      }
      var marker = lineNo === activeLine ? ' aria-current="step"' : '';
      var indent = lines[i].length - lines[i].trimStart().length;
      html +=
        '<div class="' + cls + '"' + marker + '>' +
        '<span class="code-ln" aria-hidden="true">' + lineNo + '</span>' +
        '<span class="code-txt" style="padding-left:min(' + indent + 'ch, 30%)">' + highlightCpp(lines[i]) + '</span>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  function svgPalette() {
    if (isDark()) {
      return {
        canvasBg: '#10111e',
        canvasGrid: '#343854',
        cardBg: '#191c30',
        cardBorder: '#6b7194',
        ink: '#e6ecf2',
        muted: '#b1b8cf',
        stackBg: '#312d53',
        stackBorder: '#b4a7ff',
        stackText: '#b4a7ff',
        heapBg: '#3b3048',
        heapBorder: '#f09ac8',
        heapText: '#f09ac8',
        freedBg: '#392a3b',
        freedBorder: '#fc8181',
        freedText: '#fc8181',
        changedBg: '#383035',
        changedBorder: '#f6ad55',
        arrowMain: '#b4a7ff',
        arrowAlt: '#f09ac8',
        arrowUb: '#fc8181',
        arrowOk: '#5eead4',
        wireOff: '#b1b8cf',
        wireOn: '#5eead4',
        gateFill: '#191c30',
        gateFillOn: '#233947',
        gateStroke: '#b1b8cf',
        gateStrokeOn: '#5eead4',
        gateTextOn: '#5eead4',
        badgeOffBg: '#191c30',
        badgeOffStroke: '#6b7194',
        badgeOffInk: '#e6ecf2',
        badgeOnBg: '#5eead4',
        badgeOnStroke: '#5eead4',
        badgeOnInk: '#1d143c',
        pinOffBg: '#191c30',
        pinOffStroke: '#b1b8cf',
        pinOnBg: '#b4a7ff',
        pinOnStroke: '#b4a7ff',
        nodeRedBg: '#fc8181',
        nodeRedStroke: '#fc8181',
        nodeBlackBg: '#0b0c16',
        nodeBlackStroke: '#b1b8cf',
        warnBg: '#383035',
        warnStroke: '#f6ad55',
        warnInk: '#f6ad55'
      };
    }
    return {
      canvasBg: '#f8f9fd',
      canvasGrid: '#e4e6f0',
      cardBg: '#ffffff',
      cardBorder: '#9aa0b8',
      ink: '#181c35',
      muted: '#59627a',
      stackBg: '#efecff',
      stackBorder: '#5a43d9',
      stackText: '#5a43d9',
      heapBg: '#f9ebf3',
      heapBorder: '#c23a84',
      heapText: '#c23a84',
      freedBg: '#f9e8e8',
      freedBorder: '#c53030',
      freedText: '#c53030',
      changedBg: '#f6efe3',
      changedBorder: '#98570c',
      arrowMain: '#5a43d9',
      arrowAlt: '#c23a84',
      arrowUb: '#c53030',
      arrowOk: '#087661',
      wireOff: '#59627a',
      wireOn: '#087661',
      gateFill: '#ffffff',
      gateFillOn: '#e8f0ee',
      gateStroke: '#59627a',
      gateStrokeOn: '#087661',
      gateTextOn: '#087661',
      badgeOffBg: '#ffffff',
      badgeOffStroke: '#9aa0b8',
      badgeOffInk: '#181c35',
      badgeOnBg: '#087661',
      badgeOnStroke: '#087661',
      badgeOnInk: '#ffffff',
      pinOffBg: '#ffffff',
      pinOffStroke: '#59627a',
      pinOnBg: '#5a43d9',
      pinOnStroke: '#5a43d9',
      nodeRedBg: '#c53030',
      nodeRedStroke: '#c53030',
      nodeBlackBg: '#181c35',
      nodeBlackStroke: '#181c35',
      warnBg: '#f6efe3',
      warnStroke: '#98570c',
      warnInk: '#98570c'
    };
  }

  function svgGridDefs(id, pal) {
    return (
      '<defs>' +
      '<pattern id="' + esc(id) + '" width="24" height="24" patternUnits="userSpaceOnUse">' +
      '<path d="M 24 0 L 0 0 0 24" fill="none" stroke="' + pal.canvasGrid + '" stroke-width="0.75" opacity="0.35"></path>' +
      '</pattern>' +
      '</defs>'
    );
  }

  function register(id, initFn) {
    modules[id] = initFn;
    if (booted && (id === activeLab || !LAZY_LABS[id])) {
      mountIfNeeded(id);
    }
  }

  function mountIfNeeded(id) {
    if (mounted[id]) return;
    var panel = document.getElementById('panel-' + id);
    if (!panel || typeof modules[id] !== 'function') return;
    mounted[id] = true;
    // Core simulators redraw their mount. Keep the challenge outside it.
    if (['pointers', 'bits', 'gates', 'trace'].includes(id)) {
      var content = document.createElement('div');
      content.className = 'core-lab-content';
      panel.appendChild(content);
      modules[id](content);
    } else {
      modules[id](panel);
    }
  }

  var GUIDED_SUBTARGETS = {
    'guided-addition': 'bits',
    'guided-short-circuit': 'trace'
  };

  function parseHashInfo() {
    var raw = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (GUIDED_SUBTARGETS[raw]) {
      return { lab: GUIDED_SUBTARGETS[raw], subTarget: raw, isPanel: false };
    }
    var isPanel = raw.indexOf('panel-') === 0;
    var stripped = raw.replace(/^panel-/, '');
    return {
      lab: LAB_IDS.indexOf(stripped) !== -1 ? stripped : null,
      subTarget: null,
      isPanel: isPanel
    };
  }

  function parseHash() {
    return parseHashInfo().lab;
  }

  function focusLabDestination(labId, subTarget) {
    var hash = window.location.hash;
    function attempt(triesLeft) {
      if (window.location.hash !== hash || activeLab !== labId) return;
      var target = subTarget ? document.getElementById(subTarget) : document.getElementById('panel-' + labId);
      if (!target && subTarget && triesLeft > 0) {
        window.requestAnimationFrame(function () { attempt(triesLeft - 1); });
        return;
      }
      if (!target) target = document.getElementById('panel-' + labId);
      if (!target) return;
      if (typeof window.mcqFocusDestination === 'function') {
        window.mcqFocusDestination(target, { instant: true });
      } else {
        target.scrollIntoView();
      }
    }
    window.requestAnimationFrame(function () { attempt(6); });
  }

  function notifyThemeChange() {
    document.dispatchEvent(new CustomEvent('mcq:labs-theme'));
  }

  function updateCatalogCounts(filter, visibleCount) {
    var total = LAB_IDS.length;
    var matchEl = document.getElementById('labs-match-count');
    if (matchEl) {
      matchEl.textContent = filter === 'all'
        ? 'All ' + total + ' labs'
        : 'Showing ' + visibleCount + ' of ' + total + ' labs';
    }
    var gridToggle = document.getElementById('labs-grid-toggle');
    var tablist = document.querySelector('.lab-tablist[role="tablist"]');
    if (gridToggle && tablist) {
      var expanded = tablist.classList.contains('is-expanded');
      gridToggle.textContent = expanded ? 'Compact strip' : 'Show all ' + visibleCount;
    }
  }

  var LAB_PLAIN_SUMMARIES = {
    memory3d: { level: 'Start Here', text: 'See where local variables live (the stack) versus dynamic data (the heap), and how C++ cleans them up.' },
    oop3d: { level: 'Core C++', text: 'See how C++ objects lay out member fields in memory and pick the right virtual function at runtime.' },
    stl3d: { level: 'Start Here', text: 'Compare how std::vector, std::deque, std::unordered_map, and std::list store data and grow in memory.' },
    templ3d: { level: 'Core C++', text: 'Watch the difference between copying a whole buffer and moving its pointer in O(1), plus compile-time constexpr.' },
    cpp203d: { level: 'Modern C++', text: 'Explore C++20/23 tools like Concepts, lazy Ranges pipelines, Coroutines, std::span, and std::expected.' },
    comp3d: { level: 'Core C++', text: 'Follow source code from preprocessing and compiling to object files (.o), linking, and shared libraries.' },
    optimizer: { level: 'Core C++', text: 'Watch a compiler simplify constant expressions, reuse repeated work, and remove dead code safely.' },
    conc3d: { level: 'Core C++', text: 'See how two threads collide on shared variables, why deadlocks freeze programs, and how locks prevent races.' },
    cpu3d: { level: 'Start Here', text: 'Step through a 5-stage CPU pipeline to see data hazards, forwarding bypasses, and L1/L2/RAM cache speedups.' },
    sched3d: { level: 'Systems & OS', text: 'Compare how an operating system shares the CPU using FCFS, Shortest Job First, Round-Robin, and Priority.' },
    os3d: { level: 'Systems & OS', text: 'Trace how virtual memory addresses translate through the TLB and page table into physical RAM frames.' },
    allocator: { level: 'Systems & OS', text: 'Allocate and free heap blocks, compare placement policies, and see how splitting and merging affect fragmentation.' },
    linux3d: { level: 'Systems & OS', text: 'Inspect Linux kernel building blocks: fork() Copy-on-Write, pipes, epoll event loops, and container namespaces.' },
    net3d: { level: 'Net & SOC', text: 'Watch TCP handshakes, packet headers from Ethernet to HTTP, TLS 1.3 key exchange, and congestion recovery.' },
    route3d: { level: 'Net & SOC', text: 'Follow how routers pick the longest CIDR prefix match, rewrite MAC addresses, resolve DNS, and apply NAT.' },
    ds3d: { level: 'Start Here', text: 'Interact with self-balancing AVL trees, Min-Heaps, Dijkstra shortest paths, and classic sorting algorithms.' },
    graph3d: { level: 'DSA', text: 'Step through BFS shortest hops, DFS cycle detection, Kruskal minimum spanning trees, and topological sort.' },
    astar: { level: 'Start Here', text: 'Edit walls on a grid to compare how A*, Dijkstra, and greedy search balance distance traveled against estimates.' },
    dp3d: { level: 'DSA', text: 'Build Dynamic Programming tables cell by cell for 0/1 Knapsack, LCS, Coin Change, and memoized recursion.' },
    pat3d: { level: 'DSA', text: 'Explore Prefix Tries, Segment Trees, Sliding Window pointers, and overflow-safe Binary Search.' },
    advdsa3d: { level: 'Advanced DSA', text: 'Trace Union-Find path compression, Bellman-Ford negative cycles, Floyd-Warshall, and Edmonds-Karp Max-Flow.' },
    soc3d: { level: 'Net & SOC', text: 'Watch simulated network attacks hit enterprise hosts, toggle WAF/EDR defenses, and inspect SIEM detection queries.' },
    pointers: { level: 'Start Here', text: 'Step line by line through memory addresses, pointer arithmetic, array decay, and use-after-free bugs.' },
    bits: { level: 'Start Here', text: 'Toggle individual bits in 8-bit registers to see binary math, two\'s complement negatives, shifts, and masks.' },
    gates: { level: 'Start Here', text: 'Flip inputs on all 7 logic gates, a binary Half-Adder, and NAND-only circuits with live truth tables.' },
    trace: { level: 'Start Here', text: 'Trace C++ operator precedence, short-circuit evaluation, loop complexity, and STL container growth.' }
  };

  function getPlainSummary(id) {
    return LAB_PLAIN_SUMMARIES[id] || LAB_PLAIN_SUMMARIES.memory3d;
  }

  function syncPickerSummary(id) {
    var tab = document.getElementById('tab-' + id);
    var titleEl = tab && tab.querySelector('.lab-tab-title');
    var labelEl = document.getElementById('labs-active-label');
    if (labelEl && titleEl) {
      labelEl.textContent = 'Active lab: ' + titleEl.textContent.trim();
    }
    var summary = getPlainSummary(id);
    var levelEl = document.getElementById('labs-plain-level');
    var textEl = document.getElementById('labs-plain-text');
    if (levelEl && summary) {
      levelEl.textContent = summary.level;
    }
    if (textEl && summary) {
      textEl.textContent = summary.text;
    }
    var trackJump = document.getElementById('labs-track-jump');
    if (trackJump) {
      if (id === 'bits') {
        trackJump.textContent = 'Guided 8-bit prediction';
        trackJump.setAttribute('href', '#guided-addition');
      } else if (id === 'trace') {
        trackJump.textContent = 'Guided short-circuit trace';
        trackJump.setAttribute('href', '#guided-short-circuit');
      } else {
        trackJump.textContent = 'Matching guided track';
        trackJump.setAttribute('href', '#labs-tutorials');
      }
    }
  }

  function setLabFilter(filter, selectVisible) {
    var buttons = document.querySelectorAll('[data-lab-filter]');
    var first = null;
    var visibleCount = 0;
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-lab-filter') === filter ? 'true' : 'false');
    });
    document.querySelectorAll('.lab-tab[role="tab"]').forEach(function (tab) {
      var show = filter === 'all' || (tab.getAttribute('data-category') || 'core') === filter;
      tab.hidden = !show;
      if (show) {
        visibleCount++;
        if (!first) first = tab.getAttribute('data-lab');
      }
    });
    updateCatalogCounts(filter, visibleCount);
    if (typeof updateRailButtons === 'function') {
      window.requestAnimationFrame(updateRailButtons);
    }
    var activeTab = document.getElementById('tab-' + activeLab);
    if (selectVisible && first && (!activeTab || activeTab.hidden)) {
      selectLab(first, { updateHash: true });
    }
  }

  function selectLab(id, opts) {
    if (LAB_IDS.indexOf(id) === -1) id = 'memory3d';
    opts = opts || {};
    var requestedTab = document.getElementById('tab-' + id);
    if (requestedTab && requestedTab.hidden) setLabFilter('all', false);
    activeLab = id;
    syncPickerSummary(id);

    var tabs = document.querySelectorAll('.lab-tab[role="tab"]');
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var tabId = tab.getAttribute('data-lab');
      var isActive = tabId === id;
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive) {
        if (opts.focusTab) {
          tab.focus();
        }
        var tablistEl = tab.parentElement;
        if (tablistEl && !tablistEl.classList.contains('is-expanded') && typeof tab.scrollIntoView === 'function') {
          try {
            tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          } catch (e) {}
        }
      }
    }

    for (var j = 0; j < LAB_IDS.length; j++) {
      var lid = LAB_IDS[j];
      var panel = document.getElementById('panel-' + lid);
      if (!panel) continue;
      if (lid === id) {
        panel.hidden = false;
        panel.classList.remove('panel-enter');
        void panel.offsetWidth;
        panel.classList.add('panel-enter');
      } else {
        panel.hidden = true;
      }
    }

    mountIfNeeded(id);
    document.dispatchEvent(new CustomEvent('mcq:lab-change', { detail: { lab: id } }));

    if (opts.updateHash !== false) {
      var nextHash = '#' + id;
      if (window.location.hash !== nextHash) {
        try {
          window.history.pushState(null, '', nextHash);
        } catch (e) {
          window.location.hash = nextHash;
        }
      }
    }
  }

  var updateRailButtons = null;

  function setCatalogCollapsed(collapsed, opts) {
    var pickerToggle = document.getElementById('labs-picker-toggle');
    var catalogBody = document.getElementById('labs-catalog-body');
    if (!pickerToggle || !catalogBody) return;
    var hadFocusInside = !!(collapsed && document.activeElement && catalogBody.contains(document.activeElement));
    catalogBody.hidden = collapsed;
    pickerToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    pickerToggle.textContent = collapsed ? 'Switch lab' : 'Hide catalog';
    if (!collapsed && typeof updateRailButtons === 'function') {
      window.requestAnimationFrame(updateRailButtons);
    }
    if (hadFocusInside) {
      if (opts && opts.focusLab) {
        focusLabDestination(opts.focusLab);
      } else {
        pickerToggle.focus({ preventScroll: true });
      }
    }
  }

  function bindTabs() {
    var tablist = document.querySelector('.lab-tablist[role="tablist"]');
    if (!tablist) return;

    var railWrap = document.getElementById('labs-rail-wrap');
    var railPrev = document.getElementById('labs-rail-prev');
    var railNext = document.getElementById('labs-rail-next');
    updateRailButtons = function () {
      if (!railPrev || !railNext) return;
      var expanded = tablist.classList.contains('is-expanded');
      if (railWrap) railWrap.classList.toggle('is-expanded', expanded);
      var maxScroll = Math.max(0, tablist.scrollWidth - tablist.clientWidth);
      var scrollable = !expanded && maxScroll > 6;
      railPrev.hidden = !scrollable;
      railNext.hidden = !scrollable;
      if (scrollable) {
        railPrev.disabled = tablist.scrollLeft <= 2;
        railNext.disabled = tablist.scrollLeft >= maxScroll - 2;
      }
    };
    function scrollRailBy(delta) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        tablist.scrollBy({ left: delta, behavior: reduce ? 'auto' : 'smooth' });
      } catch (e) {
        tablist.scrollLeft += delta;
      }
    }
    if (railPrev) {
      railPrev.addEventListener('click', function () {
        scrollRailBy(-Math.max(240, Math.round(tablist.clientWidth * 0.65)));
      });
    }
    if (railNext) {
      railNext.addEventListener('click', function () {
        scrollRailBy(Math.max(240, Math.round(tablist.clientWidth * 0.65)));
      });
    }
    tablist.addEventListener('scroll', updateRailButtons, { passive: true });
    window.addEventListener('resize', updateRailButtons);

    var gridToggle = document.getElementById('labs-grid-toggle');
    if (gridToggle) {
      gridToggle.addEventListener('click', function () {
        var expanded = tablist.classList.toggle('is-expanded');
        gridToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        var visibleCount = tablist.querySelectorAll('.lab-tab[role="tab"]:not([hidden])').length;
        gridToggle.textContent = expanded ? 'Compact strip' : 'Show all ' + visibleCount;
        updateRailButtons();
      });
    }

    var pickerToggle = document.getElementById('labs-picker-toggle');
    var catalogBody = document.getElementById('labs-catalog-body');
    if (pickerToggle && catalogBody) {
      pickerToggle.addEventListener('click', function () {
        setCatalogCollapsed(!catalogBody.hidden);
      });
    }

    var trackJump = document.getElementById('labs-track-jump');
    if (trackJump) {
      trackJump.addEventListener('click', function (ev) {
        var href = trackJump.getAttribute('href') || '';
        if (href === '#guided-addition' || href === '#guided-short-circuit') {
          ev.preventDefault();
          focusLabDestination(activeLab, href.slice(1));
          return;
        }
        var card = document.querySelector('.tutorial-card[data-track-lab="' + activeLab + '"]');
        if (card) {
          ev.preventDefault();
          if (typeof window.mcqFocusDestination === 'function') {
            window.mcqFocusDestination(card, { instant: false });
          } else {
            card.scrollIntoView();
          }
        }
      });
    }

    tablist.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.lab-tab[role="tab"]') : null;
      if (!btn) return;
      var chosenLab = btn.getAttribute('data-lab');
      selectLab(chosenLab, { updateHash: true });
      if (window.innerWidth <= 768) {
        setCatalogCollapsed(true, { focusLab: chosenLab });
      }
    });

    tablist.addEventListener('keydown', function (ev) {
      var key = ev.key;
      var visibleIds = [];
      var tabEls = tablist.querySelectorAll('.lab-tab[role="tab"]');
      for (var t = 0; t < tabEls.length; t++) {
        if (!tabEls[t].hidden) {
          visibleIds.push(tabEls[t].getAttribute('data-lab'));
        }
      }
      if (!visibleIds.length) return;
      var currentIdx = visibleIds.indexOf(activeLab);
      if (currentIdx === -1) currentIdx = 0;
      var targetIdx = -1;
      if (key === 'ArrowRight' || key === 'ArrowDown') {
        targetIdx = (currentIdx + 1) % visibleIds.length;
      } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
        targetIdx = (currentIdx - 1 + visibleIds.length) % visibleIds.length;
      } else if (key === 'Home') {
        targetIdx = 0;
      } else if (key === 'End') {
        targetIdx = visibleIds.length - 1;
      }
      if (targetIdx !== -1) {
        ev.preventDefault();
        selectLab(visibleIds[targetIdx], { focusTab: true, updateHash: true });
      }
    });

    var lastFocusInLab = false;
    var historyFocus = null;
    document.addEventListener('focusin', function (ev) {
      var panel = document.getElementById('panel-' + activeLab);
      lastFocusInLab = !!(ev.target.closest('.lab-tab[role="tab"]') || (panel && panel.contains(ev.target)));
    });
    function syncLocation(ev) {
      var info = parseHashInfo();
      var h = info.lab || (!window.location.hash ? 'memory3d' : null);
      if (!h) return;
      var focused = document.activeElement;
      var restore = focused && (focused.matches('.lab-tab[role="tab"]') ||
        (document.getElementById('panel-' + activeLab) || {}).contains?.(focused));
      if (ev.type === 'popstate' && lastFocusInLab) restore = true;
      var catalogHidden = !!(catalogBody && catalogBody.hidden);
      var changed = h !== activeLab;
      if (changed) {
        selectLab(h, { updateHash: false, focusTab: !!(restore && !catalogHidden) });
      }
      if (restore && ev.type === 'popstate') {
        historyFocus = { hash: window.location.hash, lab: h, subTarget: info.subTarget, catalogHidden: catalogHidden };
        // Fragment traversal can move focus after popstate. Restore it after the
        // browser has processed the fragment and the corresponding hashchange.
        var pendingFocus = historyFocus;
        window.setTimeout(function () { restoreHistoryFocus(pendingFocus); }, 50);
        return;
      }
      if (ev.type === 'hashchange' && historyFocus && historyFocus.hash === window.location.hash) {
        var traversalFocus = historyFocus;
        window.setTimeout(function () { restoreHistoryFocus(traversalFocus); }, 0);
        return;
      }
      if (info.subTarget || info.isPanel || ev.type === 'hashchange') {
        focusLabDestination(h, info.subTarget);
      }
    }
    function restoreHistoryFocus(pending) {
      if (historyFocus !== pending) return;
      historyFocus = null;
      if (!pending || pending.hash !== window.location.hash || pending.lab !== activeLab) return;
      if (pending.catalogHidden) focusLabDestination(pending.lab, pending.subTarget);
      else document.getElementById('tab-' + pending.lab)?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', syncLocation);
    window.addEventListener('popstate', syncLocation);
  }

  function observeThemeClass() {
    if (typeof MutationObserver !== 'function') return;
    var observer = new MutationObserver(function () {
      notifyThemeChange();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  function boot() {
    booted = true;
    bindTabs();
    observeThemeClass();
    var initialInfo = parseHashInfo();
    var initial = initialInfo.lab || 'memory3d';
    selectLab(initial, { updateHash: false });
    updateCatalogCounts('all', LAB_IDS.length);
    if (window.innerWidth <= 960) {
      setCatalogCollapsed(true);
    } else if (typeof updateRailButtons === 'function') {
      window.requestAnimationFrame(updateRailButtons);
    }
    // Pre-mount lightweight core labs only; 3D WebGL labs lazy-mount when opened
    for (var i = 0; i < LAB_IDS.length; i++) {
      if (!LAZY_LABS[LAB_IDS[i]]) {
        mountIfNeeded(LAB_IDS[i]);
      }
    }
    if (initialInfo.lab || initialInfo.subTarget) {
      focusLabDestination(initial, initialInfo.subTarget);
    }
  }

  // Keep the live status connected and restore focus after a trace redraw.
  function renderLabContent(root, html) {
    var active = root.contains(document.activeElement) ? document.activeElement : null;
    var selector = null;
    var attrs = ['data-ptr-action', 'data-ptr-preset', 'data-ptr-jump', 'data-d-mode',
      'data-tr-action', 'data-tr-preset', 'data-tr-toggle', 'data-tr-jump', 'data-stl-select', 'data-stl-op'];
    if (active) {
      for (var i = 0; i < attrs.length; i++) {
        if (active.hasAttribute(attrs[i])) {
          selector = 'button[' + attrs[i] + '="' + CSS.escape(active.getAttribute(attrs[i])) + '"]';
          break;
        }
      }
      if (!selector && active.getAttribute('aria-label')) {
        selector = '[tabindex][aria-label="' + CSS.escape(active.getAttribute('aria-label')) + '"]';
      }
    }
    var template = document.createElement('template');
    template.innerHTML = html;
    var oldStatus = Array.from(root.children).find(function (el) { return el.getAttribute('role') === 'status'; });
    var newStatus = Array.from(template.content.children).find(function (el) { return el.getAttribute('role') === 'status'; });
    if (oldStatus && newStatus) {
      var nodes = Array.from(template.content.childNodes);
      var passedStatus = false;
      Array.from(root.childNodes).forEach(function (node) { if (node !== oldStatus) node.remove(); });
      nodes.forEach(function (node) {
        if (node === newStatus) { passedStatus = true; return; }
        if (passedStatus) root.appendChild(node);
        else root.insertBefore(node, oldStatus);
      });
      oldStatus.className = newStatus.className;
      if (newStatus.hasAttribute('aria-live')) oldStatus.setAttribute('aria-live', newStatus.getAttribute('aria-live'));
      else oldStatus.removeAttribute('aria-live');
      if (oldStatus.innerHTML !== newStatus.innerHTML) oldStatus.innerHTML = newStatus.innerHTML;
    } else {
      root.replaceChildren(template.content);
    }
    if (active) {
      var target = selector && root.querySelector(selector);
      if (!target || target.disabled) {
        target = root.querySelector('[data-ptr-action="reset"], [data-tr-action="reset"], [data-d-mode][aria-pressed="true"]');
      }
      if (target) target.focus({ preventScroll: true });
    }
  }

  window.mcqLabs = {
    showMotionNotice: function (button) {
      var existing = button.nextElementSibling && button.nextElementSibling.hasAttribute('data-motion-notice')
        ? button.nextElementSibling
        : null;
      var notice = existing || document.createElement('span');
      if (!existing) {
        notice.setAttribute('data-motion-notice', '');
        notice.setAttribute('role', 'status');
        button.insertAdjacentElement('afterend', notice);
      }
      if (window.mcqMotion && typeof window.mcqMotion.populateNotice === 'function') {
        window.mcqMotion.populateNotice(notice, button);
      } else {
        notice.textContent = ' Automatic playback is off while reduced motion is enabled. Use the step controls.';
      }
    },
    setLabFilter: setLabFilter,
    esc: esc,
    highlightCpp: highlightCpp,
    renderCodeListing: renderCodeListing,
    renderLabContent: renderLabContent,
    isDark: isDark,
    svgPalette: svgPalette,
    svgGridDefs: svgGridDefs,
    register: register,
    selectLab: selectLab
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
