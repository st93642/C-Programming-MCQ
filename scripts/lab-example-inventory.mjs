import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { sha256 } from './example-utils.mjs';

// Lab display data is stored as arrays of string literals, including per-mode
// arrays. Extract the literals without importing the browser's rendering code.
export function labExampleInventory(root) {
  const dir = path.join(root, 'assets/labs3d');
  const examples = [];
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.mjs')).sort()) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    const pattern = /^\s*(code|codeByMode):\s*([\[{])/gm;
    let match, ordinal = 0;
    while ((match = pattern.exec(source))) {
      const start = match.index + match[0].length - 1;
      let depth = 0, quote = '', end = start;
      for (; end < source.length; end++) {
        const c = source[end];
        if (quote) {
          if (c === '\\') end++;
          else if (c === quote) quote = '';
        } else if (c === "'" || c === '"' || c === '`') quote = c;
        else if (c === '[' || c === '{') depth++;
        else if ((c === ']' || c === '}') && --depth === 0) break;
      }
      if (end === source.length) throw new Error('Unclosed lab code in ' + file);
      const literal = source.slice(start, end + 1);
      const value = vm.runInNewContext('(' + literal + ')', Object.create(null), { timeout: 100 });
      ordinal++;
      const variants = match[1] === 'code' ? [['', value]] : Object.entries(value);
      for (const [mode, lines] of variants) {
        if (!Array.isArray(lines) || !lines.every(line => typeof line === 'string'))
          throw new Error('Unexpected lab code shape in ' + file + ' #' + ordinal);
        const code = lines.join('\n');
        examples.push({ id: file + '#' + ordinal + (mode ? '/' + mode : ''),
          file: 'assets/labs3d/' + file, line: source.slice(0, start).split('\n').length,
          hash: sha256(code), code });
      }
      pattern.lastIndex = end + 1;
    }
  }
  return examples;
}
