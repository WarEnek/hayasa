import { unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { languages } from '../lib/lang.js';

// The high-level resolver only uses canonical IDs and grammar options.
const native = languages.filter(lang => lang.config);
const imports = native.map(({ id }, i) => "import * as p" + i + " from '../lib/lang/" + id + ".js'");
const configs = native.map(({ id }, i) => "{id:'" + id + "',config:p" + i + "}");
const contents = [
  ...imports,
  "import { createResolver } from './resolver.js';",
  "import { extensions } from './rules.js';",
  "export const preset = createResolver(extensions, [" + configs.join(',') + "]);",
].join('\n');

// These modules are also used by embedded or direct grammars. Keep a single instance.
const embedded = ['css', 'html', 'javascript', 'kotlin', 'php', 'python', 'ruby', 'typescript', 'sql'];
const shared = new Map(['./resolver.js', '../lib/core.js', '../lib/shared.js', '../lib/presets/javascript-runtime.js',
  ...embedded.map(id => '../lib/lang/' + id + '.js')].map(path => [resolve('dist', path), path]));
await build({
  stdin: { contents, resolveDir: 'dist' }, outfile: 'dist/presets.js',
  bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', minify: true,
  plugins: [{
    name: 'shared',
    setup(api) {
      api.onResolve({ filter: /.*/ }, args => {
        const file = resolve(args.resolveDir, args.path);
        if (shared.has(file)) return { path: shared.get(file), external: true };
      });
    },
  }],
});
await unlink('dist/rules.js');

// Fold private passes into their owner while keeping shared modules external.
const groups = {
  engine: ['block-syntax', 'html', 'paint-context', 'regions', 'smcl', 'string-parser', 'wenyan',
    'jvm-names', 'language-rules', 'shell-syntax', 'tag-styles', 'token-edits'],
  resolver: ['comments'],
  'structured-lines': ['config-lines'],
  highlight: ['paint-rules'],
};
await Promise.all(Object.entries(groups).map(async ([entry, members]) => {
  const files = new Set(members.map(id => './' + id + '.js'));
  await build({
    entryPoints: ['dist/' + entry + '.js'], outdir: 'dist', allowOverwrite: true,
    format: 'esm', target: 'es2022', charset: 'utf8', minify: true, bundle: true,
    plugins: [{
      name: 'private-modules',
      setup(api) {
        api.onResolve({ filter: /^\./ }, args => !args.importer || files.has(args.path) ? undefined : { path: args.path, external: true });
      },
    }],
  });
  for (const name of members) await unlink('dist/' + name + '.js');
}));
