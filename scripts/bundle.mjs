import { packWords } from './pack-words.mjs';
import { copyFile, readFile, unlink, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { resolve } from 'node:path';
import { specializeWords } from './script-ascii.mjs';
import { build } from 'esbuild';
import { dark, light } from '../dist/html-tags.js';
import { embedded } from '../dist/embedded-presets.js';
import { preset } from '../dist/presets.js';
import { colors, encodeWords, lexicons } from './grammar-tables.mjs';
import assert from 'node:assert/strict';
import { languages } from '../lib/lang.js';

// The high-level resolver only uses canonical IDs and grammar options.
function registry(entries, includeEmbedded) {
  const imports = ["import { createPreparedResolver as createResolver } from './resolver.js';"];
  const configs = [];
  for (const { id, config } of entries) {
    // Vue and Svelte re-export HTML. Avoid bundling the embedded scanner twice.
    const sharedIndex = includeEmbedded ? embedded.findIndex(entry => isDeepStrictEqual(entry.config, config)) : -1;
    if (sharedIndex >= 0) {
      configs.push("{id:'" + id + "',config:embedded[" + sharedIndex + "].config}");
      continue;
    }
    const name = 'p' + configs.length;
    imports.push("import * as " + name + " from '../lib/lang/" + id + ".js';");
    // Static property reads let esbuild skip the namespace getters.
    const resolved = preset(id);
    const props = Object.keys(config).map(key => {
      // Specialize only changed sets. Preserve callbacks and shared base sets.
      if ((key === 'keywords' || key === 'typeKeywords') && !isDeepStrictEqual(config[key], resolved[key])) {
        return key + ':new Set(' + JSON.stringify([...resolved[key]]) + ')';
      }
      return key + ':' + name + '.' + key;
    });
    for (const key of ['keywords', 'typeKeywords']) {
      if (!(key in config)) assert.equal(resolved[key], undefined, id + ' missing ' + key);
    }
    configs.push("{id:'" + id + "',config:{" + props.join(',') + "}}");
  }
  if (includeEmbedded) {
    imports.push("import { embedded } from './embedded-presets.js';", "import { extensions } from './rules.js';");
    imports.push("export const preset = createResolver(extensions, [...embedded," + configs.join(',') + "]);");
  } else {
    imports.push("export const embedded = [" + configs.join(',') + "];",
      "export const nativePreset = createResolver({}, embedded);");
  }
  return imports.join('\n');
}

await lexicons.write();
await colors.write();
await writeFile('dist/rules.js', lexicons.registry('extensions'));
await writeFile('dist/paint-rules.js', colors.registry('paintRules'));

const native = languages.filter(lang => lang.config && !embedded.some(entry => entry.id === lang.id));
// Reuse the embedded grammars in both the document and full language paths.
// Keep the tokenizer and shared scanner outside both bundles.
const shared = new Map(['./resolver.js', '../lib/core.js', '../lib/shared.js',
  '../lib/presets/javascript-runtime.js'].map(path => [resolve('dist', path), path]));
const common = {
  bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', minify: true, allowOverwrite: true,
  plugins: [{
    name: 'shared',
    setup(api) {
      api.onResolve({ filter: /.*/ }, args => {
        const file = resolve(args.resolveDir, args.path);
        if (shared.has(file)) return { path: shared.get(file), external: true };
      });
    },
  }],
};
await build({ ...common, stdin: { contents: registry(embedded, false), resolveDir: 'dist' }, outfile: 'dist/embedded-presets.js' });
shared.set(resolve('dist/language-ids.js'), './language-ids.js');
shared.set(resolve('dist/lexicons.js'), './lexicons.js');
shared.set(resolve('dist/embedded-presets.js'), './embedded-presets.js');
await build({ ...common, stdin: { contents: registry(native, true), resolveDir: 'dist' }, outfile: 'dist/presets.js' });
await unlink('dist/rules.js');

// Fold private passes into their owner while keeping shared modules external.
const groups = {
  'dialect-names': [],
  bindings: [],
  'document-syntax': [],
  engine: ['bash', 'block-syntax', 'paint-context', 'regions', 'smcl', 'string-parser', 'wenyan',
    'jvm-names', 'language-rules', 'shell-syntax', 'tag-styles'],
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

// Pack static word lists in private bundles. Public presets retain their
// original exports. Only single words without escapes can use this encoding.
for (const entry of ['presets', 'embedded-presets', 'engine']) {
  const path = 'dist/' + entry + '.js';
  const source = await readFile(path, 'utf8');
  const packed = packWords(source);
  // Share a single dictionary across all membership-only preset sets.
  if (entry !== 'engine') {
    const source = packed.replace(/new Set\("([\w@ -]+)"\.split\(" "\)\)/g, (_, words) =>
      'new Set(decodeWords(' + JSON.stringify(encodeWords('lex', '', words)) + ')[2].split(" "))');
    await writeFile(path, 'import {unpack as decodeWords} from "./lexicons.js";' + source);
  } else {
    await writeFile(path, packed);
  }
}

// Resolve palette and class boundaries once, before shipping the renderer.
await writeFile('dist/html-tags.js',
  'export const dark=' + JSON.stringify(dark) + ',light=' + JSON.stringify(light) + ';');

await copyFile('src/node-render.js', 'dist/node-render.js');

// A fixed-option entry has no keyword overrides, callback hooks or key pass.
const source = specializeWords(await readFile('lib/presets/javascript-runtime.js', 'utf8'));
// The fixed scanner and its nested type-argument scans always have a sink.
const fixed = source.replace('const customizable = true', '')
  // Keep only TS additions in the second set. The fixed scanner never
  // accepts overridden keywords and resolves the dialect at most once.
  .replace('...Keywords_Js,', '')
  .replace(/const tsKeywords = [\s\S]*?\.has\(word\)\n\n/, [
    'const tsKeywords = () => isTs ??= isLikelyTypeScript(code)',
    'const hasKeyword = word => Keywords_Js.has(word) || Keywords_Ts.has(word) && tsKeywords()',
    '',
  ].join('\n'))
  .replace('tsKeywords() === Keywords_Ts', 'tsKeywords()')
  // Avoid compiling Unicode property tables for ASCII identifiers.
  .replace('/^[0-9A-Z\\p{Lu}]/u.test(str)', '(str.charCodeAt(0) < 128 ? /^[0-9A-Z]/ : /^\\p{Lu}/u).test(str)')
  // Both predicates only receive a single UTF-16 unit.
  .replace(/const (Signs|JSXBrackets) = new Set\((.*)\)/g, 'const $1 = $2')
  .replaceAll('Signs.has(', 'Signs.includes(')
  .replaceAll('JSXBrackets.has(', 'JSXBrackets.includes(')
  .replace('if (emit) emit(type, current)\n      else tokens.push([type, current])', 'emit(type, current)')
  .replace(/const \{\s*onCommentStart,\s*onCommentEnd,\s*\} = mergedOptions/, '')
  .replaceAll('onCommentStart === isCommentStart_Js', 'true')
  .replace('const startCommentType = onCommentStart(curr, next, i, code)', '')
  .replace('onCommentStart(curr, next, i, code)', 'isCommentStart_Js(curr, next)')
  .replace('__strTokenStart = tokens.length', '')
  .replace('isStringClose = true', '')
  .replace('return tokens\n}', '\n}');
assert.ok(!fixed.includes('const customizable = true'));
assert.ok(!fixed.includes('else tokens.push([type, current])'));
assert.ok(!fixed.includes('} = mergedOptions'));
assert.ok(!fixed.includes('keywordSet') && !fixed.includes('...Keywords_Js') && fixed.includes('&& tsKeywords()'));
await build({
  define: { customizable: 'false' },
  stdin: { contents: fixed.replace('export function isLikelyTypeScript', 'function isLikelyTypeScript')
    .replace('export { tokenize }', 'export { Keywords_Js, Keywords_Ts }').replace("from '../shared.js'", "from '../lib/shared.js'") },
  outfile: 'dist/fixed-script.js', bundle: true, packages: 'external', external: ['../lib/shared.js'],
  minify: true, format: 'esm', target: 'es2022',
});
for (const path of ['dist/direct-script.js', 'dist/direct.js']) {
  const module = await readFile(path, 'utf8');
  await writeFile(path, module.replace('../lib/presets/javascript-runtime.js', './fixed-script.js'));
}
