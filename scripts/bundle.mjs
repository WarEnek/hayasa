import { copyFile, readFile, unlink, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { resolve } from 'node:path';
import { specializeWords } from './script-ascii.mjs';
import { build } from 'esbuild';
import { dark, light } from '../dist/html-tags.js';
import { embedded } from '../dist/embedded-presets.js';
import { paintRules } from '../dist/paint-rules.js';
import { preset } from '../dist/presets.js';
import { abstractBases, createResolver } from '../dist/resolver.js';
import assert from 'node:assert/strict';
import { extensions } from '../dist/rules.js';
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

// Only the internal resolver consumes these lists as sets. Keep an entry
// when removing every word would change case sensitivity.
const compact = structuredClone(extensions);
for (const rule of Object.values(compact)) {
  const [base, , words] = rule;
  if (abstractBases.has(base)) continue;
  const inherited = preset(base).keywords;
  const extra = words.split(' ').filter(word => !inherited?.has(word));
  if (extra.length) rule[2] = extra.join(' ');
}
// Group common keywords in the same order across grammars for gzip.
const frequency = new Map();
for (const { config } of languages) {
  for (const words of [config?.keywords, config?.typeKeywords]) {
    if (words) for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }
}
for (const [, , words] of Object.values(compact)) {
  for (const word of new Set(words.split(' '))) frequency.set(word, (frequency.get(word) ?? 0) + 1);
}
for (const rule of Object.values(compact)) {
  const words = [...new Set(rule[2].split(' '))].sort();
  rule[2] = words.sort((a, b) => frequency.get(b) - frequency.get(a)).join(' ');
}
const resolveCompact = createResolver(compact, languages);
for (const id of Object.keys(compact)) {
  for (const field of ['keywords', 'typeKeywords', 'caseInsensitive']) {
    assert.deepEqual(resolveCompact(id)[field], preset(id)[field], id + ' ' + field);
  }
}
const ordered = Object.entries(compact).sort(([, a], [, b]) => {
  const left = a.join(' ');
  const right = b.join(' ');
  return left < right ? -1 : left > right ? 1 : 0;
});
await writeFile('dist/rules.js', 'export const extensions = ' + JSON.stringify(Object.fromEntries(ordered)));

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
shared.set(resolve('dist/embedded-presets.js'), './embedded-presets.js');
await build({ ...common, stdin: { contents: registry(native, true), resolveDir: 'dist' }, outfile: 'dist/presets.js' });
await unlink('dist/rules.js');

// Store selectors as a field code followed by its literal value. Expand only
// the requested grammar and verify every branch before replacing the source.
const keys = [];
function unpack(groups, fields) {
  for (const branches of Object.values(groups)) {
    for (let j = 0; j < branches.length; j++) {
      const branch = branches[j] = branches[j].split('0');
      for (let i = 1; i < branch.length; i++) {
        const selector = {};
        for (const pair of branch[i].split(' ')) {
          if (pair) selector[fields[pair.charCodeAt(0) - 65]] = pair.slice(1);
        }
        branch[i] = selector;
      }
    }
  }
  return groups;
}
const factories = [];
for (const [id, factory] of Object.entries(paintRules)) {
  const groups = factory();
  for (const branches of Object.values(groups)) {
    for (let j = 0; j < branches.length; j++) {
      const branch = branches[j];
      for (let i = 1; i < branch.length; i++) {
        branch[i] = Object.entries(branch[i]).map(([field, value]) => {
          if (!keys.includes(field)) keys.push(field);
          return String.fromCharCode(65 + keys.indexOf(field)) + value;
        }).join(' ');
      }
      // The current selector vocabulary has no zero. Round-trip checks
      // below reject any future delimiter collision before shipping.
      branches[j] = branch.join('0');
    }
  }
  factories.push(JSON.stringify(id) + ':()=>unpack(' + JSON.stringify(groups) + ',fields)');
  assert.deepEqual(unpack(groups, keys), factory(), id);
}
await writeFile('dist/paint-rules.js', unpack.toString() + '\nconst fields=' + JSON.stringify(keys)
  + ';export const paintRules={' + factories.join(',') + '};');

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
  const packed = source.replace(/new Set\(\[(?:"[\w@-]+",){3,}"[\w@-]+"\]\)/g, match =>
    'new Set("' + JSON.parse(match.slice(8, -1)).join(' ') + '".split(" "))');
  // Order membership-only keyword sets consistently with the inherited rules.
  const sorted = entry === 'engine' ? packed : packed.replace(/new Set\("([\w@ -]+)"\.split\(" "\)\)/g, (_, list) => {
    const words = list.split(' ').sort();
    words.sort((a, b) => (frequency.get(b) ?? 0) - (frequency.get(a) ?? 0));
    return 'new Set("' + words.join(' ') + '".split(" "))';
  });
  await writeFile(path, sorted);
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
    .replace('export { tokenize }', '').replace("from '../shared.js'", "from '../lib/shared.js'") },
  outfile: 'dist/fixed-script.js', bundle: true, packages: 'external', external: ['../lib/shared.js'],
  minify: true, format: 'esm', target: 'es2022',
});
for (const path of ['dist/direct-script.js', 'dist/direct.js']) {
  const module = await readFile(path, 'utf8');
  await writeFile(path, module.replace('../lib/presets/javascript-runtime.js', './fixed-script.js'));
}
