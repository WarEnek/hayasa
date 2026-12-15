import type { RowSource } from './rows.js';
import type { Part } from './parts.js';
import { cssValues, dimension, selector } from './parts.js';

// The fixed HTML renderer needs only the final paint of each fragment. Match
// the raw lexemes once and emit rows without the generic [kind, text] tuples.
// Keep CSS identifiers Unicode-aware. Numeric tails in the shared lexer use
// UTF-16 code units. A separate hyphen run avoids retrying long runs of '-'.
const cssLex =
  /\/\*(?:\/|[\s\S]*?(?:\*\/|$))|"(?:[^"\\]|\\[\s\S])*(?:"|\\?$)|'(?:[^'\\]|\\[\s\S])*(?:'|\\?$)|#(?:[\da-fA-F]{8}|[\da-fA-F]{6}|[\da-fA-F]{4}|[\da-fA-F]{3})(?![\w-])|\r?\n|[^\S\r\n]+|-*[\p{L}_$][\p{L}\p{N}_$]*(?:-+[\p{L}\p{N}_$]+)*|-+|\d(?:(?=[\0-\uffff])[\p{L}\p{N}_$])*(?:\.\d(?:(?=[\0-\uffff])[\p{L}\p{N}_$])*)?|(?=[\0-\uffff])\p{N}(?:(?=[\0-\uffff])[\p{L}\p{N}_$])*|\.+|[\s\S]/gu;

// Ignore nested selectors and delimiters in attribute selectors or functions.
function isDeclaration(words: string[], i: number) {
  while (words[i] !== '\r' && /^(?:\s|\/\*)/.test(words[i])) i++;
  if (words[i] !== ':') return false;
  let parentheses = 0,
    brackets = 0;
  while (++i < words.length) {
    const word = words[i];
    if (word === '(') parentheses++;
    if (word === ')') parentheses--;
    if (word === '[') brackets++;
    if (word === ']') brackets--;
    if (!parentheses && !brackets) {
      if (word === '{') return false;
      if (word === ';' || word === '}') break;
    }
  }
  return true;
}

export const cssRows: RowSource = (code, emit) => {
  const words = code.match(cssLex) ?? [];
  let parts: Part[] = [];
  function multiline(type: Part['type'], value: string) {
    const lines = value.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (i) {
        emit(parts);
        parts = [];
      }
      // Literal fragments are classified per line, even inside a multiline quote.
      const fragment = lines[i];
      const color = type === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(fragment);
      parts.push({ type: color ? 'class' : type, value: fragment });
    }
  }
  // The selector context resets on every source line. Declaration depth
  // and the preceding significant lexeme persist through comments and LF.
  let depth = 0,
    declarationStart = false,
    last = '',
    lineEnd = -1,
    inSelector = false,
    offset = 0;
  for (let i = 0; i < words.length; i++) {
    const word = words[i],
      first = word[0],
      previous = words[i - 1],
      unit = word.charCodeAt(0);
    if (offset > lineEnd) {
      lineEnd = code.indexOf('\n', offset);
      if (lineEnd < 0) lineEnd = code.length;
      inSelector = code.slice(offset ? code.lastIndexOf('\n', offset - 1) + 1 : 0, lineEnd).includes('{');
    }
    offset += word.length;
    let type: Part['type'] = 'sign',
      value = word;
    if (first === '\n' || word === '\r\n') type = 'break';
    else if (unit === 32 || (unit !== 13 && (unit < 32 || unit > 126) && /\s/.test(first))) type = 'space';
    else if (unit === 47 && word[1] === '*') type = 'comment';
    else if (
      word === '{' ||
      word === '}' ||
      word === ';' ||
      (!inSelector && word.length === 1 && '+-*/=!:.,()[]'.includes(first))
    ) {
      if (word === '{') {
        depth++;
        inSelector = false;
      }
      if (word === '}') depth--;
      declarationStart = word === '{' || (word === ';' && depth > 0);
    } else {
      if (first === '#' && word.length > 1) type = 'class';
      else if (
        (unit >= 97 && unit <= 122) ||
        (unit >= 48 && unit <= 57) ||
        (unit === 45 && word.at(-1) !== '-') ||
        /^[\p{L}_$]/u.test(word) ||
        /^\p{N}/u.test(first)
      ) {
        if (inSelector && selector.test(word) && (previous !== ':' || words[i - 2] === ':'))
          type = previous === '.' || previous === ':' ? 'typeName' : 'selector';
        else if (first === '$') type = 'variable';
        else if (last === '.' || (declarationStart && isDeclaration(words, i + 1))) type = 'property';
        else if (unit >= 48 && unit <= 57) {
          type = 'class';
          const size = word.length > 1 && dimension.exec(word);
          if (size) {
            parts.push({ type: 'number', value: size[1] });
            value = size[2];
            type = 'operator';
          }
        } else
          type =
            (unit >= 65 && unit <= 90) ||
            (unit > 126 && /^\p{Lu}/u.test(word)) ||
            word === 'null' ||
            (!inSelector && cssValues.has(word))
              ? 'class'
              : 'identifier';
      } else if (
        inSelector &&
        ((word === '.' && selector.test(words[i + 1] || '')) ||
          (word === ':' && (previous === ':' || words[i + 1] === ':')))
      )
        type = 'typeName';
      else if (
        (inSelector && /^[>+~]$/.test(word)) ||
        (word === '%' && /^\d/.test(previous?.slice(previous.lastIndexOf('\n') + 1) ?? ''))
      )
        type = 'operator';
      else if (!'+-*/%=!&|^~?:.,;()[]{}<>#@\\'.includes(first)) {
        type = 'string';
      }
      declarationStart = false;
    }
    if (type !== 'space' && type !== 'break') last = word;
    if (type === 'break') {
      emit(parts);
      parts = [];
    } else if ((type === 'comment' || type === 'string') && value.includes('\n')) multiline(type, value);
    else parts.push({ type, value });
  }
  emit(parts);
};
