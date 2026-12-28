export function classifiedSource(code, spec) {
  const headers = (spec.headers || []).map(h => '#include <' + h + '>\n').join('');
  const setup = spec.setup || '';
  switch (spec.scope) {
    case 'complete': return code;
    case 'namespace': return headers + setup + '\n' + code + '\n';
    case 'main': return headers + setup.replace(/^[\s\S]*$/, s => s) +
      '\nint main() {\n' + (spec.local || '') + '\n' + code + '\n' + (spec.after || '') + '\n}\n';
    case 'split': {
      const lines = code.split('\n'), split = spec.split;
      return headers + setup + '\n' + lines.slice(0, split).join('\n') +
        '\nint main() {\n' + lines.slice(split).join('\n') + '\n' + (spec.after || '') + '\n}\n';
    }
    case 'namespace-function': return headers + setup +
      '\nint solve() {\n' + code + '\n}\n';
    default: throw new Error('Unknown example scope: ' + spec.scope);
  }
}
