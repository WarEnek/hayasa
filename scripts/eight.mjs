import ts from 'typescript';
import { SugarHigh } from '../lib/core.js';
import assert from 'node:assert/strict';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { minify } from 'terser';
import { dark, light } from '../dist/html-tags.js';
import { extendSql } from '../dist/resolver.js';
import { keywords } from '../lib/lang/sql.js';

// A closed HTML entry can discard rules for unrelated dialects. The public
// lexer, the per-language imports and the full catalog keep their normal APIs.
const single = process.argv.includes('--javascript');
const languages = single ? ['javascript'] : ['javascript', 'typescript', 'python', 'sql', 'html', 'css', 'rust', 'json'];
// The eight-language renderer can repaint the last parsed document in
// either theme. Only hold a weak reference and never store rendered HTML.
// Reuse the slot on edits so synchronous bursts don't pin every revision.
function reusable(scan) {
  let ref;
  return (code, emit) => {
    if (code.length > 32768 || typeof WeakRef === 'undefined') return scan(code, emit);
    let state = ref?.deref();
    if (!state) ref = new WeakRef(state = {});
    if (state.code !== code) {
      state.code = code;
      state.lines = undefined;
      return scan(code, emit);
    }
    if (!state.lines) {
      const lines = [];
      scan(code, parts => lines.push(parts));
      state.lines = lines;
    }
    state.lines.forEach(emit);
  };
}

const entry = [
  "import { javascriptRows, typescriptRows } from './dist/direct-script.js';",
  single ? '' : "import { pythonRows, cssRows, htmlRows, rustRows, jsonRows, sqlRows } from './dist/direct.js';",
  "import { renderRows } from './dist/render-rows.js';",
  single ? '' : reusable.toString(),
  single ? '' : 'const rows = { __proto__: null, ' + languages.map(id => id + ':reusable(' + id + 'Rows)').join(',') + ' };',
  single ? 'export function renderHtml({ content, theme }) { return renderRows(content, theme, javascriptRows); }' :
  'export function renderHtml({ language, content, theme }) { return renderRows(content, theme, rows[language]); }',
].join('\n');

const roles = [...SugarHigh.TokenTypes, 'attribute', 'variable', 'tagDelimiter', 'typeName', 'key', 'selector', 'number', 'operator', 'function', 'interpolation'];
// This step runs before the package copies and minifies lib/ into dist/runtime.
const result = await build({
  stdin: { contents: entry, resolveDir: process.cwd() },
  bundle: true, write: false, platform: 'browser', format: 'esm', target: 'es2022',
  minify: true,
  plugins: [{
    name: 'eight-languages',
    setup(api) {
      api.onLoad({ filter: /\.js$/ }, async ({ path }) => {
        const source = await readFile(path, 'utf8');
        const name = basename(path);
        if (path.startsWith(resolve('dist/runtime'))) throw new Error('Run pnpm build to rebuild from clean sources');
        let specialized = specialize(name, source);
        if (single && name === 'parts.js') {
          specialized = specialized
            .replaceAll("(id==='javascript'||id==='typescript')", 'true')
            .replaceAll("(id==='typescript')", 'false')
            .replace(/id === '(typescript|rust)'/g, 'false');
        }
        // Fail closed if an upstream refactor changes a paired rewrite.
        if (name === 'core.js' || name === 'sql.js' || name === 'direct.js' || name === 'shared.js') {
          assert.notEqual(specialized, source, 'Review eight-language specialization of ' + name);
        }
        if (['parts.js', 'rows.js', 'python-strings.js'].includes(name)) {
          assert.doesNotMatch(specialized, /\bpaint\b/, 'Review final HTML colors in ' + name);
        }
        if (name === 'core.js') assert.ok(specialized.includes("commentType === 1 ? '\\n' : '*/'"));
        return { contents: dirname(path) === resolve('dist') && name !== 'fixed-script.js' ? encodeRoles(specialized) : specialized };
      });
    },
  }],
});

// Rename only private fields of lexical records. Keep the external input
// fields and native match properties (particularly RegExp.index) unchanged.
const privateFields = /^(?:code|type|value|tokens|onCommentEnd|onCommentStart|word|keywords|tokenize|onLiteral|paint|annotations|typeKeywords|caseInsensitive|append|finish|lines|annotateLine|jsx)$/;
const source = result.outputFiles[0].text.replace(/new Set\(\[(?:"[\w@-]+",){3,}"[\w@-]+"\]\)/g, match =>
  'new Set("' + JSON.parse(match.slice(8, -1)).join(' ') + '".split(" "))');
