#!/usr/bin/env node
// Repository validator for C-Programming-MCQ (Node 22, zero dependencies).
// Runs static structural, syntax, data integrity, escaping, typography, and link checks.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { DSA_QUIZ_BANK } from '../assets/dsa-quiz-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Build needles dynamically so this script itself never contains them.
const EM_DASH_CHAR = String.fromCharCode(0x2014);
const EM_DASH_ENTITY_RE = new RegExp('&' + 'mdash;', 'gi');

const EXPECTED_COUNTS = {
  'cpp-questions.html': 1095,
  'computer-systems-structure-quiz.html': 210,
};

const ALL_SITE_PAGES = [
  'index.html',
  'cpp-questions.html',
  'computer-systems-structure-quiz.html',
  'exam_answers_all_questions.html',
  'soc_analyst_guide.html',
  'dsa.html',
  'labs.html',
];

const EXPECTED_NAV_HREFS = [
  'index.html',
  'cpp-questions.html',
  'computer-systems-structure-quiz.html',
  'exam_answers_all_questions.html',
  'soc_analyst_guide.html',
  'dsa.html',
  'labs.html',
];

export function normalizeLineEndings(text) {
  return String(text ?? '').replace(/\r\n?/g, '\n');
}

export function computeImportMapHash(content) {
  const normalized = normalizeLineEndings(content);
  const digest = crypto.createHash('sha256').update(normalized, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}

export function buildExpectedCsp(parsed) {
  const importMapHashes = [];
  for (const sc of parsed.scripts) {
    if (!sc.attrs.has('src') && (sc.attrs.get('type') || '').trim().toLowerCase() === 'importmap') {
      importMapHashes.push(computeImportMapHash(sc.content));
    }
  }
  const scriptSrc = importMapHashes.length
    ? `'self' ${importMapHashes.join(' ')}`
    : "'self'";
  return `default-src 'none'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'`;
}

const EXPECTED_LAB_IDS = ['pointers', 'bits', 'gates', 'trace'];
const EXPECTED_LAB_ASSETS = [
  'assets/theme.css',
  'assets/labs.css',
  'assets/theme.js',
  'assets/labs.js',
  'assets/lab-pointers.js',
  'assets/lab-bits.js',
  'assets/lab-gates.js',
  'assets/lab-trace.js',
];

const BINARY_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.pdf', '.zip', '.gz', '.tar', '.7z',
  '.mp3', '.mp4', '.webm', '.wav', '.ogg',
]);

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const HTML_ELEMENTS = new Set([
  'a', 'abbr', 'address', 'area', 'article', 'aside', 'audio',
  'b', 'base', 'bdi', 'bdo', 'blockquote', 'body', 'br', 'button',
  'canvas', 'caption', 'cite', 'code', 'col', 'colgroup',
  'data', 'datalist', 'dd', 'del', 'details', 'dfn', 'dialog', 'div', 'dl', 'dt',
  'em', 'embed',
  'fieldset', 'figcaption', 'figure', 'footer', 'form',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'hr', 'html',
  'i', 'iframe', 'img', 'input', 'ins',
  'kbd',
  'label', 'legend', 'li', 'link',
  'main', 'map', 'mark', 'math', 'menu', 'meta', 'meter',
  'nav', 'noscript',
  'object', 'ol', 'optgroup', 'option', 'output',
  'p', 'param', 'picture', 'pre', 'progress',
  'q',
  'rp', 'rt', 'ruby',
  's', 'samp', 'script', 'search', 'section', 'select', 'slot', 'small', 'source',
  'span', 'strong', 'style', 'sub', 'summary', 'sup', 'svg',
  'table', 'tbody', 'td', 'template', 'textarea', 'tfoot', 'th', 'thead', 'time', 'title', 'tr', 'track',
  'u', 'ul',
  'var', 'video',
  'wbr',
]);

const SVG_ELEMENTS = new Set([
  'a', 'animate', 'animatemotion', 'animatetransform',
  'circle', 'clippath',
  'defs', 'desc', 'discard',
  'ellipse',
  'feblend', 'fecolormatrix', 'fecomponenttransfer', 'fecomposite', 'feconvolvematrix',
  'fediffuselighting', 'fedisplacementmap', 'fedistantlight', 'fedropshadow',
  'feflood', 'fefunca', 'fefuncb', 'fefuncg', 'fefuncr', 'fegaussianblur',
  'feimage', 'femerge', 'femergenode', 'femorphology', 'feoffset', 'fepointlight',
  'fespecularlighting', 'fespotlight', 'fetile', 'feturbulence', 'filter', 'foreignobject',
  'g',
  'image',
  'line', 'lineargradient',
  'marker', 'mask', 'metadata', 'mpath',
  'path', 'pattern', 'polygon', 'polyline',
  'radialgradient', 'rect',
  'script', 'set', 'stop', 'style', 'svg', 'switch', 'symbol',
  'text', 'textpath', 'title', 'tspan',
  'use',
  'view',
]);

const errors = [];
const stats = {
  htmlFiles: 0,
  jsFiles: 0,
  inlineScripts: 0,
  jsonScripts: 0,
  textFilesScanned: 0,
  linksChecked: 0,
};

function addError(check, file, message, line) {
  errors.push({ check, file, message, line: line ?? null });
}

function toRel(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function walkFiles(dir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.aistudio' || entry.name === '.playwright-cli') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) starts.push(i + 1);
  }
  return starts;
}

function offsetToLine(lineStarts, offset) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= offset) lo = mid + 1;
    else hi = mid - 1;
  }
  return hi + 1;
}

