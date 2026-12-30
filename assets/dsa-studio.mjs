/* ==========================================================================
   DSA Section Controller (dsa.html)
   4-Pillar Workspace:
     1. Full DSA Tutorial & Modern C++17/20 Examples (12 chapters + TOC + search)
     2. Interactive Animations Studio (Big-O, Vector Shift, Monotonic Deque,
        Hash Table Rehash, 4-Algorithm Sorting Race, KMP, DSU, Fenwick Tree)
     3. Embedded Interactive DSA Labs (AVL/Heap/Sort, Graphs, DP, Trie/SegTree, DSU/Flow/Paths)
     4. DSA Quiz Studio (80 C++ & DSA questions across 10 topics, localStorage)
   ========================================================================== */
import {
  DSA_TOPICS,
  DSA_QUIZ_BANK,
  filterDsaQuestions,
  scoreDsaAttempt,
  computeTopicBreakdown,
  evaluateComplexityCurves,
  buildVectorInsertAnimation,
  buildMonotonicDequeSteps,
  createHashTableState,
  hashTableInsert,
  generateSortRaceFrames,
  computeKmpLps,
  buildKmpMatchSteps
} from './dsa-quiz-data.mjs';
import './study-flags.js';
import { installLabPlaybackPolicy } from './labs3d/motion-policy.mjs';
import { initKmpPractice } from './dsa-kmp-practice.mjs';
import {
  runDsuSteps,
  createFenwickState,
  fenwickAddSteps,
  fenwickPrefixSumSteps
} from './labs3d/expansion-logic.mjs';

const QUIZ_STORAGE_KEY = 'dsa-quiz-progress-v1';
const LAB_MASTERY_KEY = 'mcq-labs-mastery-v1';

// These chapters have closer matches in the full lab workspace.
const CHAPTER_LAB_LINKS = {
  'ch-linear': 'labs.html#stl3d',
  'ch-stack-deque': 'labs.html#stl3d',
  'ch-hashing': 'labs.html#stl3d',
  'ch-bits': 'labs.html#bits'
};
function chapterLabLink(href) {
  const url = new URL(href, window.location.href);
  const study = new URLSearchParams(window.location.search).get('study');
  if (['beginner', 'intermediate', 'exam'].includes(study)) url.searchParams.set('study', study);
  return url.href;
}

