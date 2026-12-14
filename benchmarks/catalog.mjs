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
if (
  ids.length !== 235 ||
  langs.some(({ id }) => createHash('sha256').update(data[id]).digest('hex') !== manifest[id][4])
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
if (engine === 'prism') load([...new Set(ids.map(prim).filter(Boolean))]);
let shiki;
if (engine === 'js' || engine === 'wasm') {
  shiki = await createHighlighter({
    langs: [],
    themes: ['github-dark'],
    ...(engine === 'js' ? { engine: createJavaScriptRegexEngine({ forgiving: true }) } : {}),
  });
  for (const id of ids) await shiki.loadLanguage(id);
}

function renderer(id) {
  const input = { language: id, content: data[id], theme: 'dark' };
  const { content } = input;
  if (engine === 'base') return () => old(input);
  if (engine === 'hayasa') {
    for (const theme of ['dark', 'light']) {
      if (old({ ...input, theme }) !== current({ ...input, theme })) throw Error('Changed HTML for ' + id);
    }
    return () => current(input);
  }
  if (engine === 'prism') {
    const lang = prim(id);
    if (lang) return () => Prism.highlight(content, Prism.languages[lang], lang);
  } else if (engine === 'hljs') {
    // Highlight.js maps v to Verilog.
    const language = id === 'v' ? undefined : names(id).find(name => hl.getLanguage(name));
    if (language) return () => hl.highlight(content, { language }).value;
  } else if (shiki) {
    return () => shiki.codeToHtml(content, { lang: id, theme: 'github-dark' });
  }
}

const offset = Number(start);
const cases = [];
for (const id of ids.slice(offset).concat(ids.slice(0, offset))) {
  const fn = renderer(id);
  if (!fn) continue;
  const html = fn();
  if (textOf(parseFragment(html)).replaceAll('\u00a0', ' ') !== data[id].replaceAll('\u00a0', ' ')) {
    throw Error('Source mismatch for ' + id + ' in ' + engine);
  }
  cases.push({ id, fn, count: 1, times: [] });
}

let sink = 0;
function measure(fn, count) {
  const start = performance.now();
  for (let i = 0; i < count; i++) sink += fn().length;
  return ((performance.now() - start) * 1000) / count;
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
