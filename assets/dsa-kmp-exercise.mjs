// The reference search deliberately checks each possible start independently.
export function referenceMatches(text, pattern) {
  if (!pattern.length) throw new RangeError('Pattern must be nonempty.');
  const matches = [];
  for (let start = 0; start + pattern.length <= text.length; start++) {
    let j = 0;
    while (j < pattern.length && text[start + j] === pattern[j]) j++;
    if (j === pattern.length) matches.push(start);
  }
  return matches;
}

export function validateKmpInput(text, pattern) {
  if (!/^[A-Za-z0-9]{0,32}$/.test(text)) return 'Text must contain up to 32 ASCII letters or digits.';
  if (!/^[A-Za-z0-9]{1,12}$/.test(pattern)) return 'Pattern must contain 1 to 12 ASCII letters or digits.';
  return '';
}

export function parseKmpPrediction(value) {
  const input = value.trim();
  if (/^none$/i.test(input)) return [];
  if (!/^\d+(?:\s*,\s*\d+)*$/.test(input)) return null;
  const indices = input.split(',').map(part => Number(part.trim()));
  if (indices.some((n, i) => !Number.isSafeInteger(n) || n > 31 || (i > 0 && n <= indices[i - 1]))) return null;
  return indices;
}
