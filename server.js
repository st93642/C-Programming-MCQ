import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = __dirname;

const PUBLIC_FILES = new Set([
  '/',
  '/index.html',
  '/cpp-questions.html',
  '/computer-systems-structure-quiz.html',
  '/exam_answers_all_questions.html',
  '/soc_analyst_guide.html',
  '/dsa.html',
  '/labs.html',
  '/LICENSE',
]);

const COMPRESSIBLE_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
]);

function resolveAllowedDiskPath(reqPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(reqPath);
  } catch {
    return null;
  }
  const normalized = path.posix.normalize(decoded);
  if (normalized === '/') return path.join(ROOT_DIR, 'index.html');
  if (normalized.startsWith('/vendor/three/build/')) {
    return path.join(ROOT_DIR, 'node_modules/three/build', normalized.slice('/vendor/three/build/'.length));
  }
  if (normalized.startsWith('/vendor/three/examples/jsm/')) {
    return path.join(ROOT_DIR, 'node_modules/three/examples/jsm', normalized.slice('/vendor/three/examples/jsm/'.length));
  }
  return path.join(ROOT_DIR, normalized.slice(1));
}

export function isAllowedPath(reqPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(reqPath);
  } catch {
    return false;
  }

  const normalized = path.posix.normalize(decoded);
  if (normalized.includes('..')) {
    return false;
  }

  if (PUBLIC_FILES.has(normalized)) {
    return true;
  }

  if (normalized.startsWith('/assets/')) {
    const segments = normalized.split('/').filter(Boolean);
    return segments.length >= 2 && !segments.some((seg) => seg.startsWith('.'));
  }

  if (
    normalized.startsWith('/vendor/three/build/') ||
    normalized.startsWith('/vendor/three/examples/jsm/')
  ) {
    const segments = normalized.split('/').filter(Boolean);
    return (
      segments.length >= 4 &&
      normalized.endsWith('.js') &&
      !segments.some((seg) => seg.startsWith('.'))
    );
  }

  return false;
}

// An explicit coding takes precedence over the wildcard, including q=0.
export function encodingQuality(header) {
  const values = new Map();
  for (const part of String(header || '').split(',')) {
    const [rawName, ...params] = part.trim().toLowerCase().split(';');
    const name = rawName.trim();
    if (!name) continue;
    let quality = 1;
    for (const param of params) {
      const match = /^\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)\s*$/.exec(param);
      if (!match) { quality = 0; break; }
      quality = Number(match[1]);
    }
    values.set(name, Math.max(values.get(name) ?? 0, quality));
  }
  return {
    gzip: values.get('gzip') ?? values.get('*') ?? 0,
    identity: values.get('identity') ?? (values.get('*') === 0 ? 0 : 1),
    identityExplicit: values.has('identity')
  };
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).type('text/plain').send('Method Not Allowed');
      return;
    }

    if (!isAllowedPath(req.path)) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }

    if (req.path.startsWith('/assets/') || req.path.startsWith('/vendor/')) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    } else {
      res.setHeader('Cache-Control', 'no-cache');
    }

    if (req.path === '/LICENSE') {
      res.type('text/plain; charset=utf-8');
    }

    next();
  });

  app.use((req, res, next) => {
    const filePath = resolveAllowedDiskPath(req.path);
    if (!filePath) {
      next();
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = COMPRESSIBLE_TYPES.get(ext);
    fs.stat(filePath, (statErr, stat) => {
      if (statErr || !stat.isFile()) {
        next();
        return;
      }
      res.vary('Accept-Encoding');
      const quality = encodingQuality(req.headers['accept-encoding']);
      const canGzip = !!contentType && (stat.size >= 1024 || quality.identity === 0);
      const useGzip = canGzip && quality.gzip > 0 &&
        (!quality.identityExplicit || quality.gzip >= quality.identity) &&
        (!req.headers.range || quality.identity === 0);
      if (!useGzip) {
        if (quality.identity === 0) {
          res.status(406).type('text/plain').send('No acceptable encoding');
          return;
        }
        next();
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Encoding', 'gzip');
      if (req.method === 'HEAD') { res.end(); return; }
      const stream = fs.createReadStream(filePath);
      const gzip = zlib.createGzip({ level: 6 });
      stream.on('error', () => {
        res.destroy();
      });
      gzip.on('error', () => res.destroy());
      stream.pipe(gzip).pipe(res);
    });
  });

  app.use(
    '/vendor/three/build',
    express.static(path.join(ROOT_DIR, 'node_modules/three/build'), {
      dotfiles: 'ignore',
      fallthrough: true,
    }),
  );

  app.use(
    '/vendor/three/examples/jsm',
    express.static(path.join(ROOT_DIR, 'node_modules/three/examples/jsm'), {
      dotfiles: 'ignore',
      fallthrough: true,
    }),
  );

  app.use(
    express.static(ROOT_DIR, {
      dotfiles: 'ignore',
      index: 'index.html',
      fallthrough: true,
    }),
  );

  app.use((_req, res) => {
    res.status(404).type('text/plain').send('Not Found');
  });

  return app;
}

export function resolveBindHost(env = process.env) {
  return env.HOST || '0.0.0.0';
}

export function resolveBindPort(env = process.env) {
  const parsed = Number(env.PORT);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535 ? parsed : 3000;
}

function isDirectEntry(argv1) {
  if (!argv1) return false;
  const resolved = path.resolve(argv1);
  if (import.meta.url === pathToFileURL(resolved).href) return true;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(resolved)).href;
  } catch {
    return false;
  }
}

if (isDirectEntry(process.argv[1])) {
  const port = resolveBindPort(process.env);
  const host = resolveBindHost(process.env);
  const app = createApp();
  const server = app.listen(port, host, () => {
    console.log(`Static study compendium listening on http://${host}:${port}`);
  });
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
    });
  }
}
