import type { Part } from './parts.js';

const marker = /^\s*\{smcl\}/i;
const word = /\{|"(?:[^"\n]|"")*"|\b(?:do-file|[a-zA-Z_]\w*)\b|\b\d+(?:\.\d+)?\b/g;
const commands = new Set(
  'about ado an append as assert by bysort capture clear collapse confirm count describe display do drop duplicates else end error estimates exit file foreach forvalues gen generate global if keep label line list local log macro matrix merge more no noisily on one order preserve quietly regress rename repeat restore return save scalar set sort summarize syntax tabulate tempname tempfile tempvar two type use value version which while'.split(
    ' ',
  ),
);

export function isSmcl(lines: string[]) {
  const first = lines.find((line) => line.trim() !== '');
  return first !== undefined && marker.test(first);
}

export function smclLines(lines: string[]): Part[][] {
  return lines.map((text) => {
    const row: Part[] = [];
    let start = 0;
    for (const match of text.matchAll(word)) {
      const value = match[0];
      const type = role(value);
      if (!type) {
        continue;
      }
      row.push({ type: 'jsxliterals', value: text.slice(start, match.index) }, { type, value });
      start = match.index + value.length;
      // Stata's grammar leaves the remainder of a directive line unstyled.
      if (value === '{') {
        break;
      }
    }
    row.push({ type: 'jsxliterals', value: text.slice(start) });
    return row;
  });
}
function role(value: string): Part['type'] | undefined {
  if (value.startsWith('"')) {
    return 'string';
  }
  if (value === '{' || value === 'do-file' || commands.has(value)) {
    return 'keyword';
  }
  if (value[0] >= '0' && value[0] <= '9') {
    return 'number';
  }
}
