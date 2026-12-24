import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { examples } from '../site/examples.js';
import languages from '../dist/languages.json' with { type: 'json' };
import { parseFragment } from '../benchmarks/compare/node_modules/parse5/dist/index.js';

const dir = 'artifacts/pages';
const base = 'https://hayasa.warenek.com/';
const read = (file) => readFile(join(dir, file), 'utf8');
const files = new Set((await readdir(dir, { recursive: true })).map((p) => p.replaceAll('\\', '/')));
const pages = new Map();
const links = [];
const sitemap = await read('sitemap.xml');
for (const path of files) {
  if (!path.endsWith('.html')) continue;
  const page = await read(path);
  const url = base + (path === 'index.html' ? '' : path.slice(0, -5));
  assert(page.includes('<link rel="canonical" href="' + url + '">'), path);
  assert(sitemap.includes('<loc>' + url + '</loc>'), path);
  assert(files.has(path.replace(/\.html$/, '.md')), path);
  assert(!page.includes('on undefined'), path);
  assert.equal(page.match(/<h1\b/g)?.length, 1, path);
  pages.set(url, new Set(Array.from(page.matchAll(/\bid="([^"]+)"/g), (m) => m[1])));
  for (const [, href] of page.matchAll(/(?:href|src)="([^"]+)"/g)) links.push([url, href]);
}
for (const [, href] of JSON.parse(await read('search.json'))) links.push([base, href]);
for (const [from, href] of links) {
  const url = new URL(href, from);
  if (url.origin !== new URL(base).origin) continue;
  const target = url.origin + url.pathname;
  const fail = from + ' -> ' + href;
  if (!pages.has(target)) {
    assert(files.has(url.pathname.slice(1)), fail);
    continue;
  }
  if (url.hash && !url.hash.startsWith('#lang=')) assert(pages.get(target).has(url.hash.slice(1)), fail);
}
const samples = { ...examples, ...JSON.parse(await read('samples.json')) };
const text = (node) => node.value ?? node.childNodes.map(text).join('');
for (const { id } of languages) {
  assert(pages.has(base + 'languages/' + id), id);
  const content = samples[id];
  assert(content.length > 0 && content.length <= 16000, id);
  const { renderHtml } = await import('@warenek/hayasa/languages/' + id);
  for (const theme of ['light', 'dark']) {
    const markup = renderHtml({ content, theme });
    assert.equal(text(parseFragment(markup)), content, id);
  }
}
const charts = JSON.parse(await read('charts.json'));
const raw = JSON.parse(await read('measurements.json'));
const { version } = JSON.parse(await readFile('package.json', 'utf8'));
assert.equal(raw.versions['@warenek/hayasa'], version);
assert.equal(charts[0].version, version);
assert.equal(Object.keys(raw.samples).length, 13);
const index = await read('index.html');
assert((await read('app.js')).includes('charts.js?v=' + version));
assert((await read('charts.js')).includes('charts.json?v=' + version));
for (const row of charts) {
  assert(files.has(row.file), row.file);
  for (const k of ['cold', 'first', 'warm', 'start', 'middle', 'edited', 'memory', 'gzip']) {
    assert(index.includes('data-metric="' + k + '"'), k);
    assert(Number.isFinite(row[k]) && row[k] > 0, row.name + ' ' + k);
    if (k === 'gzip') continue;
    const key = k === 'memory' ? 'retained' : k;
    const values = raw.samples[row.name].map(sample => sample[key]).sort((a, b) => a - b);
    assert.equal(row[k], values[3] / (k === 'memory' ? 1048576 : 1), row.name + ' ' + k);
  }
}
console.log(
  'Validated',
  pages.size,
  'pages,',
  links.length,
  'links and',
  languages.length,
  'examples in both themes',
);
