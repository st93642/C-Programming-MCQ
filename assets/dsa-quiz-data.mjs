/* ==========================================================================
   DSA Pure Data & Deterministic Engines (Zero DOM dependencies)
   - 80 curated C++ & DSA quiz questions across 10 topics
   - Complexity curve evaluator (O(1) .. O(2^n))
   - Deterministic step generators for Array/List, Stack/Queue/Deque,
     Hash Table Separate Chaining + Rehash, and Side-by-Side Sorting Race
   ========================================================================== */

export const DSA_TOPICS = [
  { id: 'all', label: 'All Topics' },
  { id: 'complexity', label: 'Big-O & Analysis' },
  { id: 'linear', label: 'Linear & Hashing' },
  { id: 'trees', label: 'Trees, Heaps & Tries' },
  { id: 'sorting', label: 'Sorting & Searching' },
  { id: 'graphs', label: 'Graph Algorithms' },
  { id: 'dp', label: 'Dynamic Programming' },
  { id: 'strings', label: 'String Algorithms' },
  { id: 'bits', label: 'Bits & Backtracking' },
  { id: 'dsu_range', label: 'DSU & Range Queries' },
  { id: 'flow_paths', label: 'Shortest Paths & Flow' }
];

export const DSA_QUIZ_BANK = [
  // ---- 1. Big-O & Complexity Analysis (8) ----
  {
    id: 'cmp-1',
    topic: 'complexity',
    difficulty: 'Core',
    question: 'What is the tight worst-case time complexity of the following C++ nested loop?',
    code: 'for (int i = 1; i < n; i *= 2) {\n  for (int j = 0; j < n; ++j) {\n    sum += a[j];\n  }\n}',
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
    correct: 1,
    explanation: 'For n >= 1, the outer loop runs ceil(log2 n) times because its condition is i < n. The inner loop performs n operations per iteration, giving Theta(n log n) work as n grows. This analysis assumes the index does not overflow.'
  },
  {
    id: 'cmp-2',
    topic: 'complexity',
    difficulty: 'Core',
    question: 'What is the amortized time complexity of std::vector::push_back() when the vector doubles capacity on reallocation?',
    code: 'std::vector<int> v;\nfor (int i = 0; i < n; ++i) v.push_back(i);',
    options: ['O(1) amortized per push_back', 'O(log n) amortized per push_back', 'O(n) amortized per push_back', 'O(n log n) total'],
    correct: 0,
    explanation: 'Geometric capacity growth (factor 2) copies 1 + 2 + 4 + ... + n < 2n elements across n pushes, so total work is O(n) and amortized cost per push_back is O(1).'
  },
  {
    id: 'cmp-3',
    topic: 'complexity',
    difficulty: 'Intermediate',
    question: 'Using the Master Theorem, what is the asymptotic bound for T(n) = 2T(n/2) + Theta(n), with constant base-case cost?',
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
    correct: 1,
    explanation: 'Here a = 2, b = 2, so n^(log_b a) = n^1, which matches the combine cost f(n) = Theta(n) (Case 2 of Master Theorem), yielding Theta(n log n) - the exact recurrence of Merge Sort.'
  },
  {
    id: 'cmp-4',
    topic: 'complexity',
    difficulty: 'Intermediate',
    question: 'What is the worst-case auxiliary call-stack space complexity of recursive binary search on a sorted array of n elements?',
    code: 'int bsearch(const vector<int>& a, int lo, int hi, int target) {\n  if (lo > hi) return -1;\n  int mid = lo + (hi - lo) / 2;\n  if (a[mid] == target) return mid;\n  return a[mid] < target ? bsearch(a, mid + 1, hi, target)\n                         : bsearch(a, lo, mid - 1, target);\n}',
    options: ['O(1) even without tail-call optimization', 'O(log n) stack frames', 'O(n) stack frames', 'O(n log n) stack frames'],
    correct: 1,
    explanation: 'Each recursive call halves the search interval, creating up to floor(log2 n) + 1 active stack frames unless the compiler applies tail-call optimization (iterative binary search guarantees O(1) space).'
  },
  {
    id: 'cmp-5',
    topic: 'complexity',
    difficulty: 'Core',
    question: 'Why does iterating over a 2D C++ matrix in row-major order outperform column-major order for the same O(N^2) instruction count?',
    options: [
      'Row-major order reduces asymptotic Big-O to O(N log N)',
      'Contiguous row elements share CPU L1/L2 cache lines (spatial locality), slashing DRAM stalls',
      'C++ automatically parallelizes row-major loops across cores',
      'Column-major loops allocate temporary heap arrays'
    ],
    correct: 1,
    explanation: 'A built-in 2D array stores each row contiguously. Row traversal usually uses cache lines more efficiently than column traversal. Cache-line size and the actual speedup depend on the platform and matrix dimensions.'
  },
  {
    id: 'cmp-6',
    topic: 'complexity',
    difficulty: 'Intermediate',
    question: 'What is the time complexity of building a binary heap in-place from an unsorted array of n elements via Floyd bottom-up heapify (std::make_heap)?',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
    correct: 1,
    explanation: 'Half the nodes are leaves (height 0, 0 swaps), a quarter sit at height 1, and only the root can sift down log n levels. The convergent series sum(h / 2^(h+1)) equals O(n).'
  },
  {
    id: 'cmp-7',
    topic: 'complexity',
    difficulty: 'Advanced',
    question: 'What is the total work performed by the inner loop across the entire execution of this code?',
    code: 'for (int i = 1; i <= n; ++i) {\n  for (int j = i; j <= n; j += i) {\n    divisors[j]++;\n  }\n}',
    options: ['O(n)', 'O(n log n)', 'O(n sqrt(n))', 'O(n^2)'],
    correct: 1,
    explanation: 'The inner loop executes n/1 + n/2 + n/3 + ... + n/n = n * H_n times. Because the harmonic series H_n = Theta(log n), the total runtime is Theta(n log n).'
  },
  {
    id: 'cmp-8',
    topic: 'complexity',
    difficulty: 'Core',
    question: 'Which growth rate increases the FASTEST as n becomes large?',
    options: ['O(n^3)', 'O(n log n)', 'O(2^n)', 'O(n^2 log n)'],
    correct: 2,
    explanation: 'Exponential growth O(2^n) eventually dominates every polynomial O(n^k). Even at n = 40, 2^40 exceeds 1 trillion operations.'
  },

  // ---- 2. Linear Structures & Hashing (8) ----
  {
    id: 'lin-1',
    topic: 'linear',
    difficulty: 'Core',
    question: 'What happens to existing pointers and iterators into a std::vector<int> when push_back() causes size() to exceed capacity()?',
    options: [
      'Only end() is invalidated',
      'All iterators, pointers, and references into the vector are invalidated',
      'Only iterators before the middle index are invalidated',
      'Nothing is invalidated because std::vector uses chunked blocks'
    ],
    correct: 1,
    explanation: 'When capacity is exceeded, std::vector allocates a brand-new contiguous heap buffer, moves/copies all elements, and frees the old buffer, invalidating every prior pointer, reference, and iterator.'
  },
  {
    id: 'lin-2',
    topic: 'linear',
    difficulty: 'Core',
    question: 'How does Floyd Tortoise-and-Hare detect a cycle in a singly linked list in O(1) extra space?',
    options: [
      'By reversing all pointers and checking if head is reached again',
      'By advancing slow by 1 node and fast by 2 nodes; if a cycle exists, fast eventually laps and meets slow',
      'By hashing each node address into an unordered_set',
      'By counting nodes until nullptr or integer overflow'
    ],
    correct: 1,
    explanation: 'Inside a cycle of length L, the relative gap between fast (2 steps) and slow (1 step) shrinks by 1 node per iteration, guaranteeing a collision within L steps using only two pointers.'
  },
  {
    id: 'lin-3',
    topic: 'linear',
    difficulty: 'Intermediate',
    question: 'Why does a monotonic decreasing std::deque compute the Sliding Window Maximum of size k in O(n) time?',
    options: [
      'It re-sorts the k elements after every step in O(1)',
      'Each element is pushed onto the back once and popped from either end at most once',
      'It uses a hidden red-black tree inside std::deque',
      'It skips every k-th element in the array'
    ],
    correct: 1,
    explanation: 'Smaller elements behind a newly inserted larger element can never become the maximum and are popped immediately. Every index enters once and leaves at most once -> 2n operations total = O(n).'
  },
  {
    id: 'lin-4',
    topic: 'linear',
    difficulty: 'Core',
    question: 'What is the worst-case lookup time complexity of std::unordered_map when all n keys collide into the same bucket?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correct: 2,
    explanation: 'When all keys occupy one bucket, a lookup may need to examine all n elements. The standard permits linear worst-case lookup and does not require a particular internal representation.'
  },
  {
    id: 'lin-5',
    topic: 'linear',
    difficulty: 'Intermediate',
    question: 'Which C++ STL container supports O(1) insertion and removal at BOTH front and back AND O(1) random access by index?',
    options: ['std::list', 'std::vector', 'std::deque', 'std::forward_list'],
    correct: 2,
    explanation: 'std::deque stores elements across fixed-size contiguous chunks indexed by a central map array, giving O(1) push_front, push_back, and operator[] random access.'
  },
  {
    id: 'lin-6',
    topic: 'linear',
    difficulty: 'Core',
    question: 'How can you implement a FIFO Queue using two LIFO Stacks (inStack and outStack) with O(1) amortized dequeue?',
    options: [
      'Transfer all elements back and forth on every push',
      'Push onto inStack; on pop, only move all elements from inStack to outStack when outStack is empty',
      'Keep both stacks sorted on every insertion',
      'It is impossible to achieve O(1) amortized dequeue with stacks'
    ],
    correct: 1,
    explanation: 'Reversing inStack into outStack happens only when outStack empties. Every element is moved at most once from inStack to outStack, yielding O(1) amortized cost per enqueue and dequeue.'
  },
  {
    id: 'lin-7',
    topic: 'linear',
    difficulty: 'Intermediate',
    question: 'Why does std::unordered_map automatically trigger a rehash when load_factor() exceeds max_load_factor() (default 1.0)?',
    options: [
      'To keep average bucket chain length O(1) so lookups stay constant time on average',
      'To sort keys in ascending lexicographical order',
      'Because C++ forbids more than one element per bucket',
      'To free unused stack frames'
    ],
    correct: 0,
    explanation: 'The load factor is the number of elements divided by the number of buckets. Rehashing helps keep it bounded, supporting constant average lookup under suitable hashing. The growth factor and collision strategy are implementation details.'
  },
  {
    id: 'lin-8',
    topic: 'linear',
    difficulty: 'Core',
    question: 'When solving "Next Greater Element" for every element in an array in O(n) time, which data structure is standard?',
    options: ['Min-Heap', 'Monotonic Stack', 'Binary Search Tree', 'Disjoint Set Union'],
    correct: 1,
    explanation: 'A monotonic decreasing stack holds indices waiting for a greater element to their right. When a larger value arrives, it resolves all smaller stacked indices in O(1) amortized time each.'
  },

  // ---- 3. Trees, Heaps, Tries & Segment Trees (8) ----
  {
    id: 'tr-1',
    topic: 'trees',
    difficulty: 'Core',
    question: 'Which traversal of a Binary Search Tree (BST) visits all keys in non-decreasing sorted order?',
    options: ['Pre-order (Root, Left, Right)', 'In-order (Left, Root, Right)', 'Post-order (Left, Right, Root)', 'Level-order (BFS)'],
    correct: 1,
    explanation: 'By the BST invariant, all keys in the left subtree are <= root <= keys in the right subtree, so visiting Left, then Root, then Right yields keys in sorted order.'
  },
  {
    id: 'tr-2',
    topic: 'trees',
    difficulty: 'Intermediate',
    question: 'In an AVL tree, a node has balance factor +2 (left-heavy) and its left child has balance factor -1 (right-heavy). Which rotation restores balance?',
    options: ['Single Right Rotation (LL)', 'Single Left Rotation (RR)', 'Left-Right Double Rotation (LR)', 'Right-Left Double Rotation (RL)'],
    correct: 2,
    explanation: 'A Left-Right (LR) kink requires rotating the left child left first (converting it to an LL shape), then rotating the imbalanced parent right.'
  },
  {
    id: 'tr-3',
    topic: 'trees',
    difficulty: 'Core',
    question: 'In a 0-indexed binary heap stored in a flat std::vector<int>, where are the left child, right child, and parent of index i located?',
    options: [
      'left = 2*i, right = 2*i + 1, parent = i / 2',
      'left = 2*i + 1, right = 2*i + 2, parent = (i - 1) / 2',
      'left = i + 1, right = i + 2, parent = i - 1',
      'left = 2*i - 1, right = 2*i, parent = (i + 1) / 2'
    ],
    correct: 1,
    explanation: 'For 0-based arrays (root at index 0), children sit at 2*i + 1 and 2*i + 2, and the parent of any non-root index i sits at (i - 1) / 2 (integer division).'
  },
  {
    id: 'tr-4',
    topic: 'trees',
    difficulty: 'Core',
    question: 'By default in C++, what kind of heap does std::priority_queue<int> create, and how do you declare a Min-Heap?',
    code: '// Default:\nstd::priority_queue<int> pq;',
    options: [
      'Default is Min-Heap; use std::less<int> for Max-Heap',
      'Default is Max-Heap; use std::priority_queue<int, std::vector<int>, std::greater<int>> for Min-Heap',
      'Default is balanced BST; use std::greater<int> for heap',
      'Default is FIFO queue; priority_queue does not accept comparators'
    ],
    correct: 1,
    explanation: 'std::priority_queue defaults to std::less<T>, placing the largest element at top(). Passing std::greater<int> reverses the comparator to create a Min-Heap.'
  },
  {
    id: 'tr-5',
    topic: 'trees',
    difficulty: 'Intermediate',
    question: 'What is the time complexity of searching for a prefix of length L in a Prefix Trie containing N dictionary words?',
    options: ['O(N * L)', 'O(L * log N)', 'O(L), independent of the number of stored words N', 'O(N)'],
    correct: 2,
    explanation: 'A Trie walks one child link per character in the query string, taking O(L) steps regardless of whether the Trie stores 100 or 10 million words.'
  },
  {
    id: 'tr-6',
    topic: 'trees',
    difficulty: 'Intermediate',
    question: 'Why does a Segment Tree answer BOTH range sum queries and point updates in O(log n) time, whereas a static Prefix Sum array takes O(n) for updates?',
    options: [
      'Prefix sums cannot store negative integers',
      'A Segment Tree stores hierarchical sub-interval aggregates, so a point update modifies only O(log n) ancestor intervals along one root-to-leaf path',
      'A Segment Tree hashes every possible [L, R] pair into O(1) buckets',
      'A Segment Tree compresses the array into a single integer'
    ],
    correct: 1,
    explanation: 'Changing one element invalidates O(n) entries of a prefix sum array, whereas in a Segment Tree only the log2(n) + 1 ancestor nodes covering that index need recalculation.'
  },
  {
    id: 'tr-7',
    topic: 'trees',
    difficulty: 'Core',
    question: 'Which data structure is commonly used to implement C++ std::map and std::set?',
    options: ['Hash Table', 'Self-balancing Red-Black Tree', 'Singly Linked List', 'B+ Tree on disk'],
    correct: 1,
    explanation: 'Red-black trees are a common implementation. The standard specifies ordered iteration and logarithmic complexity for operations such as find and ordinary insertion. It does not mandate a tree representation; traversing the whole container takes linear time.'
  },
  {
    id: 'tr-8',
    topic: 'trees',
    difficulty: 'Advanced',
    question: 'How much array capacity is safely allocated for a 1-indexed recursive Segment Tree over an array of size n?',
    options: ['n elements', '2 * n elements', '4 * n elements', 'n^2 elements'],
    correct: 2,
    explanation: 'When n is not a power of two, recursive child indexing (2*idx, 2*idx+1) can reach indices up to roughly 4*n - 1, so allocating vector<long long>(4 * n) prevents out-of-bounds access.'
  },

  // ---- 4. Sorting & Searching (8) ----
  {
    id: 'srt-1',
    topic: 'sorting',
    difficulty: 'Core',
    question: 'Why should Binary Search in C++ compute mid as lo + (hi - lo) / 2 instead of (lo + hi) / 2?',
    code: 'int mid = lo + (hi - lo) / 2;',
    options: [
      'Because (lo + hi) / 2 rounds upward instead of downward',
      'Because lo + hi can overflow a signed int even when both indices are valid',
      'Because subtraction is faster than addition on x86-64',
      'Because C++ forbids adding two loop indices'
    ],
    correct: 1,
    explanation: 'Signed integer overflow is undefined behavior in C++. For 0 <= lo <= hi, computing hi - lo first keeps the intermediate difference within [0, hi], and the final midpoint is at most hi.'
  },
  {
    id: 'srt-2',
    topic: 'sorting',
    difficulty: 'Core',
    question: 'Which O(n log n) sorting algorithm guarantees BOTH worst-case O(n log n) time AND stability (preserving relative order of equal keys)?',
    options: ['Quicksort (Lomuto)', 'Heapsort', 'Merge Sort', 'Selection Sort'],
    correct: 2,
    explanation: 'Merge Sort always splits in half for guaranteed O(n log n) worst-case time and preserves equal-element order when taking left[i] <= right[j] during merge (at the cost of O(n) auxiliary space).'
  },
  {
    id: 'srt-3',
    topic: 'sorting',
    difficulty: 'Intermediate',
    question: 'How does introsort, a common implementation strategy for C++ std::sort, avoid Quicksort O(n^2) worst-case degradation?',
    options: [
      'It switches to Bubble Sort if input exceeds 1,000 elements',
      'It limits partition recursion depth and falls back to Heapsort, often using Insertion Sort for tiny partitions',
      'It always allocates an O(n) Merge Sort buffer first',
      'It refuses to sort already-sorted arrays'
    ],
    correct: 1,
    explanation: 'Introsort combines quicksort with a depth cap and a heapsort fallback. std::sort requires O(n log n) comparisons in the worst case, but the standard does not mandate introsort or a particular depth threshold.'
  },
  {
    id: 'srt-4',
    topic: 'sorting',
    difficulty: 'Core',
    question: 'What is the proven information-theoretic lower bound for any comparison-based sorting algorithm on n distinct elements?',
    options: ['Omega(n)', 'Omega(n log n)', 'Omega(n^2)', 'Omega(log n)'],
    correct: 1,
    explanation: 'A binary decision tree distinguishing all n! permutations must have height at least log2(n!) = Omega(n log n) by Stirling approximation.'
  },
  {
    id: 'srt-5',
    topic: 'sorting',
    difficulty: 'Intermediate',
    question: 'What does std::lower_bound(v.begin(), v.end(), x) return on a sorted vector v?',
    options: [
      'An iterator to the last element strictly less than x',
      'An iterator to the first element >= x (or v.end() if none exists)',
      'An iterator to the first element strictly > x',
      'A boolean indicating whether x is present'
    ],
    correct: 1,
    explanation: 'std::lower_bound finds the first position where element >= x, while std::upper_bound finds the first position strictly > x. Together they give the exact count of x in O(log n).'
  },
  {
    id: 'srt-6',
    topic: 'sorting',
    difficulty: 'Intermediate',
    question: 'When is a Sliding Window (two pointers L and R) NOT valid for finding the shortest subarray with sum >= target?',
    options: [
      'When all numbers in the array are positive',
      'When the array can contain negative numbers',
      'When target is larger than the largest single element',
      'When the array length is odd'
    ],
    correct: 1,
    explanation: 'Shrinking L assumes removing elements monotonically decreases the window sum. Negative numbers break monotonicity; use Prefix Sums + Monotonic Deque instead.'
  },
  {
    id: 'srt-7',
    topic: 'sorting',
    difficulty: 'Core',
    question: 'How does Counting Sort / Radix Sort beat the Omega(n log n) comparison lower bound?',
    options: [
      'By using parallel CPU instructions',
      'By exploiting integer key structure (bucket/digit indexing) without comparing elements pairwise',
      'By skipping duplicate keys',
      'By storing keys in a linked list'
    ],
    correct: 1,
    explanation: 'Non-comparison sorts index directly by key value or base-B digits in O(n + k) or O(d * (n + B)) time, sidestepping the pairwise comparison decision tree bound.'
  },
  {
    id: 'srt-8',
    topic: 'sorting',
    difficulty: 'Intermediate',
    question: 'In Quickselect (finding the k-th smallest element in an unsorted array), what is the expected time complexity with randomized pivot selection?',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(k log n)'],
    correct: 1,
    explanation: 'Randomized Quickselect recurses into one partition and has O(n) expected time. The partition sizes vary with the pivots. Non-parallel std::nth_element requires linear comparisons on average.'
  },

  // ---- 5. Graphs & Shortest Paths (8) ----
  {
    id: 'grp-1',
    topic: 'graphs',
    difficulty: 'Core',
    question: 'Why does Breadth-First Search (BFS) guarantee the shortest path (fewest edges) in an unweighted graph?',
    options: [
      'Because BFS sorts edges by weight first',
      'Because its FIFO queue explores vertices in strictly non-decreasing order of hop distance from the source',
      'Because BFS uses a recursive stack',
      'Because BFS skips all vertices with degree > 2'
    ],
    correct: 1,
    explanation: 'All distance-d nodes are dequeued before any distance-(d+1) node is processed, so the first time a vertex is discovered is guaranteed to be along a minimum-hop path.'
  },
  {
    id: 'grp-2',
    topic: 'graphs',
    difficulty: 'Core',
    question: 'Why does Dijkstra algorithm fail when a graph contains negative edge weights?',
    options: [
      'std::priority_queue cannot store negative numbers',
      'Once Dijkstra pops and finalizes the minimum-distance vertex u, a negative edge discovered later could yield a shorter path to u, violating its greedy invariant',
      'Negative weights always create infinite cycles',
      'Adjacency lists cannot represent negative integers'
    ],
    correct: 1,
    explanation: 'Dijkstra assumes path lengths never shrink when adding edges. With negative weights (and no negative cycles), use Bellman-Ford in O(V * E) instead.'
  },
  {
    id: 'grp-3',
    topic: 'graphs',
    difficulty: 'Intermediate',
    question: 'In a directed graph DFS using 3-color marking (WHITE=unvisited, GRAY=on call stack, BLACK=finished), what uniquely identifies a cycle?',
    options: [
      'Encountering any BLACK vertex',
      'Encountering a GRAY vertex (a back edge to an active ancestor on the recursion stack)',
      'Having more edges than vertices',
      'Visiting a vertex with in-degree 0'
    ],
    correct: 1,
    explanation: 'An edge to a BLACK node in a directed graph can be a harmless cross or forward edge (like a diamond DAG). Only an edge to a GRAY ancestor currently on the recursion stack proves a directed cycle.'
  },
  {
    id: 'grp-4',
    topic: 'graphs',
    difficulty: 'Intermediate',
    question: 'What is the amortized time complexity per operation of Disjoint Set Union (Union-Find) when using BOTH Path Compression and Union by Rank/Size?',
    options: ['O(n)', 'O(log n)', 'O(alpha(n)) - practically O(1)', 'O(sqrt(n))'],
    correct: 2,
    explanation: 'Path compression flattens trees on find(), while union by rank keeps heights tiny; together they achieve O(alpha(n)) inverse-Ackermann amortized time (<= 4 for any realistic n).'
  },
  {
    id: 'grp-5',
    topic: 'graphs',
    difficulty: 'Core',
    question: 'How does Kahn algorithm (BFS Topological Sort) detect that a directed graph contains a cycle?',
    options: [
      'The queue grows larger than V',
      'The queue empties before all V vertices have been emitted (emitted.size() < V)',
      'An edge has weight 0',
      'A vertex has out-degree 0'
    ],
    correct: 1,
    explanation: 'Every vertex inside a directed cycle has an incoming edge from another cycle member, so its in-degree never drops to 0 and it never enters the queue.'
  },
  {
    id: 'grp-6',
    topic: 'graphs',
    difficulty: 'Core',
    question: 'What is the time complexity of Dijkstra algorithm on a graph with V vertices and E edges using an adjacency list and binary min-heap?',
    options: ['O(V^2)', 'O((V + E) log V)', 'O(V * E)', 'O(V + E)'],
    correct: 1,
    explanation: 'Each edge relaxation pushes at most one entry into the binary heap (O(log V)), and each vertex is settled once, giving O((V + E) log V) total time.'
  },
  {
    id: 'grp-7',
    topic: 'graphs',
    difficulty: 'Intermediate',
    question: 'How many edges does a Minimum Spanning Tree (MST) of a connected undirected graph with V vertices always contain?',
    options: ['V edges', 'V - 1 edges', 'E / 2 edges', 'log2(V) edges'],
    correct: 1,
    explanation: 'A spanning tree connects all V vertices with zero cycles, which mathematically requires exactly V - 1 edges. Kruskal stops immediately once V - 1 edges are accepted.'
  },
  {
    id: 'grp-8',
    topic: 'graphs',
    difficulty: 'Intermediate',
    question: 'When representing a sparse graph (E = O(V)) with 100,000 vertices in C++, why is an Adjacency List preferred over an Adjacency Matrix?',
    options: [
      'Adjacency lists check edge (u, v) in O(1) whereas matrices take O(V)',
      'An adjacency matrix requires O(V^2) = 10 billion entries (~10 GB), while an adjacency list uses O(V + E) (~few MB)',
      'Adjacency matrices cannot store directed graphs',
      'BFS only works on adjacency lists'
    ],
    correct: 1,
    explanation: 'For V = 10^5, V^2 = 10^10 cells exhaust RAM and make neighbor iteration O(V) per vertex, whereas vector<vector<int>> uses O(V + E) space and iterates only actual neighbors.'
  },

  // ---- 6. Dynamic Programming & Greedy (8) ----
  {
    id: 'dp-1',
    topic: 'dp',
    difficulty: 'Core',
    question: 'What two structural properties characterize problems solvable efficiently with Dynamic Programming?',
    options: [
      'Sorted input and unique keys',
      'Optimal substructure and overlapping subproblems',
      'Acyclic pointers and constant branching factor',
      'Non-negative edge weights and balanced partitions'
    ],
    correct: 1,
    explanation: 'Optimal substructure lets us construct optimal solutions from optimal sub-solutions, and overlapping subproblems mean caching/tabulating avoids exponential recomputation.'
  },
  {
    id: 'dp-2',
    topic: 'dp',
    difficulty: 'Intermediate',
    question: 'When optimizing 0/1 Knapsack from 2D dp[i][w] to a 1D array dp[w], why must the inner loop iterate w BACKWARD from W down to wt[i]?',
    code: 'for (int i = 0; i < n; ++i)\n  for (int w = W; w >= wt[i]; --w)\n    dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);',
    options: [
      'To improve CPU branch prediction only',
      'So dp[w - wt[i]] still holds the value from row (i - 1), preventing item i from being used more than once',
      'Because std::vector indices cannot increment inside nested loops',
      'Backward iteration reduces time complexity from O(nW) to O(n log W)'
    ],
    correct: 1,
    explanation: 'Iterating forward overwrites dp[w - wt[i]] with row i values before computing dp[w], which accidentally turns 0/1 Knapsack into Unbounded Knapsack (unlimited item reuse).'
  },
  {
    id: 'dp-3',
    topic: 'dp',
    difficulty: 'Core',
    question: 'Given coin denominations {1, 5, 6, 8} and target amount 11, how does Greedy compare with Dynamic Programming?',
    options: [
      'Both find 2 coins',
      'Greedy picks 8 + 1 + 1 + 1 (4 coins), whereas DP finds the optimal 5 + 6 (2 coins)',
      'Greedy finds 2 coins, whereas DP needs 4 coins',
      'Neither algorithm can make amount 11'
    ],
    correct: 1,
    explanation: 'Greedy makes the locally largest choice (8), leaving remainder 3 that forces three 1s. DP evaluates dp[11 - c] + 1 across all coins to discover 5 + 6 = 2 coins.'
  },
  {
    id: 'dp-4',
    topic: 'dp',
    difficulty: 'Core',
    question: 'In Longest Common Subsequence (LCS) of strings s1 (length m) and s2 (length n), what is dp[i][j] when s1[i - 1] == s2[j - 1]?',
    options: [
      'max(dp[i - 1][j], dp[i][j - 1])',
      'dp[i - 1][j - 1] + 1',
      'dp[i - 1][j] + dp[i][j - 1]',
      '1'
    ],
    correct: 1,
    explanation: 'When the two trailing characters match, they extend the optimal common subsequence of the remaining prefixes s1[0..i-2] and s2[0..j-2] by 1.'
  },
  {
    id: 'dp-5',
    topic: 'dp',
    difficulty: 'Core',
    question: 'What is the time complexity of Kadane algorithm for Maximum Subarray Sum?',
    code: 'int best = a[0], cur = a[0];\nfor (int i = 1; i < n; ++i) {\n  cur = max(a[i], cur + a[i]);\n  best = max(best, cur);\n}',
    options: ['O(n^2)', 'O(n log n)', 'O(n) time and O(1) extra space', 'O(log n)'],
    correct: 2,
    explanation: 'Kadane DP tracks only the best subarray ending at index i in a single linear pass, achieving O(n) time and O(1) space.'
  },
  {
    id: 'dp-6',
    topic: 'dp',
    difficulty: 'Intermediate',
    question: 'What is the main advantage of Bottom-Up Tabulation over Top-Down Memoization for deep DP dependency chains (e.g., n = 200,000)?',
    options: [
      'Tabulation always solves fewer subproblems than memoization',
      'Tabulation eliminates recursion call-stack overhead and stack-overflow risk, and enables rolling-array space optimization',
      'Memoization cannot solve 2D DP problems',
      'Tabulation automatically runs on the GPU'
    ],
    correct: 1,
    explanation: 'Deep top-down recursion can overflow the thread stack (1-8 MB), whereas iterative bottom-up loops run in O(1) stack frames and often compress memory to O(1) or O(W).'
  },
  {
    id: 'dp-7',
    topic: 'dp',
    difficulty: 'Intermediate',
    question: 'Which Greedy strategy correctly solves the Activity Selection (Interval Scheduling) problem for maximum non-overlapping intervals?',
    options: [
      'Sort by earliest start time',
      'Sort by shortest duration',
      'Sort by earliest finish time',
      'Sort by fewest overlaps'
    ],
    correct: 2,
    explanation: 'Picking the compatible interval that finishes earliest leaves the maximum remaining timeline for subsequent activities (exchange argument proof) in O(n log n) time.'
  },
  {
    id: 'dp-8',
    topic: 'dp',
    difficulty: 'Advanced',
    question: 'What is the optimal time complexity to compute the length of the Longest Increasing Subsequence (LIS) using Patience Sorting + std::lower_bound?',
    options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(2^n)'],
    correct: 1,
    explanation: 'Maintaining an array tails[] where tails[len] is the smallest possible ending value of an increasing subsequence of length len+1 allows binary searching each element via std::lower_bound in O(n log n).'
  },

  // ---- 7. String Algorithms (8) ----
  {
    id: 'str-1',
    topic: 'strings',
    difficulty: 'Core',
    question: 'What is the worst-case time complexity of Knuth-Morris-Pratt (KMP) substring search for a pattern of length m inside a text of length n?',
    options: ['O(n * m)', 'O(n + m)', 'O(n log m)', 'O(m^2)'],
    correct: 1,
    explanation: 'KMP precomputes the prefix-function (LPS) array in O(m) and scans the text pointer i strictly forward in O(n) while j falls back via lps[j - 1], guaranteeing O(n + m) worst-case time.'
  },
  {
    id: 'str-2',
    topic: 'strings',
    difficulty: 'Intermediate',
    question: 'What is the LPS (longest proper prefix that is also a suffix) array for the pattern "ABABACA"?',
    options: ['[0, 0, 1, 2, 3, 0, 1]', '[0, 1, 2, 3, 4, 0, 1]', '[0, 0, 0, 1, 2, 0, 1]', '[0, 0, 1, 1, 2, 0, 0]'],
    correct: 0,
    explanation: 'Prefixes: A(0), AB(0), ABA(1: "A"), ABAB(2: "AB"), ABABA(3: "ABA"), ABABAC(0), ABABACA(1: "A") -> [0, 0, 1, 2, 3, 0, 1].'
  },
  {
    id: 'str-3',
    topic: 'strings',
    difficulty: 'Core',
    question: 'In Rabin-Karp string matching, why must you verify characters directly when two rolling hashes match?',
    options: [
      'Rolling hashes cannot compare uppercase letters',
      'Different substrings can produce the same hash value modulo M (a hash collision / spurious hit)',
      'Modular arithmetic reverses string order',
      'C++ std::string cannot be hashed incrementally'
    ],
    correct: 1,
    explanation: 'Hash equality is necessary but not sufficient for string equality. Checking characters on a hash match eliminates false positives. Verification adds work and can make worst-case time O(n*m).'
  },
  {
    id: 'str-4',
    topic: 'strings',
    difficulty: 'Intermediate',
    question: 'What does Z[i] store in the Z-Algorithm for a string s of length n (for i >= 1)?',
    options: [
      'The ASCII difference between s[i] and s[0]',
      'The length of the longest substring starting at index i that matches a prefix of s',
      'The number of unique characters in s[0..i]',
      'The index of the last occurrence of s[i]'
    ],
    correct: 1,
    explanation: 'Z[i] is the LCP(s, s[i..]). Running the Z-Algorithm on pattern + "$" + text in O(n + m) finds every occurrence where Z[i] == pattern.size().'
  },
  {
    id: 'str-5',
    topic: 'strings',
    difficulty: 'Core',
    question: 'Why does building a string by repeated `res = res + ch` inside an n-iteration C++ loop take O(n^2) time, whereas `res.push_back(ch)` takes O(n)?',
    code: 'std::string res;\nfor (char c : input) res = res + c; // Slow!\nfor (char c : input) res.push_back(c); // Fast!',
    options: [
      'operator+ copies the entire accumulated string on every iteration (1 + 2 + ... + n), while push_back appends in-place with amortized O(1) geometric growth',
      'push_back disables UTF-8 validation',
      'operator+ sorts characters lexicographically',
      'std::string::push_back uses a linked list'
    ],
    correct: 0,
    explanation: '`res = res + c` constructs a brand-new temporary string copying all current characters on every step (O(n^2) total), whereas `res.push_back(c)` or `res += c` mutates the buffer in O(1) amortized.'
  },
  {
    id: 'str-6',
    topic: 'strings',
    difficulty: 'Intermediate',
    question: 'For a fixed alphabet, which algorithm finds all occurrences of dictionary patterns in O(n + total_pattern_len + matches) time?',
    options: ['Binary Search', 'Aho-Corasick Automaton', 'Merge Sort', 'Bellman-Ford'],
    correct: 1,
    explanation: 'Aho-Corasick combines a trie with failure links. With a fixed alphabet and suitable transitions, construction is linear in total pattern length and scanning costs O(n + matches).'
  },
  {
    id: 'str-7',
    topic: 'strings',
    difficulty: 'Intermediate',
    question: 'How does Manacher algorithm find the Longest Palindromic Substring in O(n) time instead of O(n^2)?',
    options: [
      'By sorting all characters first',
      'By exploiting palindrome mirror symmetry inside the rightmost known palindrome [L, R] to initialize radii before expanding',
      'By hashing only vowels',
      'By using a priority queue of characters'
    ],
    correct: 1,
    explanation: 'Because the right boundary R only ever advances forward up to 2n + 1 steps across the transformed string, total character comparisons stay strictly O(n).'
  },
  {
    id: 'str-8',
    topic: 'strings',
    difficulty: 'Core',
    question: 'What is the main memory advantage of passing `std::string_view` instead of `const std::string&` for read-only substring slicing in C++17?',
    options: [
      'std::string_view automatically compresses ASCII bytes',
      'std::string_view::substr() runs in O(1) time with zero heap allocation by storing only a pointer and length',
      'std::string_view makes strings mutable in-place',
      'std::string_view guarantees null-termination on every slice'
    ],
    correct: 1,
    explanation: 'Unlike `std::string::substr()` which allocates and copies a new O(k) string, `std::string_view::substr()` simply adjusts a (ptr, len) pair in O(1) with zero allocations (just ensure the underlying buffer outlives the view).'
  },

  // ---- 8. Bit Manipulation & Backtracking (8) ----
  {
    id: 'bit-1',
    topic: 'bits',
    difficulty: 'Core',
    question: 'What does the bitwise expression `x & (x - 1)` do to any positive unsigned integer x?',
    code: 'unsigned int count_bits(unsigned int x) {\n  unsigned int c = 0;\n  while (x) { x &= (x - 1); ++c; }\n  return c;\n}',
    options: [
      'Clears the highest set bit (MSB)',
      'Clears the lowest set bit (rightmost 1-bit)',
      'Flips every bit in x',
      'Multiplies x by 2'
    ],
    correct: 1,
    explanation: 'Subtracting 1 flips the rightmost 1-bit to 0 and all trailing 0s to 1s; ANDing with x zeroes that exact lowest set bit (Brian Kernighan algorithm runs in O(popcount(x))).'
  },
  {
    id: 'bit-2',
    topic: 'bits',
    difficulty: 'Core',
    question: 'Given an array where every integer appears TWICE except one unique element appearing ONCE, how do you find the unique element in O(n) time and O(1) space?',
    options: [
      'Sort the array in O(n log n)',
      'XOR all elements together; pairs cancel (a ^ a = 0), leaving the single unique element (0 ^ u = u)',
      'Add all elements and divide by n',
      'Use a Red-Black tree'
    ],
    correct: 1,
    explanation: 'XOR is commutative, associative, self-inverse (a ^ a == 0), and has identity 0, so folding XOR across the array isolates the lone element in O(n) time and O(1) space.'
  },
  {
    id: 'bit-3',
    topic: 'bits',
    difficulty: 'Core',
    question: 'How do you correctly test whether a positive 32-bit unsigned integer `n` is an exact power of two in O(1) time?',
    options: [
      '(n & (n - 1)) == 0 && n > 0',
      '(n | (n - 1)) == 0',
      '(n ^ (n + 1)) == 0',
      '(n % 2) == 0'
    ],
    correct: 0,
    explanation: 'Powers of two have exactly ONE set bit. Clearing that single bit with `n & (n - 1)` yields 0 if and only if n is a power of two (guarding `n > 0` because 0 also satisfies `0 & -1 == 0`).'
  },
  {
    id: 'bit-4',
    topic: 'bits',
    difficulty: 'Intermediate',
    question: 'What is the total number of loop iterations when enumerating ALL non-empty submasks of EVERY mask from 0 to (2^n - 1) using `for (int s = m; s; s = (s - 1) & m)`?',
    code: 'for (int m = 0; m < (1 << n); ++m)\n  for (int s = m; s > 0; s = (s - 1) & m)\n    process(m, s);',
    options: ['O(2^n)', 'O(3^n)', 'O(4^n)', 'O(n * 2^n)'],
    correct: 1,
    explanation: 'Each of the n bits independently chooses one of 3 states: absent from m, in m but not s, or in both m and s. Summing C(n, k) * 2^k over k = 0..n equals (1 + 2)^n = 3^n.'
  },
  {
    id: 'bit-5',
    topic: 'bits',
    difficulty: 'Core',
    question: 'On a platform with 32-bit unsigned int, which expression sets bit 31 using unsigned arithmetic?',
    options: [
      '`1U << 31`',
      '`1U << 32`',
      '`1U >> 31`',
      '`1U << 30`'
    ],
    correct: 0,
    explanation: 'With a 32-bit unsigned int, `1U << 31` sets the highest bit. A shift count equal to or greater than the promoted left operand width is undefined behavior. Signed left-shift rules also vary by C++ version.'
  },
  {
    id: 'bit-6',
    topic: 'bits',
    difficulty: 'Intermediate',
    question: 'In Backtracking (e.g., N-Queens or Sudoku), what is the primary role of constraint pruning?',
    options: [
      'Sorting the output alphabetically',
      'Abandoning partial candidate branches the moment they violate a constraint instead of exploring full invalid subtrees',
      'Converting recursion into a hash table',
      'Guaranteeing O(n) runtime for NP-complete problems'
    ],
    correct: 1,
    explanation: 'Checking column and diagonal bitmasks before recursing prunes huge swaths of invalid partial boards immediately, slashing search nodes by orders of magnitude.'
  },
  {
    id: 'bit-7',
    topic: 'bits',
    difficulty: 'Advanced',
    question: 'When n = 40 and Subset Sum requires finding whether any subset sums to target T (with large values up to 10^12), how does Meet-in-the-Middle beat O(2^n)?',
    options: [
      'It splits the 40 items into two halves of 20, generates 2^20 (~1M) sums for each half, sorts one half, and binary searches complements in O(n * 2^(n/2))',
      'It uses a greedy sort by weight',
      'It runs 0/1 Knapsack DP over table size 10^12',
      'It discards the largest 20 elements'
    ],
    correct: 0,
    explanation: '2^40 (~10^12) is completely intractable, whereas splitting into two halves of size 20 takes ~10^6 entries per half and resolves in milliseconds via sort + std::binary_search.'
  },
  {
    id: 'bit-8',
    topic: 'bits',
    difficulty: 'Core',
    question: 'Which C++20 standard header provides bit operations like `std::popcount`, `std::countr_zero`, and `std::has_single_bit`?',
    options: ['<bitset_fast>', '<bit>', '<algorithm>', '<cmath>'],
    correct: 1,
    explanation: 'The <bit> header provides constexpr bit operations for unsigned integer types. A compiler may use hardware instructions when available.'
  },

  // ---- 9. DSU & Range Queries (8) ----
  {
    id: 'dsu-1',
    topic: 'dsu_range',
    difficulty: 'Core',
    question: 'What is the amortized time complexity per find() / unite() operation in a Disjoint Set Union (DSU) using BOTH path compression and union by rank/size?',
    code: 'int find(int x) {\n  return parent[x] == x ? x : parent[x] = find(parent[x]);\n}',
    options: ['O(log n)', 'O(alpha(n)) (inverse Ackermann, <= 4 in practice)', 'O(sqrt(n))', 'O(n)'],
    correct: 1,
    explanation: 'Combining path compression with union by rank or size yields O(alpha(n)) amortized time per operation, where alpha(n) <= 4 for any realistic number of elements.'
  },
  {
    id: 'dsu-2',
    topic: 'dsu_range',
    difficulty: 'Core',
    question: 'How does Kruskal MST use Disjoint Set Union (DSU) to avoid cycles while greedily adding edges?',
    options: [
      'It runs BFS from every vertex before adding an edge',
      'Before adding edge (u, v), it checks if find(u) == find(v); if equal, the edge forms a cycle and is skipped',
      'It stores edge weights inside parent[]',
      'It only allows edges connected to vertex 0'
    ],
    correct: 1,
    explanation: 'Two vertices already sharing the same DSU root belong to the same connected component, so adding (u, v) would close a cycle.'
  },
  {
    id: 'dsu-3',
    topic: 'dsu_range',
    difficulty: 'Core',
    question: 'In a 1-indexed Fenwick Tree (Binary Indexed Tree), what does the bitwise expression `i & -i` compute?',
    code: 'void add(int i, int delta) {\n  for (; i <= n; i += i & -i) bit[i] += delta;\n}',
    options: [
      'The highest power of two <= i',
      'The lowest set bit (least significant 1-bit) of i, which equals the segment length covered by bit[i]',
      'The bitwise complement of i',
      'Whether i is prime'
    ],
    correct: 1,
    explanation: 'In two\'s complement, `-i == ~i + 1`, so `i & -i` isolates the rightmost 1-bit of `i`, determining both the bucket span of `bit[i]` and the exact jump step.'
  },
  {
    id: 'dsu-4',
    topic: 'dsu_range',
    difficulty: 'Core',
    question: 'Why does the usual 1-indexed Fenwick Tree update loop start at index 1 or greater?',
    options: [
      'Because C++ arrays cannot store index 0',
      'Because `0 & -0` equals 0, causing `for (i = 0; i <= n; i += i & -i)` to loop infinitely',
      'Because prefix sums cannot include negative numbers at index 0',
      'Because index 0 is reserved for the root of a binary heap'
    ],
    correct: 1,
    explanation: 'At i = 0, the lowbit is 0, so `i += i & -i` never advances. This update formula uses positive indices. A zero-indexed Fenwick tree can use a different update formula.'
  },
  {
    id: 'dsu-5',
    topic: 'dsu_range',
    difficulty: 'Intermediate',
    question: 'Which property allows a Sparse Table to answer static Range Minimum Queries (RMQ) in O(1) time after O(n log n) preprocessing?',
    options: [
      'Addition is invertible',
      'min(a, b) is idempotent (min(x, x) == x), so two overlapping power-of-two blocks can cover [L, R] safely',
      'Arrays are always sorted before building a Sparse Table',
      'Sparse Tables use O(1) total memory'
    ],
    correct: 1,
    explanation: 'Idempotence (`min(x, x) = x`, `gcd(x, x) = x`) means overlapping the left and right 2^k intervals covering `[L, R]` does not distort the answer, yielding O(1) queries.'
  },
  {
    id: 'dsu-6',
    topic: 'dsu_range',
    difficulty: 'Intermediate',
    question: 'When should you choose a Segment Tree over a Fenwick Tree (BIT)?',
    options: [
      'When you only need point updates and prefix sums with minimal memory',
      'When you need non-invertible range queries like Range Min/Max with updates, or Range Add + Range Sum with Lazy Propagation',
      'When the array is completely static and never updated',
      'When n <= 4'
    ],
    correct: 1,
    explanation: 'Fenwick Trees rely on invertible prefix queries (`sum(R) - sum(L-1)`) and excel at compact point-update/prefix-sum problems, while Segment Trees handle arbitrary associative monoids (min/max/gcd) and lazy range updates.'
  },
  {
    id: 'dsu-7',
    topic: 'dsu_range',
    difficulty: 'Intermediate',
    question: 'What is the time complexity of building a Segment Tree bottom-up or recursively from an initial array of n elements?',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'],
    correct: 1,
    explanation: 'A Segment Tree has at most 2n - 1 active nodes; visiting each node once during `build()` takes O(n) time (not O(n log n)).'
  },
  {
    id: 'dsu-8',
    topic: 'dsu_range',
    difficulty: 'Advanced',
    question: 'In a DSU with rollback (used for offline dynamic connectivity), why must you disable path compression and keep union by size/rank?',
    options: [
      'Path compression mutates many parent pointers per find(), making undo stacks complex and losing worst-case O(log n) single-op bounds; union by size alone keeps height O(log n) with O(1) rollback per union',
      'Union by size is slower than path compression',
      'Path compression cannot detect cycles',
      'Rollback DSU requires a linked list'
    ],
    correct: 0,
    explanation: 'Without path compression, union by size guarantees tree height <= log2(n) and modifies only two array entries per union, allowing exact O(1) undo on a stack.'
  },

  // ---- 10. Shortest Paths II & Network Flow (8) ----
  {
    id: 'flw-1',
    topic: 'flow_paths',
    difficulty: 'Core',
    question: 'Why does Bellman-Ford perform exactly (V - 1) full edge-relaxation passes for a graph with V vertices?',
    code: 'for (int pass = 1; pass <= V - 1; ++pass)\n  for (auto [u, v, w] : edges)\n    if (dist[u] < INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w;',
    options: [
      'Because every graph has at most V - 1 edges',
      'Because any simple shortest path between two vertices contains at most (V - 1) edges, and pass k locks in all shortest paths of length <= k',
      'Because V - 1 is always prime',
      'Because Dijkstra requires V - 1 heaps'
    ],
    correct: 1,
    explanation: 'Without negative cycles, a shortest path never repeats a vertex, so it has at most V - 1 edges. By induction, after V - 1 passes every reachable shortest distance has converged.'
  },
  {
    id: 'flw-2',
    topic: 'flow_paths',
    difficulty: 'Core',
    question: 'How does Bellman-Ford detect a negative-weight cycle reachable from the source?',
    options: [
      'If any edge weight is negative during initialization',
      'If any edge (u, v, w) can still relax (`dist[u] + w < dist[v]`) on the V-th pass after V - 1 passes completed',
      'If the graph is disconnected',
      'If dist[source] becomes positive'
    ],
    correct: 1,
    explanation: 'If a distance improves on pass V, there must be a path of V edges strictly shorter than any simple path, which by the Pigeonhole Principle contains a negative-weight cycle.'
  },
  {
    id: 'flw-3',
    topic: 'flow_paths',
    difficulty: 'Core',
    question: 'What is the time and space complexity of the Floyd-Warshall all-pairs shortest path algorithm on a graph with V vertices?',
    options: [
      'O(V^2) time and O(V) space',
      'O(V^3) time and O(V^2) space',
      'O(V * E) time and O(E) space',
      'O(E log V) time and O(V) space'
    ],
    correct: 1,
    explanation: 'Floyd-Warshall runs three nested loops of length V over an in-place V x V distance matrix, giving O(V^3) time and O(V^2) space.'
  },
  {
    id: 'flw-4',
    topic: 'flow_paths',
    difficulty: 'Core',
    question: 'In Floyd-Warshall, why MUST the intermediate pivot index `k` be the outermost loop (`for k -> for i -> for j`)?',
    code: 'for (int k = 0; k < n; ++k)\n  for (int i = 0; i < n; ++i)\n    for (int j = 0; j < n; ++j)\n      d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);',
    options: [
      'Only for CPU cache alignment',
      'Because DP layer k builds shortest paths using intermediate vertices in {0..k} from completed layer (k-1); placing k inside fails to compose multi-hop paths',
      'Because C++ forbids nested loops starting with i',
      'To prevent integer overflow on negative edges'
    ],
    correct: 1,
    explanation: 'Each iteration of the outer k loop expands the allowed intermediate vertex set from {0..k-1} to {0..k}. Putting k innermost misses paths that need multiple pivots in sequence.'
  },
  {
    id: 'flw-5',
    topic: 'flow_paths',
    difficulty: 'Core',
    question: 'Why must a residual graph in Ford-Fulkerson / Edmonds-Karp maintain REVERSE edges with residual capacity equal to current forward flow?',
    options: [
      'To double the capacity of every pipe',
      'To allow later augmenting paths to push flow backward, canceling/rerouting an earlier greedy choice that blocked a higher total flow',
      'To sort edges alphabetically by vertex name',
      'To convert directed graphs into trees'
    ],
    correct: 1,
    explanation: 'Reverse residual edges let the algorithm undo suboptimal earlier flow assignments so it is guaranteed to reach the global maximum flow.'
  },
  {
    id: 'flw-6',
    topic: 'flow_paths',
    difficulty: 'Intermediate',
    question: 'What distinguishes Edmonds-Karp from generic Ford-Fulkerson, and what is its worst-case time complexity?',
    options: [
      'Edmonds-Karp uses BFS to pick the shortest-hop augmenting path, guaranteeing O(V * E^2) worst-case time independent of edge capacities',
      'Edmonds-Karp uses DFS and runs in O(V + E)',
      'Edmonds-Karp sorts edges by capacity and runs in O(E log E)',
      'Edmonds-Karp only works on DAGs'
    ],
    correct: 0,
    explanation: 'Generic Ford-Fulkerson with DFS can take O(E * max_flow) steps on adversarial capacities, whereas BFS shortest augmenting paths in Edmonds-Karp bound augmentations to O(V * E), giving O(V * E^2).'
  },
  {
    id: 'flw-7',
    topic: 'flow_paths',
    difficulty: 'Intermediate',
    question: 'According to the Max-Flow Min-Cut Theorem, after Edmonds-Karp terminates, how do you identify the edges belonging to a Minimum s-t Cut?',
    options: [
      'Pick the E / 2 edges with smallest capacity',
      'Run BFS/DFS from source s in the final residual graph to find reachable set S; the Min-Cut consists of all original edges crossing from S to (V \\ S)',
      'Take every edge incident to the sink t',
      'Remove all reverse residual edges with capacity 0'
    ],
    correct: 1,
    explanation: 'Every original edge leaving the residual-reachable set S toward unreachable set T is saturated (`flow == cap`), and the sum of their capacities equals the maximum flow.'
  },
  {
    id: 'flw-8',
    topic: 'flow_paths',
    difficulty: 'Intermediate',
    question: 'Which shortest-path algorithm is best for finding single-source shortest paths in a graph whose edge weights are ONLY 0 or 1?',
    options: [
      'Floyd-Warshall in O(V^3)',
      '0-1 BFS using a std::deque (push_front on weight-0 relaxation, push_back on weight-1) in O(V + E)',
      'Bellman-Ford in O(V * E)',
      'Kruskal MST in O(E log E)'
    ],
    correct: 1,
    explanation: '0-1 BFS maintains monotonic distance order in a `std::deque` without a binary heap log factor, finding shortest paths in strictly linear O(V + E) time.'
  }
];

