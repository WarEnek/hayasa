import type { Part } from './parts.js';

const capital = /^[\p{Lu}][\p{L}\p{N}_]*$/u;
const lower = /\p{Ll}/u;
const constant = /^[\p{Lu}][\p{Lu}\d_]+$/u;
const operators = /^(?:[=\-+*/%<>!&|?:~^]+|\.)$/;
const literals = new Set(['null', 'true', 'false', 'println', 'print', 'printf']);
const sections = new Set(['input', 'output', 'script', 'exec', 'shell', 'stub', 'when', 'main', 'take', 'emit']);
const qualifiers = new Set(['path', 'tuple', 'val', 'env', 'each', 'file', 'stdout', 'stdin', 'eval']);
const protectedTypes = new Set(['string', 'interpolation', 'key', 'linkTarget', 'comment', 'space']);

export function groovyNames(lines: Part[][]) {
  for (const line of lines) {
    const words = significant(line);
    if (words.length === 0) {
      continue;
    }
    if (words[0].value === 'import' || words[0].value === 'package') {
      packagePath(words);
      continue;
    }
    for (const [i, p] of words.entries()) {
      if (!protectedTypes.has(p.type)) {
        p.type = groovyRole(words, i);
      }
    }
  }
}
function packagePath(words: Part[]) {
  for (const p of words.slice(1)) {
    if (p.type === 'property' || p.type === 'class') {
      p.type = 'identifier';
    }
  }
}
export function processNames(lines: Part[][]) {
  let section = '';
  for (const line of lines) {
    const words = significant(line);
    const first = words[0];
    if (!first || protectedTypes.has(first.type)) {
      continue;
    }
    if (first.value === '}') {
      section = '';
    }
    if (first.value === 'process' && words[1]) {
      words[1].type = 'function';
    }
    if (sections.has(first.value) && words[1]?.value === ':') {
      first.type = 'class';
      words[1].type = 'class';
      section = first.value;
    }
    if (section === 'input' || section === 'output') {
      processQualifiers(words);
    }
  }
}
function processQualifiers(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (protectedTypes.has(p.type) || !qualifiers.has(p.value) || words[i - 1]?.value === '.') {
      continue;
    }
    p.type = 'function';
    if (words[i + 1]?.value === '(') {
      words[i + 1].type = 'function';
    }
  }
}
function significant(line: Part[]) {
  return line.filter((p) => p.value && p.type !== 'space' && p.type !== 'comment');
}
function groovyRole(words: Part[], i: number): Part['type'] {
  const p = words[i];
  const prev = words[i - 1]?.value;
  const next = words[i + 1]?.value;
  if (p.value === '@' || prev === '@') {
    return 'keyword';
  }
  if (operators.test(p.value)) {
    return p.value === ':' ? 'sign' : 'keyword';
  }
  if (literals.has(p.value)) {
    return 'class';
  }
  if (prev === 'def' && next === '(') {
    return 'function';
  }
  if (next === '-' && words[i + 2]?.value === '>') {
    return 'variable';
  }
  if (next === ':' || (next === '=' && words[0].value === '@')) {
    return 'class';
  }
  return groovyIdentifier(p);
}
function groovyIdentifier(p: Part): Part['type'] {
  if (capital.test(p.value) && lower.test(p.value)) {
    return 'keyword';
  }
  if ((p.type === 'property' && !constant.test(p.value)) || p.type === 'function' || p.value === 'channel') {
    return 'identifier';
  }
  return p.type;
}
const annotations = new Set(['get', 'set', 'receiver', 'file', 'property', 'field', 'param', 'setparam', 'delegate']);
const kotlinValues = new Set(['null', 'true', 'false']);
const platformModifiers = new Set(['actual', 'expect']);
const typeParameter = /^[A-Z]$/;

export function kotlinNames(lines: Part[][]) {
  for (const line of lines) {
    const words = significant(line);
    if (words[0]?.value === 'import' || words[0]?.value === 'package') {
      continue;
    }
    for (const [i, p] of words.entries()) {
      if (!protectedTypes.has(p.type)) {
        p.type = kotlinRole(words, i);
      }
    }
    kotlinContexts(words);
    if (words[0]?.value === '@') {
      jvmName(line);
    }
  }
}
function kotlinRole(words: Part[], i: number): Part['type'] {
  const p = words[i];
  const prev = words[i - 1]?.value;
  const next = words[i + 1]?.value;
  if (p.value === '@' || (prev === '@' && annotations.has(p.value))) {
    return 'attribute';
  }
  if (prev === ':' && words[i - 2]?.value === ':') {
    return 'function';
  }
  if (p.value === 'constructor' && next === '(') {
    return 'function';
  }
  if (p.value === '-' && next === '>') {
    return 'sign';
  }
  if (kotlinValues.has(p.value)) {
    return 'class';
  }
  if (platformModifiers.has(p.value)) {
    return 'identifier';
  }
  if (p.type === 'property') {
    return next === '{' ? 'function' : 'identifier';
  }
  return kotlinType(words, i);
}
function kotlinType(words: Part[], i: number): Part['type'] {
  const p = words[i];
  const next = words[i + 1]?.value;
  if (p.type === 'class' && typeParameter.test(p.value)) {
    return 'typeName';
  }
  if (p.type === 'class' && constant.test(p.value)) {
    return 'identifier';
  }
  if (p.type === 'typeName' && (next === '.' || (next === ':' && words[i + 2]?.value === ':'))) {
    return 'identifier';
  }
  return p.type;
}

function kotlinContexts(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.value === '>' && words[i + 1]?.value === '.' && words[i + 2]?.type === 'function') {
      receiverArguments(words, i);
    }
    if (p.value === ':' && words[i - 1]?.value === ')' && words[i + 2]?.value === '(') {
      delegationArguments(words, i + 1);
    }
  }
}
function receiverArguments(words: Part[], end: number) {
  for (let j = end - 1; j >= 0; j--) {
    const token = words[j];
    if (token.value === '<') {
      token.type = 'keyword';
      words[end].type = 'keyword';
      for (let k = j + 1; k < end; k++) {
        words[k].type = 'identifier';
      }
      return;
    }
    if (token.type !== 'typeName' && token.value !== ',') {
      return;
    }
  }
}
function delegationArguments(words: Part[], start: number) {
  words[start].type = 'function';
  for (let j = start + 2; j < words.length; j++) {
    const p = words[j];
    if (p.value === ')' || p.value === '(') {
      return;
    }
    if (p.type === 'identifier') {
      p.type = 'typeName';
    }
  }
}
const jvmAnnotation = /^"([\p{L}_][\p{L}\p{N}_]*)"$/u;
function jvmName(line: Part[]) {
  for (const [i, p] of line.entries()) {
    if (p.type !== 'string' || line[i - 1]?.value !== '(' || line[i - 2]?.value !== 'JvmName') {
      continue;
    }
    const m = jvmAnnotation.exec(p.value);
    if (m) {
      line.splice(i, 1, { type: 'sign', value: '"' }, { type: 'typeName', value: m[1] }, { type: 'sign', value: '"' });
      return;
    }
  }
}
