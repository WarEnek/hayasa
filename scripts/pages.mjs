import { metadata } from './metadata.mjs';
import { docPages } from './doc-pages.mjs';
import { articles } from './articles.mjs';
import { siteDocs } from './site-docs.mjs';
import { examples } from '../site/examples.js';
import { renderHtml } from '../dist/eight.js';
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const dir = 'artifacts/pages';
const read = (path) => readFile(path, 'utf8');
const write = (path, text) => writeFile(join(dir, path), text);
const [template, packageJson, results, license, notice, font] = await Promise.all(
  [
    'site/index.html',
    'package.json',
    'benchmarks/compare/results.json',
    'LICENSE',
    'NOTICE.md',
    'site/fonts/OFL.txt',
  ].map(read),
);
const { version } = JSON.parse(packageJson);
const measurements = JSON.parse(results);
const rows = Object.entries(measurements.samples)
  .map(([name, samples]) => {
    assert.match(name, /^[a-zA-Z. ]+$/);
    const times = samples.map((sample) => sample.cold).sort((a, b) => a - b);
    assert.equal(times.length, 7);
    return [name, times[3]];
  })
  .sort((a, b) => a[1] - b[1])
  .slice(0, 5);
const table = rows
  .map(([name, ms]) => '<tr><th scope="row">' + name + '</th><td>' + ms.toFixed(2) + ' ms</td></tr>')
  .join('');
const content = examples.typescript;
const { base, usage, method, example, docs } = await siteDocs({ version, measurements, rows, content });
await mkdir(dir, { recursive: true });
const head = await metadata(base, dir, 'index');
const page = template
  .replace('<!-- metadata -->', () => head)
  .replace('<!-- usage -->', usage)
  .replace('<!-- method -->', method)
  .replace('<!-- example -->', () => example.replaceAll('&', '&amp;').replaceAll('<', '&lt;'))
  .replace('<!-- results -->', table)
  .replace('<!-- version -->', version)
  .replace('<!-- input -->', () => content.replaceAll('&', '&amp;').replaceAll('<', '&lt;'))
  .replace('<!-- preview -->', () => renderHtml({ content, language: 'typescript', theme: 'light' }))
  .replace(
    '<!-- lines -->',
    content
      .split('\n')
      .map((_, i) => i + 1)
      .join('\n'),
  );
assert.doesNotMatch(page, /<!--/);
assert.equal(page.match(/<h1\b/g)?.length, 1);
assert.ok(page.includes('rel="alternate" type="text/markdown" href="' + base + 'index.md"'));
assert.ok(page.includes('href="./llms.txt"'));
await docPages({ base, docs, dir });
await articles({ measurements, base, docs, dir });
await Promise.all([
  write('index.html', page),
  ...Object.entries(docs).map(([name, text]) => write(name, text + '\n')),
  write('notices.txt', [license, notice, 'Manrope Latin (Fontsource 5.3.2)', font].join('\n')),
  write('.nojekyll', ''),
  write('CNAME', 'hayasa.warenek.com\n'),
  write('robots.txt', 'User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n'),
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + Object.keys(docs).filter(name => name.endsWith('.md')).map(name => name === 'index.md' ? '' : name.replace('.md', '.html')).map((path) => '<url><loc>' + base + path + '</loc></url>').join('') + '</urlset>'),
  copyFile('.github/hayasa.svg', join(dir, 'hayasa.svg')),
  copyFile('site/cards/apple-touch-icon.png', join(dir, 'apple-touch-icon.png')),
  copyFile('site/mark.svg', join(dir, 'mark.svg')),
  copyFile('site/fonts/manrope.woff2', join(dir, 'manrope.woff2')),
  build({
    entryPoints: {
      app: 'site/app.js',
      worker: 'site/worker.js',
      catalog: 'dist/render.js',
      style: 'site/style.css',
    },
    outdir: dir,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    bundle: true,
    minify: true,
    external: ['./catalog.js', './manrope.woff2'],
  }),
]);
const files = [
  'index.html',
  'style.css',
  'app.js',
  'worker.js',
  'mark.svg',
  'hayasa.svg',
  'manrope.woff2',
  'catalog.js',
  'notices.txt',
  '.nojekyll',
];
const sizes = await Promise.all(
  files.map(async (file) => {
    const bytes = await readFile(join(dir, file));
    return file.endsWith('.woff2') ? bytes.length : gzipSync(bytes).length;
  }),
);
const initial = sizes.slice(0, 7).reduce((sum, size) => sum + size, 0);
console.log('Initial compressed bytes', initial, 'optional catalog', sizes[7]);
assert.ok(initial < 100 * 1024);
