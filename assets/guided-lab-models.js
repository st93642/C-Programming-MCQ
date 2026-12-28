/* Shared deterministic teaching models. Also usable by the static lab page. */
(function (root) {
  'use strict';
  function byte(value) {
    if (!Number.isInteger(value) || value < 0 || value > 255) throw new RangeError('Expected an unsigned byte');
    return value;
  }
  function addition(a, b) {
    byte(a); byte(b);
    var frames = [{ bit: -1, carryIn: 0, carryOut: 0, result: 0,
      text: 'Start at bit 0, the least significant bit. The initial carry is 0.' }];
    var carry = 0, result = 0;
    for (var bit = 0; bit < 8; bit++) {
      var left = (a >> bit) & 1, right = (b >> bit) & 1, incoming = carry;
      var sum = left + right + incoming, output = sum & 1;
      carry = sum >> 1; result |= output << bit;
      frames.push({ bit: bit, left: left, right: right, carryIn: incoming, carryOut: carry, result: result,
        text: 'Bit ' + bit + ' adds ' + left + ' + ' + right + ' + ' + incoming + ' = ' + sum +
          '. Write ' + output + ' and carry ' + carry + ' to the next bit.' });
    }
    frames.push({ bit: 8, carryIn: carry, carryOut: carry, result: result,
      text: 'The low eight bits give ' + result + '. Carry out is ' + carry + '; the full sum is ' + (a + b) + '.' });
    return frames;
  }
  function shortCircuit(kind, x, flag, ready) {
    if (!['and', 'or'].includes(kind) || ![0, 1, 2, 5, 10].includes(x) ||
        typeof flag !== 'boolean' || typeof ready !== 'boolean') throw new RangeError('Invalid expression inputs');
    var isAnd = kind === 'and', lhs = isAnd ? x !== 0 : flag;
    var evaluate = isAnd ? lhs : !lhs;
    var rhs = evaluate ? (isAnd ? Math.trunc(10 / x) > 1 : ready) : null;
    var result = evaluate ? rhs : lhs;
    var frames = [
      { phase: 'start', result: null, text: isAnd ? 'Evaluate (x != 0) && (10 / x > 1).' : 'Evaluate flag || ready().' },
      { phase: 'left', result: null, text: (isAnd ? 'x != 0' : 'flag') + ' is ' + lhs + '.' }
    ];
    frames.push({ phase: evaluate ? 'right' : 'skip', result: null,
      text: evaluate ? (isAnd ? 'Evaluate 10 / ' + x + ' > 1 using integer division. It is ' + rhs + '.' : 'Call ready(); it returns ' + ready + '.')
        : 'Skip ' + (isAnd ? '10 / x > 1' : 'ready()') + ' because the left operand determines the result.' });
    frames.push({ phase: 'done', result: result, text: 'The expression is ' + result + '. ' +
      (evaluate ? 'The right operand was evaluated.' : 'The right operand was skipped.') });
    return frames;
  }
  root.guidedLabModels = { addition: addition, shortCircuit: shortCircuit };
})(globalThis);
