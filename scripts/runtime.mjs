import { cp, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { transform } from 'esbuild';

// Keep editable sources in lib/. Only the distribution copy is minified.
// Keep public fields, module paths and individual grammar imports intact.
await cp('lib', 'dist/runtime', { recursive: true });
// Keep pure annotations on the word sets so single-language consumers
// can tree-shake unrelated rules.
const minified = new Set([
  'rows.js', 'literals.js', 'node-render.js', 'script-regions.js', 'guard.js', 'session.js',
  'parts.js', 'python-strings.js', 'token-edits.js', 'stream.js', 'pierre.js', 'worker-request.js', 'incremental.js',
  'packet.js', 'decode.js', 'stream-worker.js', 'render-rows.js', 'limits.js',
  'direct.js', 'direct-script.js', 'worker.js', 'render.js', 'code-highlight-tokenizer.js',
]);
const files = await readdir('dist', { recursive: true });
for (const path of files) {
  if (!path.endsWith('.js') && !path.endsWith('.d.ts')) continue;
  const file = join('dist', path);
  const parts = path.split(/[/\\]/);
  const runtime = parts[0] === 'runtime';
  const source = await readFile(file, 'utf8');
  let data = source;
  if (!runtime) {
    const prefix = parts.length === 1 ? './runtime/' : '../runtime/';
    data = data.replace(/(["'])(?:\.\.\/)+lib\//g, '$1' + prefix);
  }
  if (path.endsWith('.js') && (runtime || minified.has(path))) {
    data = (await transform(data, {
      minifyIdentifiers: true, minifySyntax: true, minifyWhitespace: path !== 'parts.js',
      target: 'es2022', format: 'esm', charset: 'utf8', supported: { 'import-attributes': true },
    })).code;
  }
  if (data !== source) await writeFile(file, data);
}
