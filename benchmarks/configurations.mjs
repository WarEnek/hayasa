import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { build } from 'esbuild';
import { minify } from 'terser';
import { paintRules } from '../src/paint-rules.ts';
import assert from 'node:assert/strict';
const out = resolve(process.argv[2] || 'artifacts/configs');
mkdirSync(out, { recursive: true });
const require = createRequire(
  process.env.BENCH_ROOT ? resolve(process.env.BENCH_ROOT, 'package.json') : import.meta.url,
);
assert.equal(require('prismjs/package.json').version, '1.30.0');
const langs = JSON.parse(readFileSync('dist/languages.json'));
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
const names = (id) => [id, aliases[id], ...langs.find((l) => l.id === id).aliases].filter(Boolean);
const prim = (id) =>
  ['fluent', 'emacs-lisp'].includes(id)
    ? undefined
    : names(id)
        .map((s) => prismIds.get(s))
        .find(Boolean);

const all = langs.map((x) => x.id);
const shared = all.filter(prim);
assert.equal(shared.length, 135);
const eight = ['javascript', 'typescript', 'python', 'sql', 'html', 'css', 'rust', 'json'];
const metadata = {};
for (const [key, ids] of Object.entries({ one: eight.slice(0, 1), eight, shared, full: shared })) {
  const requested =
    key === 'full' ? Object.keys(components).filter((x) => x !== 'meta') : [...new Set(ids.map(prim))];
  const deps = require('prismjs/dependencies')(require('prismjs/components.json'), requested).getIds();
  const mapping = Object.fromEntries(ids.map((id) => [id, prim(id)]));
  const info = (metadata[key] = { mapping, requested: requested.length, components: deps.length });
  const prism = ['core', ...deps]
    .map((id) => readFileSync(require.resolve('prismjs/components/prism-' + id + '.js'), 'utf8'))
    .join('\n;');
  const entry =
    key === 'one' ? 'artifacts/hayasa-javascript.mjs' : key === 'eight' ? 'dist/eight.js' : 'dist/render.js';
  // Keep every embedded preset for markup and fenced code. Only the
  // top-level selector tables and dispatch are restricted to shared IDs.
  const plugins =
    key !== 'shared'
      ? []
      : [
          {
            name: 'shared',
            setup(api) {
              api.onLoad({ filter: /[\\/]highlight\.js$/ }, () => ({
                loader: 'ts',
                contents: readFileSync('src/highlight.ts', 'utf8')
                  .replace(
                    "import { paintRules } from './paint-rules.js';",
                    'const paintRules={' +
                      ids
                        .map(
                          (id) =>
                            JSON.stringify(id) +
                            ':' +
                            (paintRules[id] ? '()=>(' + JSON.stringify(paintRules[id]()) + ')' : 'undefined'),
                        )
                        .join(',') +
                      '};',
                  )
                  .replace('if (!id) return;', 'if (!id || !Object.hasOwn(paintRules,id)) return;'),
              }));
            },
          },
        ];
  for (const lib of ['prism', 'hayasa']) {
    const contents =
      lib === 'prism'
        ? prism + '\n;globalThis.render=(id,s)=>Prism.highlight(s,Prism.languages[id],id)'
        : "import {renderHtml} from './" +
          entry +
          "';globalThis.render=(language,content,theme='dark')=>renderHtml({language,content,theme})";
    const result = await build({
      stdin: { contents, resolveDir: process.cwd() },
      plugins,
      bundle: true,
      write: false,
      format: 'iife',
      platform: 'browser',
      target: 'es2022',
      minify: true,
      legalComments: 'none',
    });
    const { code } = await minify(result.outputFiles[0].text, { ecma: 2022, compress: { passes: 3 } });
    writeFileSync(resolve(out, key + '-' + lib + '.js'), code);
    info[lib] = [Buffer.byteLength(code), gzipSync(code).length, brotliCompressSync(code).length];
  }
  console.log(key, info.requested, info.components, info.hayasa, info.prism);
}
writeFileSync(resolve(out, 'config.json'), JSON.stringify(metadata));
