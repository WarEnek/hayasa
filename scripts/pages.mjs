import { metadata } from './metadata.mjs';
import { renderHtml as renderExample } from '../dist/render.js';
import { docPages } from './doc-pages.mjs';
import { articles } from './articles.mjs';
import { siteDocs } from './site-docs.mjs';
import { shikiLanguages } from '../benchmarks/compare/catalogs.mjs';
import { siteEngines } from './site-engines.mjs';
import { addGuides } from './guides.mjs';
import { integration } from '../site/integration.js';
import languages from '../dist/languages.json' with { type:'json' };
import samples from '../site/samples.json' with { type:'json' };
import { more } from '../site/more.js';
import { examples } from '../site/examples.js';
import { renderHtml } from '../dist/eight.js';
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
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
    'benchmarks/compare/site.json',
    'LICENSE',
    'NOTICE.md',
    'site/fonts/OFL.txt',
  ].map(read),
);
const { version } = JSON.parse(packageJson);
let measurements = JSON.parse(results);
if (process.argv.includes('--measure')) {
  execFileSync(process.execPath, ['release.mjs','refresh'], {cwd:'benchmarks/compare',stdio:'inherit'});
  measurements = JSON.parse(await read('benchmarks/compare/site.json'));
}
assert.equal(measurements.versions['@warenek/hayasa'], version, 'Run pnpm benchmark:release for this version');
assert.match(measurements.date, /^\d{4}-\d{2}-\d{2}$/);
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
const { base, usage, method, docs } = await siteDocs({ version, measurements, rows, content });
const example = integration('typescript', content, 'light');
const all = {...examples, ...more, ...samples};
assert.deepEqual(Object.keys(all).sort(),languages.map(l=>l.id).sort());
await Promise.all(['languages','guides','integrations'].map(folder=>mkdir(join(dir,folder), {recursive:true})));
await write('samples.json', JSON.stringify({...more,...samples}));
await write('measurements.json',JSON.stringify(measurements,null,2) + '\n');
await siteEngines(dir,languages,measurements);
const browserSize = name => (measurements.browser[name].gzip / 1000).toFixed(2);
const head = await metadata(base, dir, 'index');
const page = template
  .replace('<!-- metadata -->', () => head)
  .replace('<!-- usage -->', usage)
  .replace('<!-- method -->', method)
  .replace('<!-- example -->', () => renderExample({ content: example, language: 'javascript', theme: 'dark' }))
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

assert.equal(page.match(/<h1\b/g)?.length, 1);
assert.ok(page.includes('rel="alternate" type="text/markdown" href="' + base + 'index.md"'));
assert.ok(page.includes('href="./llms.txt"'));
await articles({ measurements, base, docs, dir });
addGuides(docs,base,languages,all);
await docPages({ base, docs, dir, languages });
await Promise.all([
  ...Object.entries(docs).map(([name, text]) => write(name, text + '\n')),
  write('notices.txt', [license, notice, 'Manrope Latin (Fontsource 5.3.2)', font].join('\n')),
  write('.nojekyll', ''),
  write('CNAME', 'hayasa.warenek.com\n'),
  write('robots.txt', 'User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n'),
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + Object.keys(docs).filter(name => name.endsWith('.md')).map(name => name === 'index.md' ? '' : name.slice(0, -3)).map((path) => '<url><loc>' + base + path + '</loc></url>').join('') + '</urlset>'),
  copyFile('site/hayasa.svg', join(dir, 'hayasa.svg')),
  copyFile('site/cards/apple-touch-icon.png', join(dir, 'apple-touch-icon.png')),
  copyFile('site/mark.svg', join(dir, 'mark.svg')),
  copyFile('site/fonts/manrope.woff2', join(dir, 'manrope.woff2')),
  build({
    entryPoints: {
      app: 'site/app.js',
      worker: 'site/worker.js',
      catalog: 'site/catalog.js',
      theme: 'site/theme.js',
      measure: 'site/measure.js',
      charts: 'site/charts.js',
      chat: 'site/chat.js',
      docs: 'site/docs.js',
      'docs-style': 'site/docs.css',
      style: 'site/style.css',
    },
    outdir: dir,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    bundle: true,
    minify: true,
    // Keep the lazy chart, its data and the editor worker on the same
    // release as the HTML even when a browser caches the old paths.
    define: {
      __HAYASA_VERSION__: JSON.stringify(version),
      __PICKER__: JSON.stringify(languages.map(({ id, name, aliases }) => [id, name, aliases, +shikiLanguages.has(id)])),
    },
    external: ['./catalog.js?v=2', './manrope.woff2', './chat.js'],
  }),
]);
const hash = async (name) => createHash('sha256').update(await read(join(dir, name))).digest('hex').slice(0, 10);
const [appHash, mascotHash, styles] = await Promise.all([
  hash('app.js'), hash('hayasa.svg'), read(join(dir, 'style.css')),
]);
const html = page
  .replace('<!-- size -->', browserSize('Hayasa'))
  .replace('<!-- compact-size -->', browserSize('Hayasa Compact'))
  .replace('<!-- styles -->', () => styles)
  .replace('<!-- appHash -->', appHash)
  .replace('<!-- mascotHash -->', mascotHash);
assert.doesNotMatch(html, /<!--/);
await write('index.html', html);
// Keep file-based Pages output while advertising the public routes served by Cloudflare.
for (const name of await readdir(dir)) {
  if (!name.endsWith('.html')) continue;
  const path = join(dir, name);
  const content = await read(path);
  await writeFile(path, content.replace(/href="([^"]*)\.html(?=["#])/g, 'href="$1'));
}
const initialFiles = ['index.html', 'app.js', 'theme.js', 'mark.svg', 'hayasa.svg', 'manrope.woff2'];
async function compressedSize(file) {
  const bytes = await readFile(join(dir, file));
  return file.endsWith('.woff2') ? bytes.length : gzipSync(bytes).length;
}
const [worker, catalog, ...initialSizes] = await Promise.all(
  ['worker.js', 'catalog.js', ...initialFiles].map(compressedSize),
);
const initial = initialSizes.reduce((sum, size) => sum + size, 0);
console.log('Initial compressed bytes', initial, 'visible editor with worker', initial + worker, 'optional catalog', catalog);
assert.ok(initial < 65 * 1024);
assert.ok(initial + worker < 80 * 1024);
