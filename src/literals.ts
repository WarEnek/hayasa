import type { ParseOptions } from '../lib/core.js';

const perlList = /q[wrq]?\s*(?:\([^()]*\)|\[[^\]]*\]|\{[^}]*\}|<[^>]*>|\/[^/]*\/)/y;
const pythonQuote = /(?:[bruf]|br|rb|fr|rf)?("""|'''|"|')/iy;
const triple = /"""|'''/y;
const rubyStart = /(?:^|[=~(:,!;[?]|\b(?:if|unless|when|return|match|sub|gsub|split|scan))\s*$/;
const rubyPattern = /\/(?:\\[^\r\n]|\[(?:\\[^\r\n]|[^\]\\\r\n])*\]|[^/\\[\r\n])+\/[imxounes]*/y;
const sqlIdentifier = /\x60(?:[^\x60]|\x60\x60)*\x60/y;
const character = /#\\(?:[a-zA-Z]+|.)/uy;
const transpose = /[\w)\]}.]/;
const pythonInitial = /[bruf'"]/i;
const iri = /<[^<>"{}|^\x60\\\s]*>/y;
const nimPrefix = /[\p{L}\p{N}_]/u;
const nimRaw = /[rR]"/y;

export function literalRules(id: string): ParseOptions {
  switch (id) {
    case 'perl':
      return { onLiteral: perlLiteral };
    case 'sql':
      return { onLiteral: sqlLiteral };
    case 'python':
      return { onLiteral: pythonString };
    case 'turtle':
      return { onLiteral: (c, i, s) => (c === '<' ? matchLength(iri, i, s) : 0) };
    case 'nim':
      return { onLiteral: nimString };
    case 'emacs-lisp':
      return { onLiteral: emacsLiteral };
    case 'nix':
      return { onLiteral: nixLiteral };
    case 'kdl':
      return { onLiteral: kdlLiteral };
    case 'coffee':
      return { onLiteral: tripleString };
    case 'ruby':
      return { onLiteral: rubyLiteral };
    case 'scheme':
    case 'common-lisp':
      return { onLiteral: (c, i, s) => (c === '#' ? matchLength(character, i, s) : 0) };
    case 'matlab':
      return { onLiteral: (c, i, s) => (c === "'" && i > 0 && transpose.test(s[i - 1]) ? 0 : quotedText(c, i, s)) };
    case 'apl':
      return { onLiteral: quotedText };
    default:
      return {};
  }
}

const elispChar = /\?(?:\\(?:[CMSAHs]-)*(?:\\.|.)|[^\s])/uy;
function emacsLiteral(c: string, i: number, s: string) {
  if (c === '?') {
    return matchLength(elispChar, i, s);
  }
  return c === '"' ? stringEnd(s, i + 1, c, 'multi') - i : 0;
}
const perlReplace = /s(?:\/(?:[^/\\\n]|\\.)*\/(?:[^/\\\n]|\\.)*\/|!(?:[^!\\\n]|\\.)*!(?:[^!\\\n]|\\.)*!)[a-z]*/iy;
const perlMatch = /(?:m?\/(?:[^/\\\n]|\\.)+\/|m!(?:[^!\\\n]|\\.)+!)[a-z]*/iy;
const patternOperator = /(?:[=!]~|\b(?:grep|map)\s*\{)\s*$/;
function perlLiteral(c: string, i: number, s: string) {
  if (c === 'q') {
    return matchLength(perlList, i, s);
  }
  if (c !== 's' && c !== 'm' && c !== '/') {
    return 0;
  }
  if (!patternOperator.test(s.slice(Math.max(0, i - 48), i))) {
    return 0;
  }
  return matchLength(c === 's' ? perlReplace : perlMatch, i, s);
}

// The generic SQL grammar uses doubled quotes. A backslash does not end the delimiter search.
export function sqlLiteral(c: string, i: number, s: string) {
  if (c === '\x60') {
    return matchLength(sqlIdentifier, i, s);
  }
  if (c !== "'") {
    return 0;
  }
  let cursor = i + 1;
  while (cursor < s.length) {
    const end = s.indexOf("'", cursor);
    if (end < 0) {
      break;
    }
    if (s[end + 1] !== "'") {
      return end + 1 - i;
    }
    cursor = end + 2;
  }
  return s.length - i;
}
function matchLength(pattern: RegExp, i: number, s: string) {
  pattern.lastIndex = i;
  return pattern.test(s) ? pattern.lastIndex - i : 0;
}

export function pythonString(c: string, i: number, s: string) {
  if (!pythonInitial.test(c)) {
    return 0;
  }
  pythonQuote.lastIndex = i;
  const match = pythonQuote.exec(s);
  if (!match) {
    return 0;
  }
  return stringEnd(s, pythonQuote.lastIndex, match[1]) - i;
}

function nixLiteral(c: string, i: number, s: string) {
  if (c !== "'" || s[i + 1] !== "'") {
    return 0;
  }
  let cursor = i + 2;
  while (cursor < s.length) {
    const end = s.indexOf("''", cursor);
    if (end < 0) {
      break;
    }
    if (!nixEscape.has(s[end + 2])) {
      return end + 2 - i;
    }
    cursor = end + 3;
  }
  return s.length - i;
}
const nixEscape = new Set(["'", '$', '\\']);
const kdlRaw = /(#+)("{3}|")/y;
function kdlLiteral(c: string, i: number, s: string) {
  if (c !== '#') {
    return c === '"' ? tripleString(c, i, s) : 0;
  }
  if (i > 0 && s[i - 1] === '#') {
    return 0;
  }
  kdlRaw.lastIndex = i;
  const match = kdlRaw.exec(s);
  if (!match) {
    return 0;
  }
  const close = match[2] + match[1];
  const end = s.indexOf(close, kdlRaw.lastIndex);
  return (end === -1 ? s.length : end + close.length) - i;
}
function tripleString(c: string, i: number, s: string) {
  if (c !== '"' && c !== "'") {
    return 0;
  }
  if (!matchLength(triple, i, s)) {
    return 0;
  }
  return stringEnd(s, i + 3, c.repeat(3)) - i;
}
function stringEnd(s: string, start: number, delimiter: string, mode: 'single' | 'multi' = 'single') {
  for (let j = start; j < s.length; j++) {
    if (s[j] === '\\') {
      j++;
    } else if (mode === 'single' && s[j] === '\n' && delimiter.length === 1) {
      return j;
    } else if (s[j] === delimiter[0] && s.startsWith(delimiter, j)) {
      return j + delimiter.length;
    }
  }
  return s.length;
}

function nimString(c: string, i: number, s: string) {
  if (c === '"' && s.startsWith('"""', i)) {
    const end = s.indexOf('"""', i + 3);
    return end < 0 ? s.length - i : end + 3 - i;
  }
  // A generalized raw literal (fmt"...") treats backslashes literally.
  if (c === '"' && i > 0 && nimPrefix.test(s[i - 1])) {
    return doubledQuoteEnd(s, i + 1, c) - i;
  }
  if ((c === 'r' || c === 'R') && matchLength(nimRaw, i, s) && !s.startsWith('"""', i + 1)) {
    return doubledQuoteEnd(s, i + 2, '"') - i;
  }
  return 0;
}

function quotedText(c: string, i: number, s: string) {
  if (c !== "'" && c !== '"') {
    return 0;
  }

  return doubledQuoteEnd(s, i + 1, c) - i;
}

function doubledQuoteEnd(s: string, start: number, c: string) {
  for (let j = start; j < s.length; j++) {
    if (s[j] === '\n') {
      return j;
    }
    if (s[j] !== c) {
      continue;
    }
    if (s[j + 1] !== c) {
      return j + 1;
    }
    j++;
  }
  return s.length;
}
const percentLiteral = /%[wWiIqQrxs]([({[<])/y;
const pairs = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
]);
const heredoc = /<<([-~]?)(['"]?)([A-Za-z_]\w*)\2[ \t]*\r?\n/y;
function rubyLiteral(c: string, i: number, s: string) {
  if (c === '%') {
    return rubyPercent(s, i);
  }
  if (c === '<' && s[i + 1] === '<') {
    return rubyHeredoc(s, i);
  }
  return rubyRegex(c, i, s);
}
function rubyPercent(text: string, start: number) {
  percentLiteral.lastIndex = start;
  const match = percentLiteral.exec(text);
  if (!match) {
    return 0;
  }
  const open = match[1];
  const close = pairs.get(open);
  let depth = 1;
  for (let i = percentLiteral.lastIndex; i < text.length; i++) {
    if (text[i] === '\\') {
      i++;
    } else if (text[i] === open) {
      depth++;
    } else if (text[i] === close && --depth === 0) {
      return i + 1 - start;
    }
  }
  return text.length - start;
}
function rubyHeredoc(text: string, start: number) {
  heredoc.lastIndex = start;
  const match = heredoc.exec(text);
  if (!match) {
    return 0;
  }
  let cursor = heredoc.lastIndex;
  while (cursor < text.length) {
    const next = text.indexOf('\n', cursor);
    const end = next < 0 ? text.length : next;
    const line = text.slice(cursor, text[end - 1] === '\r' ? end - 1 : end);
    if ((match[1] ? line.trimStart() : line) === match[3]) {
      return end - start;
    }
    cursor = end + 1;
  }
  return text.length - start;
}
function rubyRegex(c: string, i: number, s: string) {
  if (c !== '/' || !rubyStart.test(s.slice(Math.max(0, i - 60), i))) {
    return 0;
  }
  return matchLength(rubyPattern, i, s);
}
