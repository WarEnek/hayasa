import type { Part } from './parts.js';

const begin = /<!--|<![a-zA-Z]+|<\/?[a-zA-Z][\w:.-]*/g;
const reference = /&(?:#(?:x[\da-fA-F]+|\d+)|[a-zA-Z][a-zA-Z\d]+);/g;
const attribute = /[^\s"'<>/=]+/y;
const bare = /[^\s>]+/y;
const whitespace = /\s+/y;
const rawElements = new Map([
  ['script', 'javascript'],
  ['style', 'css'],
  ['title', ''],
]);
const cdata = /^(\s*<!\[CDATA\[)([\s\S]*?)(\]\]>\s*|$)$/;
const rawEnd = /<\/(script|style|title)\s*>/gi;
type Render = (id: string, source: string[]) => Part[][];

export function htmlLines(source: string[], render: Render): Part[][] {
  const text = source.join('\n');
  const rows: Part[][] = [[]];
  const append = appender(rows);
  function rawBody(language: string, body: string) {
    if (language && body) {
      const wrapper = cdata.exec(body);
      append('tagDelimiter', wrapper?.[1] ?? '');
      appendBody(rows, render(language, (wrapper?.[2] ?? body).split('\n')));
      append('tagDelimiter', wrapper?.[3] ?? '');
    } else {
      append('jsxliterals', body);
    }
  }
  let cursor = 0;
  while (cursor < text.length) {
    begin.lastIndex = cursor;
    const match = begin.exec(text);
    if (!match) break;
    appendText(text.slice(cursor, match.index), append);
    const token = match[0];
    if (token === '<!--') {
      const close = text.indexOf('-->', match.index + 4);
      cursor = close < 0 ? text.length : close + 3;
      append('comment', text.slice(match.index, cursor));
      continue;
    }
    const width = token[1] === '/' || token[1] === '!' ? 2 : 1;
    const name = token.slice(width).toLowerCase();
    append('tagDelimiter', token.slice(0, width));
    append('entity', token.slice(width));
    cursor = attributes(text, match.index + token.length, append);
    const language = rawElements.get(name);
    if (width === 1 && language !== undefined && text[cursor - 1] === '>') {
      const stop = closingIndex(text, cursor, name);
      rawBody(language, text.slice(cursor, stop));
      cursor = stop;
    }
  }
  appendText(text.slice(cursor), append);
  return rows;
}

function appendText(text: string, append: Append) {
  if (!text.includes('&')) return append('jsxliterals', text);
  let start = 0;
  for (const m of text.matchAll(reference)) {
    append('jsxliterals', text.slice(start, m.index));
    append('class', m[0]);
    start = m.index + m[0].length;
  }
  append('jsxliterals', text.slice(start));
}
function appendBody(rows: Part[][], body: Part[][]) {
  for (const [i, line] of body.entries()) {
    if (i) {
      rows.push(line);
    } else {
      for (const p of line) {
        rows[rows.length - 1].push(p);
      }
    }
  }
}
function closingIndex(text: string, start: number, name: string) {
  rawEnd.lastIndex = start;
  let match = rawEnd.exec(text);
  while (match) {
    if (match[1].toLowerCase() === name) {
      return match.index;
    }
    match = rawEnd.exec(text);
  }
  return text.length;
}
type Append = (type: Part['type'], value: string) => void;
function attributes(text: string, start: number, append: Append) {
  let value = false;
  let i = start;
  while (i < text.length) {
    if (text[i] === '>' || text.startsWith('/>', i)) {
      const close = text[i] === '>' ? '>' : '/>';
      append('tagDelimiter', close);
      return i + close.length;
    }
    whitespace.lastIndex = i;
    const space = whitespace.exec(text)?.[0];
    if (space) {
      append('space', space);
      i += space.length;
      continue;
    }
    if (text[i] === '=' && !value) {
      append('tagDelimiter', '=');
      value = true;
      i++;
      continue;
    }
    const token = attributeToken(text, i, value);
    append(token.type, token.value);
    i += token.value.length;
    value = false;
  }
  return i;
}
function attributeToken(text: string, i: number, value: boolean): Part {
  const c = text[i];
  if (c === '"' || c === "'") {
    const end = text.indexOf(c, i + 1);
    return { type: 'string', value: text.slice(i, end < 0 ? text.length : end + 1) };
  }
  const pattern = value ? bare : attribute;
  pattern.lastIndex = i;
  return { type: value ? 'string' : 'attribute', value: pattern.exec(text)?.[0] ?? c };
}

function appender(rows: Part[][]) {
  const append = (type: Part['type'], value: string) => {
    let start = 0;
    for (let lf = value.indexOf('\n'); lf >= 0; lf = value.indexOf('\n', start)) {
      if (lf > start) rows[rows.length - 1].push({ type, value: value.slice(start, lf) });
      rows.push([]);
      start = lf + 1;
    }
    if (start < value.length) rows[rows.length - 1].push({ type, value: value.slice(start) });
  };
  return append;
}
