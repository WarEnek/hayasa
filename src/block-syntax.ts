import type { Part } from './parts.js';

const columns: Part['type'][] = [
  'jsxliterals',
  'keyword',
  'typeName',
  'comment',
  'string',
  'variable',
  'encoded',
  'typeName',
  'jsxliterals',
  'jsxliterals',
];

// Quoted fields can span physical lines. Separators belong to the preceding field.
export function delimitedRows(source: string[], delimiter: string) {
  let column = 0;
  let quoted = false;
  return source.map((text) => {
    const parts: Part[] = [];
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      if (quoteBoundary(text[i], quoted, i - start)) {
        if (isEscapedQuote(quoted, text[i + 1])) {
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (!quoted && text[i] === delimiter) {
        parts.push({ type: columns[column], value: text.slice(start, i + 1) });
        column = (column + 1) % columns.length;
        start = i + 1;
      }
    }
    if (start < text.length) {
      parts.push({ type: columns[column], value: text.slice(start) });
    }
    column = quoted ? column : 0;
    return parts;
  });
}

function isEscapedQuote(quoted: boolean, next: string) {
  return quoted && next === '"';
}
const cairoName = /^[A-Za-z_]\w*$/;
export function cairoBlocks(lines: Part[][]) {
  const state: CairoState = { scopes: [], declaration: false, named: false };
  for (const line of lines) {
    for (const part of line) {
      cairoToken(state, part);
    }
  }
}
interface CairoState {
  scopes: boolean[];
  declaration: boolean;
  named: boolean;
}
function cairoToken(state: CairoState, part: Part) {
  if (part.type === 'space' || part.type === 'comment' || part.type === 'string') {
    return;
  }
  if (part.value === '{') {
    state.scopes.push(state.declaration);
    state.declaration = false;
    state.named = false;
  } else if (part.value === '}') {
    if (state.scopes.pop()) {
      part.type = 'keyword';
    }
  } else if (part.value === 'func' || part.value === 'struct') {
    state.declaration = true;
    state.named = false;
  } else if (cairoName.test(part.value)) {
    if (state.declaration && !state.named) {
      state.named = true;
      part.type = 'typeName';
    } else if (part.type === 'property' || part.type === 'class') {
      part.type = 'identifier';
    }
  }
}

function quoteBoundary(char: string, quoted: boolean, offset: number) {
  return char === '"' && (quoted || offset === 0);
}