/* --------------------------------------------------------------------------
   Pure Quiz Helpers
   -------------------------------------------------------------------------- */
export function filterDsaQuestions(questions, topicId = 'all', onlyMistakes = false, answersMap = {}) {
  return questions.filter((q) => {
    if (topicId !== 'all' && q.topic !== topicId) return false;
    if (onlyMistakes) {
      const picked = answersMap[q.id];
      return picked !== undefined && picked !== q.correct;
    }
    return true;
  });
}

export function scoreDsaAttempt(questions, answersMap = {}) {
  let answered = 0;
  let correct = 0;
  let mistakes = 0;
  for (const q of questions) {
    const picked = answersMap[q.id];
    if (picked !== undefined) {
      answered += 1;
      if (picked === q.correct) correct += 1;
      else mistakes += 1;
    }
  }
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  return { total: questions.length, answered, correct, mistakes, accuracy };
}

export function computeTopicBreakdown(questions, answersMap = {}) {
  const byTopic = {};
  for (const q of questions) {
    if (!byTopic[q.topic]) byTopic[q.topic] = { total: 0, answered: 0, correct: 0 };
    byTopic[q.topic].total += 1;
    if (answersMap[q.id] !== undefined) {
      byTopic[q.topic].answered += 1;
      if (answersMap[q.id] === q.correct) byTopic[q.topic].correct += 1;
    }
  }
  return byTopic;
}

