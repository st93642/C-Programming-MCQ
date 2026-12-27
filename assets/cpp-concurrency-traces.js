(function (root) {
  'use strict';
  function trace(mode) {
    var state = { shared: 0, a: null, b: null, owner: null }, frames = [];
    function record(message, active) {
      frames.push({ shared: state.shared, a: state.a, b: state.b, owner: state.owner,
        message: message, active: active });
    }
    record('Both threads are ready. The shared counter starts at zero.', null);
    if (mode === 'atomic') {
      state.shared++; record('A performs one atomic fetch-add.', 'A');
      state.shared++; record('B performs one atomic fetch-add.', 'B');
      record('Both increments are complete.', null);
    } else if (mode === 'mutex') {
      ['A', 'B'].forEach(function (thread) {
        var local = thread.toLowerCase();
        state.owner = thread; record(thread + ' acquires the mutex.', thread);
        state[local] = state.shared; record(thread + ' reads the counter while holding the mutex.', thread);
        state.shared = state[local] + 1; record(thread + ' writes the incremented value.', thread);
        state.owner = null; record(thread + ' releases the mutex.', thread);
      });
      record('Both protected increments are complete.', null);
    } else {
      state.a = state.shared; record('A reads the counter into a local value.', 'A');
      state.b = state.shared; record('B also reads the old value.', 'B');
      state.shared = state.a + 1; record('A writes its incremented value.', 'A');
      state.shared = state.b + 1; record('B writes its incremented value, overwriting A’s update in this illustration.', 'B');
      record('This illustration loses an update. A C++ data race has undefined behavior.', null);
    }
    return frames;
  }
  root.cppConcurrencyTraces = {
    race: function () { return trace('race'); },
    mutex: function () { return trace('mutex'); },
    atomic: function () { return trace('atomic'); }
  };
})(globalThis);
