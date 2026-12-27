import { validateKmpInput, referenceMatches, parseKmpPrediction } from './dsa-kmp-exercise.mjs';

const cases = {
  overlap: { text: 'ABABABABA', pattern: 'ABABA' },
  fallback: { text: 'AAAAAAAAB', pattern: 'AAAB' },
  absent: { text: 'ABCABC', pattern: 'ABD' }
};

export function initKmpPractice(root, { apply, inspect }) {
  const el = id => root.querySelector('#kmp-' + id);
  let current = null;
  let dirty = false;
  function setCase(text, pattern) {
    current = { text, pattern };
    dirty = false;
    el('input-text').value = text;
    el('input-pattern').value = pattern;
    el('prediction').value = '';
    el('complexity').value = '';
    el('algorithm').value = '';
    el('feedback').textContent = '';
    el('input-status').textContent = 'Inputs loaded. Predict the indices before stepping through the animation.';
  }
  function load(text, pattern) {
    const error = validateKmpInput(text, pattern);
    if (error) {
      el('input-status').textContent = error;
      return;
    }
    apply(text, pattern);
  }
  el('input-form').addEventListener('submit', event => {
    event.preventDefault();
    load(el('input-text').value, el('input-pattern').value);
  });
  el('input-form').addEventListener('input', () => {
    dirty = true;
    el('input-status').textContent = 'Load the edited inputs to start a new exercise.';
    el('feedback').textContent = '';
  });
  root.querySelectorAll('[data-kmp-case]').forEach(button => {
    button.addEventListener('click', () => {
      const { text, pattern } = cases[button.dataset.kmpCase];
      load(text, pattern);
    });
  });
  el('answer-form').addEventListener('submit', event => {
    event.preventDefault();
    if (dirty || !current) {
      el('feedback').textContent = 'Load the edited inputs first.';
      return;
    }
    const prediction = parseKmpPrediction(el('prediction').value);
    if (prediction === null) {
      el('feedback').textContent = 'Enter increasing indices separated by commas, or none.';
      return;
    }
    if (!el('complexity').value) {
      el('feedback').textContent = 'Choose a time bound.';
      return;
    }
    if (!el('algorithm').value) {
      el('feedback').textContent = 'Choose an algorithm.';
      return;
    }
    const expected = referenceMatches(current.text, current.pattern);
    const matches = JSON.stringify(prediction) === JSON.stringify(expected);
    const bound = el('complexity').value === 'linear';
    const algorithm = el('algorithm').value === 'kmp';
    el('feedback').textContent = matches && bound && algorithm
      ? 'Correct. The indices, algorithm and time bound match.'
      : 'Try again. ' + (matches ? 'The indices are correct. ' : 'Check every possible start, including overlaps. ') +
        (bound ? 'The time bound is correct. ' : 'Include both preprocessing and scanning in the bound. ') +
        (algorithm ? '' : 'Choose the approach that reuses prefix information.');
  });
  el('show-fallback').addEventListener('click', () => {
    if (dirty) { el('feedback').textContent = 'Load the edited inputs first.'; return; }
    if (!inspect(true)) el('feedback').textContent = 'This trace has no mismatch with a nonzero matched prefix.';
  });
  el('show-start').addEventListener('click', () => {
    if (dirty) { el('feedback').textContent = 'Load the edited inputs first.'; return; }
    inspect(false);
  });
  return { setCase };
}
