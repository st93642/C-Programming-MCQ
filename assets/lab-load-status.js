(function () {
  'use strict';
  var status = document.getElementById('lab-load-status');
  if (!status) return;
  function showMessage(message) {
    status.textContent = message;
    status.hidden = false;
  }
  if (location.protocol === 'file:') {
    showMessage('Interactive labs require the local server. Run npm start in the project folder and open the address shown in the terminal.');
    return;
  }
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target.tagName === 'SCRIPT' && target.type === 'module') {
      showMessage('The interactive modules could not load. Check that the local server is running and dependencies are installed with npm install.');
    }
  }, true);
})();
