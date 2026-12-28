/* Translate between the quiz interfaces' positions and stable stored question IDs. */
(function (root) {
  'use strict';

  function legacyId(prefix, index) {
    return prefix + '-' + String(index + 1).padStart(4, '0');
  }

  function encode(state, questions, kind) {
    var records = {};
    questions.forEach(function (q, i) {
      var answer = state.userAnswers[i];
      var checked = kind === 'cpp' ? state.checked[i] === true : state.checkedMap[i] === true;
      var order = kind === 'css' ? state.optionOrders[i] : null;
      if (answer !== undefined && answer !== null || checked || order) {
        records[q.id] = {
          options: q.options.slice(),
          revision: q.revision || 1,
          answer: answer === undefined ? null : answer,
          checked: checked,
          order: order
        };
      }
    });
    var meta = Object.assign({}, state);
    delete meta.userAnswers;
    delete meta.checked;
    delete meta.checkedMap;
    delete meta.optionOrders;
    delete meta.currentQuestion;
    return { version: 2, currentId: questions[state.currentQuestion] ? questions[state.currentQuestion].id : null,
      bankIds: questions.map(function (q) { return q.id; }), records: records, meta: meta };
  }

  function decode(raw, questions, kind) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var prefix = kind === 'cpp' ? 'cpp' : 'sys';
    var index = new Map(questions.map(function (q, i) { return [q.id, i]; }));
    var state, currentId;
    if (raw.version === 2) {
      if (!raw.records || !Array.isArray(raw.bankIds)) return null;
      state = Object.assign({}, raw.meta);
      currentId = raw.currentId;
      var changed = raw.bankIds.length !== questions.length ||
        raw.bankIds.some(function (id) { return !index.has(id); });
      state.userAnswers = kind === 'cpp' ? {} : Array(questions.length).fill(null);
      state.checked = {};
      state.checkedMap = {};
      state.optionOrders = Array(questions.length).fill(null);
      Object.keys(raw.records).forEach(function (id) {
        if (!index.has(id)) return;
        var i = index.get(id), q = questions[i], record = raw.records[id];
        if (!record || !Array.isArray(record.options) || record.revision !== (q.revision || 1)) {
          changed = true;
          return;
        }
        function mapOption(oldIndex) {
          if (!Number.isInteger(oldIndex) || oldIndex < 0 || oldIndex >= record.options.length) return null;
          var text = record.options[oldIndex];
          if (record.options.indexOf(text) !== record.options.lastIndexOf(text)) return null;
          var target = q.options.indexOf(text);
          return target >= 0 && target === q.options.lastIndexOf(text) ? target : null;
        }
        var answer = record.answer, valid = true;
        if (typeof answer === 'number') {
          answer = mapOption(answer);
          valid = answer !== null;
        } else if (Array.isArray(answer)) {
          answer = answer.map(mapOption);
          valid = answer.every(function (v) { return v !== null; });
        } else if (answer !== null && typeof answer !== 'string') valid = false;
        if (valid && answer !== null) state.userAnswers[i] = answer;
        if (!valid) changed = true;
        var sameOptions = record.options.length === q.options.length &&
          record.options.every(function (_, n) { return mapOption(n) !== null; });
        if (!sameOptions) changed = true;
        if (record.checked && valid && sameOptions) {
          state[kind === 'cpp' ? 'checked' : 'checkedMap'][i] = true;
        } else if (record.checked) changed = true;
        if (kind === 'css' && sameOptions && Array.isArray(record.order)) {
          var order = record.order.map(mapOption);
          if (order.length === q.options.length && new Set(order).size === order.length &&
              order.every(function (v) { return v !== null; })) state.optionOrders[i] = order;
        }
      });
      if (changed) {
        state.submitted = false;
        state.isTimerRunning = true;
      }
    } else {
      if (raw.version !== undefined && raw.version !== 1) return null;
      state = Object.assign({}, raw);
      currentId = Number.isInteger(raw.currentQuestion) ? legacyId(prefix, raw.currentQuestion) : null;
      state.userAnswers = kind === 'cpp' ? {} : Array(questions.length).fill(null);
      state.checked = {};
      state.checkedMap = {};
      state.optionOrders = Array(questions.length).fill(null);
      Object.keys(raw.userAnswers || {}).forEach(function (key) {
        var old = Number(key), i = index.get(legacyId(prefix, old));
        if (Number.isInteger(old) && old >= 0 && i !== undefined) state.userAnswers[i] = raw.userAnswers[key];
      });
      var checks = kind === 'cpp' ? raw.checked : raw.checkedMap;
      Object.keys(checks || {}).forEach(function (key) {
        var old = Number(key), i = index.get(legacyId(prefix, old));
        if (Number.isInteger(old) && old >= 0 && i !== undefined && checks[key] === true)
          state[kind === 'cpp' ? 'checked' : 'checkedMap'][i] = true;
      });
      if (kind === 'css' && Array.isArray(raw.optionOrders)) {
        raw.optionOrders.forEach(function (order, old) {
          var i = index.get(legacyId(prefix, old));
          if (i !== undefined) state.optionOrders[i] = order;
        });
      }
    }
    // Normalize old single-choice representations before any view grades them.
    if (kind === 'cpp') {
      questions.forEach(function (q, i) {
        var answer = state.userAnswers[i];
        if (q.type === 'multiple' && q.legacyAllAbove && Number.isInteger(answer) &&
            answer >= 0 && answer < q.options.length) {
          state.userAnswers[i] = answer === (q.legacyCorrect ?? 3) ? q.correct.slice() : [answer];
        }
      });
    }
    state.currentQuestion = index.has(currentId) ? index.get(currentId) : 0;
    return state;
  }

  // Preserve the original C/C++ shuffle for existing IDs after a reorder.
  function shuffleIndex(id) {
    var match = /^cpp-(\d{4})$/.exec(id);
    if (match) return Number(match[1]) - 1;
    var hash = 2166136261;
    for (var i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
    return hash >>> 0;
  }

  root.quizProgress = { encode: encode, decode: decode, shuffleIndex: shuffleIndex };
})(typeof window !== 'undefined' ? window : globalThis);
