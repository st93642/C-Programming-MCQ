import path from 'node:path';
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
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).type('text/plain').send('Method Not Allowed');
      return;
    }

    if (!isAllowedPath(req.path)) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }

    if (req.path === '/LICENSE') {
      res.type('text/plain; charset=utf-8');
    }

    next();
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