/* --------------------------------------------------------------------------
   Pure Big-O Complexity Growth Curve Evaluator
   -------------------------------------------------------------------------- */
export function evaluateComplexityCurves(n) {
  const clamped = Math.max(1, Math.min(64, Math.round(n)));
  const log2 = clamped <= 1 ? 1 : Math.log2(clamped);
  return {
    n: clamped,
    o1: 1,
    ologn: Number(log2.toFixed(2)),
    on: clamped,
    onlogn: Number((clamped * log2).toFixed(1)),
    on2: clamped * clamped,
    o2n: clamped <= 20 ? Math.pow(2, clamped) : Math.pow(2, 20)
  };
}

/* --------------------------------------------------------------------------
   Pure Animation Step Generators
   -------------------------------------------------------------------------- */

// 1. Vector Resize & Insertion Shift vs Linked List Head Insert
export function buildVectorInsertAnimation(initial = [12, 27, 41, 58], insertIdx = 1, insertVal = 99) {
  const steps = [];
  const cap0 = 4;
  steps.push({
    phase: 'init',
    arr: initial.slice(),
    cap: cap0,
    highlight: [],
    shifted: -1,
    inserted: -1,
    reallocated: false,
    ops: 0,
    desc: `Start: std::vector has size=${initial.length}, capacity=${cap0}. Inserting ${insertVal} at index ${insertIdx} requires reallocation + shifting.`
  });

  const cap1 = cap0 * 2;
  const grown = initial.slice();
  steps.push({
    phase: 'realloc',
    arr: grown.slice(),
    cap: cap1,
    highlight: [0, 1, 2, 3],
    shifted: -1,
    inserted: -1,
    reallocated: true,
    ops: initial.length,
    desc: `Capacity full! Allocate 2x heap buffer (capacity=${cap1}) and move all ${initial.length} elements (invalidates old pointers/iterators).`
  });

  const working = initial.slice();
  working.push(null);
  let ops = initial.length;
  for (let i = working.length - 1; i > insertIdx; i--) {
    working[i] = working[i - 1];
    working[i - 1] = null;
    ops += 1;
    steps.push({
      phase: 'shift',
      arr: working.slice(),
      cap: cap1,
      highlight: [i - 1, i],
      shifted: i,
      inserted: -1,
      reallocated: true,
      ops,
      desc: `Shift element ${working[i]} right: v[${i}] = v[${i - 1}] (O(n) contiguous shift).`
    });
  }

  working[insertIdx] = insertVal;
  ops += 1;
  steps.push({
    phase: 'done',
    arr: working.slice(),
    cap: cap1,
    highlight: [insertIdx],
    shifted: -1,
    inserted: insertIdx,
    reallocated: true,
    ops,
    desc: `Write v[${insertIdx}] = ${insertVal}. Final size=${working.length}, capacity=${cap1}. Total element moves/writes: ${ops}.`
  });

  return steps;
}