const { code } = await minify(source, {
  module: true, ecma: 2022,
  compress: { passes: 5 },
  mangle: { properties: { builtins: true, regex: privateFields } },
});
assert.ok(code);
if (single) {
  await mkdir('artifacts', { recursive: true });
  await writeFile('artifacts/hayasa-javascript.mjs', code);
  const size = gzipSync(code).length;
  console.log('JavaScript HTML gzip bytes', size);
  assert.ok(size <= 6000, 'Standalone JavaScript exceeds 6.0 kB gzip');
} else {
  // The specialized CSS renderer is bundled above and has no public subpath.
  await Promise.all(['js', 'd.ts'].map(ext => unlink('dist/eight-css.' + ext)));
  await writeFile('dist/eight.js', code);
  await writeFile('dist/eight.d.ts', "export { renderHtml } from './render.js';\n");
  const marker = /export\{([\w$]+) as renderHtml\};$/;
  assert.match(code, marker);
  const globalScript = 'var Hayasa=(()=>{"use strict";' + code.replace(marker, 'return{renderHtml:$1}})();');
  await mkdir('artifacts', { recursive: true });
  await writeFile('artifacts/hayasa-eight.global.js', globalScript);
  await writeFile('artifacts/hayasa-eight.js', code);
  const sizes = [code, globalScript].map(text => gzipSync(text).length);
  console.log('Standalone eight-language modules, gzip bytes (ESM, classic)', sizes);
  assert.ok(Math.max(...sizes) < 13000, 'Standalone bundle exceeds the 13.0 kB gzip budget');
}

