/* Versioned, allowlisted local study backups. No unrelated browser storage is included. */
(function (root) {
  'use strict';
  var labels = {
    'mcq-cpp-quiz-state-v1': 'C/C++ quiz',
    'css-quiz-state-v1': 'Systems quiz',
    'mcq-cpp-session-v1': 'C/C++ practice session',
    'css-session-v1': 'Systems practice session',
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
  function indexIn(v, n) { return Number.isInteger(v) && v >= 0 && v < n; }
  function permutation(v, n) {
    return Array.isArray(v) && v.length === n && new Set(v).size === n && v.every(function (i) { return indexIn(i, n); });
  }
  function answerValid(answer, options, question, legacy) {
    if (answer === null || answer === undefined) return true;
    if (question && (question.type === 'shortanswer' || !options.length))
      return typeof answer === 'string' && answer.length <= 20000;
    if (question && question.type === 'multiple') {
      if (legacy && question.legacyAllAbove && indexIn(answer, options.length)) return true;
      return Array.isArray(answer) && answer.every(function (i) { return indexIn(i, options.length); }) &&
        new Set(answer).size === answer.length;
    }
    if (question) return indexIn(answer, options.length);
    return indexIn(answer, options.length) || typeof answer === 'string' && answer.length <= 20000 ||
      Array.isArray(answer) && answer.every(function (i) { return indexIn(i, options.length); }) &&
      new Set(answer).size === answer.length;
  }
  function quizValid(key, value) {
    var kind = key === 'mcq-cpp-quiz-state-v1' ? 'cpp' : 'css';
    var prefix = kind === 'cpp' ? 'cpp' : 'sys';
    var bank = root.studyBackupBanks[kind];
    var validId = function (id) { return typeof id === 'string' && new RegExp('^' + prefix + '-[a-z0-9-]+$').test(id); };
    if (value.version === 2) {
      if (!object(value.records) || !Array.isArray(value.bankIds) || !object(value.meta) ||
          !value.bankIds.every(validId) || new Set(value.bankIds).size !== value.bankIds.length ||
          !(value.currentId === null || value.bankIds.includes(value.currentId))) return false;
      var ids = new Set(value.bankIds);
      return Object.keys(value.records).every(function (id) {
        var r = value.records[id], q = bank[id];
        if (!ids.has(id) || !object(r) || !Array.isArray(r.options) ||
            !r.options.every(function (o) { return typeof o === 'string'; }) ||
            !Object.hasOwn(r, 'answer') || typeof r.checked !== 'boolean' || !Number.isInteger(r.revision) || r.revision < 1 ||
            !(r.order === null || r.order === undefined || kind === 'css' && permutation(r.order, r.options.length))) return false;
        return answerValid(r.answer, r.options, q && q.revision === r.revision ? q : null, false);
      });
    }
    if (!(value.version === undefined || value.version === 1) ||
        !(object(value.userAnswers) || Array.isArray(value.userAnswers))) return false;
    function legacyQuestion(i) { return bank[prefix + '-' + String(Number(i) + 1).padStart(4, '0')]; }
    function validPosition(i) { return /^(0|[1-9]\d*)$/.test(i) && Number.isSafeInteger(Number(i)) && Number(i) < 100000; }
    if (!Object.keys(value.userAnswers).every(function (i) {
      if (!validPosition(i)) return false;
      var q = legacyQuestion(i), answer = value.userAnswers[i];
      return q ? answerValid(answer, q.options, q, true) : answer === null || typeof answer === 'string' ||
        Number.isInteger(answer) && answer >= 0 || Array.isArray(answer) && answer.every(function (n) { return Number.isInteger(n) && n >= 0; });
    })) return false;
    var checks = kind === 'cpp' ? value.checked : value.checkedMap;
    if (checks !== undefined && (!object(checks) || !Object.keys(checks).every(function (i) {
      return validPosition(i) && typeof checks[i] === 'boolean';
    }))) return false;
    if (kind === 'css' && value.optionOrders !== undefined) {
      if (!Array.isArray(value.optionOrders) || !value.optionOrders.every(function (order, i) {
        var q = legacyQuestion(i);
        return order === null || Array.isArray(order) && permutation(order, q ? q.options.length : order.length);
      })) return false;
    }
    return true;
  }
  function sessionKind(key) {
    return key === 'mcq-cpp-session-v1' ? 'cpp' : key === 'css-session-v1' ? 'css' : null;
  }
  function sessionValid(kind, value) {
    var prefix = kind === 'cpp' ? 'cpp' : 'sys', bank = root.studyBackupBanks[kind];
    var validId = function (id) { return typeof id === 'string' && new RegExp('^' + prefix + '-[a-z0-9-]+$').test(id); };
    if (![1, 2].includes(value.version) || value.kind !== kind || !Array.isArray(value.questionIds) ||
        !value.questionIds.length || value.questionIds.length > Object.keys(bank).length ||
        !value.questionIds.every(validId) || new Set(value.questionIds).size !== value.questionIds.length ||
        !indexIn(value.currentPos, value.questionIds.length) || typeof value.submitted !== 'boolean' ||
        typeof value.source !== 'string' || typeof value.label !== 'string' ||
        !Number.isSafeInteger(value.timeElapsed) || value.timeElapsed < 0) return false;
    var ids = new Set(value.questionIds);
    if (value.version === 1) {
      return object(value.answers) && object(value.checked) &&
        Object.entries(value.answers).every(function (entry) {
          var q = bank[entry[0]];
          return ids.has(entry[0]) && (!q ? answerValid(entry[1], [], null, false) : answerValid(entry[1], q.options, q, true));
        }) && Object.entries(value.checked).every(function (entry) { return ids.has(entry[0]) && typeof entry[1] === 'boolean'; });
    }
    return object(value.records) && Object.entries(value.records).every(function (entry) {
      var id = entry[0], r = entry[1], q = bank[id];
      if (!ids.has(id) || !object(r) || !Array.isArray(r.options) ||
          !r.options.every(function (o) { return typeof o === 'string'; }) ||
          !Number.isInteger(r.revision) || r.revision < 1 || typeof r.checked !== 'boolean' ||
          !Object.hasOwn(r, 'answer')) return false;
      // Older revisions retain their saved option text for the session sanitizer.
      var shape = q && q.revision === r.revision ? q : null;
      return answerValid(r.answer, r.options, shape, false);
    });
  }
  function validValue(key, value) {
    if (!object(value) || !safeTree(value)) return false;
    var kind = sessionKind(key);
    if (kind) return sessionValid(kind, value);
    if (key === 'mcq-cpp-quiz-state-v1' || key === 'css-quiz-state-v1') return quizValid(key, value);
    if (key === 'dsa-quiz-progress-v1') return Object.entries(value).every(function (entry) {
      var q = Object.hasOwn(root.studyBackupBanks.dsa, entry[0]) ? root.studyBackupBanks.dsa[entry[0]] : null;
      return q && indexIn(entry[1], q.options.length);
    });
    if (key === 'soc-triage-progress-v1')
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
  function byteLength(text) { return new TextEncoder().encode(text).length; }
  function parse(text) {
    if (typeof text !== 'string' || byteLength(text) > 2000000) throw new Error('Backup exceeds the 2 MB limit.');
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
    var text = JSON.stringify({ format: 'c-cpp-study-backup', version: 1, entries: entries }, null, 2);
    if (byteLength(text) > 2000000) throw new Error('Backup exceeds the 2 MB limit.');
    return text;
  }
  function preview(key, value) {
    var session = sessionKind(key);
    var kind = session || (key === 'mcq-cpp-quiz-state-v1' ? 'cpp' : key === 'css-quiz-state-v1' ? 'css' : null);
    if (!kind) return null;
    var bank = root.studyBackupBanks[kind], counts = { retained: 0, remapped: 0, dropped: 0 };
    if (session) {
      counts.review = value.questionIds.filter(function (id) {
        var q = bank[id], record = value.records && value.records[id];
        return !q || (record && (record.revision !== q.revision ||
          record.options.length !== q.options.length || record.options.some(function (o, i) { return o !== q.options[i]; }))) ||
          (value.version === 1 && q.revision > 1);
      }).length;
    }
    if (session && value.version === 1) {
      Object.entries(value.answers).forEach(function (entry) {
        var q = bank[entry[0]];
        if (q && q.revision === 1) counts.retained++;
        else counts.dropped++;
      });
      return counts;
    }
    if (value.version !== 2) {
      Object.keys(value.userAnswers).forEach(function (position) {
        if (value.userAnswers[position] === null) return;
        var id = (kind === 'cpp' ? 'cpp' : 'sys') + '-' + String(Number(position) + 1).padStart(4, '0');
        if (bank[id]) counts.retained++; else counts.dropped++;
      });
      return counts;
    }
    Object.entries(value.records).forEach(function (entry) {
      var r = entry[1], q = bank[entry[0]], answer = r.answer;
      if (answer === null || answer === undefined) return;
      if (!q || q.revision !== r.revision) { counts.dropped++; return; }
      function map(i) {
        var text = r.options[i], target = q.options.indexOf(text);
        return r.options.indexOf(text) === r.options.lastIndexOf(text) && target >= 0 &&
          target === q.options.lastIndexOf(text) ? target : null;
      }
      var indices = Array.isArray(answer) ? answer : typeof answer === 'number' ? [answer] : [];
      var mapped = indices.map(map);
      if (mapped.some(function (i) { return i === null; })) counts.dropped++;
      else if (mapped.some(function (i, n) { return i !== indices[n]; })) counts.remapped++;
      else counts.retained++;
    });
    return counts;
  }
  function describe(key, value) {
    if (key === 'mcq-cpp-quiz-state-v1' || key === 'css-quiz-state-v1') {
      var records = value.version === 2 ? value.records : value.userAnswers;
      return Object.keys(records || {}).length + ' saved question records';
    }
    if (sessionKind(key)) return value.questionIds.length + ' questions, resuming at ' + (value.currentPos + 1);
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
  root.studyBackup = { labels: labels, validValue: validValue, parse: parse, preview: preview, describe: describe, exportData: exportData, replaceSelected: replaceSelected };
})(typeof window !== 'undefined' ? window : globalThis);
