import { cp, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { transform } from 'esbuild';

// Keep editable sources in lib/. Only the distribution copy is minified.
// Keep public fields, module paths and individual grammar imports intact.
await cp('lib', 'dist/runtime', { recursive: true });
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
  if (path.endsWith('.js') && (runtime || ['literals.js', 'node-render.js', 'script-regions.js', 'guard.js', 'session.js'].includes(path))) {
    data = (await transform(data, { minify: true, target: 'es2022', format: 'esm', charset: 'utf8' })).code;
  }
  if (data !== source) await writeFile(file, data);
}