function decodeHtmlAttr(val) {
  return val
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function parseAttributes(raw) {
  const attrs = new Map();
  let i = 0;
  const n = raw.length;
  while (i < n) {
    while (i < n && /\s/.test(raw[i])) i++;
    if (i >= n || raw[i] === '/') break;
    const nameStart = i;
    while (i < n && !/[\s=/>]/.test(raw[i])) i++;
    const name = raw.slice(nameStart, i).toLowerCase();
    if (!name) {
      i++;
      continue;
    }
    while (i < n && /\s/.test(raw[i])) i++;
    let value = '';
    if (raw[i] === '=') {
      i++;
      while (i < n && /\s/.test(raw[i])) i++;
      if (raw[i] === '"' || raw[i] === "'") {
        const quote = raw[i++];
        const valStart = i;
        while (i < n && raw[i] !== quote) i++;
        value = decodeHtmlAttr(raw.slice(valStart, i));
        if (raw[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < n && !/[\s>]/.test(raw[i])) i++;
        value = decodeHtmlAttr(raw.slice(valStart, i));
      }
    }
    if (!attrs.has(name)) attrs.set(name, value);
  }
  return attrs;
}

function findTagEnd(html, startIndex) {
  let i = startIndex;
  const n = html.length;
  let quote = '';
  while (i < n) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
    i++;
  }
  return -1;
}

/**
 * Lightweight HTML parser that skips comments and reads raw-text elements
 * (script, style) and RCDATA elements (title, textarea) without misinterpreting
 * `<` operators inside JS/CSS/code text.
 */
function parseHtml(html) {
  const lineStarts = buildLineStarts(html);
  const events = [];
  const scripts = [];
  let hasDoctype = false;
  let doctypeValid = false;

  let i = 0;
  const n = html.length;

  // Allow optional BOM and leading whitespace/comments before doctype.
  let lead = 0;
  if (html.charCodeAt(0) === 0xfeff) lead = 1;
  while (lead < n) {
    if (/\s/.test(html[lead])) {
      lead++;
    } else if (html.startsWith('<!--', lead)) {
      const end = html.indexOf('-->', lead + 4);
      lead = end === -1 ? n : end + 3;
    } else {
      break;
    }
  }
  if (html.slice(lead, lead + 9).toLowerCase() === '<!doctype') {
    hasDoctype = true;
    const end = html.indexOf('>', lead);
    if (end !== -1) {
      const inner = html.slice(lead + 9, end).trim().toLowerCase();
      doctypeValid = inner === 'html';
    }
  }

  let svgDepth = 0;
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) break;

    // HTML comment
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }

    // Doctype or declaration
    if (html[lt + 1] === '!') {
      const end = html.indexOf('>', lt + 2);
      i = end === -1 ? n : end + 1;
      continue;
    }

    // Closing tag
    if (html[lt + 1] === '/') {
      const nameMatch = html.slice(lt + 2).match(/^([A-Za-z][A-Za-z0-9._:/+-]*)/);
      if (nameMatch) {
        const gt = html.indexOf('>', lt + 2 + nameMatch[1].length);
        const tag = nameMatch[1].toLowerCase();
        const line = offsetToLine(lineStarts, lt);
        events.push({ kind: 'close', tag, rawName: nameMatch[1], line, inSvg: svgDepth > 0 });
        if (tag === 'svg' && svgDepth > 0) svgDepth--;
        i = gt === -1 ? n : gt + 1;
        continue;
      }
      i = lt + 2;
      continue;
    }

    // Opening tag (also match pseudo-tags containing '.', '/', '+', ':')
    const openMatch = html.slice(lt + 1).match(/^([A-Za-z][A-Za-z0-9._:/+-]*)/);
    if (!openMatch) {
      i = lt + 1;
      continue;
    }

    const rawName = openMatch[1];
    const tag = rawName.toLowerCase();
    const afterName = lt + 1 + rawName.length;
    const nextCh = html[afterName];
    // Must be followed by whitespace, '>', or '/' to be a tag-like token
    if (nextCh !== undefined && !/[\s/>]/.test(nextCh)) {
      i = lt + 1;
      continue;
    }

    const gt = findTagEnd(html, afterName);
    if (gt === -1) break;

    const attrRaw = html.slice(afterName, gt);
    const trimmedAttr = attrRaw.trimEnd();
    const selfClosing = trimmedAttr.endsWith('/');
    const attrs = parseAttributes(selfClosing ? trimmedAttr.slice(0, -1) : attrRaw);
    const line = offsetToLine(lineStarts, lt);
    const inSvg = svgDepth > 0;

    // Handle raw-text / RCDATA elements outside SVG (SVG <title> can also be read up to </title>)
    if (!selfClosing && (tag === 'script' || tag === 'style' || tag === 'title' || tag === 'textarea')) {
      const closeRe = new RegExp(`</${tag}\\s*>`, 'ig');
      closeRe.lastIndex = gt + 1;
      const closeMatch = closeRe.exec(html);
      const contentStart = gt + 1;
      const contentEnd = closeMatch ? closeMatch.index : n;
      const content = html.slice(contentStart, contentEnd);
      const contentLine = offsetToLine(lineStarts, contentStart);

      events.push({ kind: 'open', tag, rawName, attrs, selfClosing: false, line, inSvg, content });
      if (tag === 'script') {
        scripts.push({
          attrs,
          content,
          startLine: line,
          contentLine,
          startOffset: contentStart,
          endOffset: closeMatch ? closeMatch.index + closeMatch[0].length : n,
        });
      }
      if (closeMatch) {
        events.push({ kind: 'close', tag, rawName: tag, line: offsetToLine(lineStarts, closeMatch.index), inSvg });
        i = closeMatch.index + closeMatch[0].length;
      } else {
        i = n;
      }
      continue;
    }

    events.push({ kind: 'open', tag, rawName, attrs, selfClosing, line, inSvg });

    if (tag === 'svg' && !selfClosing) {
      svgDepth++;
    }

    i = gt + 1;
  }

  return { hasDoctype, doctypeValid, events, scripts, lineStarts };
}

