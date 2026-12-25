import samples from './samples.json' with { type: 'json' };
import { renderHtml as renderScript } from './hayasa-javascript.mjs';
import { renderHtml as renderEight } from '@warenek/hayasa/eight';
import { renderHtml as renderCompact } from '@warenek/hayasa/eight/compact';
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
  '/eight': ['renderHtml'],
  '/eight/compact': ['renderHtml'],
  '/session': ['createWorkerSession'],
})) {
  const api = await import('@warenek/hayasa' + entry);
  assert.deepEqual(Object.keys(api).sort(), names.sort(), entry);
}

assert.equal(typeof highlightInWorker, 'function');
assert.ok(themes.dark.keyword !== themes.light.keyword);
assert.equal(languageNames.length, 437);
assert.equal(codeLanguages.length, 320);
assert.deepEqual(languageNames, codeLanguages.flatMap(({ id, aliases }) => [id, ...aliases]));
assert.equal(Object.isFrozen(languageNames), true);
for (const { id } of languages) await import('@warenek/hayasa/lang/' + id);
const eight = new Set(['javascript', 'typescript', 'css', 'html', 'rust', 'json', 'sql', 'python']);
const sample = 'const n = 42; // 🐈\r\n"é" <b>foo</b>\n';
const embedded = new Map([
  ['markdown', '~~~sql\nSELECT * FROM orders;\n~~~'],
  ['hurl', '~~~xml\n<root/>\n~~~'],
  ['typescript', 'interface Page<T> { items: readonly T[] }'],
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
  const example = samples[id];
  if (example) {
    assert.deepEqual(selected.highlightSyntax(example), highlightSyntax(example, id), id);
  }
  for (let i = 0; i < 50; i++) {
    const content = Array.from({ length: random(55) }, () => fragments[random(fragments.length)]).join('');
    const theme = i % 2 ? 'dark' : 'light';
    const packet = selected.tokenizeCode({ content, theme });
    if (eight.has(id)) assert.equal(renderEight({ content, theme, language: id }), selected.renderHtml({ content, theme }), id);
    if (eight.has(id)) {
      const input = { content, theme, language: id };
      const html = renderCompact(input);
      assert.equal(html.replace(/<[^>]+>/g, ''), escaped(content), id);
      assert.equal(html, renderCompact(input), id);
    }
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
// Cover the direct and deferred Node renderers. A second call must return the
// same escaped text, including when a previous key was evicted.
for (const language of ['javascript', 'html', 'markdown', 'rust', 'sql', 'json', 'css']) {
  const selected = await import('@warenek/hayasa/languages/' + language);
  for (const n of [31, 32, 33, 63, 64, 65, 32767, 32768, 32769]) {
    const content = '<x>&\r\n🐈\n'.padEnd(n, ' ');
    for (const theme of ['dark', 'light']) {
      const expected = selected.renderHtml({ content, theme });
      for (let pass = 0; pass < 2; pass++) assert.equal(renderHtml({ content, language, theme }), expected);
    }
  }
}
const json = await import('@warenek/hayasa/languages/json');
const variations = ['\ud800', '\ufffd', '\udc00', '\r\r\n', '🐈', '\n\n'];
for (let i = 0; i < 40; i++) variations.push(String(i));
for (const variant of [...variations, ...variations.slice(0, 6)]) {
  const content = JSON.stringify({ value: '<>&'.repeat(32) }) + variant;
  const input = { content, language: 'json', theme: 'dark' };
  assert.equal(renderHtml(input), json.renderHtml(input));
  assert.equal(renderHtml(input), json.renderHtml(input));
}

// The compact CSS scanner must agree with the general grammar on unfinished
// blocks, declaration lookahead, Unicode boundaries and embedded style rows.
for (const css of [
  '', '\r\n', 'a::after { width: 1px%; color: #abc; }',
  '.foo { p:hover { margin: 2.5rem } --x: calc(1px + 2%); }',
  '/*/ a:focus {x /* c */: url("a;b")}', '𐐀 𐅀 0.3px𐀀 --é 🔥 \ud800',
  'p { content: "line\n#abc\n2"% }', "a { b: 'unfinished\\", '/* x\r\r\n2*/%',
  '-'.repeat(4096) + '1', 'a {color: red}\n<&>',
]) {
  for (const theme of ['light', 'dark']) {
    for (const language of ['css', 'html']) {
      const content = language === 'css' ? css : '<style>' + css + '</style>';
      const input = { content, language, theme };
      assert.equal(renderEight(input), renderHtml(input), language);
    }
  }
}

// Check the fixed scanners against the full renderer, including overlaps,
// embedded scripts, and comment delimiters inside literals.
for (const [language, content] of Object.entries({
  python: 'def f(x: int) -> str: # "\r\n    return f"{max(x, 2)} # {x < 3}"',
  sql: "/*/ SELECT '/*', 1 -- */\r\n/* multi\nline */ SELECT 2",
  json: '// /*\r\n{"x":"//", /*/ "y":1}',
  rust: "fn f<'a>(x: &'a str) { /*/ let c = '/'; // */\n}",
  html: '<!-- <b> -->\r\n<script>const x = "<i>";\nif (x && y) f()</script><p>&amp;</p>',
})) {
  for (const theme of ['light', 'dark']) {
    const input = { language, content, theme };
    assert.equal(renderEight(input), renderHtml(input), language);
  }
}

// Repainting must see the current theme, language and exact UTF-16 source.
for (const language of eight) {
  const source = 'const x = "<&>"; /* 😀 */\r\n';
  for (const content of [source, source + ' ', source, source.repeat(1300), source]) {
    for (const theme of ['light', 'dark', 'dark']) {
      const input = { language, content, theme };
      assert.equal(renderEight(input), renderHtml(input), language);
    }
  }
}

// Compare successive revisions against uncached, single-language scanners.
// A later edit must be able to change the meaning of an earlier line.
for (const [language, revisions] of Object.entries({
  css: [
    'a{color:red}\r\nb{width:1px}\nc{}',
    'a{color:red}\r\nb{width:2.5em}\nc{}',
    'a{color:red}\r\nb{width:calc(1px}\n) {x:y}',
    'a{color:red}\r\nb{width:calc(1px}\n);',
    'a{color:red}\r\n/* }\n*/ .é{content:"<&>"}',
    'a{color:red}\r\n/* }\n.é{content:"<&>"}',
    'a{color:red}\r\n', 'a{color:red}\n\n', 'a{color:red}\n𐐀{}',
  ],
  sql: [
    'SELECT Work, worK, Status, VarChar, TEXT, Recovery FULL, dbo.name FROM MyTable',
    'select 1;\nselect \x60a\nb', 'select 1;\nselect \x60a\nb\x60;', 'select 1;\nGO\nselect 2;',
  ],
  json: ['{\n"x": /*\n1\n*/ 2}', '{\n"x": /*\n1\n3}', '{\n"x": "<&>😀"}', '{\n"x": 2}', '{\n', ''],
  python: [
    'from functools import reduce\nx = "foo"\n', 'x = RF"{n}"\ny = Fr\'{s}\'\nz = F"{x!r}"',
    'x = 1\r\ny = f"""{x}\n{x!s}"""', 'x = 1\r\ny = f"""{x}\n{2}"""', 'x = 1\r\ny = 2',
  ],
  rust: ['let x = 1;\nx.\nname();', 'let x = 1;\nx.\nother();', 'let x = 1;\n/*\nx.\n*/ other();'],
  javascript: ['const s = type;\n', 'const s = type;\ninterface X {}', 'const s = type;\n/*'],
  typescript: [
    'type T = { id: string, count: number, value: unknown, obj: object, flag?: boolean };',
    'let f = <T\n', 'let f = <T\n>(v:T) => v', 'let f = <T\n a="&"/>',
  ],
  html: [
    '<style>a{}\n</style>', '<style>a{}\nb{width:2em}</style>', '<style>a{}\n<script>',
    '<a>\n<script>\nconst x = 1\n</script>\n<p>&amp;</p>',
    '<b>\n<script>\nconst x = 1\n</script>\n<p>&amp;</p>',
    '<b>\n<script>\nconst x = 1\n</script>\n<p>😀</p>',
    '<script><![CDATA[\nlet x = "<&>";\n]]></script>\n<style>h1 {color:red}</style>',
    '<script><![CDATA[]]></script>', '<style>\r\r\na{}\n</style>', '<script>let x = 0\r\r\nf(x)</script>',
  ],
})) {
  const selected = await import('@warenek/hayasa/languages/' + language);
  for (const content of [...revisions, ...revisions.toReversed()]) {
    for (const theme of ['dark', 'light', 'dark']) {
      assert.equal(renderEight({ language, content, theme }), selected.renderHtml({ content, theme }), language);
    }
  }
}

// A newline in a raw body, comment or attribute cannot restart HTML.
for (const opener of ['<a>', '<a title="', '<!--', '<title>', '<style>', '<script>', '<a>']) {
  const content = '<p>&amp;</p>\r\n' + opener + '\n<b>body</b>\n">\n-->\n</title>\n</style>\n</script>\nend';
  const input = { language: 'html', content, theme: 'dark' };
  assert.equal(renderEight(input), renderHtml(input), opener);
}

// Reuse a suffix only when both versions reach it in the same lexical
// state. Cover offset shifts, CRLF, split ranges and edits spanning rows.
for (const language of ['css', 'python', 'sql', 'rust', 'json']) {
  const selected = await import('@warenek/hayasa/languages/' + language);
  const suffix = 'b{color:red}\r\n"<&>😀"\nnext = 42\n';
  for (const prefix of ['', 'a{}\n']) {
    for (const change of ['x{}\n', 'yz{}\r\n', '{}\n', '/*\n', '\x22\x22\x22\n', 'x.\n', '\x60x\n',
      'x{y:calc(1}\n', 'foo{}\nbar{}\n', 'x{}', '', 'x{}\n']) {
      const content = prefix + change + suffix;
      for (const theme of ['light', 'dark']) {
        assert.equal(renderEight({ language, content, theme }), selected.renderHtml({ content, theme }), language);
      }
    }
  }
}

const generated = {
  javascript: ['\n// 0\n/* 0 */', '/*0', 'fn<Map<A0, B>>(arg)', '<div>{x0', '/** @property {string} label */\nexport class Data0 {}', 'export function nth0(a) { return a[0] + 0; }', 'const value0 = <a href="#">0</a>;'],
  typescript: ['interface Box0<T> { item: T, index: 0 }', 'const fn0 = <T,>(x: T) => x;'],
  python: ['def f0(x):\n    return x + 0', 'message = \x22\x22\x22unfinished 0'],
  sql: ["SELECT comment, property FROM events WHERE id = 0;", "select id, status from orders where id = 0;", "select 'incomplete 0;"],
  html: ['<button id="id0">0 &amp; 🐈</button>', '<script>const n = 0;'],
  css: ['.n0 { color: #000; margin: 0px; }', '.card0 { color: var(--a; }'],
  rust: ['fn f0(x: i32) -> u32 { x as u32 + 0 }', "fn x0<'a>(s: &'a str) { /* 0 }"],
  json: ['{"n":0,"x":"<>&"}', '/* 0'],
};
for (const [language, samples] of Object.entries(generated)) {
  const selected = await import('@warenek/hayasa/languages/' + language);
  for (const sample of samples) {
    const content = Array.from({ length: 100 }, (_, i) => sample.replaceAll('0', String(i))).join('\n\n');
    for (const theme of ['light', 'dark']) {
      const expected = selected.renderHtml({ content, theme });
      const input = { content, language, theme };
      if (language === 'javascript') assert.equal(renderScript(input), expected, language);
      assert.equal(renderEight(input), expected, language);
      assert.equal(renderHtml(input), expected, language);
      assert.equal(renderHtml(input), expected, language);
    }
  }
}
function escaped(text) {
  return text.replaceAll('\r\n', '\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

// Exercise the compact entry with both themes, embedded scripts, partial
// literals, changed row boundaries and an uncached large file.
for (const language of eight) {
  const content = embedded.get(language) ?? 'const n = 1; // comment';
  for (const theme of ['dark', 'light']) {
    const input = { content, theme, language };
    const html = renderCompact(input);
    assert.ok(new Set(html.match(/color:#[0-9a-f]{6}/g)).size >= 2, language);
    assert.equal(html, renderCompact(input));
    assert.equal(html.replace(/<[^>]+>/g, ''), escaped(content));
  }
}
for (const language of ['javascript', 'typescript', 'html']) {
  for (const body of ['const a = 1;', '/*', '\x60unfinished', 'const t = \x60x\\\x60y\x60;', '*/', ' '.repeat(32769)]) {
    const script = body + '\r\nconst x = "<img>&😀";\nfoo(x)';
    const content = language === 'html' ? '<script>' + script + '</script>' : script;
    const input = { language, content, theme: 'dark' };
    const html = renderCompact(input);
    assert.equal(html.replace(/<[^>]+>/g, ''), escaped(content));
    renderCompact({ ...input, content: '' });
    assert.equal(renderCompact(input), html, 'fresh render of ' + language);
    if (language === 'html') {
      const inner = renderCompact({ ...input, content: script, language: 'javascript' });
      assert.ok(html.includes(inner.slice(inner.indexOf('>', 5) + 1, -'</code></pre>'.length)));
    }
  }
}
for (const language of ['constructor', '__proto__', 'toString']) {
  assert.equal(renderCompact({ language, content: '<&>', theme: 'dark' }), '<pre><code>&lt;&amp;&gt;</code></pre>');
  assert.equal(renderEight({ language, content: '<&>', theme: 'dark' }), '<pre><code>&lt;&amp;&gt;</code></pre>');
}
console.log('Installed archive verified for all 320 language modules and 117 aliases, including 16,000 generated cases.');
