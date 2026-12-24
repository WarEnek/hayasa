import ts from '@typescript/typescript6';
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
// Save merged paint ranges, never token objects or rendered HTML. Both
// themes use the same boundary IDs (checked below). Reuse one weak slot
// per scanner so synchronous edits cannot pin a chain of old revisions.
function repaint(code, tags, plan, n) {
  let html = '<pre><code>', start = 0;
  for (let i = 0; i < n; i++) {
    const word = plan[i], end = word >>> 6;
    if (word & 32) html += '\n';
    else {
      const text = code.slice(start, end);
      html += tags[word & 15] + (word & 16 ? escapeText(text) : text) + '</span>';
    }
    start = end;
  }
  return html;
}
function reusable(scan) {
  let ref;
  return (code, theme) => {
    const tags = theme === 'dark' ? dark : light;
    const escape = /[&<>]/.test(code);
    let html = '<pre><code>', start = 0;
    let state, plan, n = 0;
    if (code.length <= 32768 && typeof WeakRef !== 'undefined') {
      state = ref?.deref();
      if (!state) ref = new WeakRef(state = {});
      const same = state.code === code;
      const old = state.lines;
      if (old) {
        n = old.length;
        if (!same) {
          let common = 0;
          while (common < code.length && code[common] === state.code[common]) common++;
          // Never splice two independent lexical states. Repaint through the
          // last restartable break and rescan the whole remaining suffix.
          while (n && ((old[n - 1] & 63) !== 33 || (old[n - 1] >>> 6) > common)) n--;
        }
        html = repaint(code, tags.html, old, n);
        if (same) return html + '</code></pre>';
        if (n) start = old[n - 1] >>> 6;
      }
      plan = new Uint32Array(code.length);
      if (n) plan.set(old.subarray(0, n));
    }
    // Six low bits: palette ID, escape flag, or a line break with a
    // scanner-confirmed restart bit. Offsets always refer to the full input.
    let first = true, restart = false;
    scan(code.slice(start), (parts, safe) => {
      if (!first) {
        html += '\n';
        start += code[start] === '\r' ? 2 : 1;
        if (plan) plan[n++] = start * 64 + (restart ? 33 : 32);
      }
      first = false;
      restart = safe;
      let previous = -1, flags;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i], value = part.value;
        if (!value) continue;
        const tag = tags.index[paintKey(part)];
        if (tag !== previous) {
          if (previous >= 0) html += '</span>';
          html += tags.html[tag];
          flags = previous = tag;
          n++;
        }
        const text = escape ? escapeText(value) : value;
        html += text;
        if (plan) {
          if (text !== value) flags |= 16;
          start += value.length;
          plan[n - 1] = start * 64 + flags;
        }
      }
      if (previous >= 0) html += '</span>';
    });
    if (plan) {
      state.lines = plan.slice(0, n);
      state.code = code;
    }
    return html + '</code></pre>';
  };
}

const entry = [
  "import { javascriptRows, typescriptRows } from './dist/direct-script.js';",
  single ? '' : "import { pythonRows, cssRows, htmlRows, rustRows, jsonRows, sqlRows } from './dist/direct.js';",
  "import { renderRows, escapeText } from './dist/render-rows.js';",
  single ? '' : "import { dark, light } from './dist/html-tags.js';",
  single ? '' : "import { paintKey } from './dist/rows.js';",
  single ? '' : repaint.toString(),
  single ? '' : reusable.toString(),
  single ? '' : 'const rows = { __proto__: null, ' + languages.map(id => id + ':reusable(' + id + 'Rows)').join(',') + ' };',
  single ? 'export function renderHtml({ content, theme }) { return renderRows(content, theme, javascriptRows); }' :
  'export ' + function renderHtml({ language, content, theme }) {
    const render = rows[language];
    return render ? render(content, theme) : '<pre><code>' + escapeText(content.replaceAll('\r\n', '\n')) + '</code></pre>';
  }.toString(),
].join('\n');