// 2. Monotonic Decreasing Deque (Sliding Window Maximum, O(n))
export function buildMonotonicDequeSteps(nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3) {
  const deque = []; // stores indices
  const out = [];
  const steps = [
    {
      i: -1,
      winStart: 0,
      winEnd: -1,
      deque: [],
      poppedBack: [],
      poppedFront: null,
      out: [],
      desc: `Goal: Maximum of every window of size k=${k} in O(n) using a monotonic decreasing deque of indices.`
    }
  ];

  for (let i = 0; i < nums.length; i++) {
    let poppedFront = null;
    if (deque.length && deque[0] <= i - k) {
      poppedFront = deque.shift();
    }
    const poppedBack = [];
    while (deque.length && nums[deque[deque.length - 1]] <= nums[i]) {
      poppedBack.push(deque.pop());
    }
    deque.push(i);
    if (i >= k - 1) {
      out.push(nums[deque[0]]);
    }
    steps.push({
      i,
      winStart: Math.max(0, i - k + 1),
      winEnd: i,
      deque: deque.slice(),
      poppedBack,
      poppedFront,
      out: out.slice(),
      desc:
        `Scan i=${i} (val=${nums[i]}):` +
        (poppedFront !== null ? ` evict expired front [${poppedFront}];` : '') +
        (poppedBack.length ? ` pop smaller back index(es) [${poppedBack.join(', ')}];` : '') +
        ` push [${i}].` +
        (i >= k - 1 ? ` Window max = nums[${deque[0]}] = ${nums[deque[0]]}.` : ' Building initial window.')
    });
  }

  return { nums, k, steps, result: out };
}