const COMPLEXITY_MATRIX = [
  { ds: 'std::vector<T>', access: 'O(1)', search: 'O(n)', insert: 'O(1)* back / O(n) mid', erase: 'O(1) back / O(n) mid', space: 'O(n) contiguous' },
  { ds: 'std::deque<T>', access: 'O(1)', search: 'O(n)', insert: 'O(1) ends / O(n) mid', erase: 'O(1) ends / O(n) mid', space: 'O(n) chunked' },
  { ds: 'std::list<T>', access: 'O(n)', search: 'O(n)', insert: 'O(1) with iter', erase: 'O(1) with iter', space: 'O(n) + 2 ptrs/node' },
  { ds: 'std::unordered_map', access: 'O(1) avg / O(n) worst', search: 'O(1) avg / O(n) worst', insert: 'O(1)* avg', erase: 'O(1) avg', space: 'O(n + buckets)' },
  { ds: 'std::map / std::set (RB-Tree)', access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', erase: 'O(log n)', space: 'O(n)' },
  { ds: 'std::priority_queue (Heap)', access: 'O(1) top', search: 'O(n)', insert: 'O(log n)', erase: 'O(log n) pop', space: 'O(n) flat array' },
  { ds: 'Prefix Trie (length L)', access: 'O(L)', search: 'O(L)', insert: 'O(L)', erase: 'O(L)', space: 'O(nodes * alphabet)' },
  { ds: 'Disjoint Set Union (DSU)', access: 'O(alpha(n)) find', search: 'O(alpha(n))', insert: 'O(alpha(n)) unite', erase: 'N/A (offline rollback)', space: 'O(n)' },
  { ds: 'Fenwick Tree (BIT)', access: 'O(log n) prefix', search: 'O(log n)', insert: 'O(log n) add', erase: 'O(n) build', space: 'O(n)' },
  { ds: 'Segment Tree', access: 'O(log n) range', search: 'O(log n)', insert: 'O(log n) update', erase: 'O(n) build', space: 'O(4n)' }
];

const DSA_CHAPTERS = [
  {
    id: 'ch-complexity',
    num: '01',
    title: 'Big-O Complexity, Recurrences & Cache Locality',
    subtitle: 'Asymptotic bounds, Master Theorem, amortized growth & hardware reality',
    keywords: 'big-o complexity master theorem amortized cache locality row major space harmonic',
    intro: 'Algorithm analysis predicts how runtime and memory scale as input size n grows from hundreds to millions. In C++, pairing asymptotic Big-O analysis with CPU cache locality explains why a contiguous std::vector often beats pointer-chasing trees for moderate n.',
    concepts: [
      {
        heading: 'Core Asymptotic Rules & Master Theorem',
        bullets: [
          'Drop lower-order terms and constant multipliers: 3n log n + 50n + 12 = \u0398(n log n).',
          'Master Theorem for T(n) = aT(n/b) + f(n): compare f(n) against n^(log_b a). Merge Sort (a=2, b=2, f=n) hits Case 2 \u2192 \u0398(n log n).',
          'Harmonic sums appear in sieves and divisor loops: n/1 + n/2 + ... + n/n = \u0398(n log n).',
          'Amortized analysis spreads rare expensive work (like 2x vector reallocation) across cheap operations for O(1) amortized push_back.'
        ]
      },
      {
        heading: 'C++ Memory & Cache Locality',
        bullets: [
          'Many CPUs use 64-byte cache lines, which hold 16 four-byte ints. Sequential scans can benefit from hardware prefetching.',
          'Row-major traversal (a[r][c]) accesses adjacent memory; column-major traversal (a[c][r]) strides across cache lines.',
          'Call-stack space counts toward auxiliary space: recursive binary search uses O(log n) stack frames while iterative uses O(1).',
          'Pre-allocating capacity with v.reserve(n) avoids repeated reallocations and pointer invalidations.'
        ]
      }
    ],
    showMatrix: true,
    codeTitle: 'complexity_patterns.cpp (C++17)',
    code: [
      '#include <vector>',
      '',
      '// Harmonic divisor count: Theta(n log n) total work, not O(n^2)',
      'std::vector<int> count_divisors(int n) {',
      '  std::vector<int> div(n + 1, 0);',
      '  for (int i = 1; i <= n; ++i) {',
      '    for (int j = i; j <= n; j += i) {',
      '      div[j]++;',
      '    }',
      '  }',
      '  return div;',
      '}',
      '',
      '// Row-major sum: O(R * C) with optimal L1 cache line hits',
      'long long sum_matrix(const std::vector<std::vector<int>>& grid) {',
      '  long long total = 0;',
      '  for (const auto& row : grid)',
      '    for (int x : row) total += x;',
      '  return total;',
      '}'
    ],
    trap: 'Do not confuse worst-case single-operation cost with amortized cost: std::vector::push_back is O(n) on a reallocation step, yet O(1) amortized over n insertions.',
    animId: 'bigo',
    labId: 'ds3d',
    quizTopic: 'complexity'
  },
  {
    id: 'ch-linear',
    num: '02',
    title: 'Arrays, Dynamic Vectors & Linked Lists',
    subtitle: 'Contiguous buffers, iterator invalidation, in-place reversal & Floyd cycle detection',
    keywords: 'array vector linked list pointer iterator invalidation floyd cycle reverse struct class access inheritance',
    intro: 'Arrays and std::vector deliver O(1) random access and unbeatable cache locality, while linked lists offer O(1) node splicing given an iterator or predecessor pointer at the cost of extra pointer memory and cache misses.',
    concepts: [
      {
        heading: 'std::vector Internals',
        bullets: [
          'Tracks three words on the stack: data pointer, size, and capacity (typically 24 bytes on 64-bit platforms).',
          'Growing past capacity allocates a new contiguous heap block (usually 2x), moves elements, and frees the old block.',
          'Any reallocation invalidates ALL raw pointers, references, and iterators into the vector.',
          'Inserting or erasing at index i shifts (n - i) elements in O(n) time.'
        ]
      },
      {
        heading: 'struct and class in C++',
        bullets: [
          'Both class-keys define class types with the same capabilities, including constructors, member functions, inheritance, and virtual functions.',
          'A struct defaults to public member access; a class defaults to private member access. Explicit public, protected, and private labels work in both.',
          'The default base-class access also differs. struct Derived : Base uses public inheritance, while class Derived : Base uses private inheritance. Specify the access explicitly when it matters.'
        ]
      },
      {
        heading: 'Linked List Pointer Patterns',
        bullets: [
          'Use a stack-allocated dummy sentinel node (Node dummy{0, head}) to eliminate head-insert edge cases.',
          'In-place reversal needs three pointers (prev, cur, next) in O(n) time and O(1) space.',
          'Floyd Tortoise & Hare advances slow by 1 and fast by 2 to detect cycles in O(1) space; resetting one pointer to head finds the cycle entry.',
          'Fast/slow pointers also locate the middle node in a single pass for Merge Sort on lists.'
        ]
      }
    ],
    codeTitle: 'linked_list_patterns.cpp (C++17)',
    code: [
      '// struct and class differ in their default access.',
      'struct PublicNode { int value = 0; };',
      'class PrivateNode {',
      'public:',
      '  int value = 0; // explicit public access',
      '};',
      'struct Base {};',
      'struct PublicDerived : Base {};  // public inheritance',
      'class PrivateDerived : Base {};  // private inheritance',
      '',
      'struct ListNode {',
      '  int val;',
      '  ListNode* next = nullptr;',
      '};',
      '',
      '// In-place reversal: O(n) time, O(1) extra space',
      'ListNode* reverse_list(ListNode* head) {',
      '  ListNode* prev = nullptr;',
      '  for (ListNode* cur = head; cur != nullptr; ) {',
      '    ListNode* nxt = cur->next;',
      '    cur->next = prev;',
      '    prev = cur;',
      '    cur = nxt;',
      '  }',
      '  return prev;',
      '}',
      '',
      '// Floyd cycle detection: returns true if a cycle exists',
      'bool has_cycle(ListNode* head) {',
      '  ListNode *slow = head, *fast = head;',
      '  while (fast && fast->next) {',
      '    slow = slow->next;',
      '    fast = fast->next->next;',
      '    if (slow == fast) return true;',
      '  }',
      '  return false;',
      '}'
    ],
    trap: 'Never hold a reference `int& x = v[0]` across `v.push_back(...)` unless `v.reserve(...)` guarantees capacity will not grow; reallocation turns `x` into a dangling reference (Undefined Behavior).',
    animId: 'vector',
    labId: 'pat3d',
    quizTopic: 'linear'
  },
  {
    id: 'ch-stack-deque',
    num: '03',
    title: 'Stacks, Queues & Monotonic Deques',
    subtitle: 'LIFO/FIFO container adapters, Next Greater Element & O(n) Sliding Window Maximum',
    keywords: 'stack queue deque monotonic next greater sliding window maximum lifo fifo',
    intro: 'Stacks and queues restrict where elements enter and leave so invariants stay simple and fast. Maintaining monotonic order inside a stack or deque collapses many seemingly O(n^2) range-extremum queries into crisp O(n) single-pass solutions.',
    concepts: [
      {
        heading: 'STL Container Adapters',
        bullets: [
          'std::stack<T> (LIFO) and std::queue<T> (FIFO) default to std::deque<T> as their underlying container.',
          'std::deque uses a map of fixed-size contiguous blocks, giving O(1) push/pop at BOTH ends plus O(1) operator[] access.',
          'Two stacks simulate a FIFO queue with O(1) amortized dequeue by transferring inStack -> outStack only when outStack empties.',
          'Iterative DFS uses an explicit stack; BFS level traversal uses a FIFO queue.'
        ]
      },
      {
        heading: 'Monotonic Stack & Deque Invariant',
        bullets: [
          'Store INDICES (not just values) so you can check both value ordering and sliding-window expiration.',
          'Monotonic decreasing deque for Sliding Window Max: pop expired front indices (idx <= i - k), pop smaller back values, push i; front is always the window maximum.',
          'Every index is pushed once and popped at most once -> <= 2n operations total = O(n).',
          'Monotonic stacks also solve Largest Rectangle in Histogram, Daily Temperatures, and Stock Span.'
        ]
      }
    ],
    codeTitle: 'monotonic_deque_max.cpp (C++17)',
    code: [
      '#include <deque>',
      '#include <vector>',
      '',
      '// Sliding Window Maximum in O(n) time, O(k) space',
      'std::vector<int> max_sliding_window(const std::vector<int>& nums, int k) {',
      '  std::deque<int> dq; // indices with strictly decreasing nums[idx]',
      '  std::vector<int> ans;',
      '  ans.reserve(nums.size() - k + 1);',
      '  for (int i = 0; i < static_cast<int>(nums.size()); ++i) {',
      '    if (!dq.empty() && dq.front() <= i - k) dq.pop_front();',
      '    while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();',
      '    dq.push_back(i);',
      '    if (i >= k - 1) ans.push_back(nums[dq.front()]);',
      '  }',
      '  return ans;',
      '}'
    ],
    trap: 'Calling `st.pop()` or `q.front()` on an empty C++ STL stack/queue is Undefined Behavior (it does NOT throw). Always guard with `if (!dq.empty())`.',
    animId: 'deque',
    labId: 'pat3d',
    quizTopic: 'linear'
  },
  {
    id: 'ch-hashing',
    num: '04',
    title: 'Hash Tables, Collisions & Custom Hashers',
    subtitle: 'Separate chaining, load factor rehashing, O(1) average lookup & anti-collision defense',
    keywords: 'hash table unordered_map collision chaining open addressing load factor rehash',
    intro: 'Hash tables map arbitrary keys to bucket indices in O(1) average time. Understanding collision resolution, load factor thresholds, and why adversarial integer keys can degrade std::unordered_map to O(n) is critical in both systems and interview code.',
    concepts: [
      {
        heading: 'Separate Chaining vs Open Addressing',
        bullets: [
          'C++ std::unordered_map mandates separate chaining (bucket array of linked node chains) to guarantee reference stability on rehash.',
          'Load factor alpha = count / bucket_count. When alpha exceeds max_load_factor() (default 1.0), the table allocates more buckets and re-inserts every key.',
          'Open addressing (linear probing, Robin Hood, SwissTable) stores entries inline for superior L1 cache density but requires tombstones on delete.',
          'Pre-sizing with mp.reserve(n) eliminates intermediate rehashes and cuts runtime dramatically.'
        ]
      },
      {
        heading: 'Custom Keys & Collision Safety',
        bullets: [
          'To use a custom struct (or std::pair) as a key, provide both operator== and a hash functor.',
          'libstdc++ std::hash<int> is the identity function! Predictable multiples of prime bucket counts can force O(n) worst-case collisions.',
          'Mixing keys with a randomized SplitMix64 hash defends against hash-flooding DoS attacks.',
          'Classic hashing patterns: Two-Sum complement lookup, prefix-sum frequency map (subarray sum = K), and LRU Cache (list + unordered_map).'
        ]
      }
    ],
    codeTitle: 'custom_hash_subarray.cpp (C++17)',
    code: [
      '#include <cstdint>',
      '#include <unordered_map>',
      '#include <vector>',
      '',
      '// SplitMix64 mixer prevents adversarial integer hash collisions',
      'struct SafeHash {',
      '  size_t operator()(uint64_t x) const noexcept {',
      '    x += 0x9e3779b97f4a7c15ULL;',
      '    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;',
      '    x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;',
      '    return static_cast<size_t>(x ^ (x >> 31));',
      '  }',
      '};',
      '',
      '// Count subarrays whose sum equals target k in O(n) average time',
      'int subarray_sum_equals_k(const std::vector<int>& a, int k) {',
      '  std::unordered_map<long long, int, SafeHash> freq;',
      '  freq.reserve(a.size() * 2);',
      '  freq[0] = 1;',
      '  long long pref = 0;',
      '  int count = 0;',
      '  for (int x : a) {',
      '    pref += x;',
      '    if (auto it = freq.find(pref - k); it != freq.end()) count += it->second;',
      '    freq[pref]++;',
      '  }',
      '  return count;',
      '}'
    ],
    trap: 'Using `mp[key]` merely to check existence INSERTS a default-constructed `0` entry into `std::unordered_map`, inflating size and potentially triggering a rehash. Use `mp.find(key)` or C++20 `mp.contains(key)`.',
    animId: 'hash',
    labId: 'ds3d',
    quizTopic: 'linear'
  },
  {
    id: 'ch-trees',
    num: '05',
    title: 'Trees, BST, AVL, Heaps, Tries & Segment Trees',
    subtitle: 'Self-balancing trees, 0-indexed binary heaps, prefix tries & O(log n) range queries',
    keywords: 'tree bst avl rotation red-black heap priority_queue trie segment tree',
    intro: 'Hierarchical structures turn O(n) linear scans into O(log n) logarithmic paths. Each variant specializes for a distinct query shape: ordered predecessors (BST/AVL/RB-Tree), dynamic min/max (Binary Heap), string prefixes (Trie), and mutable interval aggregates (Segment Tree).',
    concepts: [
      {
        heading: 'BST, AVL & Red-Black Trees',
        bullets: [
          'In-order traversal (Left, Root, Right) of any BST visits keys in sorted order.',
          'Inserting sorted keys into an unbalanced BST creates a height-n chain (O(n) search).',
          'AVL trees enforce |height(L) - height(R)| <= 1 using four rotations: LL (Right), RR (Left), LR (Left-Right), RL (Right-Left).',
          'C++ std::map and std::set are commonly implemented with red-black trees. The standard requires logarithmic lookup and ordinary insertion, and does not specify the representation.'
        ]
      },
      {
        heading: 'Binary Heaps, Tries & Segment Trees',
        bullets: [
          '0-indexed Binary Heap in a flat vector: left = 2i + 1, right = 2i + 2, parent = (i - 1) / 2. Floyd bottom-up build runs in O(n).',
          'std::priority_queue<int> is a MAX-heap by default; pass std::greater<int> for a MIN-heap.',
          'Prefix Trie searches any word or prefix of length L in O(L) time, completely independent of dictionary size N.',
          'Segment Tree stores hierarchical range aggregates in a 4*n array for O(log n) range query AND O(log n) point update.'
        ]
      }
    ],
    codeTitle: 'segment_tree_and_heap.cpp (C++17)',
    code: [
      '#include <functional>',
      '#include <queue>',
      '#include <vector>',
      '',
      '// Min-Heap declaration in C++ STL',
      'using MinHeap = std::priority_queue<int, std::vector<int>, std::greater<int>>;',
      '',
      '// 1-indexed Recursive Segment Tree for Range Sum + Point Update',
      'struct SegTree {',
      '  int n;',
      '  std::vector<long long> tree;',
      '  explicit SegTree(const std::vector<int>& a) : n(a.size()), tree(4 * n, 0) {',
      '    build(1, 0, n - 1, a);',
      '  }',
      '  void build(int idx, int l, int r, const std::vector<int>& a) {',
      '    if (l == r) { tree[idx] = a[l]; return; }',
      '    int m = l + (r - l) / 2;',
      '    build(2 * idx, l, m, a);',
      '    build(2 * idx + 1, m + 1, r, a);',
      '    tree[idx] = tree[2 * idx] + tree[2 * idx + 1];',
      '  }',
      '  void update(int idx, int l, int r, int pos, int val) {',
      '    if (l == r) { tree[idx] = val; return; }',
      '    int m = l + (r - l) / 2;',
      '    if (pos <= m) update(2 * idx, l, m, pos, val);',
      '    else update(2 * idx + 1, m + 1, r, pos, val);',
      '    tree[idx] = tree[2 * idx] + tree[2 * idx + 1];',
      '  }',
      '  long long query(int idx, int l, int r, int ql, int qr) const {',
      '    if (qr < l || r < ql) return 0;',
      '    if (ql <= l && r <= qr) return tree[idx];',
      '    int m = l + (r - l) / 2;',
      '    return query(2 * idx, l, m, ql, qr) + query(2 * idx + 1, m + 1, r, ql, qr);',
      '  }',
      '};'
    ],
    trap: 'Allocating only `2 * n` entries for a recursive 1-indexed Segment Tree causes out-of-bounds memory corruption whenever `n` is not a power of two; always size it to `4 * n`.',
    animId: 'bigo',
    labId: 'ds3d',
    quizTopic: 'trees'
  },
  {
    id: 'ch-sorting',
    num: '06',
    title: 'Sorting, Binary Search & Sliding Window',
    subtitle: 'Introsort, Merge Sort stability, non-comparison sorts & overflow-safe binary search',
    keywords: 'sort merge quick heap introsort radix counting binary search lower_bound sliding window',
    intro: 'Sorting unlocks O(log n) binary search, duplicate detection, greedy interval scheduling, and two-pointer sweeps. Knowing stability, worst-case guarantees, and binary-search-on-answer invariants turns complex optimization problems into short loops.',
    concepts: [
      {
        heading: 'Comparison vs Non-Comparison Sorting',
        bullets: [
          'Any comparison sort requires Omega(n log n) comparisons in the worst case (decision tree height >= log2(n!)).',
          'Merge Sort: guaranteed O(n log n), stable, O(n) extra buffer. std::stable_sort uses Merge Sort.',
          'std::sort requires O(n log n) comparisons in the worst case. A common implementation uses introsort with a depth cap, heapsort fallback, and insertion sort for small partitions.',
          'Counting Sort O(n + k) and Radix Sort O(d * (n + B)) beat O(n log n) by indexing integer digits directly.'
        ]
      },
      {
        heading: 'Binary Search & Two-Pointer Invariants',
        bullets: [
          'Always compute `mid = lo + (hi - lo) / 2` to prevent signed 32-bit integer overflow (UB).',
          'Half-open lower_bound [lo, hi): while (lo < hi), if (a[mid] < target) lo = mid + 1; else hi = mid. Terminates with lo == first index >= target.',
          'Binary Search on Answer applies whenever predicate P(x) is monotonic (false, false, ..., true, true).',
          'Sliding Window requires monotonicity (e.g. non-negative numbers for sum >= target); negative numbers break window shrinking.'
        ]
      }
    ],
    codeTitle: 'binary_search_and_merge.cpp (C++17)',
    code: [
      '#include <algorithm>',
      '#include <vector>',
      '',
      '// Overflow-safe half-open lower_bound: first index with a[i] >= target',
      'int lower_bound_idx(const std::vector<int>& a, int target) {',
      '  int lo = 0, hi = static_cast<int>(a.size());',
      '  while (lo < hi) {',
      '    int mid = lo + (hi - lo) / 2;',
      '    if (a[mid] < target) lo = mid + 1;',
      '    else hi = mid;',
      '  }',
      '  return lo;',
      '}',
      '',
      '// Custom comparator for std::sort: MUST be a strict weak ordering (<, never <=)',
      'void sort_intervals(std::vector<std::pair<int, int>>& ivs) {',
      '  std::sort(ivs.begin(), ivs.end(), [](const auto& a, const auto& b) {',
      '    return a.second != b.second ? a.second < b.second : a.first < b.first;',
      '  });',
      '}'
    ],
    trap: 'Returning `<=` instead of `<` in a `std::sort` comparator violates Strict Weak Ordering and can trigger out-of-bounds reads or infinite loops (Undefined Behavior).',
    animId: 'sort',
    labId: 'ds3d',
    quizTopic: 'sorting'
  },
  {
    id: 'ch-graphs',
    num: '07',
    title: 'Graph Algorithms: BFS, DFS, Dijkstra, MST & Topo Sort',
    subtitle: 'Adjacency lists, shortest paths, 3-color cycle detection, Union-Find & DAG ordering',
    keywords: 'graph bfs dfs dijkstra bellman-ford kruskal prim mst union-find dsu topological kahn dag',
    intro: 'Graphs model networks, dependencies, maps, and state transitions. Choosing an adjacency list (O(V + E) memory) and matching the right traversal to edge weights (unweighted BFS, non-negative Dijkstra, negative Bellman-Ford, spanning tree Kruskal) solves the vast majority of graph tasks.',
    concepts: [
      {
        heading: 'Traversals, DAGs & Cycle Detection',
        bullets: [
          'BFS (FIFO queue) explores vertices by hop count and guarantees shortest paths in unweighted graphs in O(V + E).',
          'DFS (stack/recursion) tracks 3 colors (0=unvisited, 1=active/GRAY, 2=done/BLACK) to detect directed cycles via back edges to GRAY ancestors.',
          'Kahn Algorithm (BFS Topological Sort) peels in-degree-0 vertices; if emitted.size() < V, the directed graph contains a cycle.',
          'Bipartite checking colors neighbors alternately with BFS/DFS; an odd cycle means non-bipartite.'
        ]
      },
      {
        heading: 'Weighted Shortest Paths & MST (DSU)',
        bullets: [
          'Dijkstra uses a Min-Heap in O((V + E) log V) for non-negative edge weights; skip stale popped entries where d > dist[u].',
          'Negative weights break Dijkstra greedy finalization; use Bellman-Ford in O(V * E) (also detects negative cycles).',
          'Kruskal MST sorts edges by weight and greedily merges components with Union-Find until V - 1 edges are chosen.',
          'Disjoint Set Union (DSU) with Path Compression + Union by Rank runs in O(alpha(V)) amortized time per operation.'
        ]
      }
    ],
    codeTitle: 'dijkstra_and_dsu.cpp (C++17)',
    code: [
      '#include <limits>',
      '#include <numeric>',
      '#include <queue>',
      '#include <vector>',
      '',
      'using Edge = std::pair<int, int>; // {neighbor, weight}',
      'constexpr long long INF = std::numeric_limits<long long>::max() / 4;',
      '',
      '// Dijkstra with Min-Heap: O((V + E) log V) for non-negative weights',
      'std::vector<long long> dijkstra(int n, int src, const std::vector<std::vector<Edge>>& adj) {',
      '  std::vector<long long> dist(n, INF);',
      '  using State = std::pair<long long, int>;',
      '  std::priority_queue<State, std::vector<State>, std::greater<State>> pq;',
      '  dist[src] = 0;',
      '  pq.push({0, src});',
      '  while (!pq.empty()) {',
      '    auto [d, u] = pq.top(); pq.pop();',
      '    if (d > dist[u]) continue; // Skip stale heap entry',
      '    for (auto [v, w] : adj[u]) {',
      '      if (d + w < dist[v]) {',
      '        dist[v] = d + w;',
      '        pq.push({dist[v], v});',
      '      }',
      '    }',
      '  }',
      '  return dist;',
      '}',
      '',
      '// Disjoint Set Union (Union-Find) with Path Compression + Rank',
      'struct DSU {',
      '  std::vector<int> parent, rank;',
      '  explicit DSU(int n) : parent(n), rank(n, 0) { std::iota(parent.begin(), parent.end(), 0); }',
      '  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }',
      '  bool unite(int a, int b) {',
      '    a = find(a); b = find(b);',
      '    if (a == b) return false;',
      '    if (rank[a] < rank[b]) std::swap(a, b);',
      '    parent[b] = a;',
      '    if (rank[a] == rank[b]) rank[a]++;',
      '    return true;',
      '  }',
      '};'
    ],
    trap: 'Forgetting `if (d > dist[u]) continue;` in lazy-heap Dijkstra re-relaxes all outgoing edges of stale heap entries and can blow up runtime to O(E^2) on dense graphs.',
    animId: 'bigo',
    labId: 'graph3d',
    quizTopic: 'graphs'
  },
  {
    id: 'ch-dp',
    num: '08',
    title: 'Dynamic Programming & Greedy Strategies',
    subtitle: 'Optimal substructure, state transitions, 1D knapsack rolling arrays, LCS, LIS & greedy proofs',
    keywords: 'dynamic programming dp memoization tabulation knapsack lcs lis coin change kadane greedy',
    intro: 'Dynamic Programming eliminates exponential recomputation whenever subproblems overlap and compose optimally. Every DP solution follows four steps: define the state, write the recurrence transition, set base cases, and choose a safe topological evaluation order.',
    concepts: [
      {
        heading: 'Core DP Families',
        bullets: [
          '1D Linear DP: Climbing Stairs, House Robber, Coin Change, Kadane Max Subarray (O(n) time, O(1) space).',
          '0/1 Knapsack: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]]). Compressing to 1D dp[w] REQUIRES iterating w backward (W down to wt[i]).',
          '2D Sequence DP: Longest Common Subsequence (LCS) and Edit Distance compare prefixes s1[0..i-1] and s2[0..j-1] in O(m * n).',
          'Patience Sorting LIS maintains tails[] + std::lower_bound to compute Longest Increasing Subsequence length in O(n log n).'
        ]
      },
      {
        heading: 'When Greedy Works vs Fails',
        bullets: [
          'Greedy works when a locally optimal choice never blocks the global optimum (proven by Exchange Argument): Activity Selection (earliest finish), Huffman Coding, Kruskal/Prim MST, Dijkstra (>= 0 weights).',
          'Greedy FAILS on general Coin Change (coins {1, 5, 6, 8}, target 11 -> greedy picks 8+1+1+1=4 coins, DP finds 5+6=2) and 0/1 Knapsack.',
          'Bottom-up tabulation avoids recursion call-stack overflow on deep chains (n = 200,000) and enables O(1)/O(W) rolling-array memory.'
        ]
      }
    ],
    codeTitle: 'dp_knapsack_and_lis.cpp (C++17)',
    code: [
      '#include <algorithm>',
      '#include <vector>',
      '',
      '// 0/1 Knapsack in O(n * W) time and O(W) rolling-array space',
      'int knapsack_01(const std::vector<int>& wt, const std::vector<int>& val, int W) {',
      '  std::vector<int> dp(W + 1, 0);',
      '  for (size_t i = 0; i < wt.size(); ++i) {',
      '    // Iterate BACKWARD so item i is considered at most once',
      '    for (int w = W; w >= wt[i]; --w) {',
      '      dp[w] = std::max(dp[w], val[i] + dp[w - wt[i]]);',
      '    }',
      '  }',
      '  return dp[W];',
      '}',
      '',
      '// Longest Increasing Subsequence length in O(n log n)',
      'int lis_length(const std::vector<int>& nums) {',
      '  std::vector<int> tails;',
      '  for (int x : nums) {',
      '    auto it = std::lower_bound(tails.begin(), tails.end(), x);',
      '    if (it == tails.end()) tails.push_back(x);',
      '    else *it = x;',
      '  }',
      '  return static_cast<int>(tails.size());',
      '}'
    ],
    trap: 'Iterating `for (int w = wt[i]; w <= W; ++w)` forward in 1D Knapsack reuses item `i` unlimited times (Unbounded Knapsack), silently producing wrong answers for 0/1 Knapsack.',
    animId: 'bigo',
    labId: 'dp3d',
    quizTopic: 'dp'
  },
  {
    id: 'ch-strings',
    num: '09',
    title: 'String Algorithms: KMP, Rabin-Karp & Z-Algorithm',
    subtitle: 'Linear O(n + m) pattern matching, prefix-function fallbacks, rolling hashes & string_view',
    keywords: 'string kmp lps prefix function rabin-karp rolling hash z-algorithm manacher aho-corasick string_view',
    intro: 'Naive substring search backtracks to O(n * m) on repetitive inputs like searching "AAAB" in "AAAAAAAAB". KMP and the Z-Algorithm exploit prefix-suffix self-similarity to guarantee strictly linear O(n + m) matching, while Rabin-Karp rolling hashes power multi-pattern fingerprinting and plagiarism detection.',
    concepts: [
      {
        heading: 'KMP Prefix Function & Z-Algorithm',
        bullets: [
          'KMP builds lps[i] = length of the longest proper prefix of pattern[0..i] that is also a suffix.',
          'On mismatch at pattern[j], KMP never moves text pointer i backward; it jumps j = lps[j - 1] in O(1) amortized, guaranteeing O(n + m) worst case.',
          'Z-Algorithm computes Z[i] = LCP(s, s[i..]) in O(n) by tracking the rightmost matching Z-box [L, R].',
          'Aho-Corasick merges a Trie with KMP failure links to match thousands of signatures simultaneously in one linear pass.'
        ]
      },
      {
        heading: 'Rolling Hash & Zero-Copy C++17 string_view',
        bullets: [
          'Rabin-Karp treats a window as a base-B polynomial mod M, sliding across the text in O(1) per character; always verify exact characters on hash hits to rule out collisions.',
          'Use double-hashing (two independent prime moduli) when collision resistance is critical.',
          'Prefer `std::string_view` for read-only slicing: `sv.substr(pos, len)` runs in O(1) with zero heap allocations.',
          'Never concatenate in a loop with `s = s + c` (O(n^2) copies); use `s.push_back(c)` or `s += c`.'
        ]
      }
    ],
    codeTitle: 'kmp_pattern_search.cpp (C++17)',
    code: [
      '#include <string_view>',
      '#include <vector>',
      '',
      '// Precompute KMP prefix-function (LPS / pi[]) in O(m)',
      'std::vector<int> build_lps(std::string_view pat) {',
      '  std::vector<int> lps(pat.size(), 0);',
      '  for (size_t i = 1, len = 0; i < pat.size(); ) {',
      '    if (pat[i] == pat[len]) lps[i++] = static_cast<int>(++len);',
      '    else if (len > 0) len = lps[len - 1];',
      '    else lps[i++] = 0;',
      '  }',
      '  return lps;',
      '}',
      '',
      '// Return all starting indices where pat occurs in text: O(n + m)',
      'std::vector<int> kmp_search(std::string_view text, std::string_view pat) {',
      '  if (pat.empty()) return {};',
      '  auto lps = build_lps(pat);',
      '  std::vector<int> hits;',
      '  for (size_t i = 0, j = 0; i < text.size(); ) {',
      '    if (text[i] == pat[j]) {',
      '      ++i; ++j;',
      '      if (j == pat.size()) { hits.push_back(static_cast<int>(i - j)); j = lps[j - 1]; }',
      '    } else if (j > 0) {',
      '      j = lps[j - 1];',
      '    } else {',
      '      ++i;',
      '    }',
      '  }',
      '  return hits;',
      '}'
    ],
    trap: 'Never return a `std::string_view` referring to a local `std::string` destroyed at function exit; it becomes a dangling view (Undefined Behavior).',
    animId: 'kmp',
    labId: 'pat3d',
    quizTopic: 'strings'
  },
  {
    id: 'ch-bits',
    num: '10',
    title: 'Bit Manipulation, Backtracking & Bitmasking',
    subtitle: 'C++20 <bit>, Kernighan trick, O(3^n) submask loops, N-Queens pruning & Meet-in-the-Middle',
    keywords: 'bit manipulation bitwise xor popcount kernighan bitmask backtracking n-queens meet in the middle',
    intro: 'Bitwise operations turn set membership, subset DP, and backtracking constraint checks into single-cycle CPU instructions. Paired with systematic backtracking pruning and Meet-in-the-Middle splitting, they solve combinatorial search problems that defeat naive recursion.',
    concepts: [
      {
        heading: 'Essential Bitwise Idioms & C++20 <bit>',
        bullets: [
          'Clear lowest set bit: `x &= (x - 1)` (Brian Kernighan popcount loop). Isolate lowest set bit: `x & -x`.',
          'Power-of-two test: `n > 0 && (n & (n - 1)) == 0`, or C++20 `std::has_single_bit(u)`.',
          'XOR cancels pairs (`a ^ a == 0`), solving Single Number and missing-integer problems in O(n) time and O(1) space.',
          'Submask iteration `for (int s = m; s; s = (s - 1) & m)` visits all submasks of all masks in O(3^n) total time.'
        ]
      },
      {
        heading: 'Backtracking Pruning & Meet-in-the-Middle',
        bullets: [
          'Backtracking follows Choose -> Explore -> Unchoose; prune invalid branches immediately using bitmasks (e.g. col, diag1, diag2 in N-Queens).',
          'Use unsigned literals (`1U << k` or `1ULL << k`) so shifting into bit 31 never triggers signed-overflow UB.',
          'When n <= 20, Bitmask DP runs in O(n * 2^n) (Traveling Salesperson, Assignment Problem).',
          'When n = 40, Meet-in-the-Middle splits the input into two halves of 20 (2^20 ~ 1M each) and combines with sort + binary search in O(n * 2^(n/2)).'
        ]
      }
    ],
    codeTitle: 'bitmask_nqueens_and_bits.cpp (C++20)',
    code: [
      '#include <bit>',
      '#include <cstdint>',
      '',
      '// Count N-Queens solutions using O(1) bitmask conflict checks',
      'int solve_nqueens(int n, int row, uint32_t cols, uint32_t d1, uint32_t d2) {',
      '  if (row == n) return 1;',
      '  int total = 0;',
      '  uint32_t avail = ((1U << n) - 1U) & ~(cols | d1 | d2);',
      '  while (avail) {',
      '    uint32_t bit = avail & (~avail + 1U); // lowest available column bit',
      '    avail &= (avail - 1U);                // clear lowest set bit',
      '    total += solve_nqueens(n, row + 1, cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1);',
      '  }',
      '  return total;',
      '}',
      '',
      '// C++20 hardware-accelerated bit queries (<bit>)',
      'bool is_pow2(uint64_t x) noexcept { return std::has_single_bit(x); }',
      'int ones_count(uint64_t x) noexcept { return std::popcount(x); }'
    ],
    trap: 'Bitwise operators `&`, `|`, and `^` have LOWER precedence than `==` and `!=` in C++! Always parenthesize `(mask & (1U << i)) != 0`, never `mask & (1U << i) != 0`.',
    animId: 'kmp',
    labId: 'dp3d',
    quizTopic: 'bits'
  },
  {
    id: 'ch-dsu-range',
    num: '11',
    title: 'Disjoint Set Union (DSU), Fenwick Tree (BIT) & Sparse Tables',
    subtitle: 'Path compression, union by rank, lowbit prefix sums & O(1) static RMQ',
    keywords: 'dsu union find path compression rank fenwick bit lowbit binary indexed tree sparse table rmq range query',
    intro: 'When problems require dynamic connectivity or thousands of interleaved updates and range queries, naive O(n) scans time out. DSU maintains connected components in near-O(1) O(alpha(n)) time, Fenwick Trees answer mutable prefix sums in O(log n) using a single flat array, and Sparse Tables deliver O(1) static Range Minimum Queries.',
    concepts: [
      {
        heading: 'Disjoint Set Union (Union-Find)',
        bullets: [
          'Union by rank (or size) attaches the shallower root under the deeper root, bounding worst-case height to O(log n).',
          'Path compression rewires every visited node on find(x) directly to the root, lowering amortized cost to O(alpha(n)) <= 4 ops.',
          'Powers Kruskal MST cycle detection, dynamic island counting, and equivalence-class merging.'
        ]
      },
      {
        heading: 'Fenwick Tree (BIT) & Sparse Tables',
        bullets: [
          'In a 1-indexed Fenwick Tree, bit[i] stores the sum of the last (i & -i) elements ending at i; add() walks upward via i += (i & -i) and sum() walks downward via i -= (i & -i).',
          'Uses half the memory of a Segment Tree (exact n + 1 ints) with a tiny 6-line loop and excellent cache locality.',
          'For immutable arrays with idempotent operations (min, max, gcd), a Sparse Table precomputes 2^k intervals in O(n log n) for exact O(1) range queries.'
        ]
      }
    ],
    codeTitle: 'dsu_and_fenwick_tree.cpp (C++20)',
    code: [
      '#include <numeric>',
      '#include <vector>',
      '',
      'struct DSU {',
      '  std::vector<int> parent, rnk;',
      '  explicit DSU(int n) : parent(n), rnk(n, 0) { std::iota(parent.begin(), parent.end(), 0); }',
      '  int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }',
      '  bool unite(int a, int b) {',
      '    a = find(a); b = find(b);',
      '    if (a == b) return false;',
      '    if (rnk[a] < rnk[b]) std::swap(a, b);',
      '    parent[b] = a;',
      '    if (rnk[a] == rnk[b]) ++rnk[a];',
      '    return true;',
      '  }',
      '};',
      '',
      'struct Fenwick { // 1-indexed Binary Indexed Tree',
      '  int n; std::vector<long long> bit;',
      '  explicit Fenwick(int n) : n(n), bit(n + 1, 0) {}',
      '  void add(int i, long long delta) { for (; i <= n; i += i & -i) bit[i] += delta; }',
      '  long long sum(int i) const { long long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }',
      '  long long range_sum(int l, int r) const { return sum(r) - sum(l - 1); }',
      '};'
    ],
    trap: 'Never pass index 0 to Fenwick::add(0, delta): because (0 & -0) == 0, the loop `i += i & -i` spins forever! Always shift 0-based input indices by +1.',
    animId: 'fenwick',
    labId: 'advdsa3d',
    quizTopic: 'dsu_range'
  },
  {
    id: 'ch-flow-paths',
    num: '12',
    title: 'Shortest Paths II & Network Flow: Bellman-Ford, Floyd-Warshall & Max-Flow',
    subtitle: 'Negative weights, negative-cycle detection, all-pairs DP & Edmonds-Karp residual flow',
    keywords: 'bellman ford negative cycle floyd warshall all pairs apsp max flow min cut edmonds karp residual augmenting path',
    intro: 'Dijkstra breaks when graphs contain negative edge weights, and single-source searches do not directly answer dense all-pairs or network-capacity bottlenecks. Bellman-Ford handles negative edges and flags negative cycles, Floyd-Warshall solves all-pairs shortest paths in 4 lines of DP, and Edmonds-Karp maximizes throughput across capacitated networks.',
    concepts: [
      {
        heading: 'Bellman-Ford & Floyd-Warshall',
        bullets: [
          'Bellman-Ford relaxes all E edges for (V - 1) passes in O(V * E); if any edge still relaxes on pass V, a negative-weight cycle is reachable.',
          'Floyd-Warshall relaxes `d[i][j] = min(d[i][j], d[i][k] + d[k][j])` in O(V^3) time and O(V^2) space; the pivot `k` MUST be the outermost loop.',
          'Checking `d[i][i] < 0` after Floyd-Warshall immediately reveals negative cycles anywhere in the graph.'
        ]
      },
      {
        heading: 'Max-Flow / Min-Cut (Edmonds-Karp)',
        bullets: [
          'Models bandwidth routing, bipartite matching, and project selection as flow from source s to sink t subject to edge capacities.',
          'Each forward push of bottleneck `b` subtracts `b` from residual `cap[u][v]` and ADDS `b` to reverse edge `cap[v][u]` so suboptimal earlier paths can be rerouted.',
          'Edmonds-Karp picks the shortest-hop augmenting path via BFS, guaranteeing O(V * E^2) worst-case runtime and proving Max-Flow == Min-Cut.'
        ]
      }
    ],
    codeTitle: 'bellman_ford_floyd_edmonds_karp.cpp (C++20)',
    code: [
      '#include <algorithm>',
      '#include <queue>',
      '#include <vector>',
      '',
      '// Edmonds-Karp Max-Flow using BFS shortest augmenting paths: O(V * E^2)',
      'int max_flow(int n, int s, int t, std::vector<std::vector<int>> cap) {',
      '  int flow = 0;',
      '  while (true) {',
      '    std::vector<int> parent(n, -1);',
      '    parent[s] = s;',
      '    std::queue<int> q; q.push(s);',
      '    while (!q.empty() && parent[t] == -1) {',
      '      int u = q.front(); q.pop();',
      '      for (int v = 0; v < n; ++v)',
      '        if (parent[v] == -1 && cap[u][v] > 0) { parent[v] = u; q.push(v); }',
      '    }',
      '    if (parent[t] == -1) break; // No augmenting path -> optimal Max-Flow',
      '    int push = 1e9;',
      '    for (int v = t; v != s; v = parent[v]) push = std::min(push, cap[parent[v]][v]);',
      '    for (int v = t; v != s; v = parent[v]) {',
      '      cap[parent[v]][v] -= push; // Consume forward residual capacity',
      '      cap[v][parent[v]] += push; // Add reverse residual capacity for rerouting',
      '    }',
      '    flow += push;',
      '  }',
      '  return flow;',
      '}'
    ],
    trap: 'In Bellman-Ford and Floyd-Warshall, guard against INF overflow (`if (dist[u] < INF)`) before adding a negative edge weight `dist[u] + w`, or unreachable nodes will appear reachable via `INF - 5`!',
    animId: 'dsu',
    labId: 'advdsa3d',
    quizTopic: 'flow_paths'
  }
];

const EMBED_LAB_META = [
  { id: 'ds3d', load: () => import('./labs3d/lab-ds3d.mjs').then(m => m.initDs3dLab) },
  { id: 'graph3d', load: () => import('./labs3d/lab-graph3d.mjs').then(m => m.initGraph3dLab) },
  { id: 'dp3d', load: () => import('./labs3d/lab-dp3d.mjs').then(m => m.initDp3dLab) },
  { id: 'pat3d', load: () => import('./labs3d/lab-pat3d.mjs').then(m => m.initPat3dLab) },
  { id: 'advdsa3d', load: () => import('./labs3d/lab-advdsa3d.mjs').then(m => m.initAdvDsa3dLab) }
];

/* --------------------------------------------------------------------------
   Storage Helpers
   -------------------------------------------------------------------------- */
function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

/* --------------------------------------------------------------------------
   Shared Concept Check Renderer for Embedded 3D DSA Labs
   -------------------------------------------------------------------------- */
function renderConceptCheck(container, checkId, checkData) {
  if (!container || !checkData) return;
  if (container.firstElementChild?.getAttribute('data-check-id') === checkId) return;
  const L = window.mcqLabs;
  const mastery = loadJson(LAB_MASTERY_KEY, {});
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
        const next = loadJson(LAB_MASTERY_KEY, {});
        next[checkId] = true;
        saveJson(LAB_MASTERY_KEY, next);
        const stateBadge = container.querySelector('.concept-check-state');
        if (stateBadge) {
          stateBadge.textContent = 'Verified';
          stateBadge.classList.add('is-done');
        }
      } else {
        fb.className = 'concept-check-fb is-err';
        fb.innerHTML = '<strong>Not quite.</strong> Inspect the simulation state above and try another option.';
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Main DSA Studio Controller
   -------------------------------------------------------------------------- */
function initDsaStudio() {
  const L = window.mcqLabs;
  if (!L) return;

  let activeView = 'tutorial';
  let activeAnim = 'bigo';
  let activeEmbedLab = 'ds3d';
  const embedControllers = {};
  const pendingEmbedLabs = new Set();
  const animTimers = new Set();
  const playbackPolicy = installLabPlaybackPolicy();

  // Quiz state
  let quizAnswers = loadJson(QUIZ_STORAGE_KEY, {});
  let quizTopic = 'all';
  let quizOnlyMistakes = false;
  let quizOrder = DSA_QUIZ_BANK.map((_, i) => i);

  function clearAnimTimers() {
    for (const id of animTimers) {
      window.clearInterval(id);
    }
    animTimers.clear();
  }

  function pauseActiveAnimations() {
    document.querySelectorAll('button[id^="anim-"][id$="-play"]').forEach(button => {
      if (/^pause/i.test(button.textContent.trim())) button.click();
    });
    clearAnimTimers();
  }
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseActiveAnimations();
      playbackPolicy.restoreAll();
    }
    syncEmbedLabVisibility();
  });
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) pauseActiveAnimations();
    playbackPolicy.restoreAll();
    for (const ctrl of Object.values(embedControllers)) ctrl.setVisible?.(false);
    syncEmbedLabVisibility();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('button[id^="anim-"][id$="-play"]');
    if (!button || /^pause/i.test(button.textContent.trim()) || !motionPreference.matches) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    let notice = button.parentElement.querySelector('[data-motion-notice]');
    if (!notice) {
      notice = document.createElement('span');
      notice.dataset.motionNotice = '';
      notice.setAttribute('role', 'status');
      button.insertAdjacentElement('afterend', notice);
    }
    notice.textContent = 'Automatic playback is off while reduced motion is enabled. Use the step controls.';
  }, true);

  function updateHeroProgress() {
    const score = scoreDsaAttempt(DSA_QUIZ_BANK, quizAnswers);
    const statEl = document.getElementById('dsa-progress-stat');
    const fillEl = document.getElementById('dsa-progress-fill');
    if (statEl) {
      statEl.textContent = `${score.answered} / ${score.total} answered (${score.accuracy}% acc)`;
    }
    if (fillEl) {
      const pct = Math.round((score.answered / score.total) * 100);
      fillEl.style.width = `${pct}%`;
    }
  }

  /* ------------------------------------------------------------------------
     1. Workspace Switcher (Tutorial | Animations | Interactive Labs | Quizzes)
     ------------------------------------------------------------------------ */
  let animHydrated = false;
  let quizHydrated = false;

  function syncEmbedLabVisibility() {
    for (const meta of EMBED_LAB_META) {
      const ctrl = embedControllers[meta.id];
      if (ctrl && typeof ctrl.setVisible === 'function') {
        ctrl.setVisible(!document.hidden && activeView === 'labs' && activeEmbedLab === meta.id);
      }
    }
  }

  function selectEmbedLab(labId) {
    if (!EMBED_LAB_META.some((m) => m.id === labId)) labId = 'ds3d';
    activeEmbedLab = labId;
    playbackPolicy.restoreAll();

    document.querySelectorAll('.dsa-lab-tab').forEach((btn) => {
      const isSelected = btn.getAttribute('data-embed-lab') === labId;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    for (const meta of EMBED_LAB_META) {
      const panel = document.getElementById(`dsa-embed-${meta.id}`);
      if (!panel) continue;
      panel.hidden = meta.id !== labId;
    }

    if (activeView === 'labs' && !embedControllers[labId] && !pendingEmbedLabs.has(labId)) {
      const meta = EMBED_LAB_META.find((m) => m.id === labId);
      const panel = document.getElementById(`dsa-embed-${labId}`);
      if (meta && panel) {
        pendingEmbedLabs.add(labId);
        panel.textContent = 'Loading lab...';
        panel.setAttribute('aria-busy', 'true');
        meta.load().then((init) => {
          // A learner may have changed views while the module was loading.
          if (activeView !== 'labs' || activeEmbedLab !== labId) return;
          panel.replaceChildren();
          embedControllers[labId] = init(panel, { renderConceptCheck });
          syncEmbedLabVisibility();
        }).catch(() => {
          panel.replaceChildren();
          const message = document.createElement('p');
          message.textContent = 'The lab could not be loaded.';
          const retry = document.createElement('button');
          retry.type = 'button';
          retry.className = 'btn btn-secondary';
          retry.textContent = 'Reload page';
          retry.addEventListener('click', () => window.location.reload());
          panel.append(message, retry);
        }).finally(() => {
          pendingEmbedLabs.delete(labId);
          panel.removeAttribute('aria-busy');
        });
      }
    }
    syncEmbedLabVisibility();
  }

  function selectView(viewId, opts = {}) {
    const valid = ['tutorial', 'animations', 'labs', 'quizzes'];
    if (!valid.includes(viewId)) viewId = 'tutorial';
    activeView = viewId;

    if (viewId !== 'animations') {
      stopKmpPlayback();
      pauseActiveAnimations();
    }
    if (viewId !== 'labs') playbackPolicy.restoreAll();

    document.querySelectorAll('.dsa-workspace-btn').forEach((btn) => {
      const isSel = btn.getAttribute('data-view') === viewId;
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
    });

    for (const v of valid) {
      const sec = document.getElementById(`dsa-view-${v}`);
      if (sec) sec.hidden = v !== viewId;
    }

    if (viewId === 'animations' && !animHydrated) {
      animHydrated = true;
      selectAnimTab(activeAnim || 'bigo');
    } else if (viewId === 'quizzes' && !quizHydrated) {
      quizHydrated = true;
      renderQuiz();
    }

    if (viewId === 'labs') {
      selectEmbedLab(activeEmbedLab);
    } else {
      syncEmbedLabVisibility();
    }

    if (opts.updateHash !== false) {
      const nextHash = `#${viewId}`;
      if (window.location.hash !== nextHash) {
        try {
          if (opts.replaceHash) {
            window.history.replaceState(null, '', nextHash);
          } else {
            window.history.pushState(null, '', nextHash);
          }
        } catch {
          window.location.hash = nextHash;
        }
      }
    }
  }

  document.querySelectorAll('.dsa-workspace-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectView(btn.getAttribute('data-view'));
    });
  });

  document.querySelectorAll('.dsa-lab-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectEmbedLab(btn.getAttribute('data-embed-lab'));
    });
  });

  // Keyboard 'H' toggles Cinema/Zen dock on active embedded lab
  document.addEventListener('keydown', (ev) => {
    if (activeView !== 'labs') return;
    if (ev.key !== 'h' && ev.key !== 'H') return;
    const tag = ((ev.target && ev.target.tagName) || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const ctrl = embedControllers[activeEmbedLab];
    if (ctrl && typeof ctrl.toggleDock === 'function') {
      ctrl.toggleDock();
    }
  });

  /* ------------------------------------------------------------------------
     2. Tutorial Chapters + TOC + Copy C++ + Live Filter
     ------------------------------------------------------------------------ */
  function buildMatrixHtml() {
    return (
      '<div class="dsa-table-wrap">' +
        '<table class="dsa-table">' +
          '<thead><tr>' +
            '<th>Data Structure / Container</th>' +
            '<th>Access</th>' +
            '<th>Search</th>' +
            '<th>Insert</th>' +
            '<th>Delete</th>' +
            '<th>Space</th>' +
          '</tr></thead>' +
          '<tbody>' +
            COMPLEXITY_MATRIX.map((r) =>
              '<tr>' +
                `<td><code>${L.esc(r.ds)}</code></td>` +
                `<td data-label="Access">${L.esc(r.access)}</td>` +
                `<td data-label="Search">${L.esc(r.search)}</td>` +
                `<td data-label="Insert">${L.esc(r.insert)}</td>` +
                `<td data-label="Delete">${L.esc(r.erase)}</td>` +
                `<td data-label="Space">${L.esc(r.space)}</td>` +
              '</tr>'
            ).join('') +
          '</tbody>' +
        '</table>' +
      '</div>'
    );
  }

  function renderTutorial(query = '') {
    const tocEl = document.getElementById('dsa-toc-list');
    const listEl = document.getElementById('dsa-chapters-list');
    if (!tocEl || !listEl) return;

    const q = query.trim().toLowerCase();
    const filtered = DSA_CHAPTERS.filter((ch) => {
      if (!q) return true;
      const haystack = `${ch.title} ${ch.subtitle} ${ch.keywords} ${ch.intro}`.toLowerCase();
      return haystack.includes(q);
    });

    tocEl.innerHTML = filtered.map((ch, idx) =>
      `<button type="button" class="dsa-toc-link${idx === 0 ? ' is-active' : ''}" data-toc-target="${L.esc(ch.id)}">` +
        `<span class="dsa-toc-num">${L.esc(ch.num)}</span>` +
        `<span>${L.esc(ch.title.split(':')[0])}</span>` +
      '</button>'
    ).join('');

    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="dsa-empty-state">' +
          '<p>No DSA tutorial chapters match that search term.</p>' +
          '<button type="button" class="btn btn-secondary" id="dsa-clear-search">Clear Search</button>' +
        '</div>';
      const clearBtn = document.getElementById('dsa-clear-search');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          const inp = document.getElementById('dsa-toc-search');
          if (inp) inp.value = '';
          renderTutorial('');
        });
      }
      return;
    }

    listEl.innerHTML = filtered.map((ch) => {
      const conceptsHtml = ch.concepts.map((c) =>
        '<div class="dsa-concept-box">' +
          `<h3>${L.esc(c.heading)}</h3>` +
          '<ul>' + c.bullets.map((b) => `<li>${L.esc(b)}</li>`).join('') + '</ul>' +
        '</div>'
      ).join('');

      return (
        `<article class="dsa-chapter" id="${L.esc(ch.id)}">` +
          `<div class="dsa-chapter-meta"><span>Chapter ${L.esc(ch.num)}</span><span>&middot;</span><span>${L.esc(ch.subtitle)}</span></div>` +
          `<h2>${L.esc(ch.title)}</h2>` +
          `<p class="dsa-chapter-intro">${L.esc(ch.intro)}</p>` +
          `<div class="dsa-concepts-grid">${conceptsHtml}</div>` +
          (ch.showMatrix ? buildMatrixHtml() : '') +
          '<div class="dsa-code-block">' +
            '<div class="dsa-code-bar">' +
              `<span class="dsa-code-title">${L.esc(ch.codeTitle)}</span>` +
              `<button type="button" class="dsa-copy-btn" data-copy-chapter="${L.esc(ch.id)}">Copy C++</button>` +
            '</div>' +
            L.renderCodeListing(ch.code, -1, false) +
          '</div>' +
          `<div class="dsa-trap-note"><strong>Exam Trap:</strong> ${L.esc(ch.trap)}</div>` +
          '<div class="dsa-chapter-actions">' +
            (ch.id === 'ch-flow-paths'
              ? '<button type="button" class="btn btn-primary lab3d-btn-sm" data-jump-flow-paths>Watch Animation</button>'
              : `<button type="button" class="btn btn-primary lab3d-btn-sm" data-jump-anim="${L.esc(ch.animId)}">Watch Animation</button>`) +
            (ch.id === 'ch-strings'
              ? '<a class="btn btn-secondary lab3d-btn-sm" href="#kmp-practice">Guided KMP exercise</a>' : '') +
            (ch.id === 'ch-graphs'
              ? `<a class="btn btn-secondary lab3d-btn-sm" href="${L.esc(chapterLabLink('labs.html#panel-astar'))}">Compare BFS, Dijkstra &amp; A*</a>` : '') +
            (CHAPTER_LAB_LINKS[ch.id]
              ? `<a class="btn btn-secondary lab3d-btn-sm" href="${L.esc(chapterLabLink(CHAPTER_LAB_LINKS[ch.id]))}">Open Interactive Lab</a>`
              : `<button type="button" class="btn btn-secondary lab3d-btn-sm" data-jump-embed-lab="${L.esc(ch.labId)}">Open Interactive Lab</button>`) +
            `<button type="button" class="btn btn-ghost lab3d-btn-sm" data-jump-quiz-topic="${L.esc(ch.quizTopic)}">Practice Quiz</button>` +
          '</div>' +
        '</article>'
      );
    }).join('');

    // Wire TOC jump links
    tocEl.querySelectorAll('[data-toc-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tocEl.querySelectorAll('.dsa-toc-link').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const target = document.getElementById(btn.getAttribute('data-toc-target'));
        if (target) target.scrollIntoView({ behavior: motionPreference.matches ? 'instant' : 'smooth', block: 'start' });
      });
    });

    // Wire Copy C++ buttons
    listEl.querySelectorAll('[data-copy-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = DSA_CHAPTERS.find((item) => item.id === btn.getAttribute('data-copy-chapter'));
        if (!ch) return;
        const text = ch.code.join('\n');
        if (btn._copyTimer) window.clearTimeout(btn._copyTimer);
        const originalLabel = 'Copy C++';
        const showResult = (label) => {
          btn.textContent = label;
          btn._copyTimer = window.setTimeout(() => {
            btn.textContent = originalLabel;
            btn._copyTimer = null;
          }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showResult('Copied!')).catch(() => showResult('Copy failed'));
        } else {
          showResult('Copy failed');
        }
      });
    });

    // Wire cross-pillar jump actions
    listEl.querySelectorAll('[data-jump-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectAnimTab(btn.getAttribute('data-jump-anim'));
        selectView('animations');
        window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
      });
    });

    listEl.querySelectorAll('[data-jump-flow-paths]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectView('labs');
        selectEmbedLab('advdsa3d');
        embedControllers.advdsa3d.selectScenario('bellman_ford');
        window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
      });
    });

    listEl.querySelectorAll('[data-jump-embed-lab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEmbedLab = btn.getAttribute('data-jump-embed-lab');
        selectView('labs');
        window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
      });
    });

    listEl.querySelectorAll('[data-jump-quiz-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizTopic = btn.getAttribute('data-jump-quiz-topic');
        quizOnlyMistakes = false;
        renderQuiz();
        selectView('quizzes');
        window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
      });
    });
  }

  const searchInp = document.getElementById('dsa-toc-search');
  if (searchInp) {
    searchInp.addEventListener('input', () => {
      renderTutorial(searchInp.value);
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Animations Studio (8 Interactive Engines)
     ------------------------------------------------------------------------ */
  const animStageEl = document.getElementById('dsa-anim-content');
  const kmpPracticeRoot = document.getElementById('kmp-practice');
  let kmpCustom = null;
  let stopKmpPlayback = () => {};
  let inspectKmp = () => false;
  const kmpPractice = initKmpPractice(kmpPracticeRoot, {
    apply(text, pattern) {
      stopKmpPlayback();
      kmpCustom = { text, pattern };
      renderKmpAnim();
    },
    inspect(fallback) { return inspectKmp(fallback); }
  });
  document.getElementById('kmp-read-strings').addEventListener('click', event => {
    event.preventDefault();
    window.history.replaceState(null, '', '#ch-strings');
    selectView('tutorial', { updateHash: false });
    document.getElementById('ch-strings')?.scrollIntoView();
  });

  function selectAnimTab(animId) {
    const valid = ['bigo', 'vector', 'deque', 'hash', 'sort', 'kmp', 'dsu', 'fenwick'];
    if (!valid.includes(animId)) animId = 'bigo';
    stopKmpPlayback();
    pauseActiveAnimations();
    activeAnim = animId;
    kmpPracticeRoot.hidden = animId !== 'kmp';

    document.querySelectorAll('[data-anim-tab]').forEach((btn) => {
      const isSel = btn.getAttribute('data-anim-tab') === animId;
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });

    if (animId === 'bigo') renderBigOAnim();
    else if (animId === 'vector') renderVectorAnim();
    else if (animId === 'deque') renderDequeAnim();
    else if (animId === 'hash') renderHashAnim();
    else if (animId === 'sort') renderSortRaceAnim();
    else if (animId === 'kmp') renderKmpAnim();
    else if (animId === 'dsu') renderDsuAnim();
    else if (animId === 'fenwick') renderFenwickAnim();
  }

  document.querySelectorAll('[data-anim-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectAnimTab(btn.getAttribute('data-anim-tab'));
    });
  });

  // --- Animation 1: Big-O Growth Curve Explorer ---
  function renderBigOAnim() {
    if (!animStageEl) return;
    let currentN = 24;
    let playing = false;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-bigo-scroll"><svg id="dsa-bigo-svg" class="dsa-bigo-svg" viewBox="0 0 560 300" role="img" aria-label="Big-O complexity growth curves"></svg></div>' +
          '<div class="dsa-bigo-readout" id="dsa-bigo-readout"></div>' +
          '<div class="dsa-anim-controls">' +
            '<label class="dsa-slider-group" for="anim-bigo-n">' +
              '<span>Input size n =</span>' +
              '<input type="range" id="anim-bigo-n" min="1" max="64" value="24">' +
              '<strong id="anim-bigo-n-val">24</strong>' +
            '</label>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-bigo-play">Animate Sweep</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-bigo-reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>How to Read Growth Curves</h3>' +
          '<ul>' +
            '<li><strong>O(1) &amp; O(log n)</strong> stay flat near the axis even as n doubles repeatedly (hash lookup, binary search, AVL/heap ops).</li>' +
            '<li><strong>O(n) &amp; O(n log n)</strong> scale smoothly to millions of elements (linear scan, Merge/Quick/Heapsort).</li>' +
            '<li><strong>O(n^2)</strong> hits 4,096 ops at just n=64 and 10^10 ops at n=100,000.</li>' +
            '<li><strong>O(2^n)</strong> explodes vertically past the top of the chart before n=12 (naive recursion without DP memoization).</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const svgEl = document.getElementById('dsa-bigo-svg');
    const readoutEl = document.getElementById('dsa-bigo-readout');
    const sliderEl = document.getElementById('anim-bigo-n');
    const valEl = document.getElementById('anim-bigo-n-val');
    const playBtn = document.getElementById('anim-bigo-play');
    const resetBtn = document.getElementById('anim-bigo-reset');

    function getCurves(dark) {
      return [
        { key: 'o1', label: 'O(1)', color: dark ? '#5eead4' : '#087661' },
        { key: 'ologn', label: 'O(log n)', color: dark ? '#67d4e8' : '#0e7490' },
        { key: 'on', label: 'O(n)', color: dark ? '#b4a7ff' : '#5a43d9' },
        { key: 'onlogn', label: 'O(n log n)', color: dark ? '#f09ac8' : '#c23a84' },
        { key: 'on2', label: 'O(n^2)', color: dark ? '#f6ad55' : '#98570c' },
        { key: 'o2n', label: 'O(2^n)', color: dark ? '#fc8181' : '#c53030' }
      ];
    }

    function draw() {
      const parent = svgEl.parentElement;
      const available = parent ? parent.clientWidth : 0;
      const W = available > 0 ? Math.min(560, available) : 560;
      const compact = W < 560;
      const H = compact ? Math.round(Math.max(240, W * 0.72)) : 300;
      const padL = compact ? 36 : 48;
      const padR = compact ? 16 : 24;
      const padT = 22;
      const padB = 34;
      const axisSize = compact ? 12 : 18;
      svgEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const maxY = 500;
      const dark = L.isDark();
      const curves = getCurves(dark);
      const gridColor = dark ? '#343854' : '#e4e6f0';
      const txtColor = dark ? '#b1b8cf' : '#59627a';

      const xOf = (n) => padL + ((n - 1) / 63) * plotW;
      const yOf = (ops) => padT + plotH - (Math.min(maxY, ops) / maxY) * plotH;

      let svg = '';
      // Grid lines
      for (let g = 0; g <= 4; g++) {
        const yv = Math.round((maxY / 4) * g);
        const y = yOf(yv);
        svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${gridColor}" stroke-dasharray="3 4" />`;
        svg += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="${axisSize}" fill="${txtColor}" font-family="'JetBrains Mono', ui-monospace, monospace">${yv}</text>`;
      }
      // Axes
      svg += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="${gridColor}" stroke-width="1.5" />`;
      svg += `<line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="${gridColor}" stroke-width="1.5" />`;

      // Curves
      for (const c of curves) {
        const pts = [];
        for (let x = 1; x <= 64; x++) {
          const val = evaluateComplexityCurves(x)[c.key];
          pts.push(`${xOf(x).toFixed(1)},${yOf(val).toFixed(1)}`);
          if (c.key === 'o2n' && val > maxY) break;
        }
        svg += `<polyline fill="none" stroke="${c.color}" stroke-width="2.4" points="${pts.join(' ')}" />`;
      }

      // Current n vertical rule and dots
      const curX = xOf(currentN);
      const metrics = evaluateComplexityCurves(currentN);
      svg += `<line x1="${curX.toFixed(1)}" y1="${padT}" x2="${curX.toFixed(1)}" y2="${H - padB}" stroke="${txtColor}" stroke-width="1.2" stroke-dasharray="4 3" />`;
      svg += `<text x="${Math.max(padL + 8, Math.min(W - padR - 8, curX)).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="${axisSize}" font-weight="700" fill="${txtColor}" font-family="'JetBrains Mono', ui-monospace, monospace">n=${currentN}</text>`;

      for (const c of curves) {
        const val = metrics[c.key];
        const cy = yOf(val);
        svg += `<circle cx="${curX.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="${c.color}" stroke="${dark ? '#10111e' : '#f8f9fd'}" stroke-width="1.5" />`;
      }

      svgEl.innerHTML = svg;
      valEl.textContent = String(currentN);
      sliderEl.value = String(currentN);

      readoutEl.innerHTML = curves.map((c) => {
        const raw = metrics[c.key];
        const fmt = c.key === 'o2n' && currentN > 20 ? '> 1,048,576' : raw.toLocaleString();
        return (
          '<div class="dsa-bigo-metric">' +
            `<span style="color:${c.color};font-weight:700">${c.label}</span>` +
            `<strong>${fmt} ops</strong>` +
          '</div>'
        );
      }).join('');
    }

    if (typeof ResizeObserver === 'function') {
      let previousWidth = svgEl.parentElement.clientWidth;
      new ResizeObserver(() => {
        const width = svgEl.parentElement.clientWidth;
        if (width && width !== previousWidth) {
          previousWidth = width;
          draw();
        }
      }).observe(svgEl.parentElement);
    }

    sliderEl.addEventListener('input', () => {
      currentN = Number(sliderEl.value);
      draw();
    });

    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Animate Sweep';
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause';
      if (currentN >= 64) currentN = 1;
      const tid = window.setInterval(() => {
        currentN += 1;
        draw();
        if (currentN >= 64) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Animate Sweep';
        }
      }, 95);
      animTimers.add(tid);
    });

    resetBtn.addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Animate Sweep';
      currentN = 24;
      draw();
    });

    draw();
  }

  // --- Animation 2: std::vector Reallocation & Insertion Shift ---
  function renderVectorAnim() {
    if (!animStageEl) return;
    let insertIdx = 1;
    let steps = buildVectorInsertAnimation([12, 27, 41, 58], insertIdx, 99);
    let idx = 0;
    let playing = false;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">std::vector&lt;int&gt; Contiguous Heap Buffer</span>' +
            '<span class="dsa-race-stats" id="anim-vec-meta"></span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-vec-cells"></div>' +
          '<p class="dsa-chapter-intro" id="anim-vec-desc" style="margin:0.5rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-vec-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-vec-prev">Prev</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-vec-next">Next Step</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-vec-reset">Reset</button>' +
            '<label class="dsa-slider-group" for="anim-vec-idx">' +
              '<span>Insert index:</span>' +
              '<select id="anim-vec-idx" class="lab-select">' +
                '<option value="0">index 0 (front)</option>' +
                '<option value="1" selected>index 1</option>' +
                '<option value="2">index 2</option>' +
                '<option value="4">index 4 (back)</option>' +
              '</select>' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>Why Insert Position Matters</h3>' +
          '<ul>' +
            '<li>Inserting at <strong>index 0</strong> shifts every existing element right by one slot -> O(n).</li>' +
            '<li>Inserting at <strong>index 4 (back)</strong> shifts zero elements once capacity is available -> O(1) amortized.</li>' +
            '<li>When <code>size == capacity</code>, growing 4 -&gt; 8 allocates a fresh heap block and invalidates prior pointers/iterators.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-vec-meta');
    const cellsEl = document.getElementById('anim-vec-cells');
    const descEl = document.getElementById('anim-vec-desc');
    const playBtn = document.getElementById('anim-vec-play');

    function draw() {
      const s = steps[idx];
      const liveCount = s.arr.filter((v) => v !== null).length;
      metaEl.textContent = `Step ${idx + 1}/${steps.length} | size=${liveCount} | cap=${s.cap} | moves=${s.ops}`;
      descEl.textContent = s.desc;

      let html = '';
      for (let i = 0; i < s.cap; i++) {
        const val = i < s.arr.length ? s.arr[i] : null;
        let cls = 'dsa-mem-cell';
        if (val === null) cls += ' is-empty';
        if (s.inserted === i) cls += ' is-inserted';
        else if (s.highlight.includes(i)) cls += ' is-active';
        html +=
          `<div class="${cls}">` +
            `<span class="dsa-mem-val">${val === null ? '-' : val}</span>` +
            `<span class="dsa-mem-idx">[${i}]</span>` +
          '</div>';
      }
      cellsEl.innerHTML = html;
    }

    document.getElementById('anim-vec-prev').addEventListener('click', () => {
      idx = Math.max(0, idx - 1);
      draw();
    });
    document.getElementById('anim-vec-next').addEventListener('click', () => {
      idx = Math.min(steps.length - 1, idx + 1);
      draw();
    });
    document.getElementById('anim-vec-reset').addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
      idx = 0;
      draw();
    });
    document.getElementById('anim-vec-idx').addEventListener('change', (ev) => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
      insertIdx = Number(ev.target.value);
      steps = buildVectorInsertAnimation([12, 27, 41, 58], insertIdx, 99);
      idx = 0;
      draw();
    });
    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Play';
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause';
      if (idx >= steps.length - 1) idx = 0;
      const tid = window.setInterval(() => {
        idx += 1;
        draw();
        if (idx >= steps.length - 1) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Play';
        }
      }, 750);
      animTimers.add(tid);
    });

    draw();
  }

  // --- Animation 3: Monotonic Decreasing Deque (Sliding Window Max) ---
  function renderDequeAnim() {
    if (!animStageEl) return;
    const sim = buildMonotonicDequeSteps([1, 3, -1, -3, 5, 3, 6, 7], 3);
    let idx = 0;
    let playing = false;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">Input Array &amp; Active Window (k = 3)</span>' +
            '<span class="dsa-race-stats" id="anim-dq-meta"></span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-dq-arr"></div>' +
          '<div class="dsa-race-head" style="margin-top:0.85rem">' +
            '<span class="dsa-race-title">Monotonic Decreasing Deque (front = window max)</span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-dq-queue"></div>' +
          '<p class="dsa-chapter-intro" id="anim-dq-out" style="margin:0.4rem 0 0;font-family:var(--font-mono);font-size:0.86rem"></p>' +
          '<p class="dsa-chapter-intro" id="anim-dq-desc" style="margin:0.4rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-dq-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-dq-prev">Prev</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-dq-next">Next Step</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-dq-reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>Why It Runs in O(n)</h3>' +
          '<ul>' +
            '<li>Any older element smaller than <code>nums[i]</code> can NEVER win a future window while <code>nums[i]</code> is present, so we pop it from the back immediately.</li>' +
            '<li>Expired indices (<code>dq.front() &lt;= i - k</code>) are evicted from the front in O(1).</li>' +
            '<li>Each element enters the deque once and exits at most once: at most 2n operations total.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-dq-meta');
    const arrEl = document.getElementById('anim-dq-arr');
    const dqEl = document.getElementById('anim-dq-queue');
    const outEl = document.getElementById('anim-dq-out');
    const descEl = document.getElementById('anim-dq-desc');
    const playBtn = document.getElementById('anim-dq-play');

    function draw() {
      const s = sim.steps[idx];
      metaEl.textContent = `Step ${idx + 1}/${sim.steps.length}`;
      descEl.textContent = s.desc;
      outEl.textContent = `Output maxes: [${s.out.join(', ')}]`;

      arrEl.innerHTML = sim.nums.map((v, i) => {
        const inWin = s.i >= 0 && i >= s.winStart && i <= s.winEnd;
        const isMax = s.deque.length > 0 && s.deque[0] === i && s.i >= sim.k - 1;
        let cls = 'dsa-mem-cell';
        if (isMax) cls += ' is-inserted';
        else if (inWin) cls += ' is-active';
        return `<div class="${cls}"><span class="dsa-mem-val">${v}</span><span class="dsa-mem-idx">i=${i}</span></div>`;
      }).join('');

      dqEl.innerHTML = s.deque.length
        ? s.deque.map((dIdx, pos) =>
            `<div class="dsa-mem-cell${pos === 0 ? ' is-inserted' : ''}">` +
              `<span class="dsa-mem-val">${sim.nums[dIdx]}</span>` +
              `<span class="dsa-mem-idx">idx ${dIdx}${pos === 0 ? ' (max)' : ''}</span>` +
            '</div>'
          ).join('')
        : '<span style="color:var(--text-muted);font-size:0.86rem">Deque is empty</span>';
    }

    document.getElementById('anim-dq-prev').addEventListener('click', () => {
      idx = Math.max(0, idx - 1);
      draw();
    });
    document.getElementById('anim-dq-next').addEventListener('click', () => {
      idx = Math.min(sim.steps.length - 1, idx + 1);
      draw();
    });
    document.getElementById('anim-dq-reset').addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
      idx = 0;
      draw();
    });
    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Play';
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause';
      if (idx >= sim.steps.length - 1) idx = 0;
      const tid = window.setInterval(() => {
        idx += 1;
        draw();
        if (idx >= sim.steps.length - 1) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Play';
        }
      }, 750);
      animTimers.add(tid);
    });

    draw();
  }

  // --- Animation 4: Hash Table Separate Chaining + Rehash ---
  function renderHashAnim() {
    if (!animStageEl) return;
    let state = createHashTableState(5);
    for (const seedKey of [12, 22, 7, 19]) {
      state = hashTableInsert(state, seedKey);
    }

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">Separate Chaining Buckets (h(k) = k % buckets)</span>' +
            '<span class="dsa-race-stats" id="anim-hash-meta"></span>' +
          '</div>' +
          '<div class="dsa-hash-buckets" id="anim-hash-buckets"></div>' +
          '<p class="dsa-chapter-intro" id="anim-hash-desc" style="margin:0.5rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<label class="dsa-slider-group" for="anim-hash-key">' +
              '<span>Key:</span>' +
              '<input type="number" id="anim-hash-key" value="32" min="1" max="999">' +
            '</label>' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-hash-insert">Insert Key</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-hash-trigger">Insert 2 More (Trigger Rehash)</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-hash-reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>Collisions &amp; Load Factor</h3>' +
          '<ul>' +
            '<li>Notice keys <strong>12, 22, 7</strong> all map to bucket 2 (<code>k % 5 == 2</code>), forming a linked chain.</li>' +
            '<li>Insert keys until <code>count / buckets &gt; 1.0</code>: the table doubles buckets (<code>5 -&gt; 10</code>) and recomputes <code>k % 10</code>, splitting the chain!</li>' +
            '<li>Keeping load factor bounded guarantees O(1) average lookup.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-hash-meta');
    const bucketsEl = document.getElementById('anim-hash-buckets');
    const descEl = document.getElementById('anim-hash-desc');
    const keyInp = document.getElementById('anim-hash-key');

    function draw() {
      const load = (state.count / state.buckets.length).toFixed(2);
      metaEl.textContent = `keys=${state.count} | buckets=${state.buckets.length} | load=${load} | rehashes=${state.rehashCount}`;
      descEl.textContent = state.lastOp;

      bucketsEl.innerHTML = state.buckets.map((chain, bIdx) => {
        const isActive = state.activeBucket === bIdx;
        const nodes = chain.length
          ? chain.map((k) =>
              `<span class="dsa-hash-node${k === state.activeKey ? ' is-new' : ''}">${k}</span>`
            ).join('<span style="color:var(--text-muted)">&rarr;</span>')
          : '<span style="color:var(--text-muted);font-size:0.8rem">nullptr</span>';
        return (
          `<div class="dsa-hash-row${isActive ? ' is-active' : ''}">` +
            `<span class="dsa-hash-idx">[${bIdx}]</span>` +
            `<div class="dsa-hash-chain">${nodes}</div>` +
          '</div>'
        );
      }).join('');
    }

    document.getElementById('anim-hash-insert').addEventListener('click', () => {
      const k = Number(keyInp.value);
      state = hashTableInsert(state, k);
      keyInp.value = String((k + 13) % 97 + 1);
      draw();
    });

    document.getElementById('anim-hash-trigger').addEventListener('click', () => {
      state = hashTableInsert(state, 32);
      state = hashTableInsert(state, 44);
      draw();
    });

    document.getElementById('anim-hash-reset').addEventListener('click', () => {
      state = createHashTableState(5);
      for (const seedKey of [12, 22, 7, 19]) {
        state = hashTableInsert(state, seedKey);
      }
      draw();
    });

    draw();
  }

  // --- Animation 5: Side-by-Side 4-Algorithm Sorting Race ---
  function renderSortRaceAnim() {
    if (!animStageEl) return;
    const PRESETS = {
      random: [42, 17, 88, 25, 63, 9, 74, 31, 56, 14, 91, 38, 67, 22],
      nearly: [10, 15, 22, 19, 31, 38, 45, 42, 54, 61, 68, 64, 79, 86],
      reversed: [92, 85, 78, 71, 64, 57, 50, 43, 36, 29, 22, 15, 11, 6]
    };
    const ALGOS = [
      { id: 'merge', label: 'Merge Sort (O(n log n), Stable)' },
      { id: 'quick', label: 'Quicksort Lomuto (O(n log n) avg / O(n^2) rev)' },
      { id: 'heap', label: 'Heapsort (O(n log n), O(1) space)' },
      { id: 'insertion', label: 'Insertion Sort (O(n) nearly / O(n^2) rev)' }
    ];

    let presetKey = 'random';
    let runs = {};
    let frameIdx = 0;
    let maxFrames = 1;
    let playing = false;

    function rebuildRuns() {
      const base = PRESETS[presetKey];
      runs = {};
      maxFrames = 1;
      for (const a of ALGOS) {
        runs[a.id] = generateSortRaceFrames(base, a.id);
        if (runs[a.id].frames.length > maxFrames) {
          maxFrames = runs[a.id].frames.length;
        }
      }
      frameIdx = 0;
    }

    rebuildRuns();

    animStageEl.innerHTML =
      '<div>' +
        '<div class="dsa-anim-controls" style="margin-top:0;padding-top:0;border-top:0;margin-bottom:0.85rem">' +
          '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-sort-play">Start Race</button>' +
          '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-sort-step">Step +1</button>' +
          '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-sort-reset">Reset</button>' +
          '<button type="button" class="lab-chip" data-sort-preset="random" aria-pressed="true">Random Input</button>' +
          '<button type="button" class="lab-chip" data-sort-preset="nearly" aria-pressed="false">Nearly Sorted</button>' +
          '<button type="button" class="lab-chip" data-sort-preset="reversed" aria-pressed="false">Reversed (Worst Case)</button>' +
        '</div>' +
        '<div class="dsa-race-grid" id="anim-sort-grid"></div>' +
      '</div>';

    const gridEl = document.getElementById('anim-sort-grid');
    const playBtn = document.getElementById('anim-sort-play');

    function draw() {
      gridEl.innerHTML = ALGOS.map((a) => {
        const run = runs[a.id];
        const fIdx = Math.min(frameIdx, run.frames.length - 1);
        const f = run.frames[fIdx];
        const done = fIdx === run.frames.length - 1;
        const bars = f.arr.map((v, i) => {
          const pct = Math.max(8, Math.round((v / 95) * 100));
          let cls = 'dsa-race-bar';
          if (done || f.sorted.includes(i)) cls += ' is-sorted';
          else if (f.active.includes(i)) cls += ' is-active';
          return `<div class="${cls}" style="height:${pct}%" title="${v}"></div>`;
        }).join('');
        return (
          '<div class="dsa-race-lane">' +
            '<div class="dsa-race-head">' +
              `<span class="dsa-race-title">${L.esc(a.label)}</span>` +
              `<span class="dsa-race-stats">${done ? 'Done | ' : ''}cmp=${f.comparisons} | wr=${f.writes}</span>` +
            '</div>' +
            `<div class="dsa-race-bars">${bars}</div>` +
          '</div>'
        );
      }).join('');
    }

    document.querySelectorAll('[data-sort-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Start Race';
        presetKey = btn.getAttribute('data-sort-preset');
        document.querySelectorAll('[data-sort-preset]').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        rebuildRuns();
        draw();
      });
    });

    document.getElementById('anim-sort-step').addEventListener('click', () => {
      frameIdx = Math.min(maxFrames - 1, frameIdx + 1);
      draw();
    });

    document.getElementById('anim-sort-reset').addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Start Race';
      frameIdx = 0;
      draw();
    });

    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Start Race';
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause Race';
      if (frameIdx >= maxFrames - 1) frameIdx = 0;
      const tid = window.setInterval(() => {
        frameIdx += 1;
        draw();
        if (frameIdx >= maxFrames - 1) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Start Race';
        }
      }, 65);
      animTimers.add(tid);
    });

    draw();
  }

  // --- Animation 6: KMP Pattern Matching & LPS Fallback Explorer ---
  function renderKmpAnim() {
    if (!animStageEl) return;
    const KMP_PRESETS = {
      classic: { text: 'ABABDABACDABABCABAB', pattern: 'ABABCABAB' },
      repetitive: { text: 'AAAAAAAAAB', pattern: 'AAAB' }
    };
    if (kmpCustom) KMP_PRESETS.custom = kmpCustom;
    let presetKey = kmpCustom ? 'custom' : 'classic';
    let sim = buildKmpMatchSteps(KMP_PRESETS[presetKey].text, KMP_PRESETS[presetKey].pattern);
    let idx = 0;
    let playing = false;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">KMP Linear Scan &amp; LPS (pi[]) Fallback Table</span>' +
            '<span class="dsa-race-stats" id="anim-kmp-meta"></span>' +
          '</div>' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">Text on top · Pattern and LPS below</span>' +
            '<span class="dsa-race-stats" id="anim-kmp-lps-summary"></span>' +
          '</div>' +
          '<div class="kmp-track" id="anim-kmp-text" role="group" aria-label="Text and aligned pattern"></div>' +
          '<p class="dsa-chapter-intro" id="anim-kmp-desc" style="margin:0.55rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-kmp-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-kmp-prev">Prev</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-kmp-next">Next Step</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-kmp-reset">Reset</button>' +
            '<button type="button" class="lab-chip" data-kmp-preset="classic" aria-pressed="true">Classic (ABABCABAB)</button>' +
            '<button type="button" class="lab-chip" data-kmp-preset="repetitive" aria-pressed="false">Worst-Case Naive (AAAB)</button>' +
            (kmpCustom ? '<button type="button" class="lab-chip" data-kmp-preset="custom" aria-pressed="true">Custom inputs</button>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-secondary" id="anim-kmp-practice">Go to guided exercise</button>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>Why KMP Never Backtracks</h3>' +
          '<ul>' +
            '<li>Precomputing <code>lps[k]</code> records the longest proper prefix of <code>pat[0..k]</code> that is also a suffix.</li>' +
            '<li>On mismatch at <code>pat[j]</code>, text index <code>i</code> stays fixed while <code>j</code> jumps directly to <code>lps[j - 1]</code>, reusing already matched characters.</li>' +
            '<li>Notice on <strong>AAAAAAAAAB / AAAB</strong>, naive search backtracks repeatedly while KMP finishes in linear <code>O(n + m)</code> comparisons.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-kmp-meta');
    const textEl = document.getElementById('anim-kmp-text');
    const lpsSumEl = document.getElementById('anim-kmp-lps-summary');
    const descEl = document.getElementById('anim-kmp-desc');
    const playBtn = document.getElementById('anim-kmp-play');
    document.getElementById('anim-kmp-practice').addEventListener('click', () => {
      kmpPracticeRoot.scrollIntoView();
      document.getElementById('kmp-input-text').focus();
    });
    stopKmpPlayback = () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
    };
    inspectKmp = fallback => {
      const target = fallback ? sim.steps.findIndex(step => step.status === 'fallback') : 0;
      if (target < 0) return false;
      stopKmpPlayback();
      idx = target;
      draw();
      descEl.tabIndex = -1;
      descEl.focus();
      return true;
    };

    function draw() {
      const s = sim.steps[idx];
      const lps = computeKmpLps(sim.pattern);
      metaEl.textContent = `Step ${idx + 1}/${sim.steps.length} | cmp=${s.comparisons} | hits=${s.matches.length}`;
      lpsSumEl.textContent = `lps = [${lps.join(', ')}]`;
      descEl.textContent = s.desc;

      const textCells = sim.text.split('').map((ch, ti) => {
        let cls = 'dsa-mem-cell';
        const inFound = s.matches.some((m) => ti >= m && ti < m + sim.pattern.length);
        if (s.status === 'found' && ti >= s.alignStart && ti < s.alignStart + sim.pattern.length) {
          cls += ' is-inserted';
        } else if (ti === s.i && s.status !== 'init' && s.status !== 'done') {
          cls += s.status === 'match' ? ' is-inserted' : ' is-active';
        } else if (inFound) {
          cls += ' is-inserted';
        }
        return `<div class="${cls} dsa-kmp-text-cell"><span class="dsa-mem-val">${L.esc(ch)}</span><span class="dsa-mem-idx">${ti}</span></div>`;
      });

      const patCells = sim.pattern.split('').map((ch, pj) => {
        let cls = 'dsa-mem-cell';
        if (pj === s.j && s.status !== 'init' && s.status !== 'done') {
          cls += s.status === 'match' || s.status === 'found' ? ' is-inserted' : ' is-active';
        } else if (pj < s.j && s.status !== 'done') {
          cls += ' is-inserted';
        }
        return `<div class="${cls} dsa-kmp-pat-cell"><span class="dsa-mem-val">${L.esc(ch)}</span><span class="dsa-mem-idx">pi=${lps[pj]}</span></div>`;
      });
      const slots = Math.max(textCells.length, s.alignStart + patCells.length);
      let html = '';
      for (let k = 0; k < slots; k++) {
        const top = textCells[k] || '<div class="kmp-blank"></div>';
        html += '<div class="kmp-slot">' + top + (patCells[k - s.alignStart] || '') + '</div>';
      }
      textEl.innerHTML = html;
    }

    document.querySelectorAll('[data-kmp-preset]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.kmpPreset === presetKey ? 'true' : 'false');
      btn.addEventListener('click', () => {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Play';
        presetKey = btn.getAttribute('data-kmp-preset');
        kmpCustom = presetKey === 'custom' ? KMP_PRESETS.custom : null;
        document.querySelectorAll('[data-kmp-preset]').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        sim = buildKmpMatchSteps(KMP_PRESETS[presetKey].text, KMP_PRESETS[presetKey].pattern);
        kmpPractice.setCase(sim.text, sim.pattern);
        idx = 0;
        draw();
      });
    });

    document.getElementById('anim-kmp-prev').addEventListener('click', () => {
      stopKmpPlayback();
      idx = Math.max(0, idx - 1);
      draw();
    });
    document.getElementById('anim-kmp-next').addEventListener('click', () => {
      stopKmpPlayback();
      idx = Math.min(sim.steps.length - 1, idx + 1);
      draw();
    });
    document.getElementById('anim-kmp-reset').addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
      idx = 0;
      draw();
    });
    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Play';
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        idx = sim.steps.length - 1;
        draw();
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause';
      if (idx >= sim.steps.length - 1) idx = 0;
      const tid = window.setInterval(() => {
        idx += 1;
        draw();
        if (idx >= sim.steps.length - 1) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Play';
        }
      }, 420);
      animTimers.add(tid);
    });

    kmpPractice.setCase(sim.text, sim.pattern);
    draw();
  }

  // --- Animation 7: Disjoint Set Union (DSU) Path Compression ---
  function renderDsuAnim() {
    if (!animStageEl) return;
    const ops = [
      { type: 'union', a: 0, b: 1 },
      { type: 'union', a: 2, b: 3 },
      { type: 'union', a: 1, b: 3 },
      { type: 'union', a: 4, b: 5 },
      { type: 'union', a: 5, b: 6 },
      { type: 'union', a: 6, b: 7 },
      { type: 'union', a: 3, b: 7 },
      { type: 'find', x: 7 },
      { type: 'union', a: 2, b: 6 }
    ];
    const sim = runDsuSteps(8, ops);
    let idx = 0;
    let playing = false;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">Disjoint Set Union: parent[] &amp; rank[] Table</span>' +
            '<span class="dsa-race-stats" id="anim-dsu-meta"></span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-dsu-cells"></div>' +
          '<p class="dsa-chapter-intro" id="anim-dsu-desc" style="margin:0.65rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" id="anim-dsu-play">Play</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-dsu-prev">Prev</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" id="anim-dsu-next">Next Step</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-dsu-reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>How Path Compression Flattens Trees</h3>' +
          '<ul>' +
            '<li>Each cell shows <strong>node i</strong>, its current <code>parent[i]</code>, and root <code>rank[i]</code>.</li>' +
            '<li>When <code>parent[i] == i</code>, node <code>i</code> is a set root.</li>' +
            '<li>Watch step <strong>find(7)</strong> change node 7\'s parent pointer from 4 directly to root 0. Node 4 already points to root 0, so it stays unchanged.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-dsu-meta');
    const cellsEl = document.getElementById('anim-dsu-cells');
    const descEl = document.getElementById('anim-dsu-desc');
    const playBtn = document.getElementById('anim-dsu-play');

    function draw() {
      const s = sim.steps[idx];
      metaEl.textContent = `Step ${idx + 1}/${sim.steps.length} | ${s.label} | sets=${s.components}`;
      descEl.textContent = s.desc;
      cellsEl.innerHTML = s.parent.map((p, node) => {
        let cls = 'dsa-mem-cell dsa-dsu-cell';
        if (s.compressed.includes(node)) cls += ' is-inserted';
        else if (s.activeNodes.includes(node)) cls += ' is-active';
        const isRoot = p === node;
        return (
          `<div class="${cls}">` +
            `<span class="dsa-mem-val">${node} &rarr; ${p}</span>` +
            `<span class="dsa-mem-idx">${isRoot ? `ROOT r=${s.rank[node]}` : `parent=${p}`}</span>` +
          '</div>'
        );
      }).join('');
    }

    document.getElementById('anim-dsu-prev').addEventListener('click', () => {
      idx = Math.max(0, idx - 1);
      draw();
    });
    document.getElementById('anim-dsu-next').addEventListener('click', () => {
      idx = Math.min(sim.steps.length - 1, idx + 1);
      draw();
    });
    document.getElementById('anim-dsu-reset').addEventListener('click', () => {
      clearAnimTimers();
      playing = false;
      playBtn.textContent = 'Play';
      idx = 0;
      draw();
    });
    playBtn.addEventListener('click', () => {
      if (playing) {
        clearAnimTimers();
        playing = false;
        playBtn.textContent = 'Play';
        return;
      }
      playing = true;
      playBtn.textContent = 'Pause';
      if (idx >= sim.steps.length - 1) idx = 0;
      const tid = window.setInterval(() => {
        idx += 1;
        draw();
        if (idx >= sim.steps.length - 1) {
          clearAnimTimers();
          playing = false;
          playBtn.textContent = 'Play';
        }
      }, 650);
      animTimers.add(tid);
    });

    draw();
  }

  // --- Animation 8: Fenwick Tree (Binary Indexed Tree) Lowbit Ops ---
  function renderFenwickAnim() {
    if (!animStageEl) return;
    let state = createFenwickState([3, 2, -1, 6, 5, 4, -3, 3]);
    let trace = fenwickPrefixSumSteps(state, 7);
    let traceMode = 'sum';
    let stepCursor = trace.visited.length;

    animStageEl.innerHTML =
      '<div class="dsa-anim-grid">' +
        '<div class="dsa-anim-stage">' +
          '<div class="dsa-race-head">' +
            '<span class="dsa-race-title">1-Indexed Input Array arr[1..8]</span>' +
            '<span class="dsa-race-stats" id="anim-bit-meta"></span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-bit-arr"></div>' +
          '<div class="dsa-race-head" style="margin-top:0.65rem">' +
            '<span class="dsa-race-title">Fenwick Tree bit[1..8] (Stores Range [i - lowbit + 1 .. i])</span>' +
            '<span class="dsa-race-stats" id="anim-bit-sum"></span>' +
          '</div>' +
          '<div class="dsa-mem-row" id="anim-bit-tree"></div>' +
          '<p class="dsa-chapter-intro" id="anim-bit-desc" style="margin:0.6rem 0 0"></p>' +
          '<div class="dsa-anim-controls">' +
            '<button type="button" class="btn btn-primary lab3d-btn-sm" data-bit-sum="7">PrefixSum(7)</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-bit-sum="6">PrefixSum(6)</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-bit-add="3">Add(idx=3, +5)</button>' +
            '<button type="button" class="btn btn-secondary lab3d-btn-sm" data-bit-add="5">Add(idx=5, +4)</button>' +
            '<button type="button" class="btn btn-ghost lab3d-btn-sm" id="anim-bit-reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="dsa-concept-box">' +
          '<h3>Why Fenwick Jumps in O(log n)</h3>' +
          '<ul>' +
            '<li><strong>PrefixSum(7)</strong> decomposes <code>7 (0b0111)</code> by subtracting <code>i &amp; -i</code>: <code>7 -&gt; 6 -&gt; 4 -&gt; 0</code> (only 3 array reads!).</li>' +
            '<li><strong>Add(3, +5)</strong> climbs upward by adding <code>i &amp; -i</code>: <code>3 (0b0011) -&gt; 4 (0b0100) -&gt; 8 (0b1000)</code>.</li>' +
            '<li>Only O(log n) buckets are touched per operation with exact <code>n + 1</code> integer storage.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    const metaEl = document.getElementById('anim-bit-meta');
    const arrEl = document.getElementById('anim-bit-arr');
    const treeEl = document.getElementById('anim-bit-tree');
    const sumEl = document.getElementById('anim-bit-sum');
    const descEl = document.getElementById('anim-bit-desc');

    function draw() {
      const activeVisited = trace.visited.slice(0, stepCursor);
      const activeIdxSet = new Set(activeVisited.map((v) => v.index));
      const lastVisited = activeVisited.length ? activeVisited[activeVisited.length - 1] : null;

      arrEl.innerHTML = state.arr.map((val, i) => {
        const idx1 = i + 1;
        const isTarget = idx1 === trace.index;
        return `<div class="dsa-mem-cell${isTarget ? ' is-active' : ''}"><span class="dsa-mem-val">${val}</span><span class="dsa-mem-idx">a[${idx1}]</span></div>`;
      }).join('');

      treeEl.innerHTML = state.bit.slice(1).map((val, i) => {
        const idx1 = i + 1;
        const lsb = idx1 & -idx1;
        let cls = 'dsa-mem-cell dsa-bit-cell';
        if (lastVisited && lastVisited.index === idx1) cls += ' is-inserted';
        else if (activeIdxSet.has(idx1)) cls += ' is-active';
        return (
          `<div class="${cls}">` +
            `<span class="dsa-mem-val">${val}</span>` +
            `<span class="dsa-mem-idx">b[${idx1}] &middot; ${idx1 - lsb + 1}..${idx1}</span>` +
          '</div>'
        );
      }).join('');

      if (traceMode === 'sum') {
        metaEl.textContent = `PrefixSum(1..${trace.index}) = ${trace.sum} (${trace.visited.length} jumps)`;
        sumEl.textContent = 'Path: ' + trace.visited.map((v) => `${v.index}[0b${v.binary}]`).join(' -> ') + ' -> 0';
        descEl.textContent = `Summed ${trace.visited.map((v) => `bit[${v.index}]=${v.added} (range ${v.rangeStart}..${v.rangeEnd})`).join(' + ')} = ${trace.sum}.`;
      } else {
        metaEl.textContent = `Add(idx=${trace.index}, +${trace.delta}) updated ${trace.visited.length} buckets`;
        sumEl.textContent = 'Climb: ' + trace.visited.map((v) => `${v.index}[0b${v.binary}]`).join(' -> ');
        descEl.textContent = `Updated arr[${trace.index}] by +${trace.delta} and climbed i += (i & -i) through buckets [${trace.visited.map((v) => v.index).join(', ')}].`;
      }
    }

    function animateTrace() {
      clearAnimTimers();
      stepCursor = 1;
      draw();
      if (trace.visited.length <= 1) return;
      const tid = window.setInterval(() => {
        stepCursor += 1;
        draw();
        if (stepCursor >= trace.visited.length) {
          clearAnimTimers();
        }
      }, 450);
      animTimers.add(tid);
    }

    animStageEl.querySelectorAll('[data-bit-sum]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx1 = Number(btn.getAttribute('data-bit-sum'));
        traceMode = 'sum';
        trace = fenwickPrefixSumSteps(state, idx1);
        animateTrace();
      });
    });

    animStageEl.querySelectorAll('[data-bit-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx1 = Number(btn.getAttribute('data-bit-add'));
        const delta = idx1 === 3 ? 5 : 4;
        traceMode = 'add';
        trace = fenwickAddSteps(state, idx1, delta);
        state = trace.nextState;
        animateTrace();
      });
    });

    document.getElementById('anim-bit-reset').addEventListener('click', () => {
      clearAnimTimers();
      state = createFenwickState([3, 2, -1, 6, 5, 4, -3, 3]);
      traceMode = 'sum';
      trace = fenwickPrefixSumSteps(state, 7);
      stepCursor = trace.visited.length;
      draw();
    });

    draw();
  }

  /* ------------------------------------------------------------------------
     4. DSA Quiz Studio (80 C++/DSA Questions across 10 Topics)
     ------------------------------------------------------------------------ */
  function renderQuiz() {
    quizHydrated = true;
    const filterBar = document.getElementById('dsa-quiz-topics');
    const statsEl = document.getElementById('dsa-quiz-stats');
    const mistakesBtn = document.getElementById('dsa-quiz-mistakes-btn');
    const listEl = document.getElementById('dsa-quiz-list');
    if (!filterBar || !listEl) return;

    // Both the topic bar and question cards are replaced on each render.
    const active = document.activeElement;
    const focusedTopic = filterBar.contains(active) ? active.closest('[data-quiz-topic]')?.dataset.quizTopic : null;
    const focusedOption = listEl.contains(active) ? active.closest('.dsa-q-opt') : null;
    const oldCards = Array.from(listEl.querySelectorAll('.dsa-q-card'));
    const oldIndex = focusedOption ? oldCards.findIndex(card => card.dataset.questionId === focusedOption.dataset.qid) : -1;
    function restoreQuizFocus() {
      if (focusedTopic) {
        Array.from(filterBar.querySelectorAll('[data-quiz-topic]'))
          .find(btn => btn.dataset.quizTopic === focusedTopic)?.focus({ preventScroll: true });
      } else if (focusedOption) {
        const cards = Array.from(listEl.querySelectorAll('.dsa-q-card'));
        const sameCard = cards.find(card => card.dataset.questionId === focusedOption.dataset.qid);
        const target = sameCard?.querySelector('[data-opt="' + focusedOption.dataset.opt + '"]') ||
          cards[oldIndex < cards.length ? Math.max(oldIndex, 0) : 0]?.querySelector('.dsa-q-opt') || mistakesBtn;
        if (target) target.focus({ preventScroll: !!sameCard });
      }
    }

    const orderedBank = quizOrder.map((idx) => DSA_QUIZ_BANK[idx]);
    const score = scoreDsaAttempt(DSA_QUIZ_BANK, quizAnswers);
    const breakdown = computeTopicBreakdown(DSA_QUIZ_BANK, quizAnswers);

    filterBar.innerHTML = DSA_TOPICS.map((t) => {
      const count = t.id === 'all' ? DSA_QUIZ_BANK.length : (breakdown[t.id] ? breakdown[t.id].total : 0);
      const isSel = quizTopic === t.id;
      return (
        `<button type="button" class="lab-chip" data-quiz-topic="${L.esc(t.id)}" aria-pressed="${isSel ? 'true' : 'false'}">` +
          `${L.esc(t.label)} (${count})` +
        '</button>'
      );
    }).join('');

    filterBar.querySelectorAll('[data-quiz-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizTopic = btn.getAttribute('data-quiz-topic');
        renderQuiz();
      });
    });

    if (statsEl) {
      statsEl.innerHTML =
        `<span>Answered: <strong>${score.answered}/${score.total}</strong></span>` +
        `<span>Correct: <strong>${score.correct}</strong></span>` +
        `<span>Accuracy: <strong>${score.accuracy}%</strong></span>`;
    }

    if (mistakesBtn) {
      mistakesBtn.textContent = `Review Mistakes (${score.mistakes})`;
      mistakesBtn.setAttribute('aria-pressed', quizOnlyMistakes ? 'true' : 'false');
    }

    const visible = filterDsaQuestions(orderedBank, quizTopic, quizOnlyMistakes, quizAnswers);
    updateHeroProgress();

    if (!visible.length) {
      listEl.innerHTML =
        '<div class="dsa-empty-state">' +
          '<p>' + (quizOnlyMistakes ? 'Zero mistakes in this topic! Switch off Review Mistakes to practice all questions.' : 'No questions match this filter.') + '</p>' +
        '</div>';
      restoreQuizFocus();
      return;
    }

    const topicLabels = {};
    for (const t of DSA_TOPICS) topicLabels[t.id] = t.label;

    listEl.innerHTML = visible.map((q, idx) => {
      const picked = quizAnswers[q.id];
      const hasAnswered = picked !== undefined;
      const isRight = hasAnswered && picked === q.correct;
      const codeHtml = q.code
        ? '<div class="dsa-code-block" style="margin-bottom:0.75rem">' +
            L.renderCodeListing(q.code.split('\n'), -1, false) +
          '</div>'
        : '';
      const optsHtml = q.options.map((opt, optIdx) => {
        let cls = 'dsa-q-opt';
        if (hasAnswered) {
          if (optIdx === q.correct) cls += ' is-correct';
          else if (optIdx === picked) cls += ' is-wrong';
        }
        return (
          `<button type="button" class="${cls}" data-qid="${L.esc(q.id)}" data-opt="${optIdx}">` +
            `<span class="dsa-q-letter">${String.fromCharCode(65 + optIdx)}.</span>` +
            `<span>${L.esc(opt)}</span>` +
          '</button>'
        );
      }).join('');

      const graphLabFollowup = (q.topic === 'graphs' || q.topic === 'flow_paths')
        ? ` <a href="${L.esc(chapterLabLink('labs.html#panel-astar'))}">Compare BFS, Dijkstra, and A* on a weighted grid</a>.`
        : '';
      const expHtml = hasAnswered
        ? `<div class="dsa-q-exp ${isRight ? 'is-ok' : 'is-err'}" role="status">` +
            `<strong>${isRight ? 'Correct!' : 'Incorrect.'}</strong> ${L.esc(q.explanation)}${graphLabFollowup}` +
          '</div>'
        : '';

      return (
        `<article class="dsa-q-card" data-question-id="${L.esc(q.id)}">` +
          '<div class="dsa-q-meta">' +
            `<span>Q${idx + 1} &middot; ${L.esc(topicLabels[q.topic] || q.topic)}</span>` +
            `<span>${L.esc(q.difficulty)}</span>` +
          '</div>' +
          `<p class="dsa-q-prompt">${L.esc(q.question)}</p>` +
          codeHtml +
          `<div class="dsa-q-opts">${optsHtml}</div>` +
            '<div class="dsa-q-actions"></div>' +
            expHtml +
        '</article>'
      );
    }).join('');

    listEl.querySelectorAll('.dsa-q-card').forEach((card) => {
      card.querySelector('.dsa-q-actions').appendChild(window.studyFlags.button('dsa', card.dataset.questionId));
    });
    listEl.querySelectorAll('.dsa-q-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-qid');
        const optIdx = Number(btn.getAttribute('data-opt'));
        quizAnswers[qid] = optIdx;
        saveJson(QUIZ_STORAGE_KEY, quizAnswers);
        renderQuiz();
      });
    });
    restoreQuizFocus();
  }

  const mistakesBtn = document.getElementById('dsa-quiz-mistakes-btn');
  if (mistakesBtn) {
    mistakesBtn.addEventListener('click', () => {
      quizOnlyMistakes = !quizOnlyMistakes;
      renderQuiz();
    });
  }

  const shuffleBtn = document.getElementById('dsa-quiz-shuffle-btn');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      for (let i = quizOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = quizOrder[i];
        quizOrder[i] = quizOrder[j];
        quizOrder[j] = t;
      }
      renderQuiz();
    });
  }

  const resetBtn = document.getElementById('dsa-quiz-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      quizAnswers = {};
      quizOnlyMistakes = false;
      saveJson(QUIZ_STORAGE_KEY, quizAnswers);
      renderQuiz();
    });
  }

  // Re-render Big-O SVG when Light/Dark theme toggles
  document.addEventListener('mcq:labs-theme', () => {
    if (activeView === 'animations' && activeAnim === 'bigo') {
      renderBigOAnim();
    }
  });

  // Initial render (defer Animations & 80-question Quiz DOM until opened)
  renderTutorial('');
  updateHeroProgress();

  const DSA_VIEWS = ['tutorial', 'animations', 'labs', 'quizzes'];

  function normalizeDsaHash(rawHash) {
    const clean = String(rawHash || '').replace(/^#/, '');
    if (clean.startsWith('dsa-view-')) {
      const candidate = clean.slice('dsa-view-'.length);
      if (DSA_VIEWS.includes(candidate)) {
        return { raw: clean, normalized: candidate, wasPrefixed: true };
      }
    }
    return { raw: clean, normalized: clean, wasPrefixed: false };
  }

  function focusDsaTarget(el, opts = {}) {
    if (!el) return;
    window.requestAnimationFrame(() => {
      if (typeof window.mcqFocusDestination === 'function') {
        window.mcqFocusDestination(el, { instant: true, focusSelf: !!opts.focusSelf });
      } else {
        el.scrollIntoView();
      }
    });
  }

  function revealTutorialChapter(chapterId) {
    selectView('tutorial', { updateHash: false });
    let chapterEl = document.getElementById(chapterId);
    if (!chapterEl) {
      const searchInput = document.getElementById('dsa-toc-search');
      if (searchInput && searchInput.value.trim() !== '') {
        searchInput.value = '';
      }
      renderTutorial('');
      chapterEl = document.getElementById(chapterId);
    }
    if (chapterEl) {
      document.querySelectorAll('.dsa-toc-link').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-toc-target') === chapterId);
      });
      focusDsaTarget(chapterEl);
    }
  }

  function openKmpPractice() {
    selectView('animations', { updateHash: false });
    selectAnimTab('kmp');
    focusDsaTarget(kmpPracticeRoot);
  }

  function routeFromHash(opts = {}) {
    const { normalized, wasPrefixed } = normalizeDsaHash(window.location.hash);
    if (wasPrefixed) {
      try {
        window.history.replaceState(null, '', `#${normalized}`);
      } catch {}
    }

    if (normalized === 'kmp-practice') {
      openKmpPractice();
      return true;
    }

    if (normalized.startsWith('ch-')) {
      revealTutorialChapter(normalized);
      return true;
    }

    if (DSA_VIEWS.includes(normalized)) {
      selectView(normalized, { updateHash: false });
      if (opts.focusDestination) {
        const panel = document.getElementById(`dsa-view-${normalized}`);
        focusDsaTarget(panel);
      }
      return true;
    }

    if (opts.fallbackToTutorial) {
      selectView('tutorial', { updateHash: false });
      if (opts.focusDestination) {
        const panel = document.getElementById('dsa-view-tutorial');
        focusDsaTarget(panel);
      }
    }
    return false;
  }

  window.addEventListener('hashchange', () => {
    routeFromHash({ focusDestination: true, fallbackToTutorial: true });
  });
  window.addEventListener('popstate', () => {
    routeFromHash({ focusDestination: true, fallbackToTutorial: true });
  });

  const initialParsed = normalizeDsaHash(window.location.hash);
  const requestedId = new URLSearchParams(window.location.search).get('question');
  const requestedTopic = new URLSearchParams(window.location.search).get('topic');

  if (requestedId && DSA_QUIZ_BANK.some((q) => q.id === requestedId)) {
    quizTopic = 'all';
    quizOnlyMistakes = false;
    renderQuiz();
    selectView('quizzes', { updateHash: false });
    document.querySelectorAll('.dsa-q-card').forEach((card) => {
      if (card.dataset.questionId === requestedId) focusDsaTarget(card);
    });
  } else if (initialParsed.normalized === 'quizzes' && requestedTopic && DSA_TOPICS.some((t) => t.id === requestedTopic)) {
    quizTopic = requestedTopic;
    renderQuiz();
    selectView('quizzes', { updateHash: false });
    if (initialParsed.wasPrefixed) {
      try { window.history.replaceState(null, '', '#quizzes'); } catch {}
    }
  } else if (initialParsed.normalized) {
    routeFromHash({ focusDestination: true, fallbackToTutorial: true });
  } else {
    selectView('tutorial', { updateHash: false });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDsaStudio);
} else {
  initDsaStudio();
}
