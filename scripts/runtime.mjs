import { packWords } from './pack-words.mjs';
import { cp, readdir, readFile, writeFile, unlink } from 'node:fs/promises';
import ts from '@typescript/typescript6';
import { join, resolve } from 'node:path';
import { specializeWords } from './script-ascii.mjs';
import { build, transform } from 'esbuild';
import { minify } from 'terser';

// Keep editable sources in lib/. Only the distribution copy is minified.
// Keep public fields, module paths and individual grammar imports intact.
await cp('lib', 'dist/runtime', { recursive: true });
// Keep pure annotations on the word sets so single-language consumers
// can tree-shake unrelated rules.
const minified = new Set([
  'colors.js', 'lexicons.js', 'html.js', 'rows.js', 'literals.js', 'node-render.js', 'script-regions.js', 'guard.js', 'session.js',
  'parts.js', 'language-ids.js', 'stream.js', 'pierre.js', 'worker-request.js', 'incremental.js',
  'packet.js', 'decode.js', 'stream-worker.js', 'render-rows.js', 'limits.js',
  'direct.js', 'direct-script.js', 'worker.js', 'render.js', 'code-highlight-tokenizer.js',
]);
// Group the private modules loaded together by the full renderer. Do this
// after creating the standalone adapters, which specialize the original files.
const groups = {
  'dialect-names': ['bindings'],
  'python-strings': ['token-edits'],
  'document-syntax': ['presets'],
};
const owners = new Map();
for (const [entry, members] of Object.entries(groups)) {
  const modules = [entry, ...members].map(name => './' + name + '.js');
  await build({
    stdin: { contents: modules.map(id => 'export * from "' + id + '";').join('\n'), resolveDir: resolve('dist') },
    outfile: 'dist/' + entry + '.js', allowOverwrite: true, target: 'es2022',
    format: 'esm', charset: 'utf8', bundle: true, minify: true,
    plugins: [{
      name: 'private-group',
      setup(api) {
        api.onResolve({ filter: /.*/ }, ({ path }) => modules.includes(path) ? undefined : { path, external: true });
      },
    }],
  });
  for (const member of members) {
    owners.set(member, entry);
    await unlink('dist/' + member + '.js');
  }
}
const files = await readdir('dist', { recursive: true });
for (const path of files) {
  if (!path.endsWith('.js') && !path.endsWith('.d.ts')) continue;
  const file = join('dist', path);
  const parts = path.split(/[/\\]/);
  const runtime = parts[0] === 'runtime';
  const source = await readFile(file, 'utf8');
  let data = parts.at(-1) === 'javascript-runtime.js' ? specializeWords(source) : source;
  if (!runtime) {
    if (path.endsWith('.js')) {
      data = data.replace(/(from\s*["']\.\.?\/)([\w-]+)(\.js["'])/g,
        (match, prefix, id, suffix) => owners.has(id) ? prefix + owners.get(id) + suffix : match);
    }
    const prefix = parts.length === 1 ? './runtime/' : '../runtime/';
    data = data.replace(/(["'])(?:\.\.\/)+lib\//g, '$1' + prefix);
  }
  if (parts[0] === 'languages' && path.endsWith('.js')) {
    // Stable local names across entries compress better in the npm archive.
    data = (await transform(data, { minifySyntax: true, minifyWhitespace: true, format: 'esm', charset: 'utf8' })).code;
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
  if (runtime && parts[1] === 'lang') {
    // Preserve insertion order and every keyword in the public grammar.
    // Small sets can grow after gzip and add a split at import time.
    const packed = packWords(data);
    if (data.length - packed.length >= 16) data = packed;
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
