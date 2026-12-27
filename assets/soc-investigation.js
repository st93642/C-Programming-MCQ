(function () {
  'use strict';
  var root = document.getElementById('soc-investigation-lab');
  if (!root || !globalThis.socInvestigation) return;
  var model = globalThis.socInvestigation;
  var stage = 0, answers = [], completed = [];
  function node(tag, text, className) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function button(label, action) {
    var el = node('button', label, 'btn btn-secondary');
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function move(index) {
    stage = index;
    render();
    root.querySelector('h3').focus();
  }
  function render() {
    root.textContent = '';
    var progress = node('p', completed.filter(Boolean).length + ' of ' + model.stages.length + ' stages completed', 'soc-case-progress');
    progress.setAttribute('role', 'status');
    root.appendChild(progress);
    var heading = node('h3', stage === model.stages.length ? 'Case summary' :
      'Stage ' + (stage + 1) + ' · ' + model.stages[stage].title);
    heading.tabIndex = -1;
    root.appendChild(heading);
    if (stage === model.stages.length) {
      root.appendChild(node('p', 'Assessment · Suspected unauthorized use of session S-41. Four failures preceded a success for acct-17 from the same source. The session read reports 7 and 8, and the user denied signing in through a verified callback.'));
      root.appendChild(node('p', 'Limits · The records do not identify the operator, explain the failures or prove that data left the environment.'));
      root.appendChild(node('p', 'Response · Escalate to the incident lead, preserve the original records, scope session activity and request authorized session revocation. Record actions and outcomes.'));
      var summaryControls = node('div', '', 'soc-case-controls');
      summaryControls.appendChild(button('Review last stage', function () { move(stage - 1); }));
      summaryControls.appendChild(button('Restart case', reset));
      root.appendChild(summaryControls);
      return;
    }
    var data = model.stages[stage];
    root.appendChild(node('p', 'Evidence available through this stage · Fictional records, UTC'));
    var log = node('pre', '', 'soc-case-log');
    log.appendChild(node('code', model.stages.slice(0, stage + 1).flatMap(function (s) { return s.events; }).join('\n')));
    root.appendChild(log);
    var fields = [];
    data.questions.forEach(function (question, qIndex) {
      var field = node('fieldset', '', 'soc-case-question');
      field.appendChild(node('legend', question.prompt));
      question.options.forEach(function (option, index) {
        var label = node('label');
        var input = node('input');
        input.type = 'radio';
        input.name = 'soc-case-' + stage + '-' + qIndex;
        input.value = index;
        input.checked = Boolean(answers[stage] && answers[stage][qIndex] === index);
        input.disabled = Boolean(completed[stage]);
        input.addEventListener('change', function () {
          if (!answers[stage]) answers[stage] = [];
          answers[stage][qIndex] = index;
        });
        label.appendChild(input);
        label.appendChild(document.createTextNode(' ' + option));
        field.appendChild(label);
      });
      fields.push(field);
      root.appendChild(field);
    });
    var feedback = node('div', '', 'soc-case-feedback');
    feedback.setAttribute('role', 'status');
    function showResults(result) {
      feedback.textContent = '';
      feedback.appendChild(node('p', result.complete ? 'Correct. Stage complete.' : 'Try again. Review the evidence and limits.'));
      var list = node('ul');
      result.results.forEach(function (item, index) {
        list.appendChild(node('li', 'Question ' + (index + 1) + ' · ' + item.feedback));
      });
      feedback.appendChild(list);
    }
    root.appendChild(feedback);
    var controls = node('div', '', 'soc-case-controls');
    var check = button('Check decisions', function () {
      var selected = answers[stage] || [];
      var result = model.assess(stage, selected);
      if (!result) { feedback.textContent = 'Choose an answer for each question.'; return; }
      showResults(result);
      if (result.complete) {
        completed[stage] = true;
        fields.forEach(function (field) {
          field.querySelectorAll('input').forEach(function (input) { input.disabled = true; });
        });
        check.disabled = true;
        next.disabled = false;
      }
    });
    check.disabled = Boolean(completed[stage]);
    var previous = button('Previous stage', function () { move(stage - 1); });
    previous.disabled = stage === 0;
    var next = button(stage === model.stages.length - 1 ? 'View case summary' : 'Next stage', function () { move(stage + 1); });
    next.disabled = !completed[stage];
    controls.appendChild(previous);
    controls.appendChild(check);
    controls.appendChild(next);
    controls.appendChild(button('Restart case', reset));
    root.appendChild(controls);
    if (completed[stage]) showResults(model.assess(stage, answers[stage]));
  }
  function reset() {
    answers = [];
    completed = [];
    move(0);
  }
  root.hidden = false;
  render();
})();
