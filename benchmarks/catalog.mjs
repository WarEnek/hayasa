import { parseFragment } from 'parse5';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { renderHtml as old } from './base/render.js';
import { renderHtml as current } from './candidate/render.js';
import Prism from 'prismjs';
import load from 'prismjs/components/index.js';
import hl from 'highlight.js';
import { createHighlighter, createJavaScriptRegexEngine } from 'shiki';
import { createRequire } from 'node:module';
const textOf = (node) => (node.nodeName === '#text' ? node.value : node.childNodes.map(textOf).join(''));
const require = createRequire(import.meta.url);
const data = JSON.parse(readFileSync('data.json'));
const langs = require('./languages.json');
const aliases = {
  'actionscript-3': 'actionscript',
  apache: 'apacheconf',
  bat: 'batch',
  coffee: 'coffeescript',
  docker: 'dockerfile',
  'emacs-lisp': 'elisp',
  'fortran-fixed-form': 'fortran',
  'fortran-free-form': 'fortran',
  html: 'markup',
  make: 'makefile',
  'objective-c': 'objectivec',
  po: 'gettext',
  proto: 'protobuf',
  regexp: 'regex',
  shellscript: 'bash',
  shellsession: 'shell-session',
  'ssh-config': 'sshconfig',
  'system-verilog': 'systemverilog',
  tex: 'latex',
  viml: 'vim',
  wasm: 'wasm',
  wolfram: 'mathematica',
  xsl: 'xml',
};
const components = require('prismjs/components.json').languages;
const prismIds = new Map();
for (const [id, c] of Object.entries(components))
  for (const alias of [id, ...[c.alias].flat().filter(Boolean)]) prismIds.set(alias, id);
const ids = Object.keys(data);
const manifest = require('./manifest.json');
const extra = process.argv[4] === '--extra';
if (
  ids.length !== (extra ? 96 : 235) ||
  Object.keys(manifest).some(id => createHash('sha256').update(data[id]).digest('hex') !== manifest[id][4])
)
  throw Error('Corpus mismatch');
const names = (id) => [id, aliases[id], ...langs.find((l) => l.id === id).aliases].filter(Boolean);
const prim = (id) =>
  ['fluent', 'emacs-lisp'].includes(id)
    ? undefined
    : names(id)
        .map((s) => prismIds.get(s))
        .find(Boolean);
const [, , engine, start] = process.argv;
if (engine === 'prism' || engine === 'paired') load([...new Set(ids.map(prim).filter(Boolean))]);
let shiki;
if (engine === 'js' || engine === 'wasm') {
  shiki = await createHighlighter({
    langs: [],
    themes: ['github-dark'],
    ...(engine === 'js' ? { engine: createJavaScriptRegexEngine({ forgiving: true }) } : {}),
  });
  for (const id of ids) await shiki.loadLanguage(id);
}

function renderer(id, mode = engine) {
  const input = { language: id, content: data[id], theme: 'dark' };
  const { content } = input;
  if (mode === 'base') return () => old(input);
  if (mode === 'hayasa') {
    for (const theme of ['dark', 'light']) {
      if (old({ ...input, theme }) !== current({ ...input, theme })) throw Error('Changed HTML for ' + id);
    }
    return () => current(input);
  }
  if (mode === 'prism') {
    const lang = prim(id);
    if (lang) return () => Prism.highlight(content, Prism.languages[lang], lang);
  } else if (mode === 'hljs') {
    // Highlight.js maps v to Verilog.
    const language = id === 'v' ? undefined : names(id).find(name => hl.getLanguage(name));
    if (language) return () => hl.highlight(content, { language }).value;
  } else if (shiki) {
    return () => shiki.codeToHtml(content, { lang: id, theme: 'github-dark' });
  }
}

const offset = Number(start);
let sink = 0;
function measure(fn, count) {
  const start = performance.now();
  for (let i = 0; i < count; i++) sink += fn().length;
  return ((performance.now() - start) * 1000) / count;
}

if (engine === 'paired') {
  runPaired();
} else {
  runIsolated();
}

function runPaired() {
  const pairs = [];
  for (const id of ids.slice(offset).concat(ids.slice(0, offset))) {
    const prism = renderer(id, 'prism');
    if (!prism) continue;
    const hayasa = renderer(id, 'hayasa');
    for (const fn of [hayasa, prism]) {
      if (textOf(parseFragment(fn())).replaceAll('\u00a0', ' ') !== data[id].replaceAll('\u00a0', ' ')) {
        throw Error('Paired source mismatch for ' + id);
      }
    }
    pairs.push({ id, render: [hayasa, prism], count: 1, times: [[], []] });
  }
  // Both renderers process the same number of copies. Alternate the first
  // renderer each pass and each file to balance scheduling drift.
  for (let pass = -6; pass < 18; pass++) {
    for (const [index, pair] of pairs.entries()) {
      const first = (index + pass + offset) & 1;
      const a = measure(pair.render[first], pair.count);
      const b = measure(pair.render[1 - first], pair.count);
      if (pass < 0) {
        pair.count = Math.min(200, Math.max(1, Math.ceil(1000 / (a + b))));
      } else {
        pair.times[first].push(+a.toFixed(3));
        pair.times[1 - first].push(+b.toFixed(3));
      }
    }
  }
  if (pairs.length !== (extra ? 96 : 135) || !sink) throw Error('Incomplete paired run');
  console.log(JSON.stringify(Object.fromEntries(pairs.map(({ id, times }) => [id, times]))));
}

function runIsolated() {
  const cases = [];
  const matched = process.argv[4] === '--matched';
  for (const id of ids.slice(offset).concat(ids.slice(0, offset))) {
    if (matched && !prim(id)) continue;
    const fn = renderer(id);
    if (!fn) continue;
    const html = fn();
    if (textOf(parseFragment(html)).replaceAll('\u00a0', ' ') !== data[id].replaceAll('\u00a0', ' ')) {
      throw Error('Source mismatch for ' + id + ' in ' + engine);
    }
    cases.push({ id, fn, count: 1, times: [] });
  }

  // Warm the entire catalog before sampling. All calls still parse fresh input.
  for (let pass = 0; pass < 5; pass++) {
    for (const item of cases) {
      const us = measure(item.fn, 1);
      item.count = Math.min(200, Math.max(1, Math.ceil(500 / us)));
    }
  }
  for (let pass = 0; pass < 9; pass++) {
    for (const item of cases) item.times.push(+measure(item.fn, item.count).toFixed(3));
  }
  if (!sink) throw Error('Empty output');
  console.log(JSON.stringify(Object.fromEntries(cases.map(({ id, times }) => [id, times]))));
}
