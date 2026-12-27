import crypto from 'node:crypto';

export const sha256 = text => crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
export function decodeHtml(text) {
  return text.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\r\n/g, '\n').trim();
}

export function htmlBlocks(html, tag) {
  const blocks = [];
  const pattern = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'gi');
  for (const match of html.matchAll(pattern)) {
    const before = html.slice(0, match.index);
    const id = [...before.matchAll(/data-question-id="([^"]+)"/g)].at(-1)?.[1];
    blocks.push({ text: decodeHtml(match[1]), line: before.split('\n').length, id });
  }
  return blocks;
}

export function cppFragment(question) {
  const additional = !/\boutput\b/i.test(question) && /\bcout\s*<</.test(question);
  if (!/\boutput\b/i.test(question) && !additional) return null;
  const match = (additional && (question.match(/```(?:cpp|c\+\+|c)?\s*([\s\S]*?)```/i) ||
    question.match(/`([^`]*\b(?:cout|for)\b[^`]*)`\s*$/i))) ||
    question.match(/^[\s\S]*?\boutput\b[^:]*:\s*([\s\S]+)$/i) ||
    question.match(/^[^\n]*\boutput\b[^\n]*\n([\s\S]+)$/i);
  if (!match) return null;
  return match[1].trim().replace(/^```(?:cpp|c\+\+|c)?\s*|\s*```$/gi, '')
    .replace(/^`([\s\S]*?)`\??(?:\s*\(size\))?$/i, '$1')
    .replace(/\s+in C\+\+\??\s*$/i, '');
}

export function wrapCpp(fragment, extra = '') {
  const includes = fragment.match(/^\s*#include[^\n]*$/gm) || [];
  const permitted = /^\s*#include\s*<(?:iostream|stdio\.h|cstdio|vector|string|cstring|cmath|algorithm|memory|iomanip|cstdlib|cstdint|limits|numeric|utility|array|map|set|stack|queue|list|type_traits|sstream)>\s*$/gm;
  const rest = fragment.replace(permitted, '').replace(/^\s*#(?:define\s+[A-Za-z_]\w*(?:\([A-Za-z_, ]*\))?[A-Za-z0-9_ ()*+><=?:-]*|ifdef\s+[A-Za-z_]\w*|endif)\s*$/gm, '');
  if (/#/.test(rest)) return null;
  const body = includes.length ? fragment.replace(/^\s*#include[^\n]*$/gm, '').trim() : fragment;
  if (/\b(?:int|auto)\s+main\s*\(/.test(body)) return { code: body, context: 'Complete program' };
  let declarations = '', statements = body;
  const startsDeclaration = /^\s*(?:template\b|(?:struct|class|enum|namespace)\b|(?:constexpr\s+)?(?:void|int|double|float|bool|auto)\s+\w+\s*\([^)]*\)\s*\{)/.test(body);
  if (body.includes('}') && startsDeclaration) {
    const close = body.lastIndexOf('}');
    const end = close + (body[close + 1] === ';' ? 2 : 1);
    declarations = body.slice(0, end);
    statements = body.slice(end).trim();
    const definition = statements.match(/^((?:int|long|double|bool)\s+\w+::\w+\s*=\s*[^;]+;)\s*/);
    if (definition) {
      declarations += '\n' + definition[1];
      statements = statements.slice(definition[0].length);
    }
  }
  return { code: declarations + '\nint main() {\n' + extra + '\n' + statements + '\n}\n',
    context: 'Declaration prefix placed before main when recognized. Supplied inside main: ' + (extra || 'none') };
}