// 3. Hash Table Separate Chaining + Automatic Rehash
export function createHashTableState(bucketCount = 5) {
  return {
    buckets: Array.from({ length: bucketCount }, () => []),
    count: 0,
    rehashCount: 0,
    lastOp: 'Ready. Insert a key to compute hash(k) % buckets.'
  };
}

export function hashTableInsert(state, rawKey) {
  const key = Math.abs(Math.round(Number(rawKey))) || 0;
  let buckets = state.buckets.map((b) => b.slice());
  let count = state.count;
  let rehashCount = state.rehashCount;

  // Check duplicate
  for (let b = 0; b < buckets.length; b++) {
    if (buckets[b].includes(key)) {
      return {
        ...state,
        lastOp: `Key ${key} already exists in bucket ${b} (hash ${key} % ${buckets.length} = ${b}).`,
        activeBucket: b,
        activeKey: key,
        didRehash: false
      };
    }
  }

  let idx = key % buckets.length;
  buckets[idx].push(key);
  count += 1;
  let didRehash = false;
  const load = count / buckets.length;

  let msg = `Inserted ${key} into bucket ${idx} (${key} % ${buckets.length} = ${idx}). Load factor = ${load.toFixed(2)}.`;
  if (load > 1.0) {
    const nextCap = buckets.length * 2;
    const rebuilt = Array.from({ length: nextCap }, () => []);
    for (const chain of buckets) {
      for (const k of chain) {
        rebuilt[k % nextCap].push(k);
      }
    }
    buckets = rebuilt;
    rehashCount += 1;
    didRehash = true;
    idx = key % nextCap;
    msg = `Load factor exceeded 1.0! Rehashed ${buckets.length / 2} -> ${nextCap} buckets; key ${key} now maps to bucket ${idx} (load ${(count / nextCap).toFixed(2)}).`;
  }

  return {
    buckets,
    count,
    rehashCount,
    activeBucket: idx,
    activeKey: key,
    didRehash,
    lastOp: msg
  };
}

