import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Missing inputs are errors so a deleted dependency cannot reuse a passing result.
export function fingerprint(root, inputs) {
  const hash = crypto.createHash('sha256');
  hash.update(process.version + '\0' + process.platform + '\0' + process.arch + '\0');
  function visit(relative) {
    const absolute = path.join(root, relative);
    const stat = fs.statSync(absolute);
    hash.update(relative + '\0');
    if (stat.isDirectory()) {
      hash.update('directory\0');
      for (const name of fs.readdirSync(absolute).sort()) visit(path.posix.join(relative, name));
    } else {
      hash.update('file\0');
      hash.update(fs.readFileSync(absolute, 'utf8').replace(/\r\n/g, '\n'));
      hash.update('\0');
    }
  }
  inputs.forEach(visit);
  return hash.digest('hex');
}

export function runSuites(root, suites, baseline, run, log, force = false) {
  let failed = false;
  for (const [suite, inputs] of Object.entries(suites)) {
    let hash;
    try {
      hash = fingerprint(root, ['scripts/test-changed.mjs', 'scripts/test-cache.mjs', ...inputs]);
    } catch (error) {
      log('missing input ' + suite + ' (' + error.message + ')');
      delete baseline[suite];
      failed = true;
      continue;
    }
    if (!force && baseline[suite] === hash) {
      log('skip  ' + suite + ' (unchanged since last pass)');
      continue;
    }
    log('run   ' + suite);
    if (run(suite) === 0) baseline[suite] = hash;
    else {
      delete baseline[suite];
      failed = true;
    }
  }
  return !failed;
}
