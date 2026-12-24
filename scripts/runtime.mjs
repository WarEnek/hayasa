import { cp, readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import ts from '@typescript/typescript6';
import { join, resolve } from 'node:path';
import { specializeWords } from './script-ascii.mjs';
import { transform } from 'esbuild';
import { minify } from 'terser';

// Keep editable sources in lib/. Only the distribution copy is minified.
// Keep public fields, module paths and individual grammar imports intact.
await cp('lib', 'dist/runtime', { recursive: true });
// Keep pure annotations on the word sets so single-language consumers
// can tree-shake unrelated rules.
const minified = new Set([
  'html.js', 'rows.js', 'literals.js', 'node-render.js', 'script-regions.js', 'guard.js', 'session.js',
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
  let data = parts.at(-1) === 'javascript-runtime.js' ? specializeWords(source) : source;
  if (!runtime) {
    const prefix = parts.length === 1 ? './runtime/' : '../runtime/';
    data = data.replace(/(["'])(?:\.\.\/)+lib\//g, '$1' + prefix);
  }
  if (parts[0] === 'languages' && path.endsWith('.js')) {
    // Stable local names across entries compress better in the npm archive.
    data = (await transform(data, { minifyWhitespace: true, format: 'esm', charset: 'utf8' })).code;
  } else if (path.endsWith('.js') && (runtime || minified.has(path))) {
    data = (await transform(data, {
      minifyIdentifiers: true, minifySyntax: true, minifyWhitespace: path !== 'parts.js',
      target: 'es2022', format: 'esm', charset: 'utf8', supported: { 'import-attributes': true },
    })).code;
  }
  // esbuild drops purity annotations when stripping whitespace. Preserve
  // them so consumers can still discard unused language-specific sets.
  if (path === 'parts.js') {
    const result = await minify(data, {
      module: true, compress: false, mangle: false, format: { preserve_annotations: true },
    });
    if (!result.code) throw new Error('Empty parts module');
    data = result.code;
  }
  if (data !== source) await writeFile(file, data);
}

// Keep the type graph rooted at package exports, including wildcard entries.
// Private passes folded into another JS module do not need orphan declarations.
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const roots = Object.values(pkg.exports).map(entry => entry.types).filter(path => !path.includes('*'));
for (const path of files) {
  if (path.startsWith('runtime') && path.endsWith('.d.ts')) roots.push(join('dist', path));
}
const program = ts.createProgram(roots, { module: ts.ModuleKind.NodeNext, noLib: true, types: [] });
const keep = new Set(program.getSourceFiles().map(file => resolve(file.fileName)));
for (const path of files) {
  const file = resolve('dist', path);
  if (path.endsWith('.d.ts') && !keep.has(file)) await unlink(file);
}