// 4. Side-by-Side Sorting Race Frame Generators
export function generateSortRaceFrames(inputArr, algo) {
  const arr = inputArr.slice();
  const frames = [];
  let comparisons = 0;
  let writes = 0;

  const snap = (active = [], sorted = [], note = '') => {
    frames.push({
      arr: arr.slice(),
      active: active.slice(),
      sorted: sorted.slice(),
      comparisons,
      writes,
      note
    });
  };

  snap([], [], 'Initial array');

  if (algo === 'insertion') {
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons += 1;
        snap([j, j + 1], [], `Compare arr[${j}]=${arr[j]} vs key=${key}`);
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          writes += 1;
          snap([j, j + 1], [], `Shift ${arr[j]} right`);
          j -= 1;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      writes += 1;
      snap([j + 1], [], `Place key=${key} at [${j + 1}]`);
    }
  } else if (algo === 'merge') {
    const tmp = arr.slice();
    function msort(l, r) {
      if (l >= r) return;
      const m = (l + r) >> 1;
      msort(l, m);
      msort(m + 1, r);
      let i = l;
      let j = m + 1;
      let k = l;
      while (i <= m && j <= r) {
        comparisons += 1;
        snap([i, j], [], `Merge compare [${i}] vs [${j}]`);
        if (arr[i] <= arr[j]) tmp[k++] = arr[i++];
        else tmp[k++] = arr[j++];
      }
      while (i <= m) tmp[k++] = arr[i++];
      while (j <= r) tmp[k++] = arr[j++];
      for (let x = l; x <= r; x++) {
        arr[x] = tmp[x];
        writes += 1;
        snap([x], [], `Write merged [${x}] = ${arr[x]}`);
      }
    }
    msort(0, arr.length - 1);
  } else if (algo === 'quick') {
    function qsort(lo, hi) {
      if (lo >= hi) return;
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons += 1;
        snap([j, hi], [], `Compare arr[${j}] vs pivot ${pivot}`);
        if (arr[j] < pivot) {
          if (i !== j) {
            const t = arr[i];
            arr[i] = arr[j];
            arr[j] = t;
            writes += 2;
            snap([i, j], [], `Swap [${i}] and [${j}]`);
          }
          i += 1;
        }
      }
      if (i !== hi) {
        const t = arr[i];
        arr[i] = arr[hi];
        arr[hi] = t;
        writes += 2;
        snap([i, hi], [], `Place pivot ${pivot} at [${i}]`);
      }
      qsort(lo, i - 1);
      qsort(i + 1, hi);
    }
    qsort(0, arr.length - 1);
  } else if (algo === 'heap') {
    const n = arr.length;
    function siftDown(size, i) {
      while (true) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < size) {
          comparisons += 1;
          if (arr[l] > arr[largest]) largest = l;
        }
        if (r < size) {
          comparisons += 1;
          if (arr[r] > arr[largest]) largest = r;
        }
        if (largest === i) break;
        const t = arr[i];
        arr[i] = arr[largest];
        arr[largest] = t;
        writes += 2;
        snap([i, largest], [], `Heapify swap [${i}] <-> [${largest}]`);
        i = largest;
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(n, i);
    for (let end = n - 1; end > 0; end--) {
      const t = arr[0];
      arr[0] = arr[end];
      arr[end] = t;
      writes += 2;
      snap([0, end], [], `Extract max ${arr[end]} to [${end}]`);
      siftDown(end, 0);
    }
  }

  const allIdx = arr.map((_, i) => i);
  snap([], allIdx, `Sorted (${comparisons} comps, ${writes} writes)`);
  return { algo, frames, sorted: arr, comparisons, writes };
}

