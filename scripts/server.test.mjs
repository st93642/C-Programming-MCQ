import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import zlib from 'node:zlib';
import { createApp, encodingQuality, isAllowedPath, resolveBindHost, resolveBindPort } from '../server.js';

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
          const body = method !== 'HEAD' && res.headers['content-encoding'] === 'gzip'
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

    assert.match(home.body, /href="assets\/theme\.css\?v=[a-z0-9]+"/);

    const css = await request(server, '/assets/theme.css');
    assert.equal(css.status, 200);
    assert.equal(css.headers['cache-control'], 'no-cache');

    const threeMod = await request(server, '/vendor/three/build/three.module.js');
    assert.equal(threeMod.status, 200);
    assert.equal(threeMod.headers['cache-control'], 'public, max-age=3600');

    const orbitMod = await request(server, '/vendor/three/examples/jsm/controls/OrbitControls.js');
    assert.equal(orbitMod.status, 200);

    const license = await request(server, '/LICENSE');
    assert.equal(license.status, 200);
    assert.match(license.headers['content-type'] || '', /text\/plain/);

    const favicon = await request(server, '/favicon.ico');
    assert.equal(favicon.status, 200);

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

test('encoding negotiation respects explicit qualities, wildcards, HEAD and ranges', async () => {
  assert.equal(encodingQuality('gzip;q=0, *;q=1').gzip, 0);
  assert.equal(encodingQuality('*;q=0, GZIP;q=0.5').gzip, 0.5);
  assert.equal(encodingQuality('gzip;q=invalid').gzip, 0);
  const server = await new Promise(resolve => {
    const s = createApp().listen(0, '127.0.0.1', () => resolve(s));
  });
  try {
    for (const path of ['/assets/theme.css', '/vendor/three/build/three.module.js',
      '/vendor/three/examples/jsm/controls/OrbitControls.js']) {
      const plain = await request(server, path, 'GET', { 'Accept-Encoding': 'gzip;q=0' });
      assert.equal(plain.status, 200);
      assert.equal(plain.headers['content-encoding'], undefined);
      assert.match(plain.headers.vary || '', /Accept-Encoding/i);
      const compressed = await request(server, path, 'GET', { 'Accept-Encoding': 'gzip' });
      assert.equal(compressed.headers['content-encoding'], 'gzip');
      assert.equal(compressed.body, plain.body);
      const head = await request(server, path, 'HEAD', { 'Accept-Encoding': 'gzip' });
      assert.equal(head.status, 200);
      assert.equal(head.headers['content-encoding'], 'gzip');
      assert.equal(head.body, '');
      const range = await request(server, path, 'GET', { 'Accept-Encoding': 'gzip', Range: 'bytes=0-31' });
      assert.equal(range.status, 206);
      assert.equal(range.body, plain.body.slice(0, 32));
      assert.equal(range.headers['content-encoding'], undefined);
      const denied = await request(server, path, 'GET', { 'Accept-Encoding': 'gzip;q=0, identity;q=0' });
      assert.equal(denied.status, 406);
      const identity = await request(server, path, 'GET', { 'Accept-Encoding': 'gzip;q=0.2, identity;q=0.8' });
      assert.equal(identity.headers['content-encoding'], undefined);
    }
    const missing = await request(server, '/assets/missing-file.css', 'GET', { 'Accept-Encoding': 'gzip' });
    assert.equal(missing.status, 404);
    assert.equal(missing.headers['content-encoding'], undefined);
    const small = await request(server, '/assets/favicon.svg', 'GET', { 'Accept-Encoding': 'gzip, identity;q=0' });
    assert.equal(small.status, 200);
    assert.equal(small.headers['content-encoding'], 'gzip');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('server bind config defaults to 0.0.0.0:3000 for containers and respects HOST/PORT overrides', () => {
  assert.equal(resolveBindHost({}), '0.0.0.0');
  assert.equal(resolveBindHost({ HOST: '127.0.0.1' }), '127.0.0.1');
  assert.equal(resolveBindPort({}), 3000);
  assert.equal(resolveBindPort({ PORT: '8080' }), 8080);
  assert.equal(resolveBindPort({ PORT: 'invalid' }), 3000);
});

test('ETag revalidation works for versioned and gzipped responses', async () => {
  const server = await new Promise(resolve => {
    const s = createApp().listen(0, '127.0.0.1', () => resolve(s));
  });
  try {
    for (const path of ['/index.html', '/assets/theme.css', '/assets/labs3d/boot3d.mjs']) {
      for (const encoding of ['identity', 'gzip']) {
        const first = await request(server, path, 'GET', { 'Accept-Encoding': encoding });
        assert.ok(first.headers.etag, path + ' ' + encoding);
        const again = await request(server, path, 'GET', {
          'Accept-Encoding': encoding, 'If-None-Match': first.headers.etag
        });
        assert.equal(again.status, 304);
        assert.equal(again.rawLength, 0);
        const stale = await request(server, path, 'GET', {
          'Accept-Encoding': encoding, 'If-None-Match': 'W/"stale"'
        });
        assert.equal(stale.status, 200);
      }
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
