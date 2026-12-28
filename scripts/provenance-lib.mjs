import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { DSA_QUIZ_BANK } from '../assets/dsa-quiz-data.mjs';

export function digest(value) {
  return crypto.createHash('sha256').update(value.replace(/\r\n/g, '\n')).digest('hex');
}

export function bankDigest(root) {
  return digest(fs.readFileSync(path.join(root, 'assets/cpp-quiz-data.js'), 'utf8'));
}

export function inventory(root) {
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const cpp = { window: {} }, sys = {};
  vm.runInNewContext(read('assets/cpp-quiz-data.js'), cpp);
  vm.runInNewContext(read('assets/css-quiz-data.js') + ';globalThis.bank = quizData;', sys);
  const records = [];
  function add(bank, file, q) {
    const text = JSON.stringify(q);
    const course = /\b(?:presentations?|slides?|slide\s+(?:deck|rule)s?|course\s+(?:notes|material|plan)|conspect(?:us)?|diagrams?|figures?)\b/i.test(
      [q.question, q.explanation, q.reason].filter(Boolean).join(' '));
    records.push({ id: q.id, bank, topic: q.category || q.topic, file,
      fingerprint: digest(text), course, excluded: Boolean(q.reason && /excluded/i.test(q.reason)),
      diagram: q.diagram ? 'reconstructed' : /\bdiagram\b/i.test(q.question || '') ? 'reference-only' : null,
      options: q.options, correct: q.correct, type: q.type });
  }
  for (const q of cpp.window.__CPP_QUIZ_DATA__) add('cpp', 'assets/cpp-quiz-data.js', q);
  for (const q of sys.bank) add('systems', 'assets/css-quiz-data.js', q);
  for (const q of DSA_QUIZ_BANK) add('dsa', 'assets/dsa-quiz-data.mjs', q);
  const exam = read('exam_answers_all_questions.html');
  for (const match of exam.matchAll(/<article\b[^>]*data-question-id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    const topic = match[0].match(/data-topic="([^"]+)"/)?.[1];
    records.push({ id: match[1], bank: 'exam', topic, file: 'exam_answers_all_questions.html',
      fingerprint: digest(match[0]), course: false, excluded: false });
  }
  return records;
}

export function buildReport(root, reviews, compiler) {
  const entries = inventory(root);
  const ids = new Set();
  const evidence = new Map(compiler?.bankSha256 === bankDigest(root)
    ? (compiler.questions || []).filter(q => q.id).map(q => [q.id, q.status]) : []);
  const questions = entries.map(q => {
    if (!q.id || ids.has(q.id) || !q.topic) throw new Error('Missing or duplicate ID or topic: ' + q.id);
    ids.add(q.id);
    if (q.bank !== 'exam') {
      const correct = Array.isArray(q.correct) ? q.correct : [q.correct];
      const short = q.type === 'shortanswer' && typeof q.correct === 'string' && q.correct.trim().length > 0;
      if (!short && (!Array.isArray(q.options) || !correct.length ||
          !correct.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length) ||
          new Set(correct).size !== correct.length)) throw new Error('Invalid answer: ' + q.id);
    }
    const review = reviews[q.id];
    if (review && (!review.source || !review.notes || !review.fingerprint))
      throw new Error('Incomplete review: ' + q.id);
    const current = review && review.fingerprint === q.fingerprint;
    const status = q.excluded ? 'excluded' : current ? 'reviewed' :
      q.course ? 'course-source-dependent' : review ? 'review-stale' : 'pending';
    const result = { id: q.id, bank: q.bank, topic: q.topic, sourceFile: q.file, status };
    if (q.diagram) result.diagram = q.diagram;
    if (current) result.review = { source: review.source, notes: review.notes, version: review.version };
    if (evidence.has(q.id)) result.compilerEvidence = evidence.get(q.id);
    return result;
  });
  for (const id of Object.keys(reviews)) if (!ids.has(id)) throw new Error('Unknown reviewed ID: ' + id);
  return questions;
}
