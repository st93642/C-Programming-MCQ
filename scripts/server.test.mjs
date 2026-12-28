import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import zlib from 'node:zlib';
import { createApp, isAllowedPath } from '../server.js';

function request(server, reqPath, method = 'GET', extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    const req = http.request(
      { host: '127.0.0.1', port, path: reqPath, method, headers: extraHeaders },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => {
          chunks.push(chunk);
        });
        res.on('end', () => {
          const raw = Buffer.concat(chunks);
          const body = res.headers['content-encoding'] === 'gzip'
            ? zlib.gunzipSync(raw).toString('utf8')
            : raw.toString('utf8');
          resolve({ status: res.statusCode, headers: res.headers, body, rawLength: raw.length });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

test('isAllowedPath permits only static pages, LICENSE, and assets', () => {
  assert.equal(isAllowedPath('/'), true);
  assert.equal(isAllowedPath('/index.html'), true);
  assert.equal(isAllowedPath('/labs.html'), true);
  assert.equal(isAllowedPath('/cpp-questions.html'), true);
  assert.equal(isAllowedPath('/computer-systems-structure-quiz.html'), true);
  assert.equal(isAllowedPath('/exam_answers_all_questions.html'), true);
  assert.equal(isAllowedPath('/soc_analyst_guide.html'), true);
  assert.equal(isAllowedPath('/dsa.html'), true);
  assert.equal(isAllowedPath('/LICENSE'), true);
  assert.equal(isAllowedPath('/assets/theme.css'), true);
  assert.equal(isAllowedPath('/assets/favicon.svg'), true);
  assert.equal(isAllowedPath('/vendor/three/build/three.module.js'), true);
  assert.equal(isAllowedPath('/vendor/three/examples/jsm/controls/OrbitControls.js'), true);

  assert.equal(isAllowedPath('/server.js'), false);
  assert.equal(isAllowedPath('/package.json'), false);
  assert.equal(isAllowedPath('/metadata.json'), false);
  assert.equal(isAllowedPath('/scripts/validate.mjs'), false);
  assert.equal(isAllowedPath('/node_modules/express/package.json'), false);
  assert.equal(isAllowedPath('/vendor/three/package.json'), false);
  assert.equal(isAllowedPath('/vendor/three/build/../../server.js'), false);
  assert.equal(isAllowedPath('/assets/../server.js'), false);
  assert.equal(isAllowedPath('/.github/workflows/validate.yml'), false);
});

test('Express server serves study pages, security headers, gzip, and blocks internal files', async () => {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const home = await request(server, '/');
    assert.equal(home.status, 200);
    assert.match(home.body, /C &amp; C\+\+ Study Compendium/);
    assert.equal(home.headers['x-content-type-options'], 'nosniff');
    assert.equal(home.headers['referrer-policy'], 'no-referrer');
    assert.match(home.headers['permissions-policy'] || '', /camera=\(\)/);
    assert.equal(home.headers['cache-control'], 'no-cache');
    assert.equal(home.headers['x-frame-options'], undefined);

    const homeGzip = await request(server, '/', 'GET', { 'Accept-Encoding': 'gzip' });
    assert.equal(homeGzip.status, 200);
    assert.equal(homeGzip.headers['content-encoding'], 'gzip');
    assert.match(homeGzip.headers['vary'] || '', /Accept-Encoding/i);
    assert.match(homeGzip.body, /C &amp; C\+\+ Study Compendium/);
    assert.ok(homeGzip.rawLength < home.body.length, 'gzipped payload should be smaller');

    const labs = await request(server, '/labs.html');
    assert.equal(labs.status, 200);
    assert.match(labs.body, /Interactive Labs/);

    const dsa = await request(server, '/dsa.html');
    assert.equal(dsa.status, 200);
    assert.match(dsa.body, /Data Structures &amp; Algorithms/);

    const css = await request(server, '/assets/theme.css');
    assert.equal(css.status, 200);
    assert.equal(css.headers['cache-control'], 'public, max-age=3600');

    const threeMod = await request(server, '/vendor/three/build/three.module.js');
    assert.equal(threeMod.status, 200);
    assert.equal(threeMod.headers['cache-control'], 'public, max-age=3600');

    const orbitMod = await request(server, '/vendor/three/examples/jsm/controls/OrbitControls.js');
    assert.equal(orbitMod.status, 200);

    const license = await request(server, '/LICENSE');
    assert.equal(license.status, 200);
    assert.match(license.headers['content-type'] || '', /text\/plain/);

    const blockedServer = await request(server, '/server.js');
    assert.equal(blockedServer.status, 404);

    const blockedPkg = await request(server, '/package.json');
    assert.equal(blockedPkg.status, 404);

    const blockedPost = await request(server, '/', 'POST');
    assert.equal(blockedPost.status, 405);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
