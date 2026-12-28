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
    if (req.method !== 'GET' || req.headers.range) {
      next();
      return;
    }
    const accept = String(req.headers['accept-encoding'] || '');
    if (!/\bgzip\b/i.test(accept)) {
      next();
      return;
    }
    const filePath = resolveAllowedDiskPath(req.path);
    if (!filePath) {
      next();
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = COMPRESSIBLE_TYPES.get(ext);
    if (!contentType) {
      next();
      return;
    }
    fs.stat(filePath, (statErr, stat) => {
      if (statErr || !stat.isFile() || stat.size < 1024) {
        next();
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      const stream = fs.createReadStream(filePath);
      const gzip = zlib.createGzip({ level: 6 });
      stream.on('error', () => {
        if (!res.headersSent) next();
      });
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

const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Static study compendium listening on http://${host}:${port}`);
  });
}
