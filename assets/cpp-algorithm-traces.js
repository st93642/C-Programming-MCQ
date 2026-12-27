(function (root) {
  'use strict';
  function snapshot(values, marks, message) {
    return { values: values.slice(), marks: marks.slice(), message: message };
  }
  function sortTrace() {
    var values = [4, 1, 3, 2], frames = [];
    var marks = values.map(function () { return 'pending'; });
    frames.push(snapshot(values, marks, 'Start with four values. This trace uses adjacent swaps.'));
    for (var end = values.length - 1; end > 0; end--) {
      for (var i = 0; i < end; i++) {
        marks = values.map(function (_, j) { return j > end ? 'settled' : 'pending'; });
        marks[i] = marks[i + 1] = 'active';
        frames.push(snapshot(values, marks, 'Compare adjacent values ' + values[i] + ' and ' + values[i + 1] + '.'));
        if (values[i] > values[i + 1]) {
          var temp = values[i]; values[i] = values[i + 1]; values[i + 1] = temp;
          frames.push(snapshot(values, marks, 'Swap the values to put the smaller one first.'));
        }
      }
    }
    frames.push(snapshot(values, values.map(function () { return 'result'; }), 'The sequence is sorted.'));
    return frames;
  }
  function searchTrace() {
    var values = [1, 3, 3, 6, 9], target = 3, lo = 0, hi = values.length, frames = [];
    function marks(mid) {
      return values.map(function (_, i) {
        return i === mid ? 'active' : i >= lo && i < hi ? 'pending' : 'outside';
      });
    }
    frames.push(snapshot(values, marks(-1), 'Search the half-open interval [0, 5) for the first value not less than 3.'));
    while (lo < hi) {
      var mid = lo + Math.floor((hi - lo) / 2);
      frames.push(snapshot(values, marks(mid), 'Compare index ' + mid + ' (' + values[mid] + ') with 3.'));
      if (values[mid] < target) lo = mid + 1;
      else hi = mid;
      frames.push(snapshot(values, marks(-1), 'The remaining interval is [' + lo + ', ' + hi + ').'));
    }
    var result = values.map(function (_, i) { return i === lo ? 'result' : 'outside'; });
    frames.push(snapshot(values, result, 'The lower bound is index ' + lo + ', with value ' + values[lo] + '.'));
    return frames;
  }
  function removeTrace() {
    var values = [4, 1, 2, 3, 6], frames = [], write = 0;
    frames.push(snapshot(values, values.map(function () { return 'pending'; }), 'Scan the sequence and retain odd values in order.'));
    for (var read = 0; read < values.length; read++) {
      var value = values[read];
      var marks = values.map(function (_, i) { return i < write ? 'settled' : 'pending'; });
      marks[read] = 'active';
      frames.push(snapshot(values, marks, 'Inspect index ' + read + ' (' + value + ').'));
      if (value % 2 !== 0) {
        values[write] = value;
        write++;
      }
    }
    for (var i = write; i < values.length; i++) values[i] = '?';
    frames.push(snapshot(values, values.map(function (_, j) { return j < write ? 'result' : 'unknown'; }),
      'Logical end is index ' + write + '. Tail values are unspecified; vector size is still 5.'));
    frames.push(snapshot(values.slice(0, write), values.slice(0, write).map(function () { return 'result'; }),
      'Erase the tail. Vector size is now ' + write + '.'));
    return frames;
  }
  root.cppAlgorithmTraces = { sort: sortTrace, search: searchTrace, remove: removeTrace };
})(globalThis);
