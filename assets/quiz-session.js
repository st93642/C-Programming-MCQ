/* Bounded short-session state, scoring, and topic-to-study-link mappings for C/C++ and Systems quizzes. */
(function (root) {
  'use strict';

  var DEFAULT_SESSION_SIZE = 10;

  var CPP_REVIEW_LINKS = {
    'Memory Management': [
      { label: 'Object lifetime & ownership module', href: '#module-ownership' },
      { label: 'Memory & Stack Lab', href: 'labs.html#panel-memory3d' },
      { label: 'Memory Allocator Lab', href: 'labs.html#panel-allocator' }
    ],
    'C Memory & Storage': [
      { label: 'Object lifetime & ownership module', href: '#module-ownership' },
      { label: 'Memory Allocator Lab', href: 'labs.html#panel-allocator' }
    ],
    'Pointers & References': [
      { label: 'Const correctness module', href: '#module-const' },
      { label: 'Pointers Lab', href: 'labs.html#panel-pointers' }
    ],
    'C Pointers': [
      { label: 'Const correctness module', href: '#module-const' },
      { label: 'Pointers Lab', href: 'labs.html#panel-pointers' }
    ],
    'Templates': [
      { label: 'Templates & deduction module', href: '#module-templates' },
      { label: 'Templates & Move Lab', href: 'labs.html#panel-templ3d' }
    ],
    'STL & Standard Library': [
      { label: 'Standard algorithms module', href: '#module-algorithms' },
      { label: 'STL Containers Lab', href: 'labs.html#panel-stl3d' }
    ],
    'Arrays': [
      { label: 'Standard algorithms module', href: '#module-algorithms' },
      { label: 'Arrays & Lists Tutorial', href: 'dsa.html#ch-linear' }
    ],
    'C Arrays': [
      { label: 'Arrays & Lists Tutorial', href: 'dsa.html#ch-linear' },
      { label: 'Pointers Lab', href: 'labs.html#panel-pointers' }
    ],
    'Strings': [
      { label: 'Standard algorithms module', href: '#module-algorithms' },
      { label: 'Strings & KMP Tutorial', href: 'dsa.html#ch-strings' }
    ],
    'C Strings': [
      { label: 'Pointers Lab', href: 'labs.html#panel-pointers' },
      { label: 'Strings & KMP Tutorial', href: 'dsa.html#ch-strings' }
    ],
    'Exception Handling': [
      { label: 'Error handling module', href: '#module-errors' }
    ],
    'Multithreading': [
      { label: 'Concurrency module', href: '#module-concurrency' },
      { label: 'Multithreading Lab', href: 'labs.html#panel-conc3d' }
    ],
    'Modern C++ (C++11\u201320)': [
      { label: 'Language versions module', href: '#module-versions' },
      { label: 'Modern C++20/23 Lab', href: 'labs.html#panel-cpp203d' }
    ],
    'OOP': [
      { label: 'Object model & OOP Lab', href: 'labs.html#panel-oop3d' },
      { label: 'Object lifetime & ownership module', href: '#module-ownership' }
    ],
    'Preprocessor': [
      { label: 'Build & Linker Lab', href: 'labs.html#panel-comp3d' }
    ],
    'C Preprocessor & Library': [
      { label: 'Build & Linker Lab', href: 'labs.html#panel-comp3d' }
    ],
    'Operators': [
      { label: 'Expression Tracing Lab', href: 'labs.html#panel-trace' },
      { label: 'Bitwise & Binary Lab', href: 'labs.html#panel-bits' }
    ],
    'C Operators': [
      { label: 'Expression Tracing Lab', href: 'labs.html#panel-trace' },
      { label: 'Bitwise & Binary Lab', href: 'labs.html#panel-bits' }
    ],
    'Control Structures': [
      { label: 'Expression Tracing Lab', href: 'labs.html#panel-trace' }
    ],
    'Basics': [
      { label: 'C++ Exam Review Solutions', href: 'exam_answers_all_questions.html' }
    ],
    'C Basics': [
      { label: 'C++ Exam Review Solutions', href: 'exam_answers_all_questions.html' }
    ],
    'Exam': [
      { label: 'C++ Exam Review Solutions', href: 'exam_answers_all_questions.html' }
    ],
    'Functions': [
      { label: 'C++ Exam Review Solutions', href: 'exam_answers_all_questions.html' }
    ],
    'C Functions': [
      { label: 'Memory & Stack Lab', href: 'labs.html#panel-memory3d' }
    ],
    'Data Types & Structures': [
      { label: 'C++ Exam Review Solutions', href: 'exam_answers_all_questions.html' }
    ],
    'Structures, Unions & Enums': [
      { label: 'Object model & OOP Lab', href: 'labs.html#panel-oop3d' }
    ],
    'C Structures & Data Types': [
      { label: 'Memory & Stack Lab', href: 'labs.html#panel-memory3d' }
    ],
    'Type Casting & Conversion': [
      { label: 'Const correctness module', href: '#module-const' }
    ],
    'Keywords & Storage Classes': [
      { label: 'Object lifetime & ownership module', href: '#module-ownership' }
    ],
    'C vs C++ & Misc': [
      { label: 'Language versions module', href: '#module-versions' }
    ],
    'Namespaces': [
      { label: 'Build & Linker Lab', href: 'labs.html#panel-comp3d' }
    ],
    'File I/O': [
      { label: 'Error handling module', href: '#module-errors' }
    ],
    'C File Handling': [
      { label: 'Error handling module', href: '#module-errors' }
    ],
    'Best Practices & Misc': [
      { label: 'Object lifetime & ownership module', href: '#module-ownership' }
    ]
  };

  var CSS_REVIEW_LINKS = {
    'Control Unit': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'Functional Organization': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'Operational Units': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'ISA': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'AVR ASM': [
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'AVR Status': [
      { label: 'Bitwise & Binary Lab', href: 'labs.html#panel-bits' }
    ],
    'Intel 8085': [
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'Internal Memory': [
      { label: 'Virtual memory module', href: '#module-vm' },
      { label: 'Virtual Memory Lab', href: 'labs.html#panel-os3d' }
    ],
    'External Memory': [
      { label: 'Virtual memory module', href: '#module-vm' },
      { label: 'Virtual Memory Lab', href: 'labs.html#panel-os3d' }
    ],
    'Memory': [
      { label: 'Virtual memory module', href: '#module-vm' },
      { label: 'Virtual Memory Lab', href: 'labs.html#panel-os3d' }
    ],
    'Boolean Logic': [
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Boolean Algebra': [
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Logic Gates': [
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Combinational Circuits': [
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Sequential Circuits': [
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Registers and Counters': [
      { label: 'CPU Pipeline Lab', href: 'labs.html#panel-cpu3d' }
    ],
    'Number Systems': [
      { label: 'Bitwise & Binary Addition Lab', href: 'labs.html#guided-addition' }
    ],
    'I/O Interfaces': [
      { label: 'Networking & Protocol Lab', href: 'labs.html#panel-net3d' }
    ],
    'Intercommunications': [
      { label: 'Networking & Protocol Lab', href: 'labs.html#panel-net3d' }
    ],
    'Introduction': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'Logic Gates Lab', href: 'labs.html#panel-gates' }
    ],
    'Practice Exam Questions': [
      { label: 'Five-stage pipeline module', href: '#module-pipeline' },
      { label: 'Virtual memory module', href: '#module-vm' }
    ]
  };

  var PATH_CATEGORIES = {
    cpp: {
      beginner: ['Basics', 'C Basics', 'Arrays', 'C Arrays', 'Control Structures', 'Operators'],
      intermediate: ['Memory Management', 'Pointers & References', 'Templates', 'STL & Standard Library', 'OOP', 'Exception Handling'],
      exam: ['Exam', 'Memory Management', 'Pointers & References', 'Modern C++ (C++11\u201320)', 'Multithreading', 'STL & Standard Library']
    },
    css: {
      beginner: ['Introduction', 'Number Systems', 'Boolean Logic', 'Logic Gates'],
      intermediate: ['Functional Organization', 'Control Unit', 'Internal Memory', 'Memory', 'Operational Units'],
      exam: ['Practice Exam Questions', 'Control Unit', 'Memory', 'AVR ASM', 'Intel 8085']
    }
  };

  function storageKey(kind) {
    return kind === 'cpp' ? 'mcq-cpp-session-v1' : 'css-session-v1';
  }

  function readSelectedPath(storage) {
    try {
      var raw = storage && typeof storage.getItem === 'function'
        ? JSON.parse(storage.getItem('mcq-study-paths-v1') || 'null')
        : null;
      if (raw && (raw.selected === 'beginner' || raw.selected === 'intermediate' || raw.selected === 'exam')) {
        return raw.selected;
      }
    } catch (_) {}
    return 'beginner';
  }

  function pathDisplayName(pathId) {
    if (pathId === 'intermediate') return 'Intermediate path';
    if (pathId === 'exam') return 'Exam prep path';
    return 'Beginner path';
  }

  function indexById(questions) {
    var map = new Map();
    for (var i = 0; i < questions.length; i++) {
      map.set(questions[i].id, i);
    }
    return map;
  }

  function isValidAnswerForQuestion(val, q) {
    if (val === null || val === undefined) return false;
    if (q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0) {
      return typeof val === 'string' && val.trim().length > 0;
    }
    if (q.type === 'multiple') {
      if (!Array.isArray(val) || val.length === 0) return false;
      var seen = new Set();
      for (var i = 0; i < val.length; i++) {
        var n = val[i];
        if (!Number.isInteger(n) || n < 0 || n >= q.options.length || seen.has(n)) return false;
        seen.add(n);
      }
      return true;
    }
    return Number.isInteger(val) && val >= 0 && val < q.options.length;
  }

  function uniqueValidIds(ids, byId) {
    var seen = new Set();
    var out = [];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (typeof id === 'string' && byId.has(id) && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
    return out;
  }

  function prioritizeIds(candidateIds, prioritySet, limit) {
    var first = [];
    var rest = [];
    for (var i = 0; i < candidateIds.length; i++) {
      var id = candidateIds[i];
      if (prioritySet && prioritySet.has(id)) first.push(id);
      else rest.push(id);
    }
    var combined = first.concat(rest);
    return limit > 0 ? combined.slice(0, limit) : combined;
  }

  function createSession(options) {
    var opts = options || {};
    var kind = opts.kind === 'css' ? 'css' : 'cpp';
    var questions = Array.isArray(opts.questions) ? opts.questions : [];
    var size = Number.isInteger(opts.size) && opts.size > 0 ? opts.size : DEFAULT_SESSION_SIZE;
    var source = opts.source || 'topic';
    var byId = indexById(questions);
    var prioritySet = Array.isArray(opts.priorityIds) ? new Set(opts.priorityIds) : null;
    var pickedIds = [];
    var label = opts.label || '';

    if (source === 'retry') {
      var retryValid = uniqueValidIds(Array.isArray(opts.retryIds) ? opts.retryIds : [], byId);
      pickedIds = retryValid.slice(0, size);
      if (!label) {
        label = 'Missed Questions Retry (' + pickedIds.length + ')';
      }
    } else if (source === 'review') {
      var reviewValid = uniqueValidIds(Array.isArray(opts.reviewIds) ? opts.reviewIds : [], byId);
      pickedIds = reviewValid.slice(0, size);
      if (!label) {
        label = 'Review Queue (' + pickedIds.length + '-question session)';
      }
    } else if (source === 'path') {
      var pathId = opts.pathId || 'beginner';
      var cats = (PATH_CATEGORIES[kind] && PATH_CATEGORIES[kind][pathId]) || [];
      var catSet = new Set(cats);
      var pathMatches = [];
      for (var p = 0; p < questions.length; p++) {
        if (catSet.has(questions[p].category)) pathMatches.push(questions[p].id);
      }
      if (pathMatches.length === 0) {
        pathMatches = questions.map(function (q) { return q.id; });
      }
      pickedIds = prioritizeIds(pathMatches, prioritySet, size);
      if (!label) {
        label = pathDisplayName(pathId) + ' (' + pickedIds.length + '-question session)';
      }
    } else {
      var pool;
      if (Array.isArray(opts.candidateIds)) {
        pool = uniqueValidIds(opts.candidateIds, byId);
      } else if (opts.category && opts.category !== 'all' && opts.category !== 'ALL') {
        pool = questions
          .filter(function (q) { return q.category === opts.category; })
          .map(function (q) { return q.id; });
      } else {
        pool = questions.map(function (q) { return q.id; });
      }
      pickedIds = prioritizeIds(pool, prioritySet, size);
      if (!label) {
        var topicPrefix = opts.category && opts.category !== 'all' && opts.category !== 'ALL'
          ? opts.category
          : 'Quick Practice';
        label = topicPrefix + ' (' + pickedIds.length + '-question session)';
      }
    }

    if (pickedIds.length === 0) return null;

    return {
      version: 2,
      kind: kind,
      source: source,
      label: label,
      questionIds: pickedIds,
      currentPos: 0,
      answers: {},
      checked: {},
      submitted: false,
      timeElapsed: 0
    };
  }

  function normalizeLegacyCppAnswer(val, q, kind) {
    if (kind === 'cpp' && q.type === 'multiple' && q.legacyAllAbove && Number.isInteger(val) &&
        Array.isArray(q.options) && val >= 0 && val < q.options.length) {
      var legacyCorrect = q.legacyCorrect !== undefined ? q.legacyCorrect : 3;
      return val === legacyCorrect ? q.correct.slice() : [val];
    }
    return val;
  }

  function encodeSession(session, questions) {
    if (!session || typeof session !== 'object') return null;
    var byId = Array.isArray(questions) ? indexById(questions) : new Map();
    var records = {};
    var ids = Array.isArray(session.questionIds) ? session.questionIds : [];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var hasAns = session.answers && Object.prototype.hasOwnProperty.call(session.answers, id);
      var isChk = Boolean(session.checked && session.checked[id] === true);
      if (!hasAns && !isChk) continue;
      var idx = byId.get(id);
      var q = idx !== undefined ? questions[idx] : null;
      var ans = hasAns ? session.answers[id] : null;
      records[id] = {
        options: q && Array.isArray(q.options) ? q.options.slice() : [],
        revision: q ? (q.revision || 1) : 1,
        answer: Array.isArray(ans) ? ans.slice() : (ans === undefined ? null : ans),
        checked: isChk
      };
    }
    return {
      version: 2,
      kind: session.kind === 'css' ? 'css' : 'cpp',
      source: typeof session.source === 'string' ? session.source : 'topic',
      label: typeof session.label === 'string' ? session.label : '',
      questionIds: ids.slice(),
      currentPos: Number.isInteger(session.currentPos) ? session.currentPos : 0,
      records: records,
      submitted: Boolean(session.submitted),
      timeElapsed: typeof session.timeElapsed === 'number' && isFinite(session.timeElapsed) && session.timeElapsed >= 0
        ? Math.floor(session.timeElapsed)
        : 0
    };
  }

  function sanitizeSession(raw, questions, kind) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if ((raw.version !== 1 && raw.version !== 2) || !Array.isArray(raw.questionIds)) return null;
    var resolvedKind = kind === 'css' ? 'css' : 'cpp';
    var byId = indexById(questions);
    var validIds = uniqueValidIds(raw.questionIds, byId);
    if (validIds.length === 0) return null;

    var idSet = new Set(validIds);
    var cleanAnswers = {};
    var cleanChecked = {};
    var changed = validIds.length !== raw.questionIds.length;

    if (raw.version === 2 && raw.records && typeof raw.records === 'object' && !Array.isArray(raw.records)) {
      Object.keys(raw.records).forEach(function (id) {
        if (!idSet.has(id)) {
          changed = true;
          return;
        }
        var q = questions[byId.get(id)];
        var record = raw.records[id];
        if (!record || typeof record !== 'object' || (record.revision || 1) !== (q.revision || 1)) {
          changed = true;
          return;
        }
        var isShort = q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0;
        if (isShort) {
          var saValid = record.answer === null || record.answer === undefined ||
            (typeof record.answer === 'string' && record.answer.trim().length > 0);
          if (saValid && typeof record.answer === 'string' && record.answer.trim().length > 0) {
            cleanAnswers[id] = record.answer;
          } else if (!saValid) {
            changed = true;
          }
          if (record.checked === true && saValid) cleanChecked[id] = true;
          else if (record.checked === true) changed = true;
          return;
        }
        if (!Array.isArray(record.options)) {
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
        var answer = record.answer;
        var valid = true;
        if (typeof answer === 'number') {
          var mappedSingle = mapOption(answer);
          if (mappedSingle === null) {
            valid = false;
            answer = null;
          } else {
            answer = normalizeLegacyCppAnswer(mappedSingle, q, resolvedKind);
          }
        } else if (Array.isArray(answer)) {
          var mappedList = answer.map(mapOption);
          if (mappedList.length === 0 || mappedList.some(function (v) { return v === null; }) ||
              new Set(mappedList).size !== mappedList.length) {
            valid = false;
            answer = null;
          } else {
            answer = mappedList.sort(function (a, b) { return a - b; });
          }
        } else if (answer !== null && answer !== undefined) {
          valid = false;
          answer = null;
        }
        if (valid && answer !== null && answer !== undefined && isValidAnswerForQuestion(answer, q)) {
          cleanAnswers[id] = Array.isArray(answer) ? answer.slice() : answer;
        } else if (answer !== null && answer !== undefined) {
          valid = false;
        }
        if (!valid) changed = true;
        var sameOptions = record.options.length === q.options.length &&
          record.options.every(function (_, n) { return mapOption(n) !== null; });
        if (!sameOptions) changed = true;
        if (record.checked === true && valid && sameOptions) {
          cleanChecked[id] = true;
        } else if (record.checked === true) {
          changed = true;
        }
      });
    } else {
      var invalidatedIds = new Set();
      if (raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)) {
        Object.keys(raw.answers).forEach(function (id) {
          if (!idSet.has(id)) return;
          var q = questions[byId.get(id)];
          if ((q.revision || 1) > 1) {
            changed = true;
            invalidatedIds.add(id);
            return;
          }
          var val = normalizeLegacyCppAnswer(raw.answers[id], q, resolvedKind);
          if (isValidAnswerForQuestion(val, q)) {
            cleanAnswers[id] = Array.isArray(val) ? val.slice() : val;
          } else {
            changed = true;
            invalidatedIds.add(id);
          }
        });
      }

      if (raw.checked && typeof raw.checked === 'object' && !Array.isArray(raw.checked)) {
        Object.keys(raw.checked).forEach(function (id) {
          if (!idSet.has(id) || raw.checked[id] !== true) return;
          var q = questions[byId.get(id)];
          if ((q.revision || 1) > 1 || invalidatedIds.has(id)) {
            changed = true;
            return;
          }
          cleanChecked[id] = true;
        });
      }
    }

    var pos = Number.isInteger(raw.currentPos) ? raw.currentPos : 0;
    pos = Math.max(0, Math.min(validIds.length - 1, pos));
    var elapsed = typeof raw.timeElapsed === 'number' && isFinite(raw.timeElapsed) && raw.timeElapsed >= 0
      ? Math.floor(raw.timeElapsed)
      : 0;

    return {
      version: 2,
      kind: resolvedKind,
      source: typeof raw.source === 'string' ? raw.source : 'topic',
      label: typeof raw.label === 'string' && raw.label.trim() ? raw.label : ('Quick Practice (' + validIds.length + '-question session)'),
      questionIds: validIds,
      currentPos: pos,
      answers: cleanAnswers,
      checked: cleanChecked,
      submitted: changed ? false : Boolean(raw.submitted),
      timeElapsed: elapsed
    };
  }

  function hasUnfinishedSession(session) {
    return Boolean(session && !session.submitted && Array.isArray(session.questionIds) && session.questionIds.length > 0);
  }

  function countSessionAnswered(session) {
    if (!session || !Array.isArray(session.questionIds)) return 0;
    var ans = session.answers || {};
    var count = 0;
    for (var i = 0; i < session.questionIds.length; i++) {
      var id = session.questionIds[i];
      if (!Object.prototype.hasOwnProperty.call(ans, id)) continue;
      var val = ans[id];
      if (val === null || val === undefined) continue;
      if (typeof val === 'string' && !val.trim()) continue;
      if (Array.isArray(val) && val.length === 0) continue;
      count++;
    }
    return count;
  }

  function save(storage, kind, session, questions, guard) {
    if (!session) {
      return clear(storage, kind, guard);
    }
    var payload = Array.isArray(questions) ? encodeSession(session, questions) : session;
    if (guard && typeof guard.save === 'function') {
      return guard.save(payload);
    }
    if (!storage || typeof storage.setItem !== 'function') return false;
    try {
      storage.setItem(storageKey(kind), JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  function load(storage, kind, questions) {
    if (!storage || typeof storage.getItem !== 'function') return null;
    try {
      var text = storage.getItem(storageKey(kind));
      if (!text) return null;
      return sanitizeSession(JSON.parse(text), questions, kind);
    } catch (_) {
      return null;
    }
  }

  function clear(storage, kind, guard) {
    if (guard && typeof guard.remove === 'function') {
      return guard.remove();
    }
    if (!storage || typeof storage.removeItem !== 'function') return false;
    try {
      storage.removeItem(storageKey(kind));
      return true;
    } catch (_) {
      return false;
    }
  }

  function evaluateSession(session, questions, isAnsweredFn, evaluateFn) {
    var byId = indexById(questions);
    var entries = [];
    var correct = 0;
    var incorrect = 0;
    var unanswered = 0;
    var checked = 0;
    var checkedCorrect = 0;
    var incorrectIds = [];
    var unansweredIds = [];

    for (var pos = 0; pos < session.questionIds.length; pos++) {
      var id = session.questionIds[pos];
      var idx = byId.get(id);
      if (idx === undefined) continue;
      var q = questions[idx];
      var ans = Object.prototype.hasOwnProperty.call(session.answers, id) ? session.answers[id] : null;
      var hasAns = isAnsweredFn(ans, q);
      var isRight = hasAns && evaluateFn(ans, q);
      var status = !hasAns ? 'unanswered' : (isRight ? 'correct' : 'incorrect');
      var isChk = session.checked[id] === true;

      if (isChk) {
        checked++;
        if (isRight) checkedCorrect++;
      }
      if (status === 'correct') correct++;
      else if (status === 'incorrect') {
        incorrect++;
        incorrectIds.push(id);
      } else {
        unanswered++;
        unansweredIds.push(id);
      }

      entries.push({
        pos: pos,
        idx: idx,
        id: id,
        q: q,
        ans: ans,
        hasAns: hasAns,
        isRight: isRight,
        status: status,
        checked: isChk
      });
    }

    var total = entries.length;
    var answered = correct + incorrect;
    var percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      total: total,
      answered: answered,
      checked: checked,
      checkedCorrect: checkedCorrect,
      correct: correct,
      incorrect: incorrect,
      unanswered: unanswered,
      percent: percent,
      incorrectIds: incorrectIds,
      unansweredIds: unansweredIds,
      missedIds: incorrectIds.concat(unansweredIds),
      entries: entries
    };
  }

  function getReviewLinks(kind, category) {
    var table = kind === 'css' ? CSS_REVIEW_LINKS : CPP_REVIEW_LINKS;
    if (category && Object.prototype.hasOwnProperty.call(table, category)) {
      return table[category].slice();
    }
    return [];
  }

  function collectReviewLinksForCategories(kind, categories) {
    var seen = new Set();
    var links = [];
    for (var i = 0; i < categories.length; i++) {
      var matched = getReviewLinks(kind, categories[i]);
      for (var j = 0; j < matched.length; j++) {
        var link = matched[j];
        if (!seen.has(link.href)) {
          seen.add(link.href);
          links.push(link);
        }
      }
    }
    return links;
  }

  function formatSubmitSummary(opts) {
    var total = opts.total;
    var answered = opts.answered;
    var unanswered = total - answered;
    if (opts.isSession) {
      return 'Short session (' + total + ' questions): you have answered ' + answered + ' of ' + total +
        ' questions (' + unanswered + ' unanswered). Submitting grades only this session and leaves your full-bank progress unchanged.';
    }
    if (opts.isFiltered && opts.filterTotal > 0 && opts.filterTotal < total) {
      var fUnanswered = opts.filterTotal - opts.filterAnswered;
      var filterLabel = opts.filterLabel ? ' (' + opts.filterLabel + ')' : '';
      return 'Submit Quiz grades the full bank of ' + total + ' questions, not just the active filter' + filterLabel + '. ' +
        'Active filter: ' + opts.filterAnswered + ' of ' + opts.filterTotal + ' answered (' + fUnanswered + ' unanswered). ' +
        'Full bank: ' + answered + ' of ' + total + ' answered (' + unanswered + ' unanswered). ' +
        'To grade just this topic, start a 10-question session instead.';
    }
    if (unanswered > 0) {
      return 'Full bank (' + total + ' questions): you have answered ' + answered + ' of ' + total +
        ' questions (' + unanswered + ' unanswered). Submit now to view your full score and review?';
    }
    return 'Full bank (' + total + ' questions): you have answered all ' + total +
      ' questions. Submit now to view your full score and review?';
  }

  root.quizSession = {
    DEFAULT_SESSION_SIZE: DEFAULT_SESSION_SIZE,
    storageKey: storageKey,
    readSelectedPath: readSelectedPath,
    pathDisplayName: pathDisplayName,
    createSession: createSession,
    encodeSession: encodeSession,
    sanitizeSession: sanitizeSession,
    hasUnfinishedSession: hasUnfinishedSession,
    countSessionAnswered: countSessionAnswered,
    save: save,
    load: load,
    clear: clear,
    evaluateSession: evaluateSession,
    getReviewLinks: getReviewLinks,
    collectReviewLinksForCategories: collectReviewLinksForCategories,
    formatSubmitSummary: formatSubmitSummary
  };
})(typeof window !== 'undefined' ? window : globalThis);
