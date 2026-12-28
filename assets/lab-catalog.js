/* Lab and scenario IDs used by the progress summary and tutorial cards. */
(function (root) {
  'use strict';
  var checks = {
    memory3d: ['recursion', 'heapfrag', 'raii', 'overflow', 'shared_ptr'],
    oop3d: ['vtable', 'slicing', 'diamond', 'vdtor'],
    stl3d: ['vector', 'deque', 'unordered_map', 'list'],
    templ3d: ['move', 'nrvo', 'forward', 'constexpr'],
    cpp203d: ['concepts', 'ranges', 'coroutines', 'span_expected'],
    comp3d: ['preprocess', 'symbols', 'odr', 'dynlink'],
    conc3d: ['race', 'deadlock', 'ringbuf'],
    cpu3d: ['data-hazard', 'control-hazard', 'cache-locality'],
    sched3d: ['fcfs', 'sjf', 'rr', 'priority'],
    os3d: ['locality', 'thrashing', 'sequential'],
    linux3d: ['fork_cow', 'fd_pipe', 'epoll_io', 'namespaces'],
    net3d: ['tcp_handshake', 'encap', 'tls13', 'congestion'],
    route3d: ['cidr_lpm', 'arp_hop', 'dns_recursive', 'nat_pat'],
    ds3d: ['avl', 'heap', 'dijkstra', 'sort'],
    graph3d: ['bfs', 'dfs', 'mst', 'topo'],
    dp3d: ['knapsack', 'lcs', 'coins', 'fib'],
    pat3d: ['trie', 'segtree', 'window', 'bsearch'],
    advdsa3d: ['dsu', 'bellman_ford', 'floyd_warshall', 'max_flow'],
    soc3d: ['ssh_brute', 'lateral_smb', 'dns_exfil', 'sqli_waf']
  };
  var ids = {};
  Object.keys(checks).forEach(function (lab) {
    ids[lab] = checks[lab].map(function (scenario) { return lab + '-' + scenario; });
  });
  ['pointers', 'bits', 'gates', 'trace'].forEach(function (lab) { ids[lab] = ['core-' + lab]; });
  ids.bits.push('guided-addition');
  ids.trace.push('guided-short-circuit');
  ['astar', 'allocator', 'optimizer'].forEach(function (lab) { ids[lab] = [lab + '-check']; });
  var tracks = Object.keys(ids).filter(function (lab) { return lab !== 'bits' && lab !== 'trace' && lab !== 'pat3d'; })
    .map(function (lab) { return { id: lab, lab: lab, checks: ids[lab] }; });
  tracks.push({ id: 'pat-trees', lab: 'pat3d', checks: ['pat3d-trie', 'pat3d-segtree'] },
    { id: 'pat-search', lab: 'pat3d', checks: ['pat3d-window', 'pat3d-bsearch'] },
    { id: 'bit-addition', lab: 'bits', checks: ['guided-addition'] },
    { id: 'short-circuit', lab: 'trace', checks: ['guided-short-circuit'] });
  function complete(list, state) {
    return list.some(function (id) { return state && state[id] === true; });
  }
  function countLabs(state) {
    return Object.keys(ids).filter(function (lab) { return complete(ids[lab], state); }).length;
  }
  function trackComplete(id, state) {
    var track = tracks.find(function (item) { return item.id === id; });
    return Boolean(track && complete(track.checks, state));
  }
  root.labCatalog = { labs: ids, tracks: tracks, countLabs: countLabs, trackComplete: trackComplete };
})(typeof window !== 'undefined' ? window : globalThis);