function fileExistsExactCase(absPath) {
  if (!fs.existsSync(absPath)) return false;
  const rel = path.relative(ROOT, absPath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  let cur = ROOT;
  const parts = rel.split(path.sep).filter(Boolean);
  for (const part of parts) {
    const entries = fs.readdirSync(cur);
    if (!entries.includes(part)) return false;
    cur = path.join(cur, part);
  }
  return true;
}

function canStartRegex(source, slashIndex) {
  let j = slashIndex - 1;
  while (j >= 0 && /\s/.test(source[j])) j--;
  if (j < 0) return true;
  const prev = source[j];
  if ('(,=:[!&|?{};+-*%^~<>'.includes(prev)) return true;
  if (/[A-Za-z0-9_$]/.test(prev)) {
    let k = j;
    while (k >= 0 && /[A-Za-z0-9_$]/.test(source[k])) k--;
    const word = source.slice(k + 1, j + 1);
    return new Set([
      'return', 'throw', 'case', 'typeof', 'instanceof', 'in', 'of', 'new', 'void', 'delete', 'else', 'do', 'yield', 'await',
    ]).has(word);
  }
  return false;
}

function extractBalanced(source, startIndex, openChar, closeChar) {
  if (source[startIndex] !== openChar) return null;
  let depth = 0;
  let inString = false;
  let quote = '';
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;
  let inRegex = false;
  let inRegexClass = false;

  for (let i = startIndex; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inRegex) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '[') {
        inRegexClass = true;
      } else if (ch === ']') {
        inRegexClass = false;
      } else if (ch === '/' && !inRegexClass) {
        inRegex = false;
      }
      continue;
    }
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quote) {
        inString = false;
        quote = '';
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '/' && canStartRegex(source, i)) {
      inRegex = true;
      inRegexClass = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inString = true;
      quote = ch;
      continue;
    }
    if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }
  return null;
}

/**
 * Extract a balanced bracketed literal `[...]` starting at the first `[` after `assignRegex`.
 */
function extractAssignedArrayLiteral(source, assignRegex) {
  const m = assignRegex.exec(source);
  if (!m) return null;
  let i = m.index + m[0].length;
  while (i < source.length && /\s/.test(source[i])) i++;
  const end = extractBalanced(source, i, '[', ']');
  return end === null ? null : source.slice(i, end + 1);
}

/**
 * Extract a balanced JS function declaration `function name(...) { ... }` by name.
 */
function extractFunctionSource(source, fnName) {
  const re = new RegExp(`\\bfunction\\s+${fnName}\\s*\\(`);
  const m = re.exec(source);
  if (!m) return null;
  const paramsStart = source.indexOf('(', m.index);
  const paramsEnd = extractBalanced(source, paramsStart, '(', ')');
  if (paramsEnd === null) return null;
  let i = paramsEnd + 1;
  while (i < source.length && /\s/.test(source[i])) i++;
  const bodyEnd = extractBalanced(source, i, '{', '}');
  return bodyEnd === null ? null : source.slice(m.index, bodyEnd + 1);
}

function parseArrayLiteralSafely(literal) {
  try {
    const parsed = JSON.parse(literal);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fall back to empty-context VM evaluation for JS array literals only.
  }
  const ctx = vm.createContext(Object.create(null));
  const result = vm.runInContext(`(${literal})`, ctx, { timeout: 1000 });
  if (!Array.isArray(result)) {
    throw new Error('Parsed literal is not an array');
  }
  return result;
}

function validateQuestionBank(relFile, label, items, expectedCount) {
  if (!Array.isArray(items)) {
    addError('data', relFile, `${label} is not an array`);
    return;
  }
  if (expectedCount !== null && items.length !== expectedCount) {
    addError('data', relFile, `${label} count is ${items.length}, expected ${expectedCount}`);
  }

  for (let i = 0; i < items.length; i++) {
    const q = items[i];
    const qRef = `${label}[${i}]`;
    if (!q || typeof q !== 'object' || Array.isArray(q)) {
      addError('data', relFile, `${qRef} is not an object`);
      continue;
    }
    if (typeof q.question !== 'string' || q.question.trim().length === 0) {
      addError('data', relFile, `${qRef} has empty or missing question text`);
    }

    const isShortAnswer =
      q.type === 'shortanswer' || !Array.isArray(q.options) || q.options.length === 0;

    if (isShortAnswer) {
      const accepted = [];
      if (q.correct !== undefined && q.correct !== null) {
        if (Array.isArray(q.correct)) {
          for (const v of q.correct) {
            if (String(v).trim()) accepted.push(String(v).trim());
          }
        } else if (String(q.correct).trim()) {
          accepted.push(String(q.correct).trim());
        }
      }
      if (Array.isArray(q.acceptedAnswers)) {
        for (const v of q.acceptedAnswers) {
          if (String(v).trim()) accepted.push(String(v).trim());
        }
      }
      if (accepted.length === 0) {
        addError('data', relFile, `${qRef} (short answer) has no non-empty accepted answer`);
      }
      continue;
    }

    // Multiple-choice / multi-select
    if (q.options.length < 2) {
      addError('data', relFile, `${qRef} has fewer than 2 options (${q.options.length})`);
    }
    const seen = new Set();
    for (let j = 0; j < q.options.length; j++) {
      const opt = q.options[j];
      if (typeof opt !== 'string' || opt.trim().length === 0) {
        addError('data', relFile, `${qRef}.options[${j}] is empty or not a string`);
        continue;
      }
      const norm = opt.trim();
      if (seen.has(norm)) {
        addError('data', relFile, `${qRef} has duplicate option "${norm}"`);
      } else {
        seen.add(norm);
      }
    }

    if (q.type === 'multiple') {
      if (!Array.isArray(q.correct) || q.correct.length === 0) {
        addError('data', relFile, `${qRef} (multiple) has invalid or empty correct array`);
      } else {
        const seenIdx = new Set();
        for (const idx of q.correct) {
          if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) {
            addError('data', relFile, `${qRef} (multiple) correct index ${JSON.stringify(idx)} out of range [0, ${q.options.length - 1}]`);
          } else if (seenIdx.has(idx)) {
            addError('data', relFile, `${qRef} (multiple) duplicate correct index ${idx}`);
          }
          seenIdx.add(idx);
        }
      }
    } else {
      if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) {
        addError('data', relFile, `${qRef} correct index ${JSON.stringify(q.correct)} out of range [0, ${q.options.length - 1}]`);
      }
    }
  }
}