// 5. KMP Prefix Function (LPS / pi[]) & Linear Pattern Matching Steps
export function computeKmpLps(pattern) {
  const m = pattern.length;
  const lps = new Array(m).fill(0);
  let len = 0;
  for (let i = 1; i < m; ) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i += 1;
    }
  }
  return lps;
}

export function buildKmpMatchSteps(text = 'ABABDABACDABABCABAB', pattern = 'ABABCABAB') {
  const lps = computeKmpLps(pattern);
  const steps = [];
  const matches = [];
  let i = 0;
  let j = 0;
  let comparisons = 0;

  steps.push({
    i: 0,
    j: 0,
    alignStart: 0,
    status: 'init',
    matches: [],
    comparisons: 0,
    desc: `Precomputed LPS (pi[]) = [${lps.join(', ')}] in O(m). Text pointer i never moves backward!`
  });

  while (i < text.length) {
    comparisons += 1;
    if (text[i] === pattern[j]) {
      const matchedI = i;
      const matchedJ = j;
      i += 1;
      j += 1;
      if (j === pattern.length) {
        const start = i - j;
        matches.push(start);
        const nextJ = lps[j - 1];
        steps.push({
          i: matchedI,
          j: matchedJ,
          alignStart: start,
          status: 'found',
          matches: matches.slice(),
          comparisons,
          desc: `Full match at index ${start}! Advance via fallback j = lps[${j - 1}] = ${nextJ}.`
        });
        j = nextJ;
      } else {
        steps.push({
          i: matchedI,
          j: matchedJ,
          alignStart: matchedI - matchedJ,
          status: 'match',
          matches: matches.slice(),
          comparisons,
          desc: `Match text[${matchedI}]=='${text[matchedI]}' == pat[${matchedJ}]. Advance i->${i}, j->${j}.`
        });
      }
    } else if (j > 0) {
      const prevJ = j;
      const nextJ = lps[j - 1];
      steps.push({
        i,
        j: prevJ,
        alignStart: i - prevJ,
        status: 'fallback',
        matches: matches.slice(),
        comparisons,
        desc: `Mismatch text[${i}]='${text[i]}' != pat[${prevJ}]='${pattern[prevJ]}'. Keep i=${i}, jump j: ${prevJ} -> lps[${prevJ - 1}] = ${nextJ}.`
      });
      j = nextJ;
    } else {
      const curI = i;
      i += 1;
      steps.push({
        i: curI,
        j: 0,
        alignStart: curI,
        status: 'mismatch',
        matches: matches.slice(),
        comparisons,
        desc: `Mismatch at j=0 (text[${curI}]='${text[curI]}' != pat[0]='${pattern[0]}'). Advance text pointer i -> ${i}.`
      });
    }
  }

  steps.push({
    i: text.length - 1,
    j,
    alignStart: Math.max(0, text.length - pattern.length),
    status: 'done',
    matches: matches.slice(),
    comparisons,
    desc: `Done in ${comparisons} comparisons (O(n + m)). Matches found at index(es): ${matches.length ? matches.join(', ') : 'none'}.`
  });

  return { text, pattern, lps, steps, matches, comparisons };
}

