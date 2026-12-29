/* ==========================================================================
   Plain-English Beginner Glossary & Term Helper
   Classic static script (works over file:// and HTTP, zero dependencies).
   ========================================================================== */
(function (root) {
  'use strict';

  var CATEGORIES = [
    { id: 'all', label: 'All Terms' },
    { id: 'cpp', label: 'C/C++ Basics' },
    { id: 'memory', label: 'Memory & Pointers' },
    { id: 'dsa', label: 'Data Structures & Big-O' },
    { id: 'systems', label: 'Computer Systems' },
    { id: 'security', label: 'Networking & SOC' }
  ];

  var TERMS = [
    {
      id: 'compiler-linker',
      term: 'Compiler & Linker',
      category: 'cpp',
      short: 'Turns human-readable C++ code into a runnable program.',
      plain: 'A compiler translates each C++ source file into machine instructions (.o object files). The linker then stitches those pieces and any libraries together into one executable program.',
      analogy: 'Think of the compiler as translating chapters into another language, and the linker as binding those chapters into a finished book.',
      href: 'labs.html#comp3d',
      linkLabel: 'See Build & Linker Lab'
    },
    {
      id: 'data-type',
      term: 'Data Type (int, double, char, bool)',
      category: 'cpp',
      short: 'Tells C++ what kind of value a variable holds and how much space it needs.',
      plain: 'A data type decides three things: how many bytes a variable uses in memory, what range of values fits inside it, and which operations (like division or bitwise shifts) are allowed.',
      analogy: 'Like choosing the right container in a kitchen: a small spice jar for a single byte (char) versus a big jug for a decimal number (double).',
      href: 'exam_answers_all_questions.html',
      linkLabel: 'Read Types in Exam Review'
    },
    {
      id: 'pointer',
      term: 'Pointer (* and &)',
      category: 'memory',
      short: 'A variable that stores the memory address of another value.',
      plain: 'Instead of holding a number like 42 directly, a pointer holds the location in memory where 42 lives. Use & to get an address, and * to follow that address and read or change the value.',
      analogy: 'A sticky note with a house address written on it, rather than the house itself.',
      href: 'labs.html#pointers',
      linkLabel: 'Try Pointers & Decay Lab'
    },
    {
      id: 'array-decay',
      term: 'Array Decay',
      category: 'memory',
      short: 'When an array automatically turns into a pointer to its first element.',
      plain: 'When you pass a C-style array into a function, C and C++ do not copy the whole array. They pass just the address of element 0, which is why sizeof inside the function returns pointer size instead of array length.',
      analogy: 'Handing someone the starting page number of a chapter instead of photocopying the entire chapter.',
      href: 'labs.html#pointers',
      linkLabel: 'Trace Array Decay Live'
    },
    {
      id: 'stack-vs-heap',
      term: 'Call Stack vs. Heap',
      category: 'memory',
      short: 'The two main memory areas your running program uses.',
      plain: 'The stack automatically stores local variables and active function calls, cleaning them up the instant a function returns. The heap is a larger pool for data whose size or lifetime you manage manually or with smart pointers.',
      analogy: 'The stack is a neat pile of trays on a counter (last in, first out); the heap is a storage warehouse where you rent and release shelves as needed.',
      href: 'labs.html#memory3d',
      linkLabel: 'Explore Memory & Stack Lab'
    },
    {
      id: 'raii-smart-ptr',
      term: 'RAII & Smart Pointers (unique_ptr, shared_ptr)',
      category: 'memory',
      short: 'Automatic cleanup so you do not forget to free memory.',
      plain: 'RAII (Resource Acquisition Is Initialization) ties a resource like heap memory or a file handle to a local object. When that object leaves scope, its destructor automatically cleans up. unique_ptr has one owner; shared_ptr counts multiple owners.',
      analogy: 'A hotel keycard that automatically turns off the room lights the moment you take it out of the slot on your way out.',
      href: 'cpp-questions.html#module-ownership',
      linkLabel: 'Study Ownership Module'
    },
    {
      id: 'reference-vs-value',
      term: 'Pass by Value vs. Pass by Reference',
      category: 'cpp',
      short: 'Decides whether a function gets a copy or works on the original variable.',
      plain: 'Passing by value makes a fresh copy so edits inside the function do not touch the caller. Passing by reference (int& x) gives the function an alias to the original variable. Add const (const T&) to avoid copying without allowing edits.',
      analogy: 'Emailing someone a photocopy of a form (by value) versus sharing a live document link (by reference).',
      href: 'cpp-questions.html#module-const',
      linkLabel: 'Practice Const & References'
    },
    {
      id: 'short-circuit',
      term: 'Short-Circuit Evaluation (&& and ||)',
      category: 'cpp',
      short: 'C++ stops checking a logical expression as soon as the final answer is certain.',
      plain: 'In A && B, if A is false, B is never evaluated. In A || B, if A is true, B is skipped. This lets you safely write checks like (ptr != nullptr && *ptr > 0) without crashing.',
      analogy: 'Checking if the front door is unlocked before bothering to check if the hallway light is on.',
      href: 'labs.html#trace',
      linkLabel: 'Trace Expressions Step by Step'
    },
    {
      id: 'stl-vector',
      term: 'STL Containers (vector, map, unordered_map)',
      category: 'cpp',
      short: 'Ready-made C++ data structures you should reach for before raw arrays.',
      plain: 'std::vector is a resizable array stored side-by-side in memory (fast to loop over). std::unordered_map stores key-value pairs for near-instant lookups by key. std::map keeps keys sorted.',
      analogy: 'Using proven workshop organizers instead of building every shelf from scratch.',
      href: 'labs.html#stl3d',
      linkLabel: 'Watch STL Containers Grow'
    },
    {
      id: 'vtable',
      term: 'Virtual Functions & Vtables (OOP)',
      category: 'cpp',
      short: 'How C++ picks the right overridden method at runtime.',
      plain: 'When a base class marks a function virtual, objects keep a hidden pointer (vptr) to a small lookup table (vtable) of function addresses. That way calling shape->area() runs Circle::area() or Square::area() automatically.',
      analogy: 'A remote control whose "Play" button sends the right signal depending on which device you point it at.',
      href: 'labs.html#oop3d',
      linkLabel: 'Inspect OOP & Vtables Lab'
    },
    {
      id: 'big-o',
      term: 'Big-O Complexity',
      category: 'dsa',
      short: 'A simple way to describe how work grows as your input gets bigger.',
      plain: 'O(1) means constant time no matter the size. O(log n) cuts the work in half each step (like binary search). O(n) checks every item once. O(n^2) compares every pair and slows down fast on large inputs.',
      analogy: 'Finding a name in a sorted phone book by opening to the middle (O(log n)) versus reading every page from page 1 (O(n)).',
      href: 'dsa.html#ch-complexity',
      linkLabel: 'Read Chapter 01: Big-O'
    },
    {
      id: 'hash-table',
      term: 'Hash Table & Collisions',
      category: 'dsa',
      short: 'Stores items in numbered buckets for near-instant O(1) lookup.',
      plain: 'A hash function turns a key (like a username) into a bucket number. If two keys land in the same bucket, that is a collision, handled by chaining a small list or probing nearby slots. When it gets crowded, it resizes (rehashes).',
      analogy: 'Sorting coats into racks by the first letter of the owner\'s last name so you do not have to check every coat in the room.',
      href: 'dsa.html#ch-hashing',
      linkLabel: 'Explore Hash Tables'
    },
    {
      id: 'binary-search',
      term: 'Binary Search & Sliding Window',
      category: 'dsa',
      short: 'Two foundational patterns that replace slow nested loops.',
      plain: 'Binary search finds a target in sorted data by halving the search range every step. Sliding window moves two pointers (left and right) across an array in one pass to track sums or substrings in O(n) time.',
      analogy: 'Guessing a number between 1 and 100 by always picking the midpoint: 50, then 25 or 75.',
      href: 'labs.html#pat3d',
      linkLabel: 'Try Search & Window Lab'
    },
    {
      id: 'recursion-dp',
      term: 'Recursion & Dynamic Programming (DP)',
      category: 'dsa',
      short: 'Solving a big problem by breaking it into smaller copies and saving answers.',
      plain: 'Recursion solves a task by calling itself on a smaller version until a base case stops it. Dynamic programming saves those smaller answers in a table (memoization) so you never compute the same subproblem twice.',
      analogy: 'Writing down the result of a math problem on scratch paper so you can reuse it instead of recalculating it ten times.',
      href: 'labs.html#dp3d',
      linkLabel: 'Explore Dynamic Programming Lab'
    },
    {
      id: 'graphs-bfs-dfs',
      term: 'Graphs, BFS, DFS & A* Pathfinding',
      category: 'dsa',
      short: 'Networks of connected points and ways to explore or find shortest routes.',
      plain: 'A graph is dots (nodes) connected by lines (edges). BFS explores layer by layer (great for fewest hops). DFS explores one branch deeply before backtracking. A* uses a distance estimate to steer directly toward a goal.',
      analogy: 'BFS is ripples spreading evenly across a pond; A* is following road signs pointing toward your destination city.',
      href: 'labs.html#astar',
      linkLabel: 'Try A* Pathfinding Grid'
    },
    {
      id: 'binary-twos-complement',
      term: 'Binary, Bitwise Ops & Two\'s Complement',
      category: 'systems',
      short: 'How computers store numbers (including negative ones) using only 0s and 1s.',
      plain: 'Every byte is 8 bits (0 or 1). Bitwise operators (&, |, ^, <<, >>) manipulate individual bits directly. Two\'s complement represents negative integers by flipping all bits and adding 1 so normal addition hardware still works.',
      analogy: 'A row of 8 light switches where each switch represents a power of two (1, 2, 4, 8, ...).',
      href: 'labs.html#bits',
      linkLabel: 'Flip Bits in Bitwise Lab'
    },
    {
      id: 'logic-gates',
      term: 'Boolean Logic Gates (AND, OR, NOT, NAND, XOR)',
      category: 'systems',
      short: 'Tiny electronic building blocks that turn 0/1 inputs into decisions and math.',
      plain: 'Logic gates combine 0 (off) and 1 (on) signals using simple rules. Combining just a few gates builds circuits that add binary numbers, store memory bits, and run entire CPUs.',
      analogy: 'Light switches wired in series (AND: both must be on) or in parallel (OR: either one turns the bulb on).',
      href: 'labs.html#gates',
      linkLabel: 'Wire Logic Gates Live'
    },
    {
      id: 'cpu-pipeline',
      term: 'CPU Pipeline & Cache Locality',
      category: 'systems',
      short: 'Why CPUs overlap instructions and prefer data stored close together.',
      plain: 'A pipelined CPU works on several instructions at once (Fetch, Decode, Execute, Memory, Write-back). Fast on-chip caches (L1/L2) hold recently used neighboring bytes, making contiguous arrays much faster than scattered pointers.',
      analogy: 'A laundry assembly line where one load washes while the previous load dries, and keeping detergent right next to the washer.',
      href: 'labs.html#cpu3d',
      linkLabel: 'Inspect CPU Pipeline Lab'
    },
    {
      id: 'virtual-memory-tlb',
      term: 'Virtual Memory, Pages & TLB',
      category: 'systems',
      short: 'Gives every program its own clean address space safely separated from others.',
      plain: 'Your program sees virtual addresses, which the OS and hardware translate into real physical RAM chunks called pages. The TLB is a tiny high-speed shortcut cache remembering recent address translations.',
      analogy: 'Library call numbers (virtual addresses) translated to actual shelf aisles (physical RAM), with a quick cheat-sheet sticky note (TLB) for books you check often.',
      href: 'computer-systems-structure-quiz.html#module-vm',
      linkLabel: 'Trace Virtual Memory Module'
    },
    {
      id: 'mutex-race',
      term: 'Threads, Data Races & Mutex Locks',
      category: 'systems',
      short: 'Coordinating multiple tasks running at the same time without corrupting data.',
      plain: 'When two threads read and modify the same variable simultaneously without coordination, that is a data race (unpredictable bugs). A mutex lock lets only one thread enter a critical section at a time.',
      analogy: 'A single-key restroom door: one person locks it while inside so two people do not collide.',
      href: 'labs.html#conc3d',
      linkLabel: 'Explore Concurrency Lab'
    },
    {
      id: 'tcp-cidr-dns',
      term: 'TCP Handshake, IP Subnets (CIDR) & DNS',
      category: 'security',
      short: 'How computers find each other and reliably exchange data across a network.',
      plain: 'DNS translates a website name into an IP address. CIDR subnets group IP addresses so routers know which path to forward packets along. TCP uses a 3-step handshake (SYN, SYN-ACK, ACK) to start a reliable connection.',
      analogy: 'DNS is a contact list, IP routing is postal ZIP codes, and TCP is saying "Hello? Hear me? Great, let\'s talk" before starting a call.',
      href: 'labs.html#net3d',
      linkLabel: 'Watch TCP & Packets Lab'
    },
    {
      id: 'soc-siem',
      term: 'SOC Analyst, SIEM & Alert Triage',
      category: 'security',
      short: 'Monitoring system logs to spot suspicious behavior and stop attacks early.',
      plain: 'A Security Operations Center (SOC) watches over an organization\'s computers and network. A SIEM collects logs from servers, firewalls, and logins into one searchable place so analysts can investigate alerts (triage) and respond.',
      analogy: 'A building security desk where cameras, badge readers, and door alarms all feed into one monitor wall.',
      href: 'soc_analyst_guide.html',
      linkLabel: 'Open SOC Analyst Guide'
    }
  ];

  function filterTerms(query, category) {
    var q = String(query || '').trim().toLowerCase();
    var cat = category || 'all';
    return TERMS.filter(function (item) {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      var hay = (item.term + ' ' + item.short + ' ' + item.plain + ' ' + item.analogy).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function categoryLabel(catId) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === catId) return CATEGORIES[i].label;
    }
    return '';
  }

  function initGlossaryUI() {
    if (typeof document === 'undefined' || document.getElementById('glossary-dialog')) return;

    var dialog = document.createElement('dialog');
    dialog.id = 'glossary-dialog';
    dialog.className = 'glossary-dialog';
    dialog.setAttribute('aria-labelledby', 'glossary-dialog-title');

    var header = document.createElement('div');
    header.className = 'dialog-header glossary-dialog-header';

    var titleWrap = document.createElement('div');
    var title = document.createElement('h2');
    title.id = 'glossary-dialog-title';
    title.className = 'dialog-title';
    title.textContent = 'Plain-English Glossary';
    var subtitle = document.createElement('p');
    subtitle.className = 'glossary-subtitle';
    subtitle.textContent = 'Everyday explanations and analogies for core C/C++, memory, DSA, systems, and security terms.';
    titleWrap.append(title, subtitle);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'icon-btn';
    closeBtn.id = 'glossary-close-btn';
    closeBtn.setAttribute('aria-label', 'Close glossary');
    closeBtn.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>' +
      '</svg>';

    header.append(titleWrap, closeBtn);

    var controls = document.createElement('div');
    controls.className = 'glossary-controls';

    var searchLabel = document.createElement('label');
    searchLabel.className = 'sr-only';
    searchLabel.setAttribute('for', 'glossary-search-input');
    searchLabel.textContent = 'Filter glossary terms';

    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'glossary-search-input';
    searchInput.className = 'glossary-search-input';
    searchInput.placeholder = 'Look up a term (e.g. pointer, stack, Big-O, RAII, SIEM)...';
    searchInput.autocomplete = 'off';

    var catsRow = document.createElement('div');
    catsRow.className = 'glossary-cats';
    catsRow.setAttribute('role', 'group');
    catsRow.setAttribute('aria-label', 'Filter glossary by category');

    var countStatus = document.createElement('p');
    countStatus.id = 'glossary-count-status';
    countStatus.className = 'glossary-count-status';
    countStatus.setAttribute('role', 'status');
    countStatus.setAttribute('aria-live', 'polite');

    controls.append(searchLabel, searchInput, catsRow, countStatus);

    var body = document.createElement('div');
    body.className = 'glossary-body';

    var list = document.createElement('div');
    list.id = 'glossary-list';
    list.className = 'glossary-list';
    body.appendChild(list);

    dialog.append(header, controls, body);
    document.body.appendChild(dialog);

    var activeCategory = 'all';
    var lastTrigger = null;

    CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'glossary-cat-btn';
      btn.textContent = cat.label;
      btn.setAttribute('data-glossary-cat', cat.id);
      btn.addEventListener('click', function () {
        activeCategory = cat.id;
        renderCategories();
        renderList();
        body.scrollTop = 0;
      });
      catsRow.appendChild(btn);
    });

    function renderCategories() {
      Array.prototype.forEach.call(catsRow.children, function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-glossary-cat') === activeCategory ? 'true' : 'false');
      });
    }

    function renderList() {
      var matches = filterTerms(searchInput.value, activeCategory);
      list.replaceChildren();
      countStatus.textContent = matches.length === TERMS.length
        ? 'Showing all ' + TERMS.length + ' beginner-friendly terms.'
        : 'Showing ' + matches.length + ' of ' + TERMS.length + ' terms.';

      if (!matches.length) {
        var empty = document.createElement('p');
        empty.className = 'glossary-empty';
        empty.textContent = 'No matching term found. Try a broader word like pointer, memory, sort, or network.';
        list.appendChild(empty);
        return;
      }

      matches.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'glossary-card';

        var cardHead = document.createElement('div');
        cardHead.className = 'glossary-card-head';
        var h3 = document.createElement('h3');
        h3.className = 'glossary-term-title';
        h3.textContent = item.term;
        var catTag = document.createElement('span');
        catTag.className = 'glossary-term-cat';
        catTag.textContent = categoryLabel(item.category);
        cardHead.append(h3, catTag);

        var shortP = document.createElement('p');
        shortP.className = 'glossary-term-short';
        shortP.textContent = item.short;

        var plainP = document.createElement('p');
        plainP.className = 'glossary-term-plain';
        plainP.textContent = item.plain;

        var analogyP = document.createElement('p');
        analogyP.className = 'glossary-term-analogy';
        var analogyLabel = document.createElement('strong');
        analogyLabel.textContent = 'Everyday analogy: ';
        analogyP.append(analogyLabel, document.createTextNode(item.analogy));

        var link = document.createElement('a');
        link.className = 'glossary-term-link';
        link.href = item.href;
        link.textContent = item.linkLabel + ' \u2192';
        link.addEventListener('click', function () {
          if (dialog.open) dialog.close();
        });

        card.append(cardHead, shortP, plainP, analogyP, link);
        list.appendChild(card);
      });
    }

    function openGlossary(opts) {
      opts = opts || {};
      lastTrigger = document.activeElement;
      if (opts.category) {
        activeCategory = opts.category;
      }
      if (typeof opts.query === 'string') {
        searchInput.value = opts.query;
      }
      renderCategories();
      renderList();
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
      window.setTimeout(function () {
        searchInput.focus();
      }, 0);
    }

    function closeGlossary() {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.isConnected) {
        try { lastTrigger.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    searchInput.addEventListener('input', renderList);
    closeBtn.addEventListener('click', closeGlossary);
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) closeGlossary();
    });
    dialog.addEventListener('cancel', function () {
      window.setTimeout(function () {
        if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.isConnected) {
          try { lastTrigger.focus({ preventScroll: true }); } catch (e) {}
        }
      }, 0);
    });

    document.addEventListener('click', function (ev) {
      var trigger = ev.target && ev.target.closest ? ev.target.closest('[data-open-glossary]') : null;
      if (!trigger) return;
      ev.preventDefault();
      openGlossary({
        category: trigger.getAttribute('data-glossary-category') || 'all',
        query: trigger.getAttribute('data-glossary-query') || ''
      });
    });

    root.compendiumGlossary.open = openGlossary;
    root.compendiumGlossary.close = closeGlossary;
  }

  root.compendiumGlossary = {
    CATEGORIES: CATEGORIES,
    TERMS: TERMS,
    filterTerms: filterTerms,
    open: function () {},
    close: function () {}
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initGlossaryUI);
    } else {
      initGlossaryUI();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
