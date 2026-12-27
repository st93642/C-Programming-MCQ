(function (root) {
  'use strict';
  function trace(mode) {
    var stack = [{ name: 'main', guard: false }], frames = [];
    function record(message, phase) {
      frames.push({ stack: stack.map(function (f) { return { name: f.name, guard: f.guard }; }),
        message: message, phase: phase });
    }
    record('Execution starts in main.', 'running');
    stack.push({ name: 'outer', guard: true });
    record('Enter outer and construct its guard.', 'running');
    stack.push({ name: 'inner', guard: true });
    record('Enter inner and construct its guard.', 'running');
    if (mode === 'normal') record('Inner reaches its end without throwing.', 'running');
    else record('Inner throws. Search for a matching handler.', 'throwing');
    stack[2].guard = false;
    record('Destroy the inner guard.', 'cleanup');
    stack.pop();
    if (mode === 'rethrow') {
      record('The handler in outer catches the exception. Its guard is still alive.', 'handling');
      record('Throw; rethrows the current exception.', 'throwing');
    } else record('Leave inner.', 'running');
    stack[1].guard = false;
    record('Destroy the outer guard.', 'cleanup');
    stack.pop();
    if (mode === 'normal') record('Outer returns normally to main.', 'complete');
    else record('The matching handler in main handles the exception.', 'handling');
    return frames;
  }
  root.cppUnwindTraces = {
    caught: function () { return trace('caught'); },
    rethrow: function () { return trace('rethrow'); },
    normal: function () { return trace('normal'); }
  };
})(globalThis);
