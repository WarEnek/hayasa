import type { Part } from './parts.js';

const nuCommands = new Set(
  'http all any not or and xor length group-by transpose enumerate where sort-by reduce rename flatten reverse each skip first last insert update append prepend str split format into collect'.split(
    ' ',
  ),
);
const fields = new Set(['get', 'select', 'group-by', 'transpose', 'sort-by', 'rename']);
const nuOperator = /^(?:-|\+|\*|\/|==|!=|>=?|<=?)$/;
const parameter = /^[a-zA-Z][\w-]*$/;
const nuText = /^[\p{L}_][\p{L}\p{N}_-]*$/u;
const nuVariable = /\((\$[\w.-]+|char\s+[\w-]+)\)/g;
const uri = /^(?:https?|ftp|git):\/\//;
const paths = /^(?:\.\.?\/|~\/)/;
const nixOperator = /^[=?,.]$/;
const number = /^\d/;

export function nushellLines(lines: Part[][]) {
  const definitions = new Set<string>();
  for (const [index, line] of lines.entries()) {
    const words = line.filter((p) => p.value && p.type !== 'space');
    if (words.length === 0) {
      continue;
    }
    if (words[0].value === 'def' && words[1]) {
      definitions.add(words[1].value);
    }
    if (definitions.has(words[0].value)) {
      words[0].type = 'function';
    }
    nuWords(words);
    if (line.some((p) => p.value === '$')) {
      lines[index] = line.flatMap(nuString);
    }
  }
}
function nuWords(words: Part[]) {
  let field = false;
  let list = false;
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1];
    if (p.value === '[' || p.value === ']') {
      list = p.value === '[';
    }
    if (p.value === '|' || p.value === ')') {
      field = false;
    }
    if ((list || field) && (p.value === '.' || nuText.test(p.value))) {
      p.type = 'string';
    } else {
      nuWord(p, prev, words[i + 1]);
    }
    if (isFieldCommand(p, prev)) {
      field = true;
    }
  }
  closureParameters(words);
}
function nuWord(p: Part, prev: Part | undefined, next: Part | undefined) {
  if (prev?.value === 'def') {
    p.type = 'function';
  } else if (prev?.value === '-' && parameter.test(p.value)) {
    p.type = 'variable';
  } else if (p.type === 'property') {
    p.type = 'identifier';
  } else if (p.value === '$env' || p.value === '$nu') {
    p.type = 'class';
  } else if (p.value === '$' && next?.type === 'string') {
    p.type = 'string';
  } else if (nuCommands.has(p.value) || nuOperator.test(p.value)) {
    p.type = 'keyword';
  }
}
function closureParameters(words: Part[]) {
  let parameters = false;
  for (const [i, p] of words.entries()) {
    if (p.value === '|' && (parameters || words[i - 1]?.value === '{')) {
      parameters = !parameters;
      p.type = 'sign';
    } else if (parameters && p.type === 'identifier') {
      p.type = 'variable';
    }
  }
}
function nuString(p: Part, i: number, line: Part[]): Part | Part[] {
  if (p.type !== 'string' || line[i - 1]?.value !== '$') {
    return p;
  }
  const out: Part[] = [];
  let start = 0;
  for (const m of p.value.matchAll(nuVariable)) {
    out.push(
      { type: 'string', value: p.value.slice(start, m.index + 1) },
      { type: m[1].startsWith('$') ? 'interpolation' : 'keyword', value: m[1] },
    );
    start = m.index + 1 + m[1].length;
  }
  out.push({ type: 'string', value: p.value.slice(start) });
  return out;
}

export function nixLines(lines: Part[][]) {
  let parameters = false;
  for (const line of lines) {
    const words = line.filter((p) => p.type !== 'space' && p.value);
    if (words.length === 1 && words[0].value === '{') {
      parameters = true;
    }
    if (words[0]?.value === '}') {
      parameters = false;
    }
    nixWords(words, parameters);
    nixPaths(line);
  }
}
function nixWords(words: Part[], parameters: boolean) {
  for (const [i, p] of words.entries()) {
    const next = words[i + 1]?.value;
    if (nixOperator.test(p.value)) {
      p.type = 'keyword';
    } else if (p.value === 'false' || p.value === 'true' || p.value === 'null') {
      p.type = 'class';
    } else if (p.type === 'property' && next === '=') {
      p.type = 'typeName';
    } else if (!parameters) {
      referencedName(p);
    }
  }
}
function referencedName(p: Part) {
  if (((p.type === 'identifier' || p.type === 'property') && !number.test(p.value)) || p.value === '-') {
    p.type = 'variable';
  }
}
function nixPaths(line: Part[]) {
  let inPath = false;
  for (const [i, p] of line.entries()) {
    if (p.type === 'space' || p.value === ';') {
      inPath = false;
    }
    if (!inPath && p.type !== 'string' && p.type !== 'comment') {
      const prefix = p.value + (line[i + 1]?.value ?? '') + (line[i + 2]?.value ?? '') + (line[i + 3]?.value ?? '');
      inPath = uri.test(prefix) || paths.test(prefix);
    }
    if (inPath) {
      p.type = 'string';
    }
  }
}

function isFieldCommand(p: Part, prev?: Part) {
  return fields.has(p.value) && p.type === 'keyword' && prev?.value !== 'http';
}
