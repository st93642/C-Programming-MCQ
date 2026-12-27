/* Versioned, allowlisted local study backups. No unrelated browser storage is included. */
(function (root) {
  'use strict';
  var labels = {
    'mcq-cpp-quiz-state-v1': 'C/C++ quiz',
    'css-quiz-state-v1': 'Systems quiz',
    'dsa-quiz-progress-v1': 'DSA quiz',
    'mcq-labs-mastery-v1': 'Lab checks',
    'soc-triage-progress-v1': 'SOC drills',
    'mcq-study-flags-v1': 'Review flags',
    'mcq-study-paths-v1': 'Study paths'
  };
  function object(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function safeTree(value) {
    var count = 0;
    function visit(v, depth) {
      if (++count > 150000 || depth > 12) return false;
      if (v === null || typeof v === 'boolean') return true;
      if (typeof v === 'number') return Number.isFinite(v);
      if (typeof v === 'string') return v.length <= 20000;
      if (Array.isArray(v)) return v.every(function (x) { return visit(x, depth + 1); });
      if (!object(v)) return false;
      return Object.keys(v).every(function (k) {
        return k.length <= 200 && !['__proto__', 'prototype', 'constructor'].includes(k) && visit(v[k], depth + 1);
      });
    }
    return visit(value, 0);
  }
  function validValue(key, value) {
    if (!object(value) || !safeTree(value)) return false;
    if (key === 'mcq-cpp-quiz-state-v1' || key === 'css-quiz-state-v1') {
      if (value.version === 2) {
        return object(value.records) && Array.isArray(value.bankIds) && object(value.meta) &&
          value.bankIds.every(function (id) { return typeof id === 'string'; }) &&
          Object.keys(value.records).every(function (id) {
            var r = value.records[id];
            return object(r) && Array.isArray(r.options) && r.options.every(function (o) { return typeof o === 'string'; }) &&
              typeof r.checked === 'boolean' && Number.isInteger(r.revision);
          });
      }
      return (value.version === undefined || value.version === 1) &&
        (object(value.userAnswers) || Array.isArray(value.userAnswers));
    }
    if (key === 'dsa-quiz-progress-v1' || key === 'soc-triage-progress-v1')
      return Object.values(value).every(function (v) { return Number.isInteger(v) && v >= 0 && v < 100; });
    if (key === 'mcq-labs-mastery-v1') return Object.values(value).every(function (v) { return typeof v === 'boolean'; });
    if (key === 'mcq-study-flags-v1') return ['cpp', 'css', 'dsa'].every(function (b) {
      return Array.isArray(value[b]) && value[b].every(function (id) { return root.studyFlags.validId(b, id); });
    });
    if (key === 'mcq-study-paths-v1') {
      return ['beginner', 'intermediate', 'exam'].includes(value.selected) && object(value.completed) &&
        object(value.last) && ['beginner', 'intermediate', 'exam'].every(function (p) {
          return Array.isArray(value.completed[p]) && value.completed[p].length === 4 &&
            value.completed[p].every(function (v) { return typeof v === 'boolean'; }) &&
            Number.isInteger(value.last[p]) && value.last[p] >= 0 && value.last[p] < 4;
        });
    }
    return false;
  }
  function parse(text) {
    if (typeof text !== 'string' || text.length > 2000000) throw new Error('Backup exceeds the 2 MB limit.');
    var data;
    try { data = JSON.parse(text); } catch (_) { throw new Error('This file is not valid JSON.'); }
    if (!object(data) || data.format !== 'c-cpp-study-backup' || data.version !== 1 || !object(data.entries))
      throw new Error('Unrecognized backup format or version.');
    var keys = Object.keys(data.entries);
    if (!keys.length || keys.some(function (k) { return !Object.hasOwn(labels, k) || !validValue(k, data.entries[k]); }))
      throw new Error('The backup contains unsupported or invalid study data.');
    return data.entries;
  }
  function exportData(storage) {
    var entries = {};
    Object.keys(labels).forEach(function (key) {
      var raw = storage.getItem(key);
      if (raw === null) return;
      var value;
      try { value = JSON.parse(raw); } catch (_) { throw new Error('Invalid saved data for ' + labels[key] + '.'); }
      if (!validValue(key, value)) throw new Error('Invalid saved data for ' + labels[key] + '.');
      entries[key] = value;
    });
    if (!Object.keys(entries).length) throw new Error('There is no saved study progress to export.');
    return JSON.stringify({ format: 'c-cpp-study-backup', version: 1, entries: entries }, null, 2);
  }
  function describe(key, value) {
    if (key === 'mcq-cpp-quiz-state-v1' || key === 'css-quiz-state-v1') {
      var records = value.version === 2 ? value.records : value.userAnswers;
      return Object.keys(records || {}).length + ' saved question records';
    }
    if (key === 'mcq-study-flags-v1')
      return ['cpp', 'css', 'dsa'].reduce(function (n, b) { return n + value[b].length; }, 0) + ' flags';
    if (key === 'mcq-study-paths-v1')
      return Object.values(value.completed).reduce(function (n, steps) { return n + steps.filter(Boolean).length; }, 0) + ' completed sessions';
    return Object.keys(value).length + ' saved entries';
  }
  function replaceSelected(storage, entries, keys) {
    if (!keys.length || keys.some(function (k) { return !Object.hasOwn(labels, k) || !Object.hasOwn(entries, k) || !validValue(k, entries[k]); }))
      throw new Error('Select valid study data to import.');
    var previous = {};
    keys.forEach(function (k) { previous[k] = storage.getItem(k); });
    var written = [];
    try {
      keys.forEach(function (k) { storage.setItem(k, JSON.stringify(entries[k])); written.push(k); });
    } catch (error) {
      written.forEach(function (k) {
        try { if (previous[k] === null) storage.removeItem(k); else storage.setItem(k, previous[k]); } catch (_) {}
      });
      throw new Error('Import could not be saved. Check browser storage availability.');
    }
  }
  root.studyBackup = { labels: labels, validValue: validValue, parse: parse, describe: describe, exportData: exportData, replaceSelected: replaceSelected };
})(typeof window !== 'undefined' ? window : globalThis);
