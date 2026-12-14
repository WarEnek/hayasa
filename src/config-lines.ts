import type { Part } from './parts.js';

const section = /^(\s*<\/?)([\w.-]+)(?=\s|>)/;
const directive = /^(\s*)([a-zA-Z][\w-]*)(?=[\s=]|$)/;
const timestamp =
  /^\s*(?:\d{4}[-/]\d\d[-/]\d\d|\d\d[./-]\d\d[./-]\d{4})[T ]\d\d:\d\d:\d\d(?:[.,]\d+)?(?:Z|[+-]\d\d:?\d\d)?/;
const logUrl = /(https?:\/\/[^\s<>"']+|\[verbose\])/gi;
const info = /^info$/i;
const verbose = /^verbose$/i;
const logLevel = /^(?:trace|debug|info|warn|warning|error|fatal|notice|critical|verbose)$/i;
const optionBoolean = /^(?:yes|no)$/i;
const startsDigit = /^\d/;
const word = /^[a-zA-Z_]/;

export function serverConfig(id: string, text: string, parts: Part[]) {
  const block = id === 'apache' ? section.exec(text) : null;
  const head = block ?? directive.exec(text);
  if (!head) {
    return parts;
  }
  const name = head[2];
  const result: Part[] = [
    { type: 'sign', value: head[1] },
    { type: block ? 'attribute' : 'keyword', value: name },
  ];
  const role = id === 'ssh-config' && name.toLowerCase() === 'host' ? 'host' : 'argument';
  let skip = head[0].length;
  for (const part of parts) {
    if (skip >= part.value.length) {
      skip -= part.value.length;
      continue;
    }
    const value = part.value.slice(skip);
    skip = 0;
    if (numericDot(id, value, result)) {
      result.push({ type: 'class', value });
    } else if (part.type === 'string' || part.type === 'comment' || part.type === 'space') {
      result.push({ type: part.type, value });
    } else {
      result.push({ type: configRole(id, value, role), value });
    }
  }
  return result;
}

function configRole(id: string, value: string, role: 'host' | 'argument'): Part['type'] {
  if (role === 'host' && value !== '=') {
    return 'typeName';
  }
  if (id === 'ssh-config' && optionBoolean.test(value)) {
    return 'class';
  }
  return 'identifier';
}

export function logLine(text: string, parts: Part[]) {
  const date = timestamp.exec(text)?.[0] ?? '';
  const result: Part[] = [];
  if (date) {
    result.push({ type: 'comment', value: date });
  }
  let offset = 0;
  for (const part of parts) {
    const start = offset;
    offset += part.value.length;
    if (offset <= date.length) {
      continue;
    }
    const value = part.value.slice(Math.max(0, date.length - start));
    result.push({ type: logRole(part, value), value });
  }
  if (text.includes('://') || text.includes('[verbose]')) {
    return logReferences(text, result);
  }
  return result;
}
function logReferences(text: string, parts: Part[]) {
  const out: Part[] = [];
  let offset = 0;
  const matches = text.matchAll(logUrl);
  let next = matches.next().value;
  for (const p of parts) {
    let cursor = offset;
    offset += p.value.length;
    while (next && next.index < offset) {
      if (cursor < next.index) {
        out.push({ type: p.type, value: text.slice(cursor, next.index) });
      }
      const end = next.index + next[0].length;
      out.push({
        type: next[0].startsWith('[') ? 'comment' : 'class',
        value: text.slice(Math.max(cursor, next.index), Math.min(offset, end)),
      });
      cursor = Math.min(offset, end);
      if (end > offset) {
        break;
      }
      next = matches.next().value;
    }
    if (cursor < offset) {
      out.push({ type: p.type, value: text.slice(cursor, offset) });
    }
  }
  return out;
}
function logRole(part: Part, value: string) {
  if (part.type === 'comment' || part.type === 'string') {
    return part.type;
  }
  if (info.test(value)) {
    return 'added';
  }
  if (verbose.test(value)) {
    return 'identifier';
  }
  if (logLevel.test(value)) {
    return 'keyword';
  }
  if (word.test(value)) {
    return 'identifier';
  }
  return part.type;
}

function numericDot(id: string, value: string, parts: Part[]) {
  return id === 'ssh-config' && value === '.' && startsDigit.test(parts.at(-1)?.value ?? '');
}
