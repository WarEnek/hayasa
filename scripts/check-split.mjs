import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

// The full HTML renderer resolves aliases without loading display metadata.
// Inspect the actual static graph before any browser tree shaking.
const renderer = await build({
  entryPoints: ['dist/render.js'], bundle: true, format: 'esm', write: false, metafile: true,
});
for (const file of ['dist/languages.json', 'dist/language-catalog.js']) {
  assert.ok(!(file in renderer.metafile.inputs), 'Full HTML import loads ' + file);
}

// Count every static dependency of the entry. Dynamic dependencies count
// toward the total budget even if a page never requests them.
const { metafile, outputFiles } = await build({
  entryPoints: ['examples/on-demand.mjs'],
  outdir: 'chunks',
  target: 'es2022',
  bundle: true,
  format: 'esm',
  splitting: true,
  write: false,
  metafile: true,
  minify: true,
});
const sizes = new Map(outputFiles.map(file => [file.path, gzipSync(file.contents).length]));
const entries = Object.keys(metafile.outputs);
const root = entries.find(key => metafile.outputs[key].entryPoint === 'examples/on-demand.mjs');
assert.ok(root);
const seen = new Set();
function initialSize(key) {
  if (seen.has(key)) return 0;
  seen.add(key);
  const size = sizes.get(resolve(key));
  assert.ok(size);
  return metafile.outputs[key].imports.reduce((sum, dependency) =>
    dependency.kind === 'dynamic-import' ? sum : sum + initialSize(dependency.path), size);
}
const initial = initialSize(root);
const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
console.log('On-demand example, gzip bytes', { initial, total });
assert.ok(initial <= 11000, 'JS and TS entry exceeds 11 kB');
assert.ok(total <= 17000, 'All eight languages exceed 17 kB');

// Use the same eager imports, wrapper and output format as the Chrome comparison.
const languages = ['javascript', 'typescript', 'python', 'sql', 'html', 'css', 'rust', 'json'];
const imports = languages.map(id => "import { renderHtml as " + id + " } from '@warenek/hayasa/languages/" + id + "'");
const contents = imports.join('\n') + '\nconst renderers = {' + languages.join(',') +
  '}\nexport function render(input) { return renderers[input.language](input) }';
const eager = await build({
  stdin: { contents, resolveDir: process.cwd() },
  bundle: true, platform: 'browser', target: 'es2022', minify: true,
  write: false, format: 'iife', globalName: 'highlighter',
});
const combined = gzipSync(eager.outputFiles[0].contents).length;
console.log('Eight languages in one bundle, gzip bytes', combined);
assert.ok(combined <= 16000, 'Eight-language renderer exceeds 16 kB');