const roles = [...SugarHigh.TokenTypes, 'attribute', 'variable', 'tagDelimiter', 'typeName', 'key', 'selector', 'number', 'operator', 'function', 'interpolation'];
const indices = tags => roles.map(role => tags.index[role]);
const boundaries = tags => indices(tags).map((tag, _, all) => all.indexOf(tag));
assert.deepEqual(boundaries(light), boundaries(dark));
assert.ok(new Set(indices(light)).size <= 16);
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
            .replaceAll("id!=='rust'", 'true')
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
  compress: { passes: 5, keep_fargs: false, unsafe_arrows: true, hoist_funs: true },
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
    case 'direct-script.js':
      // Rendering no rows and rendering one empty row produce identical HTML.
      return source.replace(/if \(!code\)\s*return emit\(checkedRow\(''\)\);/g, '');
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
      return checkpoints(source.replace('p.paint ?? p.type', 'p.type'), 1);
    case 'parts.js':
      // All scanners bundled here allocate a fresh array per line.
      return source.replaceAll('isOwned(tokens) ? tokens : tokens.slice()', 'tokens')
        // Keep expensive Unicode predicates off the ASCII startup path.
        .replace(/const (identifier|typeIdentifier|lowercase) = (\/.*?\/u);/g, (_, key, pattern) => {
          const ascii = pattern.replaceAll('\\p{L}', 'a-zA-Z').replace('\\p{Lu}', '[A-Z]').replace('\\p{Ll}', '[a-z]').slice(0, -1);
          return 'const ' + key + ' = {test: word => (/[^\\x00-\\x7f]/.test(word) ? ' + pattern + ' : ' + ascii + ').test(word)};';
        })
        .replaceAll(".paint = 'keyword'", ".type = 'keyword'")
        .replace(/id === '(swift|ruby|erlang|glsl|just|tsx|json5|sass|stylus|less)'/g, 'false')
        .replaceAll("id !== 'less'", 'true')
        .replaceAll("id === 'css'", 'true')
        .replaceAll('checkedOperators.has(id)', 'true')
        .replace("(scriptLanguages.has(id) || id === 'rust')", 'true')
        .replaceAll('scriptLanguages.has(id)', "id!=='rust'")
        .replace("(id === 'typescript' || id === 'javascript') && p.type === 'property'", "p.type === 'property'")
        .replaceAll('typedScript.has(id)', "(id==='typescript')")
        .replaceAll('capitalizedCalls.has(id)', "(id==='javascript'||id==='typescript')")
        .replace('extension?.(id, prev, value, next, scope)', 'undefined');
    case 'core.js':
      // The generic scanners here use 1 for line comments and 2 for
      // block comments. Rust is the only grammar with a sticky word rule.
      return source.replace('options?.commentEnds?.[+commentType - 1]', "commentType === 1 ? '\\n' : '*/'")
        // Only physical breaks emitted by the outer scanner are safe.
        // A property dot carries across lines. SQL backticks may be
        // reinterpreted by a closing delimiter anywhere in a later edit.
        .replace("let lastSignificant = ''", "let lastSignificant = ''; const restart = !insensitive || !code.includes('\\x60')")
        .replace('emit(T_BREAK, lineBreak)', "emit(T_BREAK, lineBreak, restart && lastSignificant !== '.')")
        .replace('if (end) {', 'if (true) {')
        .replaceAll('options?.', 'options.')
        .replace('options.word?.sticky ? options.word : undefined', 'options.word')
        .replace('const onCommentEnd = options.onCommentEnd || noComment', '')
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
        .replace('function append(kind, part)', 'function append(kind, part, restart)')
        .replace(/flush\(\)\s+return/, 'flush(restart); return')
        .replace('function flush()', 'function flush(restart)')
        .replace('emit(line)', 'emit(line, restart)')
        .replace('annotations: []', '')
        .replace('return { value, lines }', '')
        .replace("text = text.slice(0, -1)", '')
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
      return checkpoints(specializeDirect(source), 3)
        .replace(/if \(!code\)\s*return emit\(checkedRow\(''\)\);/g, '')
        .replace(/onCommentEnd: \w+\.onCommentEnd,/g, '')
        .replace(/if \(!sqlReady\)\s*\{[^}]+\}/, '');
    default:
      return source;
  }
}

// Forward only the fixed scanner's second argument. Lines split inside a
// literal or comment have no restart marker. No public callback changes.
function checkpoints(source, count) {
  const result = source
    .replaceAll('({ value, tokens }) =>', '({ value, tokens }, restart) =>')
    .replaceAll('emit(checkedRow(value,', 'send(emit, restart, checkedRow(value,');
  assert.equal(result.match(/send\(emit, restart,/g)?.length, count);
  assert.equal(result.match(/tokens \}, restart\) =>/g)?.length, count);
  return result + '\nfunction send(emit, restart, parts) { emit(parts, restart) }';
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
