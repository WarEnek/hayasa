import assert from 'node:assert/strict';
import { isWord } from '../lib/presets/javascript-runtime.js';

// Derive the ASCII fast path from the same predicate exercised by source tests.
export function specializeWords(source) {
  const table = Array.from({ length: 128 }, (_, i) => Number(isWord(String.fromCharCode(i)))).join('');
  const original = isWord.toString().replaceAll('\r\n', '\n');
  const scanner = source.replaceAll('\r\n', '\n').replace('export { isWord }', '');
  assert.ok(scanner.includes(original));
  return scanner.replace(original, 'const words = ' + JSON.stringify(table) + ';' + String(function isWord(chr) {
    if (!chr) return false;
    const c = chr.charCodeAt(0);
    return c >= 128 || words.charCodeAt(c) === 49;
  }));
}