function testEscapeFn(escapeFn, sourceLabel, formatOptionFn) {
  const vectors = [
    ['<stdio.h>', '&lt;stdio.h&gt;'],
    ['<iostream>', '&lt;iostream&gt;'],
    ['<fstream>', '&lt;fstream&gt;'],
    ['a < b && c > d', 'a &lt; b &amp;&amp; c &gt; d'],
    ['"quoted" & \'single\'', '&quot;quoted&quot; &amp; &#39;single&#39;'],
  ];
  for (const [input, expected] of vectors) {
    const actual = escapeFn(input);
    if (actual !== expected) {
      addError('escaping', sourceLabel, `escapeHtml(${JSON.stringify(input)}) returned ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
    }
  }
  if (typeof formatOptionFn === 'function') {
    for (const hdr of ['<stdio.h>', '<iostream>', '<fstream>']) {
      const rendered = formatOptionFn(hdr);
      const escaped = hdr.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (rendered.includes(hdr) || !rendered.includes(escaped)) {
        addError('escaping', sourceLabel, `formatOption(${JSON.stringify(hdr)}) failed to escape: ${JSON.stringify(rendered)}`);
      }
    }
  }
}

// Concatenated source of local classic <script src> files, so checks that used to
// scan inline page code keep working after scripts moved into assets/.
function externalClassicJs(absPath, parsed) {
  return parsed.scripts
    .filter((s) => s.attrs.get('src') && !/^(?:[a-z]+:)?\/\//i.test(s.attrs.get('src')) && (s.attrs.get('type') || '').toLowerCase() !== 'module')
    .map((s) => {
      const p = path.resolve(path.dirname(absPath), s.attrs.get('src'));
      return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    })
    .join('\n');
}
function checkEscaping(parsedPages) {
  // 1. Test assets/quiz-common.js escapeHtml + formatOptionText in isolated empty context
  const commonPath = path.join(ROOT, 'assets/quiz-common.js');
  const commonRel = 'assets/quiz-common.js';
  let mcqQuizApi = null;
  if (!fs.existsSync(commonPath)) {
    addError('escaping', commonRel, 'Missing assets/quiz-common.js');
  } else {
    const commonCode = fs.readFileSync(commonPath, 'utf8');
    try {
      const fakeWindow = {
        matchMedia: null,
        crypto: null,
        localStorage: null,
      };
      const ctx = vm.createContext({ window: fakeWindow, document: {} });
      vm.runInContext(commonCode, ctx, { filename: commonRel, timeout: 1000 });
      mcqQuizApi = fakeWindow.mcqQuiz;
      if (!mcqQuizApi || typeof mcqQuizApi.escapeHtml !== 'function') {
        addError('escaping', commonRel, 'window.mcqQuiz.escapeHtml is missing or not a function');
      } else {
        testEscapeFn(
          mcqQuizApi.escapeHtml,
          commonRel,
          typeof mcqQuizApi.formatOptionText === 'function' ? mcqQuizApi.formatOptionText : null,
        );
      }
    } catch (err) {
      addError('escaping', commonRel, `Failed to verify escapeHtml in isolated context: ${err.message}`);
    }
  }

  // 2. Verify cpp-questions.html loads quiz-common.js and applies escaping
  const cpp = parsedPages.get('cpp-questions.html');
  if (cpp) {
    const loadsCommon = cpp.parsed.scripts.some((s) => s.attrs.get('src') === 'assets/quiz-common.js');
    if (!loadsCommon) {
      addError('escaping', 'cpp-questions.html', 'Does not load assets/quiz-common.js');
    }
    const inlineCode = cpp.parsed.scripts
      .filter((s) => !s.attrs.has('src') && (s.attrs.get('type') || '').toLowerCase() !== 'application/json')
      .map((s) => s.content)
      .join('\n') + '\n' + cpp.extraJs;
    if (!/\b(?:Q|mcqQuiz)\.escapeHtml\s*\(/.test(inlineCode)) {
      addError('escaping', 'cpp-questions.html', 'Inline script does not apply Q.escapeHtml(...)');
    }
    if (!/\b(?:Q|mcqQuiz)\.formatOptionText\s*\(/.test(inlineCode)) {
      addError('escaping', 'cpp-questions.html', 'Inline script does not apply Q.formatOptionText(...)');
    }
    if (!/\b(?:Q|mcqQuiz)\.formatQuestionText\s*\(/.test(inlineCode)) {
      addError('escaping', 'cpp-questions.html', 'Inline script does not apply Q.formatQuestionText(...)');
    }
  }

  // 3. Verify computer-systems-structure-quiz.html defines, tests, and applies escapeHtml
  const cssq = parsedPages.get('computer-systems-structure-quiz.html');
  if (cssq) {
    const inlineCode = cssq.parsed.scripts
      .filter((s) => !s.attrs.has('src'))
      .map((s) => s.content)
      .join('\n') + '\n' + cssq.extraJs;
    const escSrc = extractFunctionSource(inlineCode, 'escapeHtml');
    if (!escSrc) {
      addError('escaping', 'computer-systems-structure-quiz.html', 'escapeHtml function not found in inline script');
    } else {
      try {
        const ctx = vm.createContext(Object.create(null));
        const escFn = vm.runInContext(`(${escSrc})`, ctx, { timeout: 1000 });
        testEscapeFn(escFn, 'computer-systems-structure-quiz.html');
      } catch (err) {
        addError('escaping', 'computer-systems-structure-quiz.html', `Failed to test escapeHtml: ${err.message}`);
      }
      const calls = (inlineCode.match(/\bescapeHtml\s*\(/g) || []).length;
      if (calls < 2) {
        addError('escaping', 'computer-systems-structure-quiz.html', 'escapeHtml is defined but rarely or never called');
      }
    }
  }

  return mcqQuizApi;
}

function checkRealOptionsEscaped(relFile, items, escapeFn, formatFn) {
  if (!Array.isArray(items) || typeof escapeFn !== 'function') return;
  const pseudoTagRe = /<([A-Za-z][A-Za-z0-9._:/+-]*)(?=[\s/>])/g;
  for (let i = 0; i < items.length; i++) {
    const opts = items[i]?.options;
    if (!Array.isArray(opts)) continue;
    for (let j = 0; j < opts.length; j++) {
      const opt = opts[j];
      if (typeof opt !== 'string' || !pseudoTagRe.test(opt)) continue;
      pseudoTagRe.lastIndex = 0;
      const escaped = escapeFn(opt);
      if (/<[A-Za-z]/.test(escaped)) {
        addError('escaping', relFile, `Option [${i}][${j}] still contains '<tag' after escapeHtml: ${opt}`);
      }
      if (typeof formatFn === 'function') {
        const formatted = formatFn(opt);
        let m;
        pseudoTagRe.lastIndex = 0;
        while ((m = pseudoTagRe.exec(formatted)) !== null) {
          const tag = m[1].toLowerCase();
          if (!HTML_ELEMENTS.has(tag)) {
            addError('escaping', relFile, `Option [${i}][${j}] produced unescaped pseudo-tag <${m[1]}> after formatting`);
          }
        }
      }
    }
  }
}

function main() {
  const allFiles = walkFiles(ROOT);
  const htmlFiles = allFiles.filter((f) => path.extname(f).toLowerCase() === '.html').sort();
  const assetJsFiles = allFiles
    .filter((f) => {
      const rel = toRel(f);
      return rel.startsWith('assets/') && rel.endsWith('.js');
    })
    .sort();

  const parsedPages = new Map();

  // ---- Checks 1 & 2 (HTML structure + inline scripts + pseudo-tags) ----
  for (const absPath of htmlFiles) {
    const rel = toRel(absPath);
    const html = fs.readFileSync(absPath, 'utf8');
    const parsed = parseHtml(html);
    stats.htmlFiles++;
    parsedPages.set(rel, { absPath, html, parsed, extraJs: externalClassicJs(absPath, parsed) });

    // Doctype
    if (!parsed.hasDoctype || !parsed.doctypeValid) {
      addError('html', rel, 'Missing or invalid <!DOCTYPE html>');
    }

    let htmlLang = null;
    let hasViewport = false;
    let hasDescription = false;
    let hasFavicon = false;
    let titleText = '';
    let mainCount = 0;
    let h1Count = 0;
    const ids = new Map();
    const anchors = new Set();
    const tagStack = [];

    for (const ev of parsed.events) {
      if (ev.kind === 'open') {
        const allowed = ev.inSvg ? SVG_ELEMENTS : HTML_ELEMENTS;
        if (!allowed.has(ev.tag)) {
          addError('escaping', rel, `Unknown/unescaped pseudo-tag <${ev.rawName}> in static markup`, ev.line);
        }

        if (ev.tag === 'html') htmlLang = ev.attrs.get('lang') ?? '';
        if (ev.tag === 'meta') {
          const name = (ev.attrs.get('name') || '').toLowerCase();
          const content = (ev.attrs.get('content') || '').trim();
          if (name === 'viewport' && content) hasViewport = true;
          if (name === 'description' && content) hasDescription = true;
        }
        if (ev.tag === 'link') {
          const relTokens = (ev.attrs.get('rel') || '').toLowerCase().split(/\s+/).filter(Boolean);
          const href = (ev.attrs.get('href') || '').trim();
          if (relTokens.includes('icon') && href) hasFavicon = true;
        }
        if (ev.tag === 'title' && !ev.inSvg && ev.content !== undefined) {
          titleText = ev.content.trim();
        }
        if (ev.tag === 'main') mainCount++;
        if (ev.tag === 'h1') h1Count++;

        const id = ev.attrs.get('id');
        if (id !== undefined && id !== '') {
          if (ids.has(id)) {
            addError('html', rel, `Duplicate id="${id}" (first seen on line ${ids.get(id)})`, ev.line);
          } else {
            ids.set(id, ev.line);
          }
          anchors.add(id);
        }
        if (ev.tag === 'a') {
          const nameAttr = ev.attrs.get('name');
          if (nameAttr) anchors.add(nameAttr);
        }

        // Tag balance tracking
        const isVoid = !ev.inSvg && VOID_ELEMENTS.has(ev.tag);
        const isSelfClosed = ev.selfClosing && (ev.inSvg || ev.tag === 'svg' || VOID_ELEMENTS.has(ev.tag));
        if (!isVoid && !isSelfClosed) {
          // Only push known tags to avoid cascading balance noise from pseudo-tags
          if (allowed.has(ev.tag)) {
            tagStack.push({ tag: ev.tag, line: ev.line, inSvg: ev.inSvg });
          }
        }
      } else if (ev.kind === 'close') {
        const allowed = ev.inSvg ? SVG_ELEMENTS : HTML_ELEMENTS;
        if (!allowed.has(ev.tag)) continue;
        if (VOID_ELEMENTS.has(ev.tag) && !ev.inSvg) continue;

        if (tagStack.length === 0) {
          addError('html', rel, `Unexpected closing tag </${ev.tag}>`, ev.line);
        } else if (tagStack[tagStack.length - 1].tag === ev.tag) {
          tagStack.pop();
        } else {
          // Check if tag exists higher up the stack
          let found = -1;
          for (let k = tagStack.length - 1; k >= 0; k--) {
            if (tagStack[k].tag === ev.tag) {
              found = k;
              break;
            }
          }
          if (found === -1) {
            addError('html', rel, `Stray closing tag </${ev.tag}> (no matching opening tag)`, ev.line);
          } else {
            while (tagStack.length - 1 > found) {
              const unclosed = tagStack.pop();
              addError('html', rel, `Unclosed <${unclosed.tag}> (closed by </${ev.tag}> at line ${ev.line})`, unclosed.line);
            }
            tagStack.pop();
          }
        }
      }
    }

    for (const unclosed of tagStack) {
      addError('html', rel, `Unclosed <${unclosed.tag}> at end of file`, unclosed.line);
    }

    if (!htmlLang || !htmlLang.trim()) addError('html', rel, 'Missing or empty <html lang="...">');
    if (!hasViewport) addError('html', rel, 'Missing <meta name="viewport" content="...">');
    if (!titleText) addError('html', rel, 'Missing or empty <title>');
    if (!hasDescription) addError('html', rel, 'Missing <meta name="description" content="...">');
    if (mainCount !== 1) addError('html', rel, `Expected exactly 1 <main>, found ${mainCount}`);
    if (h1Count !== 1) addError('html', rel, `Expected exactly 1 <h1>, found ${h1Count}`);
    if (!hasFavicon) addError('html', rel, 'Missing favicon <link rel="icon" href="...">');

    parsedPages.get(rel).anchors = anchors;

    // Inline script syntax checks
    parsed.scripts.forEach((sc, idx) => {
      if (sc.attrs.has('src')) return;
      const type = (sc.attrs.get('type') || '').trim().toLowerCase();
      if (type === 'application/json' || type === 'application/ld+json') {
        stats.jsonScripts++;
        try {
          JSON.parse(sc.content);
        } catch (err) {
          addError('js', rel, `Invalid JSON in <script type="${type}"> #${idx + 1}: ${err.message}`, sc.startLine);
        }
        return;
      }
      if (type === 'module') {
        addError('js', rel, `Inline module script #${idx + 1} is not a classic script`, sc.startLine);
        return;
      }
      if (type && type !== 'text/javascript' && type !== 'application/javascript') {
        return;
      }
      stats.inlineScripts++;
      try {
        new vm.Script(sc.content, {
          filename: `${rel}#script-${idx + 1}`,
          lineOffset: sc.contentLine - 1,
        });
      } catch (err) {
        addError('js', rel, `Syntax error in inline script #${idx + 1}: ${err.message}`, sc.startLine);
      }
    });
  }

  // ---- Check 2: assets/*.js syntax ----
  for (const absPath of assetJsFiles) {
    const rel = toRel(absPath);
    const code = fs.readFileSync(absPath, 'utf8');
    stats.jsFiles++;
    try {
      new vm.Script(code, { filename: rel });
    } catch (err) {
      addError('js', rel, `Syntax error: ${err.message}`);
    }
  }

  // ---- Check 3: Question bank integrity ----
  let cppQuestions = null;
  let cssQuestions = null;

  const cppPage = parsedPages.get('cpp-questions.html');
  if (!cppPage) {
    addError('data', 'cpp-questions.html', 'Missing cpp-questions.html');
  } else {
    const dataPath = path.join(ROOT, 'assets', 'cpp-quiz-data.js');
    if (!fs.existsSync(dataPath)) {
      addError('data', 'cpp-questions.html', 'Missing assets/cpp-quiz-data.js');
    } else if (!cppPage.parsed.scripts.some((s) => s.attrs.get('src') === 'assets/cpp-quiz-data.js')) {
      addError('data', 'cpp-questions.html', 'Page does not load assets/cpp-quiz-data.js');
    } else {
      try {
        const ctx = vm.createContext({ window: {} });
        vm.runInContext(fs.readFileSync(dataPath, 'utf8'), ctx, { timeout: 5000 });
        cppQuestions = JSON.parse(JSON.stringify(ctx.window.__CPP_QUIZ_DATA__));
        validateQuestionBank(
          'cpp-questions.html',
          'quizData',
          cppQuestions,
          EXPECTED_COUNTS['cpp-questions.html'],
        );
        const missingExp = [];
        for (let qi = 0; qi < cppQuestions.length; qi++) {
          const exp = cppQuestions[qi]?.explanation;
          if (typeof exp !== 'string' || exp.trim().length === 0) {
            missingExp.push(qi);
          }
        }
        if (missingExp.length > 0) {
          const sample = missingExp.slice(0, 10).join(', ');
          const suffix = missingExp.length > 10 ? ', ...' : '';
          addError(
            'data',
            'cpp-questions.html',
            `${missingExp.length} of ${cppQuestions.length} questions missing non-empty explanation (sample indices: ${sample}${suffix})`,
          );
        }
      } catch (err) {
        addError('data', 'cpp-questions.html', `Failed to load assets/cpp-quiz-data.js: ${err.message}`);
      }
    }
  }
  const cssPage = parsedPages.get('computer-systems-structure-quiz.html');
  if (!cssPage) {
    addError('data', 'computer-systems-structure-quiz.html', 'Missing computer-systems-structure-quiz.html');
  } else {
    const inlineJs = cssPage.parsed.scripts
      .filter((s) => !s.attrs.has('src'))
      .map((s) => s.content)
      .join('\n') + '\n' + cssPage.extraJs;
    const qLiteral = extractAssignedArrayLiteral(inlineJs, /\bconst\s+quizData\s*=/);
    if (!qLiteral) {
      addError('data', 'computer-systems-structure-quiz.html', 'Could not locate const quizData = [...]');
    } else {
      try {
        cssQuestions = parseArrayLiteralSafely(qLiteral);
        validateQuestionBank(
          'computer-systems-structure-quiz.html',
          'quizData',
          cssQuestions,
          EXPECTED_COUNTS['computer-systems-structure-quiz.html'],
        );
      } catch (err) {
        addError('data', 'computer-systems-structure-quiz.html', `Failed to parse quizData: ${err.message}`);
      }
    }

    const exLiteral = extractAssignedArrayLiteral(inlineJs, /\bconst\s+excludedQuestions\s*=/);
    if (!exLiteral) {
      addError('data', 'computer-systems-structure-quiz.html', 'Could not locate const excludedQuestions = [...]');
    } else {
      try {
        const excluded = parseArrayLiteralSafely(exLiteral);
        validateQuestionBank('computer-systems-structure-quiz.html', 'excludedQuestions', excluded, null);
      } catch (err) {
        addError('data', 'computer-systems-structure-quiz.html', `Failed to parse excludedQuestions: ${err.message}`);
      }
    }
  }

  // Check the home page's published counts against their owning content.
  const home = parsedPages.get('index.html');
  if (home && cppQuestions && cssQuestions) {
    const studio = fs.readFileSync(path.join(ROOT, 'assets/dsa-studio.mjs'), 'utf8');
    const chapterStart = studio.indexOf('const DSA_CHAPTERS =');
    const chapterEnd = studio.indexOf('const EMBED_LAB_META =', chapterStart);
    const chapters = chapterStart >= 0 && chapterEnd > chapterStart
      ? (studio.slice(chapterStart, chapterEnd).match(/id:\s*'ch-/g) || []).length : 0;
    const dsa = parsedPages.get('dsa.html')?.html || '';
    const labs = parsedPages.get('labs.html')?.html || '';
    const animations = new Set([...dsa.matchAll(/data-anim-tab="([^"]+)"/g)].map(m => m[1])).size;
    const labCount = new Set([...labs.matchAll(/data-lab="([^"]+)"/g)].map(m => m[1])).size;
    const labels = [
      `${chapters} chapters`, `${animations} animations`,
      `${DSA_QUIZ_BANK.length} Qs`, `${labCount} interactive labs`,
      `${cppQuestions.length.toLocaleString('en-US')} C/C++ quiz questions`,
      `${cssQuestions.length} computer systems questions`,
    ];
    for (const label of labels) {
      if (!home.html.includes(label)) addError('counts', 'index.html', `Missing current count label: ${label}`);
    }
  }

  // ---- Check 4: Escaping ----
  const mcqQuizApi = checkEscaping(parsedPages);
  if (mcqQuizApi && typeof mcqQuizApi.escapeHtml === 'function' && cppQuestions) {
    checkRealOptionsEscaped(
      'cpp-questions.html',
      cppQuestions,
      mcqQuizApi.escapeHtml,
      mcqQuizApi.formatOptionText,
    );
  }
  if (cssPage && cssQuestions) {
    const inlineJs = cssPage.parsed.scripts
      .filter((s) => !s.attrs.has('src'))
      .map((s) => s.content)
      .join('\n') + '\n' + cssPage.extraJs;
    const escSrc = extractFunctionSource(inlineJs, 'escapeHtml');
    if (escSrc) {
      try {
        const ctx = vm.createContext(Object.create(null));
        const escFn = vm.runInContext(`(${escSrc})`, ctx, { timeout: 1000 });
        checkRealOptionsEscaped('computer-systems-structure-quiz.html', cssQuestions, escFn, null);
      } catch {
        // Already reported in checkEscaping.
      }
    }
  }

  // ---- Check 5: Zero U+2014 and HTML em-dash entity in all text files ----
  for (const absPath of allFiles) {
    const ext = path.extname(absPath).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;
    const buf = fs.readFileSync(absPath);
    if (buf.includes(0)) continue; // skip binary files without known extension
    stats.textFilesScanned++;
    const text = buf.toString('utf8');
    const rel = toRel(absPath);
    const lines = text.split(/\r?\n/);
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const emIdx = line.indexOf(EM_DASH_CHAR);
      if (emIdx !== -1) {
        const count = line.split(EM_DASH_CHAR).length - 1;
        addError('emdash', rel, `Found ${count} U+2014 character(s) at col ${emIdx + 1}`, li + 1);
      }
      const entMatches = line.match(EM_DASH_ENTITY_RE);
      if (entMatches) {
        addError('emdash', rel, `Found ${entMatches.length} HTML em-dash entit(ies)`, li + 1);
      }
    }
  }

  // ---- Check 6: Internal links, scripts, stylesheets, and #anchors ----
  const SKIP_SCHEME_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
  for (const [rel, page] of parsedPages.entries()) {
    const dir = path.dirname(page.absPath);
    for (const ev of page.parsed.events) {
      if (ev.kind !== 'open') continue;
      let attrName = null;
      if (ev.tag === 'a' || ev.tag === 'link') attrName = 'href';
      else if (ev.tag === 'script' || ev.tag === 'img' || ev.tag === 'source' || ev.tag === 'iframe') attrName = 'src';
      if (!attrName) continue;

      const rawRef = ev.attrs.get(attrName);
      if (!rawRef) continue;
      const ref = rawRef.trim();
      if (!ref || SKIP_SCHEME_RE.test(ref)) continue;

      stats.linksChecked++;
      const hashPos = ref.indexOf('#');
      const beforeHash = hashPos === -1 ? ref : ref.slice(0, hashPos);
      const rawHash = hashPos === -1 ? '' : ref.slice(hashPos + 1);
      const filePart = beforeHash.split('?')[0];

      let decodedFile = filePart;
      let decodedHash = rawHash;
      try {
        if (filePart) decodedFile = decodeURIComponent(filePart);
        if (rawHash) decodedHash = decodeURIComponent(rawHash);
      } catch {
        addError('links', rel, `Malformed URL encoding in <${ev.tag} ${attrName}="${ref}">`, ev.line);
        continue;
      }

      if (!decodedFile) {
        if (decodedHash && !page.anchors.has(decodedHash)) {
          addError('links', rel, `Missing same-page anchor "#${decodedHash}"`, ev.line);
        }
        continue;
      }

      const targetAbs = decodedFile.startsWith('/')
        ? path.join(ROOT, decodedFile.slice(1))
        : path.resolve(dir, decodedFile);

      if (!fileExistsExactCase(targetAbs)) {
        addError('links', rel, `Broken local reference <${ev.tag} ${attrName}="${ref}">`, ev.line);
        continue;
      }

      if (decodedHash) {
        const targetRel = toRel(targetAbs);
        const targetPage = parsedPages.get(targetRel);
        if (targetPage && !targetPage.anchors.has(decodedHash)) {
          addError('links', rel, `Missing anchor "#${decodedHash}" in ${targetRel}`, ev.line);
        }
      }
    }
  }

  // ---- Check 7: CSP, favicon, and nav consistency across all 6 pages ----
  for (const pageName of ALL_SITE_PAGES) {
    const page = parsedPages.get(pageName);
    if (!page) {
      addError('consistency', pageName, `Expected site page ${pageName} is missing`);
      continue;
    }

    let cspFound = false;
    let faviconHref = null;
    let inPrimaryNav = false;
    let navDepth = 0;
    const navLinks = [];

    for (const ev of page.parsed.events) {
      if (ev.kind === 'open') {
        if (ev.tag === 'meta' && (ev.attrs.get('http-equiv') || '').toLowerCase() === 'content-security-policy') {
          cspFound = true;
          const actualCsp = (ev.attrs.get('content') || '').trim();
          const expectedCsp = buildExpectedCsp(page.parsed);
          if (actualCsp !== expectedCsp) {
            addError('consistency', pageName, `CSP mismatch: got "${actualCsp}", expected "${expectedCsp}"`, ev.line);
          }
        }
        if (ev.tag === 'link') {
          const relTokens = (ev.attrs.get('rel') || '').toLowerCase().split(/\s+/).filter(Boolean);
          if (relTokens.includes('icon')) {
            faviconHref = (ev.attrs.get('href') || '').trim();
          }
        }
        if (ev.tag === 'nav') {
          const cls = (ev.attrs.get('class') || '').split(/\s+/);
          if (cls.includes('site-nav')) {
            inPrimaryNav = true;
            navDepth = 1;
            continue;
          }
          if (inPrimaryNav) navDepth++;
        }
        if (inPrimaryNav && ev.tag === 'a') {
          navLinks.push({
            href: (ev.attrs.get('href') || '').trim(),
            current: ev.attrs.get('aria-current') || '',
            line: ev.line,
          });
        }
      } else if (ev.kind === 'close' && ev.tag === 'nav' && inPrimaryNav) {
        navDepth--;
        if (navDepth === 0) inPrimaryNav = false;
      }
    }

    if (!cspFound) {
      addError('consistency', pageName, 'Missing Content-Security-Policy meta tag');
    }
    if (faviconHref !== 'assets/favicon.svg') {
      addError('consistency', pageName, `Expected favicon href="assets/favicon.svg", found ${JSON.stringify(faviconHref)}`);
    }

    const actualHrefs = navLinks.map((l) => l.href);
    if (actualHrefs.join('|') !== EXPECTED_NAV_HREFS.join('|')) {
      addError('consistency', pageName, `Primary nav links [${actualHrefs.join(', ')}] do not match expected [${EXPECTED_NAV_HREFS.join(', ')}]`);
    } else {
      for (const link of navLinks) {
        const shouldBeCurrent = link.href === pageName;
        if (shouldBeCurrent && link.current !== 'page') {
          addError('consistency', pageName, `Nav link "${link.href}" should have aria-current="page"`, link.line);
        } else if (!shouldBeCurrent && link.current === 'page') {
          addError('consistency', pageName, `Nav link "${link.href}" should not have aria-current="page"`, link.line);
        }
      }
    }
  }

  // ---- Check 8: Interactive Labs page & assets ----
  const labsPage = parsedPages.get('labs.html');
  if (labsPage) {
    const loadedAssets = new Set();
    const tabIds = new Set();
    const panelIds = new Set();
    for (const ev of labsPage.parsed.events) {
      if (ev.kind !== 'open') continue;
      if (ev.tag === 'link' && (ev.attrs.get('rel') || '').toLowerCase().includes('stylesheet')) {
        loadedAssets.add((ev.attrs.get('href') || '').trim());
      }
      if (ev.tag === 'script' && ev.attrs.has('src')) {
        loadedAssets.add((ev.attrs.get('src') || '').trim());
      }
      if (ev.attrs.get('role') === 'tab' && ev.attrs.get('data-lab')) {
        tabIds.add(ev.attrs.get('data-lab'));
      }
      if (ev.attrs.get('role') === 'tabpanel' && ev.attrs.get('id')) {
        panelIds.add(ev.attrs.get('id'));
      }
    }
    for (const asset of EXPECTED_LAB_ASSETS) {
      if (!loadedAssets.has(asset)) {
        addError('labs', 'labs.html', `Missing required asset reference: ${asset}`);
      } else if (!fileExistsExactCase(path.join(ROOT, asset))) {
        addError('labs', 'labs.html', `Referenced asset does not exist on disk: ${asset}`);
      }
    }
    for (const id of EXPECTED_LAB_IDS) {
      if (!tabIds.has(id)) {
        addError('labs', 'labs.html', `Missing role="tab" for data-lab="${id}"`);
      }
      if (!panelIds.has(`panel-${id}`)) {
        addError('labs', 'labs.html', `Missing role="tabpanel" with id="panel-${id}"`);
      }
    }
  }

  // ---- Report ----
  console.log(
    `Validated ${stats.htmlFiles} HTML, ${stats.jsFiles} asset JS, ` +
    `${stats.inlineScripts} inline JS, ${stats.jsonScripts} JSON scripts, ` +
    `${stats.textFilesScanned} text files, ${stats.linksChecked} internal refs.`,
  );

  if (cppQuestions) console.log(`Question bank cpp-questions.html: ${cppQuestions.length} items`);
  if (cssQuestions) console.log(`Question bank computer-systems-structure-quiz.html: ${cssQuestions.length} items`);

  if (errors.length === 0) {
    console.log('PASS: all checks passed.');
    process.exit(0);
  }

  const byCheck = new Map();
  for (const e of errors) {
    if (!byCheck.has(e.check)) byCheck.set(e.check, []);
    byCheck.get(e.check).push(e);
  }

  console.log(`FAIL: ${errors.length} error(s).`);
  for (const [check, list] of byCheck.entries()) {
    console.log(`\n[${check}] (${list.length})`);
    for (const e of list) {
      const loc = e.line ? `${e.file}:${e.line}` : e.file;
      console.log(`  - ${loc}: ${e.message}`);
    }
  }
  process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
