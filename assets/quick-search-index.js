/* ==========================================================================
   Cross-Page Quick Search Index & Pure Ranking Engine
   Classic static script (works over file:// and HTTP, zero dependencies).
   ========================================================================== */
(function (root) {
  'use strict';

  var CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'labs', label: 'Labs & Exercises' },
    { id: 'dsa', label: 'DSA' },
    { id: 'cpp', label: 'C++' },
    { id: 'systems', label: 'Systems' },
    { id: 'soc', label: 'SOC' },
    { id: 'hubs', label: 'Hubs' }
  ];

  function isServerRequiredHref(href) {
    var page = String(href || '').split('#')[0].split('?')[0];
    return page === 'labs.html' || page === 'dsa.html';
  }

  var EXAM_TOPICS = [
    {
      id: 'syntax',
      label: 'Syntax & Compilation',
      count: 8,
      sub: 'Compiler vs interpreter, preprocessor, headers, build stages',
      keywords: 'exam review syntax compilation compiler interpreter preprocessor'
    },
    {
      id: 'types',
      label: 'Types & I/O',
      count: 5,
      sub: 'printf format specifiers, types, promotions, I/O streams',
      keywords: 'exam review types printf scanf io streams'
    },
    {
      id: 'control',
      label: 'Control Flow & Loops',
      count: 13,
      sub: 'switch fallthrough, short-circuiting, for/while loops, break/continue',
      keywords: 'exam review control flow loops switch if else'
    },
    {
      id: 'arrays',
      label: 'Arrays & Scope',
      count: 8,
      sub: 'Array indexing, storage duration, shadowing, static locals',
      keywords: 'exam review arrays scope static shadowing lifetime'
    },
    {
      id: 'pointers',
      label: 'Pointers & References',
      count: 6,
      sub: 'Dereferencing, pass-by-reference, const pointers, addresses',
      keywords: 'exam review pointers references address dereference'
    }
  ];

  var EXAM_TOTAL_COUNT = EXAM_TOPICS.reduce(function (sum, topic) {
    return sum + topic.count;
  }, 0);

  var RAW_ITEMS = [
    /* Core Hubs */
    { title: 'Study Compendium Home', sub: 'Progress dashboard, featured hubs, guided paths, review queue, backup', href: 'index.html', category: 'hubs', catLabel: 'Hub', keywords: 'home dashboard study paths review queue backup export import' },
    { title: 'Data Structures & Algorithms (DSA) Studio', sub: '12 chapters, 8 animations, 5 labs, 80 quizzes', href: 'dsa.html', category: 'hubs', catLabel: 'Hub', keywords: 'dsa tutorial animations labs quizzes algorithms data structures' },
    { title: 'Interactive Labs & Guided Tutorials', sub: '26 interactive simulations and 27 guided tracks', href: 'labs.html', category: 'hubs', catLabel: 'Hub', keywords: '3d 2d labs simulations tutorials sandbox' },
    { title: 'C/C++ Interview Questions Quiz', sub: '1,095 questions across 34 topics + 7 C++17 modules', href: 'cpp-questions.html', category: 'hubs', catLabel: 'Hub', keywords: 'c cpp quiz questions interview practice' },
    { title: 'Computer Systems Structure Quiz', sub: '210 questions + pipeline and virtual memory modules', href: 'computer-systems-structure-quiz.html', category: 'hubs', catLabel: 'Hub', keywords: 'systems architecture hardware 8085 avr quiz' },
    { title: 'C++ Programming Exam Review', sub: '40 worked solutions with self-test mode', href: 'exam_answers_all_questions.html', category: 'hubs', catLabel: 'Hub', keywords: 'exam review worked answers self test' },
    { title: 'SOC Analyst Guide', sub: 'Searchable SIEM cheatsheet, 6 triage drills, guided investigation', href: 'soc_analyst_guide.html', category: 'hubs', catLabel: 'Hub', keywords: 'soc security siem splunk kql sentinel forensics' },

    /* 26 Interactive Labs */
    { title: 'Memory & Call Stack Lab', sub: 'Stack frames, heap objects, RAII lifetimes, dangling pointers', href: 'labs.html#panel-memory3d', category: 'labs', catLabel: 'Lab', keywords: 'memory stack heap raii unique_ptr shared_ptr recursion' },
    { title: 'C++ OOP & Vtables Lab', sub: 'Object memory layout, vptr, vtable dispatch, inheritance', href: 'labs.html#panel-oop3d', category: 'labs', catLabel: 'Lab', keywords: 'oop vtable vptr virtual polymorphism inheritance' },
    { title: 'STL Containers Lab', sub: 'vector reallocation, list nodes, deque blocks, hash buckets', href: 'labs.html#panel-stl3d', category: 'labs', catLabel: 'Lab', keywords: 'stl vector list deque map unordered_map capacity' },
    { title: 'Templates & Move Semantics Lab', sub: 'Template instantiation, lvalue/rvalue moves, perfect forwarding', href: 'labs.html#panel-templ3d', category: 'labs', catLabel: 'Lab', keywords: 'templates move semantics rvalue forwarding deduction' },
    { title: 'Modern C++20/23 Lab', sub: 'Concepts, ranges pipelines, coroutines, std::span, std::expected', href: 'labs.html#panel-cpp203d', category: 'labs', catLabel: 'Lab', keywords: 'cpp20 cpp23 concepts ranges coroutines span expected' },
    { title: 'Build & Linker Lab', sub: 'Preprocessing, compilation, object symbols, linking stages', href: 'labs.html#panel-comp3d', category: 'labs', catLabel: 'Lab', keywords: 'compiler linker preprocessor elf object file symbols' },
    { title: 'Compiler Optimization Lab', sub: 'Constant folding, propagation, CSE reuse, dead-code elimination', href: 'labs.html#panel-optimizer', category: 'labs', catLabel: 'Lab', keywords: 'ir optimizer folding cse dead code dce compiler passes' },
    { title: 'Concurrency & Atomics Lab', sub: 'Mutex locks, data races, deadlocks, memory ordering', href: 'labs.html#panel-conc3d', category: 'labs', catLabel: 'Lab', keywords: 'concurrency threads mutex race deadlock atomic' },
    { title: 'CPU Pipeline Lab', sub: '5-stage IF/ID/EX/MEM/WB pipeline, hazards, forwarding, cache', href: 'labs.html#panel-cpu3d', category: 'labs', catLabel: 'Lab', keywords: 'cpu pipeline hazards forwarding branch cache' },
    { title: 'OS Scheduler Lab', sub: 'Round-robin, SJF, priority scheduling, context switches', href: 'labs.html#panel-sched3d', category: 'labs', catLabel: 'Lab', keywords: 'os scheduler round robin sjf priority ready queue' },
    { title: 'Virtual Memory & Paging Lab', sub: 'TLB lookup, page tables, page faults, LRU eviction', href: 'labs.html#panel-os3d', category: 'labs', catLabel: 'Lab', keywords: 'virtual memory paging tlb page fault lru mmu' },
    { title: 'Memory Allocator Lab', sub: 'First/best/worst fit, block headers, splitting, coalescing', href: 'labs.html#panel-allocator', category: 'labs', catLabel: 'Lab', keywords: 'malloc free allocator heap fragmentation coalescing fit' },
    { title: 'Linux Kernel & I/O Lab', sub: 'fork copy-on-write, pipes, epoll readiness, namespaces', href: 'labs.html#panel-linux3d', category: 'labs', catLabel: 'Lab', keywords: 'linux kernel fork cow pipe epoll namespaces cgroups' },
    { title: 'TCP/IP & TLS Network Lab', sub: '3-way handshake, sliding window, TLS negotiation, congestion', href: 'labs.html#panel-net3d', category: 'labs', catLabel: 'Lab', keywords: 'tcp tls handshake network packets congestion' },
    { title: 'Routing, CIDR & DNS Lab', sub: 'Longest-prefix match, subnet masks, recursive DNS resolution', href: 'labs.html#panel-route3d', category: 'labs', catLabel: 'Lab', keywords: 'cidr subnet routing lpm dns resolver ip' },
    { title: 'Trees & Heaps Lab', sub: 'BST, AVL rotations, binary heap sift-up/sift-down', href: 'labs.html#panel-ds3d', category: 'labs', catLabel: 'Lab', keywords: 'bst avl tree rotation heap priority queue' },
    { title: 'Graph Algorithms Lab', sub: 'BFS, DFS, Dijkstra shortest paths, Kruskal MST, topo sort', href: 'labs.html#panel-graph3d', category: 'labs', catLabel: 'Lab', keywords: 'graph bfs dfs dijkstra kruskal mst topological sort' },
    { title: 'A* Pathfinding Lab', sub: 'Editable 2D weighted grid comparing BFS, Dijkstra (h = 0), and A* (Manhattan)', href: 'labs.html#panel-astar', category: 'labs', catLabel: 'Lab', keywords: 'a* astar pathfinding heuristic manhattan dijkstra bfs weighted grid comparison' },
    { title: 'Dynamic Programming Lab', sub: 'Memoization vs tabulation, 0/1 knapsack, LCS, Fibonacci DAG', href: 'labs.html#panel-dp3d', category: 'labs', catLabel: 'Lab', keywords: 'dp dynamic programming knapsack lcs memoization tabulation' },
    { title: 'Tries & Segment Trees Lab', sub: 'Prefix trie lookup, segment tree range sums and updates', href: 'labs.html#panel-pat3d', category: 'labs', catLabel: 'Lab', keywords: 'trie prefix tree segment tree range query' },
    { title: 'Advanced DSA: DSU & Max-Flow Lab', sub: 'Union-Find path compression, Bellman-Ford, Floyd-Warshall, Edmonds-Karp', href: 'labs.html#panel-advdsa3d', category: 'labs', catLabel: 'Lab', keywords: 'dsu union find bellman ford floyd warshall max flow edmonds karp' },
    { title: 'SOC Defense Lab', sub: 'SIEM alert telemetry, attack kill chain, firewall containment', href: 'labs.html#panel-soc3d', category: 'labs', catLabel: 'Lab', keywords: 'soc siem defense kill chain containment logs' },
    { title: 'Pointers & Memory Trace Lab', sub: 'Step-by-step pointer arithmetic, pass-by-pointer, UB detection', href: 'labs.html#panel-pointers', category: 'labs', catLabel: 'Lab', keywords: 'pointers dereference address swap ub c' },
    { title: 'Bitwise & Two\'s Complement Lab', sub: '8-bit binary toggles, masks, shifts, signed overflow', href: 'labs.html#panel-bits', category: 'labs', catLabel: 'Lab', keywords: 'bitwise binary twos complement shift mask overflow' },
    { title: 'Logic Gates & Circuits Lab', sub: 'AND/OR/XOR/NAND gates, half/full adder, interactive truth tables', href: 'labs.html#panel-gates', category: 'labs', catLabel: 'Lab', keywords: 'logic gates boolean truth table adder circuit' },
    { title: 'Expression Trace & STL Complexity Lab', sub: 'Operator precedence, evaluation order, container Big-O', href: 'labs.html#panel-trace', category: 'labs', catLabel: 'Lab', keywords: 'expression precedence evaluation order complexity stl big o' },

    /* Direct Guided Practice Exercises */
    { title: 'Guided 8-Bit Binary Addition', sub: 'Predict the low byte and trace carry propagation bit by bit', href: 'labs.html#guided-addition', category: 'labs', catLabel: 'Exercise', keywords: '8-bit 8 bit addition binary sum carry out overflow guided practice' },
    { title: 'Guided Short-Circuit Evaluation', sub: 'Predict && and || results and inspect skipped right operands', href: 'labs.html#guided-short-circuit', category: 'labs', catLabel: 'Exercise', keywords: 'short circuit short-circuit logical and or boolean evaluation guided practice' },

    /* DSA Studio Views, Practice & 12 Chapters */
    { title: 'DSA Tutorial (12 Chapters)', sub: 'Structured C++20 reference from Big-O through Max-Flow', href: 'dsa.html#tutorial', category: 'dsa', catLabel: 'DSA', keywords: 'dsa tutorial chapters reference guide' },
    { title: 'DSA Live Animations (8 Visualizers)', sub: 'Sorting, binary search, BST/AVL, BFS/DFS, Dijkstra, DP, KMP', href: 'dsa.html#animations', category: 'dsa', catLabel: 'DSA', keywords: 'animations visualizer sorting binary search kmp' },
    { title: 'DSA Guided KMP Exercise', sub: 'Custom text/pattern searches, match predictions, LPS fallback inspector', href: 'dsa.html#kmp-practice', category: 'dsa', catLabel: 'Exercise', keywords: 'kmp practice exercise knuth morris pratt lps fallback string matching' },
    { title: 'DSA Interactive Labs (5 Sandboxes)', sub: 'Embedded 3D AVL, Graph, DP, Trie/SegTree, and DSU/Flow labs', href: 'dsa.html#labs', category: 'dsa', catLabel: 'DSA', keywords: 'dsa labs sandbox interactive' },
    { title: 'DSA 80-Question Quiz Bank', sub: 'Topic filters, mistake review, explanations', href: 'dsa.html#quizzes', category: 'dsa', catLabel: 'DSA', keywords: 'dsa quiz 80 questions practice' },
    { title: 'DSA Ch 1: Big-O Complexity & Cache Locality', sub: 'Asymptotics, Master Theorem, amortized analysis, CPU cache', href: 'dsa.html#ch-complexity', category: 'dsa', catLabel: 'DSA', keywords: 'big o complexity recurrence master theorem amortized cache' },
    { title: 'DSA Ch 2: Arrays, Dynamic Vectors & Linked Lists', sub: 'Contiguous layout, geometric growth, pointer chasing', href: 'dsa.html#ch-linear', category: 'dsa', catLabel: 'DSA', keywords: 'arrays vector linked list linear' },
    { title: 'DSA Ch 3: Stacks, Queues & Monotonic Deques', sub: 'LIFO/FIFO, sliding window maximum, monotonic stack', href: 'dsa.html#ch-stack-deque', category: 'dsa', catLabel: 'DSA', keywords: 'stack queue deque monotonic sliding window' },
    { title: 'DSA Ch 4: Hash Tables, Collisions & Custom Hashers', sub: 'Chaining, open addressing, load factor, splitmix64', href: 'dsa.html#ch-hashing', category: 'dsa', catLabel: 'DSA', keywords: 'hash table collision chaining probing unordered_map' },
    { title: 'DSA Ch 5: Trees, BST, AVL, Heaps, Tries & Segment Trees', sub: 'Hierarchical search, balancing, prefix & range trees', href: 'dsa.html#ch-trees', category: 'dsa', catLabel: 'DSA', keywords: 'trees bst avl heap trie segment tree' },
    { title: 'DSA Ch 6: Sorting, Binary Search & Sliding Window', sub: 'Mergesort, quicksort, predicate binary search, two pointers', href: 'dsa.html#ch-sorting', category: 'dsa', catLabel: 'DSA', keywords: 'sorting mergesort quicksort binary search two pointers' },
    { title: 'DSA Ch 7: Graph Algorithms (BFS, DFS, Dijkstra, MST)', sub: 'Adjacency lists, shortest paths, Kruskal, Kahn topo sort', href: 'dsa.html#ch-graphs', category: 'dsa', catLabel: 'DSA', keywords: 'graphs bfs dfs dijkstra mst kruskal prim topo' },
    { title: 'DSA Ch 8: Dynamic Programming & Greedy Strategies', sub: 'Optimal substructure, state transitions, knapsack, LIS', href: 'dsa.html#ch-dp', category: 'dsa', catLabel: 'DSA', keywords: 'dp dynamic programming greedy knapsack lis lcs' },
    { title: 'DSA Ch 9: String Algorithms (KMP, Rabin-Karp, Z-Algo)', sub: 'Prefix function, rolling hash, linear pattern matching', href: 'dsa.html#ch-strings', category: 'dsa', catLabel: 'DSA', keywords: 'strings kmp lps rabin karp z algorithm pattern matching' },
    { title: 'DSA Ch 10: Bit Manipulation, Backtracking & Bitmasks', sub: 'Bitwise tricks, subset enumeration, N-Queens, DP on masks', href: 'dsa.html#ch-bits', category: 'dsa', catLabel: 'DSA', keywords: 'bitmask backtracking bit manipulation subsets' },
    { title: 'DSA Ch 11: Disjoint Set Union (DSU), Fenwick & Sparse Tables', sub: 'Union by rank, BIT prefix sums, O(1) RMQ', href: 'dsa.html#ch-dsu-range', category: 'dsa', catLabel: 'DSA', keywords: 'dsu union find fenwick bit sparse table rmq' },
    { title: 'DSA Ch 12: Bellman-Ford, Floyd-Warshall & Max-Flow', sub: 'Negative weights, all-pairs paths, residual flow networks', href: 'dsa.html#ch-flow-paths', category: 'dsa', catLabel: 'DSA', keywords: 'bellman ford floyd warshall max flow dinic edmonds karp' },

    /* 7 C++17 Study Modules */
    { title: 'C++ Module: Object Lifetime & Ownership', sub: 'RAII, destructors, unique_ptr, shared_ptr, weak_ptr, moves', href: 'cpp-questions.html#module-ownership', category: 'cpp', catLabel: 'C++', keywords: 'ownership lifetime raii smart pointers unique_ptr shared_ptr weak_ptr' },
    { title: 'C++ Module: Const Correctness', sub: 'Top-level vs low-level const, const methods, constexpr, const_cast', href: 'cpp-questions.html#module-const', category: 'cpp', catLabel: 'C++', keywords: 'const correctness constexpr pointer reference qualifier' },
    { title: 'C++ Module: Templates & Type Deduction', sub: 'Function/class template deduction, auto, decltype, forwarding', href: 'cpp-questions.html#module-templates', category: 'cpp', catLabel: 'C++', keywords: 'templates deduction auto decltype ctad forwarding' },
    { title: 'C++ Module: Standard Algorithms & Iterators', sub: 'Iterator categories, strict weak ordering, erase-remove idiom', href: 'cpp-questions.html#module-algorithms', category: 'cpp', catLabel: 'C++', keywords: 'stl algorithms sort lower_bound remove erase iterators' },
    { title: 'C++ Module: Error Handling & Stack Unwinding', sub: 'Exceptions, noexcept, RAII cleanup, error codes, std::optional', href: 'cpp-questions.html#module-errors', category: 'cpp', catLabel: 'C++', keywords: 'exceptions unwinding noexcept error handling optional' },
    { title: 'C++ Module: Concurrency & Synchronization', sub: 'std::thread, mutex, scoped_lock, condition_variable, atomics', href: 'cpp-questions.html#module-concurrency', category: 'cpp', catLabel: 'C++', keywords: 'concurrency thread mutex atomic race condition_variable' },
    { title: 'C++ Module: C++17, C++20 & C++23 Versions', sub: 'Structured bindings, concepts, ranges, jthread, coroutines, expected', href: 'cpp-questions.html#module-versions', category: 'cpp', catLabel: 'C++', keywords: 'cpp17 cpp20 cpp23 versions structured bindings expected jthread' },
    { title: 'C/C++ 10-Question Practice Session', sub: 'Focused 10-question drill with separate session score & topic breakdown', href: 'cpp-questions.html?session=10', category: 'cpp', catLabel: 'C++', keywords: 'cpp 10 question short session drill practice quiz' },
    { title: 'C/C++ Review Queue Session', sub: 'Retry your flagged and missed C/C++ questions in a short session', href: 'cpp-questions.html?session=review', category: 'cpp', catLabel: 'C++', keywords: 'cpp review queue mistakes flagged retry session' },

    /* Exam Review Topic Sections & Self-Test (derived from EXAM_TOPICS) */
  ].concat(EXAM_TOPICS.map(function (topic) {
    return {
      title: 'Exam Review: ' + topic.label + ' (' + topic.count + ' Qs)',
      sub: topic.sub,
      href: 'exam_answers_all_questions.html?topic=' + topic.id,
      category: 'cpp',
      catLabel: 'Exam',
      keywords: topic.keywords
    };
  })).concat([
    { title: 'Exam Review: Self-Test Mode (' + EXAM_TOTAL_COUNT + ' Qs)', sub: 'Hide answers and test yourself across all ' + EXAM_TOTAL_COUNT + ' worked exam questions', href: 'exam_answers_all_questions.html?mode=selftest', category: 'cpp', catLabel: 'Exam', keywords: 'exam review self test mode flashcards quiz' },

    /* 2 Computer Systems Study Modules & Short Sessions */
    { title: 'Systems Module: Five-Stage Pipeline Data Hazards', sub: 'RAW dependencies, forwarding paths, load-use stalls, cycle schedule', href: 'computer-systems-structure-quiz.html#module-pipeline', category: 'systems', catLabel: 'Systems', keywords: 'pipeline data hazards raw forwarding load use stall risc-v' },
    { title: 'Systems Module: Virtual Memory & Address Translation', sub: 'VPN/offset split, 2-entry LRU TLB, page table permissions, faults', href: 'computer-systems-structure-quiz.html#module-vm', category: 'systems', catLabel: 'Systems', keywords: 'virtual memory tlb vpn ppn page table address translation' },
    { title: 'Systems 10-Question Practice Session', sub: 'Focused 10-question computer systems drill with topic breakdown', href: 'computer-systems-structure-quiz.html?session=10', category: 'systems', catLabel: 'Systems', keywords: 'systems 10 question short session drill practice quiz' },
    { title: 'Systems Review Queue Session', sub: 'Retry your flagged and missed computer systems questions', href: 'computer-systems-structure-quiz.html?session=review', category: 'systems', catLabel: 'Systems', keywords: 'systems review queue mistakes flagged retry session' },

    /* 20 SOC Analyst Guide Sections */
    { title: 'SOC: Introduction & Overview', sub: 'Security Operations Center fundamentals and workflow', href: 'soc_analyst_guide.html#intro', category: 'soc', catLabel: 'SOC', keywords: 'soc introduction overview' },
    { title: 'SOC: Career Path', sub: 'Tier 1 to Tier 3 progression and certifications', href: 'soc_analyst_guide.html#career-path', category: 'soc', catLabel: 'SOC', keywords: 'career path tier analyst' },
    { title: 'SOC: Job Hunting & Interviews', sub: 'SOC interview prep and practical portfolio', href: 'soc_analyst_guide.html#job-hunting', category: 'soc', catLabel: 'SOC', keywords: 'job hunting interviews resume' },
    { title: 'SOC: Roles Deep Dive', sub: 'Triage, incident responder, threat hunter, detection engineer', href: 'soc_analyst_guide.html#soc-roles', category: 'soc', catLabel: 'SOC', keywords: 'soc roles responsibilities' },
    { title: 'SOC: Splunk Queries (SPL)', sub: 'SPL search commands, stats, eval, rex, brute-force & lateral movement', href: 'soc_analyst_guide.html#splunk', category: 'soc', catLabel: 'SOC', keywords: 'splunk spl siem queries stats eval' },
    { title: 'SOC: Elastic Queries (KQL & Lucene)', sub: 'Kibana KQL filtering, aggregations, Windows/Sysmon detections', href: 'soc_analyst_guide.html#elastic', category: 'soc', catLabel: 'SOC', keywords: 'elastic kibana kql lucene siem' },
    { title: 'SOC: Microsoft Sentinel (KQL)', sub: 'Azure AD SigninLogs, Defender for Endpoint, Kusto queries', href: 'soc_analyst_guide.html#sentinel', category: 'soc', catLabel: 'SOC', keywords: 'sentinel microsoft kql kusto azure defender' },
    { title: 'SOC: Cloud Security', sub: 'AWS CloudTrail, Azure Activity, GCP audit log monitoring', href: 'soc_analyst_guide.html#cloud-security', category: 'soc', catLabel: 'SOC', keywords: 'cloud security aws cloudtrail azure gcp iam' },
    { title: 'SOC: Automation & SOAR', sub: 'Playbooks, enrichment pipelines, containment orchestration', href: 'soc_analyst_guide.html#soc-automation', category: 'soc', catLabel: 'SOC', keywords: 'soar automation playbooks' },
    { title: 'SOC: AI for SOC Analysts', sub: 'Prompting patterns for log triage, query drafting, rule review', href: 'soc_analyst_guide.html#ai-for-soc', category: 'soc', catLabel: 'SOC', keywords: 'ai llm soc triage' },
    { title: 'SOC: Linux Log Analysis', sub: 'auth.log, auditd, journalctl, cron/systemd persistence forensics', href: 'soc_analyst_guide.html#linux', category: 'soc', catLabel: 'SOC', keywords: 'linux logs auth auditd journalctl forensics' },
    { title: 'SOC: Detection Engineering', sub: 'Sigma rules, MITRE ATT&CK mapping, false-positive tuning', href: 'soc_analyst_guide.html#detection-engineering', category: 'soc', catLabel: 'SOC', keywords: 'detection engineering sigma mitre attck rules' },
    { title: 'SOC: Intrusion Detection (IDS/IPS)', sub: 'Suricata, Snort, Zeek network telemetry and signatures', href: 'soc_analyst_guide.html#intrusion-detection', category: 'soc', catLabel: 'SOC', keywords: 'ids ips suricata snort zeek pcap' },
    { title: 'SOC: Incident Response', sub: 'NIST SP 800-61 lifecycle: containment, eradication, recovery', href: 'soc_analyst_guide.html#incident-response', category: 'soc', catLabel: 'SOC', keywords: 'incident response nist containment eradication' },
    { title: 'SOC: Threat Hunting', sub: 'Hypothesis-driven hunting, beacons, living-off-the-land', href: 'soc_analyst_guide.html#threat-hunting', category: 'soc', catLabel: 'SOC', keywords: 'threat hunting hypothesis lotl' },
    { title: 'SOC: Tools & Techniques', sub: 'Wireshark, YARA, CyberChef, Sysinternals, VirusTotal', href: 'soc_analyst_guide.html#tools-techniques', category: 'soc', catLabel: 'SOC', keywords: 'tools wireshark yara cyberchef sysinternals' },
    { title: 'SOC: Career Development', sub: 'Home labs, CTFs, continuous learning resources', href: 'soc_analyst_guide.html#career-development', category: 'soc', catLabel: 'SOC', keywords: 'career development homelab ctf' },
    { title: 'SOC: Best Practices', sub: 'Alert hygiene, shift handoffs, documentation standards', href: 'soc_analyst_guide.html#best-practices', category: 'soc', catLabel: 'SOC', keywords: 'best practices shift handoff playbook' },
    { title: 'SOC: Interactive Alert Triage Drills (6 Scenarios)', sub: 'Hands-on alert classification and escalation exercises', href: 'soc_analyst_guide.html#triage-drills', category: 'soc', catLabel: 'SOC', keywords: 'triage drills interactive alerts scenarios' },
    { title: 'SOC: Guided Investigation Exercise', sub: 'Correlate auth logs, document audits, and user verification', href: 'soc_analyst_guide.html#soc-investigation', category: 'soc', catLabel: 'SOC', keywords: 'guided investigation session evidence timeline' }
  ]);

  var ITEMS = RAW_ITEMS.map(function (item) {
    return Object.assign({}, item, {
      requiresServer: isServerRequiredHref(item.href)
    });
  });

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9+*#]+/g, ' ')
      .trim();
  }

  function tokenize(query) {
    var norm = normalize(query);
    return norm ? norm.split(/\s+/) : [];
  }

  function scoreItem(item, tokens) {
    if (!tokens.length) return 1;
    var title = normalize(item.title);
    var sub = normalize(item.sub);
    var keywords = normalize(item.keywords);
    var cat = normalize(item.catLabel);
    var combined = title + ' ' + sub + ' ' + keywords + ' ' + cat;
    var score = 0;

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (combined.indexOf(tok) === -1) return 0;

      if (title === tok) score += 120;
      else if (title.indexOf(tok) === 0) score += 80;
      else if ((' ' + title + ' ').indexOf(' ' + tok + ' ') !== -1) score += 60;
      else if (title.indexOf(tok) !== -1) score += 45;
      else if ((' ' + keywords + ' ').indexOf(' ' + tok + ' ') !== -1) score += 32;
      else if (keywords.indexOf(tok) !== -1) score += 22;
      else if (sub.indexOf(tok) !== -1) score += 16;
      else score += 10;
    }

    if (tokens.length > 1) {
      var phrase = tokens.join(' ');
      if (title.indexOf(phrase) !== -1) score += 50;
      else if (keywords.indexOf(phrase) !== -1) score += 20;
    }

    if (item.category === 'hubs') score += 3;
    return score;
  }

  function searchWithMeta(query, options) {
    var opts = options || {};
    var category = opts.category || 'all';
    var limit = typeof opts.limit === 'number' ? opts.limit : 18;
    var tokens = tokenize(query);
    var scored = [];
    var totalInCategory = 0;

    for (var i = 0; i < ITEMS.length; i++) {
      var item = ITEMS[i];
      if (category !== 'all' && item.category !== category) continue;
      totalInCategory += 1;
      var s = scoreItem(item, tokens);
      if (s > 0) {
        scored.push({ item: item, score: s, order: i });
      }
    }

    if (tokens.length) {
      scored.sort(function (a, b) {
        return b.score - a.score || a.order - b.order;
      });
    }

    var sliced = scored.slice(0, limit).map(function (entry) {
      return entry.item;
    });

    return {
      items: sliced,
      totalMatches: scored.length,
      totalInCategory: totalInCategory,
      totalCatalog: ITEMS.length,
      truncated: scored.length > sliced.length,
      hasQuery: tokens.length > 0
    };
  }

  function searchItems(query, options) {
    return searchWithMeta(query, options).items;
  }

  root.compendiumSearch = {
    CATEGORIES: CATEGORIES,
    EXAM_TOPICS: EXAM_TOPICS,
    ITEMS: ITEMS,
    isServerRequiredHref: isServerRequiredHref,
    normalize: normalize,
    tokenize: tokenize,
    scoreItem: scoreItem,
    searchItems: searchItems,
    searchWithMeta: searchWithMeta
  };
})(typeof window !== 'undefined' ? window : globalThis);
