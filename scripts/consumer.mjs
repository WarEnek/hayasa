import { renderHtml } from '@warenek/hayasa/html';
import assert from 'node:assert/strict';
import { codeLanguages, codeLanguage, languageNames } from '@warenek/hayasa/catalog';
import { highlightSyntax, tokenizeCode } from '@warenek/hayasa/full';
import { decodeRuns, visitRuns } from '@warenek/hayasa/decode';
import { themes } from '@warenek/hayasa/themes';
import { highlightInWorker } from '@warenek/hayasa/guard';
import { languages } from '@warenek/hayasa/lang';

for (const [entry, names] of Object.entries({
  '': ['codeLanguage', 'codeLanguages', 'languageNames', 'highlightSyntax', 'tokenizeCode', 'decodeRuns', 'visitRuns'],
  '/guard': ['limits', 'highlightInWorker', 'tokenizeInWorker'],
  '/incremental': ['createIncrementalHighlighter'],
  '/html': ['renderHtml'],
  '/session': ['createWorkerSession'],
})) {
  const api = await import('@warenek/hayasa' + entry);
  assert.deepEqual(Object.keys(api).sort(), names.sort(), entry);
}

assert.equal(typeof highlightInWorker, 'function');
assert.ok(themes.dark.keyword !== themes.light.keyword);
assert.equal(languageNames.length, 332);
assert.equal(codeLanguages.length, 235);
for (const { id } of languages) await import('@warenek/hayasa/lang/' + id);
const sample = 'const n = 42; // 🐈\r\n"é" <b>foo</b>\n';
const embedded = new Map([
  ['markdown', '~~~sql\nSELECT * FROM orders;\n~~~'],
  ['hurl', '~~~xml\n<root/>\n~~~'],
  ['rust', 'fn run(x: i32) -> bool { println!("hi"); x > 2 }'],
  ['json', '{"x": [0, true, false, null], "a": "x&y"}'],
  ['css', 'a:hover::before { color: #abc; height: 10px; }'],
  ['html', '<script> /*\r\r\nx */\n</script><style>b {color:red}</style><script>let x = 2</script>'],
  ['astro', '---\nconst a: number = 4;\n---\n<span>{a}</span>'],
]);
const fragments = [
  '', '  ', '\r', '\r\n', '\n', '\t', '\0', '👾', '𝔸', '👨‍👧', '🐈', 'é', '/*', '//', '*/',
  '>>>', '==', '<script>', '</div>', '\u2028', '\u2029', '""', '"', '--', '%%', '$', '\\', "'", '#',
  '{}', '()', ':', ',', '?', '(', ']', '@', '<#', '42', 'abc', 'SELECT', '<', '_', '+', '-', '{',
  '<%', '%>', '&', '>', '\uFEFF',
];
let seed = 614;
function random(max) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed % max;
}

for (const { id, aliases } of codeLanguages) {
  const selected = await import('@warenek/hayasa/languages/' + id);
  for (const name of [id, ...aliases]) assert.equal(codeLanguage(name), id);
  for (let i = 0; i < 50; i++) {
    const content = Array.from({ length: random(55) }, () => fragments[random(fragments.length)]).join('');
    const theme = i % 2 ? 'dark' : 'light';
    const packet = selected.tokenizeCode({ content, theme });
    assert.equal(selected.renderHtml({ content, theme }), renderHtml({ content, language: id, theme }), id);
    assert.deepEqual(packet, tokenizeCode({ content, language: id, theme }), id);
    const rows = decodeRuns(packet, content);
    assert.ok(rows, id);
    const offsets = rows.map(() => 0);
    const count = visitRuns(packet, content, (line, start, end, paint) => {
      const token = rows[line][offsets[line]++];
      assert.equal(token.offset, start);
      assert.equal(token.content, content.slice(start, end));
      assert.equal(token.color, paint.color);
    });
    assert.equal(count, rows.length);
    assert.deepEqual(offsets, rows.map(row => row.length));
    assert.deepEqual(rows.map(row => row.map(t => t.content).join('')), content.split(/\r?\n/), id);
    for (const row of rows) {
      for (const token of row) {
        assert.ok(token.content.isWellFormed(), id);
        assert.equal(content.slice(token.offset, token.offset + token.content.length), token.content, id);
      }
    }
  }
  for (const content of [sample, embedded.get(id) ?? '']) {
    assert.deepEqual(selected.highlightSyntax(content), highlightSyntax(content, id), id);
    for (const theme of ['dark', 'light']) {
      const packet = selected.tokenizeCode({ content, theme });
      assert.deepEqual(packet, tokenizeCode({ content, language: id, theme }), id);
      assert.equal(selected.renderHtml({ content, theme }), renderHtml({ content, language: id, theme }), id);
      const rows = decodeRuns(packet, content);
      assert.deepEqual(rows?.map(row => row.map(t => t.content).join('')), content.split(/\r?\n/), id);
    }
  }
}
console.log('Installed archive verified for all 235 language modules and 97 aliases, including 11,750 generated cases.');
