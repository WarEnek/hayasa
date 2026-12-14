import { type ParseOptions, parse } from '../lib/core.js';
import { decorate, type Part } from './parts.js';
import { nativePreset } from './embedded-presets.js';
import { applyEdits, type Edit } from './token-edits.js';

interface Span {
  start: number;
  end: number;
  type: Part['type'];
}
interface StringGrammar {
  variable: RegExp;
  expression?: (value: string, offset: number, spans: Span[]) => void;
}
const groovy: StringGrammar = { variable: /\$[\p{L}\p{N}_]+(?:\.[\p{L}\p{N}_]+)*/uy };
const kotlin: StringGrammar = { variable: /\$[\p{L}_][\p{L}\p{N}_]*/uy, expression: kotlinExpression };
const grammars = new Map([
  ['groovy', groovy],
  ['nextflow', groovy],
  ['nextflow-groovy', groovy],
  ['kotlin', kotlin],
]);
const escaped = /\\(?:u[\da-fA-F]{4}|[^\r\n])/y;

const number = /^\d/;

// Collect positions in the original source while Sugar High still has the
// complete literal. Splitting into rows first loses multiline quote boundaries.
export function stringParser(id: string, options: ParseOptions) {
  const grammar = grammars.get(id);
  if (!grammar) {
    return;
  }
  const spans: Span[] = [];
  const config: ParseOptions = {
    ...options,
    onLiteral(c, i, code) {
      if (c !== '"' && c !== "'") {
        return 0;
      }
      return literalEnd(code, i, grammar, spans) - i;
    },
  };
  return {
    config,
    apply(code: string, rows: Part[][]) {
      if (spans.length > 0) {
        paintSpans(code, rows, spans);
      }
    },
  };
}

function literalEnd(code: string, start: number, grammar: StringGrammar, spans: Span[]) {
  const quote = code[start];
  const triple = quote.repeat(3);
  const delimiter = code.startsWith(triple, start) ? triple : quote;
  let i = start + delimiter.length;
  while (i < code.length) {
    const c = code[i];
    if (c === quote && code.startsWith(delimiter, i)) {
      return i + delimiter.length;
    }
    if (delimiter.length === 1 && (c === '\n' || c === '\r')) {
      return i;
    }
    if (c === '\\') {
      i = escapeEnd(code, i, spans);
    } else if (c === '$' && quote === '"') {
      i = variableEnd(code, i, grammar, spans);
    } else {
      i++;
    }
  }
  return i;
}
function escapeEnd(code: string, start: number, spans: Span[]) {
  escaped.lastIndex = start;
  if (!escaped.test(code)) {
    return start + 1;
  }
  const end = escaped.lastIndex;
  spans.push({ start, end, type: 'key' });
  return end;
}
function variableEnd(code: string, start: number, grammar: StringGrammar, spans: Span[]) {
  if (code[start + 1] === '{') {
    const end = expressionEnd(code, start + 2);
    grammar.expression?.(code.slice(start + 2, end), start + 2, spans);
    return end < code.length ? end + 1 : end;
  }
  grammar.variable.lastIndex = start;
  const name = grammar.variable.exec(code)?.[0];
  if (!name) {
    return start + 1;
  }
  const end = start + name.length;
  if (grammar === kotlin) {
    spans.push({ start, end, type: 'key' });
  } else {
    propertyChain(name, start, spans);
  }
  return end;
}
function propertyChain(value: string, offset: number, spans: Span[]) {
  let start = offset;
  for (const item of value.split('.')) {
    if (start !== offset) {
      spans.push({ start, end: start + 1, type: 'keyword' });
      start++;
    }
    spans.push({ start, end: start + item.length, type: 'interpolation' });
    start += item.length;
  }
}

// A brace inside an argument's string or comment cannot end interpolation.
function expressionEnd(code: string, start: number) {
  let depth = 1;
  let i = start;
  while (i < code.length) {
    const c = code[i];
    if (c === '{') {
      depth++;
    }
    if (c === '}' && --depth === 0) {
      return i;
    }
    if (c === '"' || c === "'") {
      i = skipQuoted(code, i);
    } else if (code.startsWith('/*', i)) {
      i = skipComment(code, i + 2);
    } else if (code.startsWith('//', i)) {
      i = skipLine(code, i);
    } else {
      i++;
    }
  }
  return i;
}
function skipComment(code: string, start: number) {
  let i = start;
  let depth = 1;
  while (i < code.length) {
    if (code.startsWith('/*', i)) {
      depth++;
      i += 2;
    } else if (code.startsWith('*/', i)) {
      i += 2;
      if (--depth === 0) {
        break;
      }
    } else {
      i++;
    }
  }
  return i;
}
function skipQuoted(code: string, start: number) {
  const quote = code[start];
  const delimiter = code.startsWith(quote.repeat(3), start) ? quote.repeat(3) : quote;
  for (let i = start + delimiter.length; i < code.length; i++) {
    if (code[i] === '\\') {
      i++;
    } else if (code.startsWith(delimiter, i)) {
      return i + delimiter.length;
    }
  }
  return code.length;
}
function kotlinExpression(text: string, origin: number, spans: Span[]) {
  // Use the base preset here so a nested string cannot recursively invoke this pass.
  let offset = origin;
  for (const line of parse(text, nativePreset('kotlin')).lines) {
    const parts = decorate('kotlin', line.tokens, line.value, line.annotations);
    let start = offset;
    for (const [i, p] of parts.entries()) {
      const type = expressionType(parts, i);
      const end = start + p.value.length;
      if (type && end > start) {
        spans.push({ start, end, type });
      }
      start = end;
    }
    offset = start + (text[start - origin] === '\r' ? 2 : 1);
  }
}
function expressionType(parts: Part[], i: number): Part['type'] | undefined {
  const p = parts[i];
  if (p.type === 'comment' || p.type === 'keyword' || p.type === 'operator') {
    return p.type;
  }
  if (
    p.type === 'function' ||
    (p.type === 'property' && parts[i + 1]?.type === 'space' && parts[i + 2]?.value === '{')
  ) {
    return 'linkTarget';
  }
  if (p.type === 'number' || number.test(p.value)) {
    return 'key';
  }
}
function paintSpans(code: string, rows: Part[][], spans: Span[]) {
  let start = 0;
  let index = 0;
  for (const [row, parts] of rows.entries()) {
    const end = start + parts.reduce((n, p) => n + p.value.length, 0);
    const edits: Edit[] = [];
    while (index < spans.length && spans[index].start < end) {
      const span = spans[index++];
      if (span.start >= start && span.end <= end) {
        edits.push({
          start: span.start - start,
          stop: span.end - start,
          parts: [{ type: span.type, value: code.slice(span.start, span.end) }],
        });
      }
    }
    if (edits.length > 0) {
      rows[row] = applyEdits(parts, edits);
    }
    if (index === spans.length) {
      return;
    }
    start = end + (code[end] === '\r' ? 2 : 1);
  }
}

function skipLine(code: string, start: number) {
  const n = code.indexOf('\n', start + 2);
  return n < 0 ? code.length : n + 1;
}
