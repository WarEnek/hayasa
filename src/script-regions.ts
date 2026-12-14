import type { Part } from './parts.js';

const docTag = /(?:^|\s)(@[a-zA-Z][\w-]*(?:\.[\w-]+)*)(?:[ \t]+(\{[^{}]*\}))?/g;
const docLine = /^\s*(?:\/\*\*|\*)/;
export function documentation(lines: Part[][]) {
  for (const [row, parts] of lines.entries()) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      if (part.type !== 'comment' || !part.value.includes('@') || !docLine.test(part.value)) {
        continue;
      }
      const spans = docParts(part.value);
      if (spans) {
        lines[row] = parts.slice(0, i).concat(spans, lines[row].slice(i + 1));
      }
    }
  }
}

const namedTag = /^@(?:template|param|arg|argument|typeParam|property|prop|typedef)$/;
const documentedName = /^[ \t]+([\w$]+)\b/;
function docParts(value: string) {
  const spans: Part[] = [];
  let pos = 0;
  for (const m of value.matchAll(docTag)) {
    const start = m.index + m[0].indexOf('@');
    spans.push({ type: 'comment', value: value.slice(pos, start) }, { type: 'keyword', value: m[1] });
    pos = start + m[1].length;
    if (m[2]) {
      const end = m.index + m[0].length;
      spans.push({ type: 'comment', value: value.slice(pos, end - m[2].length) }, { type: 'typeName', value: m[2] });
      pos = end;
    }
    if (namedTag.test(m[1])) {
      const name = documentedName.exec(value.slice(pos));
      if (name) {
        spans.push(
          { type: 'comment', value: name[0].slice(0, -name[1].length) },
          { type: m[1] === '@typedef' ? 'typeName' : 'identifier', value: name[1] },
        );
        pos += name[0].length;
      }
    }
  }
  if (pos) {
    spans.push({ type: 'comment', value: value.slice(pos) });
    return spans;
  }
}

export function templatePunctuation(parts: Part[]) {
  let depth = 0;
  for (const p of parts) {
    if (p.type !== 'sign') {
      continue;
    }
    if (p.value === '${') {
      depth++;
    }
    if (!depth) {
      continue;
    }
    if (p.value === '{') {
      depth++;
    }
    if (p.value === '}' || p.value === '[' || p.value === ']' || p.value === '${') {
      p.type = 'string';
    }
    if (p.value === '}') {
      depth--;
    }
  }
}

export function refineScript(text: string, parts: Part[]) {
  if (text.includes('@')) {
    const row = [parts];
    documentation(row);
    parts = row[0];
  }
  if (text.includes('\x24{')) templatePunctuation(parts);
  return parts;
}
