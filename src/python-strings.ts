import { visitParsedLines, type ParseOptions } from '../lib/core.js';
import { pythonString } from './literals.js';
import { ownedTokens, pythonParts, type Part } from './parts.js';
import { checkedRow } from './rows.js';
import { applyEdits, type Edit } from './token-edits.js';

const formattedPrefix = /^(?:fr|rf|f)(?=["'])/i;
const digit = /^\d/;
const escape = /\\(?:N\{[^}\r\n]*\}|u[\da-fA-F]{4}|U[\da-fA-F]{8}|x[\da-fA-F]{2}|[0-7]{1,3}|[abfnrtv\\'"])/y;

// The literal callback sees complete strings before they are split into rows.
export function visitPython(code: string, options: ParseOptions, emit: (parts: Part[]) => void) {
  if (!code) return emit([]);
  const spans: Edit[] = [];
  const config =
    code.includes('f') || code.includes('F')
      ? {
          ...options,
          onLiteral(c: string, start: number, source: string) {
            const prefix =
              c === 'f' || c === 'F' || c === 'r' || c === 'R'
                ? formattedPrefix.exec(source.slice(start, start + 3))
                : null;
            if (!prefix) return pythonString(c, start, source);
            const first = spans.length;
            const end = formatted(source, start, prefix[0], spans, options);
            numericFields(spans, first);
            return end - start;
          },
        }
      : options;
  let offset = 0;
  let index = 0;
  visitParsedLines(code, config, ({ value, tokens }) => {
    let parts = pythonParts(ownedTokens(tokens));
    const end = offset + value.length;
    if (spans.length) {
      const edits: Edit[] = [];
      while (index < spans.length && spans[index].start < end) {
        const span = spans[index];
        const start = Math.max(offset, span.start);
        const stop = Math.min(end, span.stop);
        if (stop > start)
          edits.push({
            start: start - offset,
            stop: stop - offset,
            parts: [{ ...span.parts[0], value: code.slice(start, stop) }],
          });
        if (span.stop > end) break;
        index++;
      }
      if (index === spans.length) {
        spans.length = 0;
        index = 0;
      }
      if (edits.length) parts = applyEdits(parts, edits);
    }
    emit(checkedRow(value, parts));
    offset = end + (code[end] === '\r' ? 2 : 1);
  });
}

function formatted(code: string, start: number, prefix: string, spans: Edit[], options: ParseOptions) {
  spans.push({ start, stop: start + prefix.length, parts: [{ type: 'keyword', value: prefix }] });
  const quote = code[start + prefix.length];
  const delimiter = code.startsWith(quote.repeat(3), start + prefix.length) ? quote.repeat(3) : quote;
  const raw = /r/i.test(prefix);
  let i = start + prefix.length + delimiter.length;
  while (i < code.length) {
    if (code.startsWith(delimiter, i)) return i + delimiter.length;
    if (delimiter.length === 1 && (code[i] === '\r' || code[i] === '\n')) return i;
    if ((code[i] === '{' || code[i] === '}') && code[i + 1] === code[i]) {
      add(spans, i, i + 2, 'key');
      i += 2;
    } else if (code[i] === '{') {
      add(spans, i, i + 1, 'key');
      i = expression(code, i + 1, spans, options);
    } else if (code[i] === '\\' && code[i + 1] !== '{' && code[i + 1] !== '}') {
      escape.lastIndex = i;
      if (!raw && escape.test(code)) {
        add(spans, i, escape.lastIndex, 'key');
        i = escape.lastIndex;
      } else i += 2;
    } else i++;
  }
  return code.length;
}

function expression(code: string, start: number, spans: Edit[], options: ParseOptions, nesting = 0) {
  let depth = 0;
  let i = start;
  for (; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "'") i += pythonString(c, i, code) - 1;
    else if (c === '#') {
      const newline = code.indexOf('\n', i);
      i = newline < 0 ? code.length : newline;
    } else if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === '}' && depth === 0) break;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (depth === 0 && (c === ':' || (c === '!' && code[i + 1] !== '='))) break;
  }
  expressionTokens(code.slice(start, i), start, spans, options);
  if (code[i] === ':' || code[i] === '!') {
    let formatStart = i;
    while (i < code.length && code[i] !== '}') {
      // Bound recursion for nested replacement fields in format specifications.
      if (code[i] === '{' && nesting < 32) {
        add(spans, formatStart, i, 'keyword');
        add(spans, i, i + 1, 'key');
        i = expression(code, i + 1, spans, options, nesting + 1);
        formatStart = i;
      } else i++;
    }
    add(spans, formatStart, i, 'keyword');
  }
  if (code[i] === '}') {
    add(spans, i, i + 1, 'key');
    return i + 1;
  }
  return i;
}

function expressionTokens(text: string, origin: number, spans: Edit[], options: ParseOptions) {
  let offset = 0;
  visitParsedLines(text, options, (line) => {
    for (const p of pythonParts(ownedTokens(line.tokens))) {
      let type = p.paint ?? p.type;
      if (type === 'class' && digit.test(p.value)) type = 'number';
      else if (type === 'class' || type === 'property') type = 'key';
      else if (type === 'function' || type === 'typeName') type = 'interpolation';
      else if (type === 'identifier' || type === 'sign' || type === 'space') type = 'interpolation';
      else if (type === 'operator') type = 'keyword';
      add(spans, origin + offset, origin + offset + p.value.length, type);
      offset += p.value.length;
    }
    offset += text[offset] === '\r' ? 2 : 1;
  });
}
// Shiki combines adjacent equal-colored spans before exposing their scope classes.
function numericFields(spans: Edit[], first: number) {
  for (let i = first; i < spans.length; i++) {
    if (spans[i].parts[0].type !== 'key' && spans[i].parts[0].type !== 'number') continue;
    const start = i;
    let numeric = spans[i].parts[0].type === 'number';
    while (
      i + 1 < spans.length &&
      spans[i].stop === spans[i + 1].start &&
      (spans[i + 1].parts[0].type === 'key' || spans[i + 1].parts[0].type === 'number')
    ) {
      i++;
      numeric ||= spans[i].parts[0].type === 'number';
    }
    if (numeric) for (let j = start; j <= i; j++) spans[j].parts[0].type = 'number';
  }
}
function add(spans: Edit[], start: number, stop: number, type: Part['type']) {
  if (stop > start) spans.push({ start, stop, parts: [{ type, value: '' }] });
}