// Only built-in grammar options are reachable here. SQL folds its extended
// keywords at build time. CSS never needs the Sass/Less selector callbacks.
// The full catalog is built separately, without these substitutions.
function specialize(name, source) {
  switch (name) {
    case 'html-tags.js':
      return palette('light', light) + palette('dark', dark);
    case 'render-rows.js':
      return source.replaceAll('if (plan)', 'if (false)')
        .replace('if (!visit)', single ? 'if (false)' : 'if (!visit)');
    // This entry returns only HTML. Final keyword colors can replace the
    // operator/space roles directly, keeping a single shape for hot tokens.
    case 'rows.js':
      return source.replace('{ type, value, paint }', '{ type, value }').replace(/if \(paint\)\s*\{\s*return paint;\s*\}/, '');
    case 'python-strings.js':
      return source.replace('p.paint ?? p.type', 'p.type');
    case 'parts.js':
      // All scanners bundled here allocate a fresh array per line.
      return source.replaceAll('isOwned(tokens) ? tokens : tokens.slice()', 'tokens')
        .replaceAll(".paint = 'keyword'", ".type = 'keyword'")
        .replace(/id === '(swift|ruby|erlang|glsl|just|tsx|json5|sass|stylus|less)'/g, 'false')
        .replaceAll("id !== 'less'", 'true')
        .replaceAll("id === 'css'", 'true')
        .replaceAll('checkedOperators.has(id)', 'true')
        .replaceAll('scriptLanguages.has(id)', "(id==='javascript'||id==='typescript')")
        .replaceAll('typedScript.has(id)', "(id==='typescript')")
        .replaceAll('capitalizedCalls.has(id)', "(id==='javascript'||id==='typescript')")
        .replace('extension?.(id, prev, value, next, scope)', 'undefined');
    case 'core.js':
      // The generic scanners here use 1 for line comments and 2 for
      // block comments. Rust is the only grammar with a sticky word rule.
      return source.replace('options?.commentEnds?.[+commentType - 1]', "commentType === 1 ? '\\n' : '*/'")
        .replace('if (end) {', 'if (true) {')
        .replaceAll('options?.', 'options.')
        .replace('options.word?.sticky ? options.word : undefined', 'options.word')
        .replace('options.keywords || emptyKeywords', 'options.keywords')
        .replace('options.onCommentStart || noComment', 'options.onCommentStart')
        .replace('literalLength && Number.isSafeInteger(literalLength) && literalLength > 0', 'literalLength')
        .replace("sign === '='", 'false')
        .replace('word?.test(code)', "curr === \"'\" && word?.test(code)")
        .replace('onCommentStart(curr, next, i, code)', "('/-#'.includes(curr) && onCommentStart(curr, next, i, code))")
        .replace('if (options.tokenize || options.annotateLine)', 'if (false)');
    case 'shared.js':
      return source.replace(/const TokenTypes =[\s\S]*?function assemble/,
        SugarHigh.TokenTypes.map((role, i) => 'const T_' + role.toUpperCase().replace('JSXLITERALS', 'JSX_LITERALS') + '=' + i + ';').join('\n') +
        '\nconst TokenTypes = [], SugarHigh = {};\nfunction assemble')
        // All fixed scanners, including embedded scripts, stream their rows.
        .replaceAll('if (!emit)', 'if (false)')
        .replaceAll('if (emit)', 'if (true)')
        .replace('const type = TokenTypes[kind]', 'const type = kind')
        .replace('const tokenOpen = Object.fromEntries(TokenTypes.map', 'const tokenOpen = /* @__PURE__ */ Object.fromEntries(/* @__PURE__ */ TokenTypes.map');
    case 'structured-lines.js':
      return source.replace(/new Set\("Type Version.*?\.split\(" "\)\)/, 'null');
    case 'sql.js': {
      const sql = { keywords };
      extendSql(sql);
      return source.replace(/export const keywords = new Set\(\[[\s\S]*?\]\)/,
        'export const keywords = new Set(' + JSON.stringify([...sql.keywords]) + ')');
    }
    case 'direct.js':
      return specializeDirect(source)
        .replace(/onCommentEnd: \w+\.onCommentEnd,/g, '')
        .replace(/if \(!sqlReady\)\s*\{[^}]+\}/, '');
    default:
      return source;
  }
}

// Both standalone CSS and style elements must use the same scanner.
function specializeDirect(source) {
  const code = source
    .replace(/const css = \{[^}]+\};/, '')
    .replace(/export const cssRows = [\s\S]*?\n};/, "import { cssRows } from './eight-css.js'; export { cssRows };")
    .replace("const parsed = id === 'css' ? parse(code, css) : parseScript(code, {});", [
      "if (id === 'css') {",
      '  const rows = [];',
      '  cssRows(code, parts => rows.push(checkedRow(source[rows.length], parts)));',
      '  return rows;',
      '}',
      'const lines = [];',
      'parseScript(code, {}, line => lines.push(line));',
      'const parsed = { lines };',
    ].join('\n'))
    .replace(/if \(id === 'css'\)\s*return styleLine\(tokens, text\);/, '');
  assert.ok(code.includes("from './eight-css.js'") && !/cssGrammar\.|parse\(code, css\)|styleLine\(tokens/.test(code));
  assert.ok(code.includes('parseScript(code, {}, line => lines.push(line))'));
  return code;
}

function palette(name, tags) {
  const ids = [...new Set(roles.map(role => tags.index[role]))];
  assert.ok(ids.every(Number.isInteger));
  const index = roles.map(role => ids.indexOf(tags.index[role]));
  const colors = ids.map(i => {
    const match = /^<span style="color:#([0-9a-f]{6})">$/.exec(tags.html[i]);
    assert.ok(match);
    return match[1];
  });
  return 'export const ' + name + '={index:' + JSON.stringify(index) +
    ',html:"' + colors.join(' ') + '".split(" ").map(c=>\'<span style="color:#\'+c+\'">\')};';
}

// Only rewrite literal role names, never token values, keywords or regexes.
function encodeRoles(source) {
  const file = ts.createSourceFile('module.js', source, ts.ScriptTarget.Latest, true);
  const edits = [];
  function visit(node) {
    if (ts.isStringLiteral(node) && roles.includes(node.text)) {
      const parent = node.parent;
      const target = ts.isBinaryExpression(parent) ? parent.left : undefined;
      if (target && ts.isTypeOfExpression(target)) return;
      if (target && ts.isPropertyAccessExpression(target) && target.name.text === 'value') return;
      if (node.text === 'function' && ts.isCallExpression(parent)) return;
      edits.push([node.getStart(), node.end, roles.indexOf(node.text)]);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  for (const [start, end, id] of edits.reverse()) source = source.slice(0, start) + id + source.slice(end);
  return source;
}
