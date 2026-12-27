// A deliberately small, pure, straight-line integer language. Each temporary
// is assigned once. There are no calls, memory writes, branches or loops.
const bin = (op, left, right) => ({ op, left, right });
const add = (a, b) => bin('+', a, b);
const mul = (a, b) => bin('*', a, b);
const sub = (a, b) => bin('-', a, b);

export const OPTIMIZER_EXAMPLES = {
  mixed: {
    label: 'Combined passes',
    bindings: [
      ['scale', mul(3, 4)], ['first', add('x', 'scale')],
      ['again', add('x', 'scale')], ['unused', mul('y', 7)]
    ],
    result: add('first', 'again')
  },
  constants: {
    label: 'Constant expressions',
    bindings: [['base', add(2, 3)], ['factor', mul('base', 4)]],
    result: mul('x', 'factor')
  },
  reuse: {
    label: 'Repeated expressions',
    bindings: [['sum', add('x', 'y')], ['repeat', add('y', 'x')]],
    result: mul('sum', 'repeat')
  },
  dead: {
    label: 'Unused calculations',
    bindings: [['unused', mul('x', 5)], ['alsoUnused', add('unused', 2)], ['kept', sub('x', 'y')]],
    result: 'kept'
  }
};

function sourceExpr(expr) {
  return typeof expr === 'object'
    ? '(' + sourceExpr(expr.left) + ' ' + expr.op + ' ' + sourceExpr(expr.right) + ')'
    : String(expr);
}

export function sourceLines(example) {
  return ['int calculate(int x, int y) {',
    ...example.bindings.map(([name, expr]) => '  const int ' + name + ' = ' + sourceExpr(expr) + ';'),
    '  return ' + sourceExpr(example.result) + ';', '}'];
}

export function lower(example) {
  const names = new Map([['x', 'x'], ['y', 'y']]), instructions = [];
  function visit(expr, line) {
    if (Number.isSafeInteger(expr)) return expr;
    if (typeof expr === 'string') {
      if (!names.has(expr)) throw new Error('Unknown name: ' + expr);
      return names.get(expr);
    }
    if (!expr || !['+', '-', '*'].includes(expr.op)) throw new Error('Unsupported expression');
    const left = visit(expr.left, line), right = visit(expr.right, line);
    const dest = 't' + (instructions.length + 1);
    instructions.push({ dest, op: expr.op, args: [left, right], line });
    return dest;
  }
  example.bindings.forEach(([name, expr], index) => {
    if (names.has(name)) throw new Error('Duplicate name: ' + name);
    names.set(name, visit(expr, index + 2));
  });
  const result = visit(example.result, example.bindings.length + 2);
  return { instructions, result };
}

function calculate(op, a, b) {
  const value = op === '+' ? a + b : op === '-' ? a - b : a * b;
  if (!Number.isSafeInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new RangeError('Outside the modeled signed 32-bit integer range');
  }
  return value;
}

export function foldConstants(ir) {
  const constants = new Map(), instructions = [], changes = [];
  const replace = value => constants.has(value) ? constants.get(value) : value;
  for (const ins of ir.instructions) {
    const args = ins.args.map(replace);
    if (ins.op !== 'copy' && args.every(a => typeof a === 'number')) {
      const value = calculate(ins.op, ...args);
      constants.set(ins.dest, value);
      instructions.push({ ...ins, op: 'copy', args: [value] });
      changes.push(ins.dest + ' becomes ' + value);
    } else {
      if (ins.op === 'copy' && typeof args[0] === 'number') constants.set(ins.dest, args[0]);
      instructions.push({ ...ins, args });
    }
  }
  return { ir: { instructions, result: replace(ir.result) }, changes };
}

export function eliminateCommon(ir) {
  const expressions = new Map(), aliases = new Map(), instructions = [], changes = [];
  const replace = value => aliases.has(value) ? aliases.get(value) : value;
  for (const ins of ir.instructions) {
    const args = ins.args.map(replace);
    if (ins.op === 'copy') {
      aliases.set(ins.dest, args[0]);
      changes.push(ins.dest + ' replaced by ' + args[0]);
      continue;
    }
    // Addition and multiplication commute in this bounded, pure model.
    const keys = args.map(a => typeof a === 'number' ? 'n:' + a : 'v:' + a);
    if (ins.op === '+' || ins.op === '*') keys.sort();
    const key = JSON.stringify([ins.op, ...keys]);
    if (expressions.has(key)) {
      const prior = expressions.get(key);
      aliases.set(ins.dest, prior);
      changes.push(ins.dest + ' reuses ' + prior);
    } else {
      expressions.set(key, ins.dest);
      instructions.push({ ...ins, args });
    }
  }
  return { ir: { instructions, result: replace(ir.result) }, changes };
}

export function eliminateDead(ir) {
  const live = new Set(typeof ir.result === 'string' ? [ir.result] : []);
  const kept = [], changes = [];
  for (const ins of [...ir.instructions].reverse()) {
    if (!live.has(ins.dest)) {
      changes.push(ins.dest + ' removed');
      continue;
    }
    live.delete(ins.dest);
    ins.args.filter(a => typeof a === 'string').forEach(a => live.add(a));
    kept.push(ins);
  }
  return { ir: { instructions: kept.reverse(), result: ir.result }, changes: changes.reverse() };
}

export function optimizerStages(example) {
  const initial = lower(example);
  const folded = foldConstants(initial);
  const common = eliminateCommon(folded.ir);
  const dead = eliminateDead(common.ir);
  return [
    { title: 'Lower to IR', ir: initial, changes: [], description: 'Break expressions into single-operation temporaries.' },
    { title: 'Fold and propagate', ...folded, description: 'Evaluate known constants and substitute their values.' },
    { title: 'Reuse expressions', ...common, description: 'Reuse earlier identical pure operations, including swapped operands for + and *.' },
    { title: 'Remove dead code', ...dead, description: 'Walk backward from the return value and remove unused calculations.' }
  ];
}

export function execute(ir, { x, y }) {
  for (const value of [x, y]) {
    if (!Number.isInteger(value) || value < -20 || value > 20) throw new RangeError('Inputs must be integers from -20 to 20');
  }
  const values = new Map([['x', x], ['y', y]]), rows = [];
  const read = value => {
    if (typeof value === 'number') return value;
    if (!values.has(value)) throw new Error('Undefined temporary: ' + value);
    return values.get(value);
  };
  for (const ins of ir.instructions) {
    const args = ins.args.map(read);
    const value = ins.op === 'copy' ? args[0] : calculate(ins.op, ...args);
    values.set(ins.dest, value);
    rows.push({ ...ins, value });
  }
  return { rows, result: read(ir.result) };
}

export function formatInstruction(ins) {
  return ins.dest + ' = ' + (ins.op === 'copy' ? ins.args[0] : ins.args[0] + ' ' + ins.op + ' ' + ins.args[1]);
}
