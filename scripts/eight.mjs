import { packWords } from './pack-words.mjs';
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
function repaint(code, tags, plan, start = 0) {
  // The second half of the palette closes the previous span as well.
  let html = '', open = 0;
  for (let i = 0; i < plan.length; i++) {
    // Divide before truncating. Uncached rows can start beyond 2^26 units.
    const word = plan[i], end = (word / 64) >>> 0;
    if (word & 32) {
      html += open ? '</span>\n' : '\n';
      open = 0;
    } else {
      const text = code.slice(start, end);
      html += tags[open + (word & 15)] + (word & 16 ? escapeText(text) : text);
      open = tags.length / 2;
    }
    start = end;
  }
  return open ? html + '</span>' : html;
}
// The compact profile sets the default foreground once on <code>.
// Only colored ranges need their own span. Keep the same escape flags.
function repaintCompact(code, tags, plan, start = 0) {
  let html = '';
  for (let i = 0; i < plan.length; i++) {
    const word = plan[i], end = (word / 64) >>> 0;
    if (word & 32) html += '\n';
    else {
      const color = word & 15;
      let text = code.slice(start, end);
      if (word & 16) text = escapeText(text);
      html += color ? tags[color] + text + '</span>' : text;
    }
    start = end;
  }
  return html;
}
function reusable(scan) {
  let ref;
  return (code, theme) => {
    const tags = theme === 'dark' ? dark : light;
    let state, old, n = 0, tail, start = 0, stop = code.length;
    if (stop <= 32768 && typeof WeakRef !== 'undefined') {
      state = ref?.deref();
      if (!state) ref = new WeakRef(state = {});
      old = state.lines;
      if (old) {
        if (state.code === code) return repaint(code, tags, old);
        let common = code.startsWith(state.code) ? state.code.length : 0;
        while (code[common] === state.code[common]) common++;
        // Nearest safe breaks on either side of the first change.
        for (n = old.length; n; n--) {
          const word = old[n - 1];
          if ((word & 63) !== 33) continue;
          if ((word >>> 6) <= common) {
            start = word >>> 6;
            break;
          }
          tail = n;
        }
        if (tail) {
          const suffix = state.code.slice(old[tail - 1] >>> 6);
          if (suffix.length < stop - common && code.endsWith(suffix)) stop -= suffix.length;
        }
      }
    }
    // Store end offsets with four color bits and escape or line break flags.
    const plan = state ? new Uint32Array(code.length) : [];
    if (n) plan.set(old.subarray(0, n));
    const escape = /[&<>]/;
    const special = escape.test(code);
    let html = '';
    function fill(end) {
      let offset = start, count = n, first = true, restart;
      scan(code.slice(start, end), (parts, safe) => {
        const from = offset;
        if (!first) {
          offset += code[offset] === '\r' ? 2 : 1;
          plan[count++] = offset * 64 + (restart ? 33 : 32);
        }
        first = false;
        restart = safe;
        let previous = -1, flags;
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i], value = part.value;
          if (!value) continue;
          const tag = indices[paintKey(part)];
          if (tag !== previous) {
            flags = previous = tag;
            count++;
          }
          if (special && escape.test(value)) flags |= 16;
          offset += value.length;
          plan[count - 1] = offset * 64 + flags;
        }
        // Without a cache, stream one row at a time even on large files.
        if (!state) {
          html += repaint(code, tags, plan, from);
          plan.length = count = 0;
        }
      });
      return count;
    }
    let count = fill(stop);
    if (stop < code.length) {
      // An edit can open a string or change a selector. Only splice if the
      // new scanner also reached a neutral state at this exact newline.
      if ((plan[count - 1] & 63) === 33) {
        const shift = (code.length - state.code.length) * 64;
        while (tail < old.length) plan[count++] = old[tail++] + shift;
      } else count = fill(code.length);
    }
    if (!state) return html;
    state.code = code;
    state.lines = plan.slice(0, count);
    return repaint(code, tags, state.lines);
  };
}

function entry(compact = false) {
  const scannerFor = id => compact ? "scanner('" + id + "')" : id + 'Rows';
  return [
    compact ? '' : "import { javascriptRows, typescriptRows } from './dist/direct-script.js';",
    single || compact ? '' : "import { pythonRows, cssRows, htmlRows, rustRows, jsonRows, sqlRows } from './dist/direct.js';",
    "import { renderRows, escapeText } from './dist/render-rows.js';",
    single ? '' : "import { dark, light, indices } from './dist/html-tags.js';",
    compact ? "import { scanner } from './scripts/compact-script.js'; const paintKey = part => part.type;" :
      single ? '' : "import { paintKey } from './dist/rows.js';",
    single ? '' : (compact ? repaintCompact.toString().replace('repaintCompact', 'repaint') : repaint.toString()),
    single ? '' : reusable.toString(),
    single ? '' : 'const rows = { __proto__: null, ' + languages.map(id => id + ':reusable(' + scannerFor(id) + ')').join(',') + ' };',
    compact ? 'export ' + function renderHtml({ language, content, theme }) {
      const render = rows[language];
      if (!render) return '<pre><code>' + escapeText(content.replaceAll('\r\n', '\n')) + '</code></pre>';
      const tags = theme === 'dark' ? dark : light;
      return '<pre>' + tags[0].replace('span', 'code') + render(content, theme) + '</code></pre>';
    }.toString() :
    single ? 'export function renderHtml({ content, theme }) { return renderRows(content, theme, javascriptRows); }' :
    'export ' + function renderHtml({ language, content, theme }) {
      const render = rows[language];
      return '<pre><code>' + (render ? render(content, theme) : escapeText(content.replaceAll('\r\n', '\n'))) + '</code></pre>';
    }.toString(),
  ].join('\n');
}

const roles = [...SugarHigh.TokenTypes, 'attribute', 'variable', 'tagDelimiter', 'typeName', 'key', 'selector', 'number', 'operator', 'function', 'interpolation'];
const indices = tags => roles.map(role => tags.index[role]);
const boundaries = tags => indices(tags).map((tag, _, all) => all.indexOf(tag));
assert.deepEqual(boundaries(light), boundaries(dark));
assert.ok(new Set(indices(light)).size <= 16);
// This step runs before the package copies and minifies lib/ into dist/runtime.
const options = {
  bundle: true, write: false, platform: 'browser', format: 'esm', target: 'es2022',
  minify: true,
  plugins: [{
    name: 'eight-languages',
    setup(api) {
      api.onLoad({ filter: /compact-script\.js$/ }, async ({ path }) => ({
        contents: encodeRoles(await readFile(path, 'utf8')),
      }));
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
};
// Rename only private fields of lexical records. Keep the external input
// fields and native match properties (particularly RegExp.index) unchanged.
const privateFields = /^(?:code|type|value|tokens|onCommentEnd|onCommentStart|word|keywords|tokenize|onLiteral|paint|annotations|typeKeywords|caseInsensitive|append|finish|lines|annotateLine|jsx)$/;
async function compile(compact = false) {
  const result = await build({ ...options, stdin: { contents: entry(compact), resolveDir: process.cwd() } });
  const { code } = await minify(packWords(result.outputFiles[0].text), {
    module: true, ecma: 2022,
    compress: { passes: 5, keep_fargs: false, unsafe_arrows: true, hoist_funs: true },
    mangle: { properties: { builtins: true, regex: privateFields } },
  });
  assert.ok(code);
  return code;
}
const code = await compile();
if (single) {
  await mkdir('artifacts', { recursive: true });
  await writeFile('artifacts/hayasa-javascript.mjs', code);
  const size = gzipSync(code).length;
  console.log('JavaScript HTML gzip bytes', size);
  assert.ok(size <= 6000, 'Standalone JavaScript exceeds 6.0 kB gzip');
} else {
  // Both profiles share the range cache, escaping and palettes.
  const small = await compile(true);
  await writeFile('dist/eight-compact.js', small);
  console.log('Compact gzip bytes', gzipSync(small).length);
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
    case 'html.js': {
      // Only normal text can restart. Raw bodies (including title),
      // attributes and comments all belong to the enclosing construct.
      // Store restart flags separately so that rows are always plain arrays.
      const html = source
        .replace("render(language, (wrapper?.[2] ?? body).split('\\n'))", "render(language, wrapper?.[2] ?? body)")
        .replace('htmlLines(source, render)', 'htmlLines(source, render, breaks)')
        .replaceAll('appender(rows)', 'appender(rows, breaks)')
        .replace('const append = (type, value) =>', 'const append = (type, value, safe) =>')
        .replace(/function appendText[\s\S]*?\n\}/, body =>
          body.replace(/append\('jsxliterals', (.*)\);/g, "append('jsxliterals', $1, true);"))
        .replace('rows.push([])', 'breaks[rows.length - 1] = safe; rows.push([])');
      assert.equal(html.match(/, true\);/g)?.length, 3);
      assert.ok(html.includes('value, safe)') && html.includes('] = safe'));
      assert.ok(html.includes('render, breaks)') && html.includes('render(language, wrapper'));
      return html;
    }
    case 'html-tags.js':
      return palette('light', light) + palette('dark', dark);
    case 'render-rows.js':
      // Cached ranges already carry an escape bit. Escape the complete
      // range in one pass per delimiter, including for unknown languages.
      if (!single) return source.replace(/if \(text.length === 1\) \{[^}]+\}/, '').replace('special.test(text) ?', 'true ?');
      return source
        .replaceAll('if (plan)', 'if (false)')
        .replace('if (!visit)', 'if (false)');
    // This entry returns only HTML. Final keyword colors can replace the
    // operator/space roles directly, keeping a single shape for hot tokens.
    case 'rows.js':
      return source
        .replace(/if \(parts.length === 1\)\s*return parts\[0\].value === text;/, '')
        .replace('value.length === 1 ? text.charCodeAt(offset) !== value.charCodeAt(0) : !text.startsWith(value, offset)', '!text.startsWith(value, offset)')
        .replace('{ type, value, paint }', '{ type, value }').replace(/if \(paint\)\s*\{\s*return paint;\s*\}/, '');
    case 'python-strings.js':
      // Only install the interpolation callback if an f, fr or rf prefix
      // can actually precede a quote (rf also ends with f).
      return checkpoints(source.replace('p.paint ?? p.type', 'p.type')
        .replace("code.includes('f') || code.includes('F')", "/fr?[\"']/i.test(code)"), 1);
    case 'parts.js':
      // All scanners bundled here allocate a fresh array per line.
      return fixedWords(source).replaceAll('isOwned(tokens) ? tokens : tokens.slice()', 'tokens')
        // Keep expensive Unicode predicates off the ASCII startup path.
        .replace(/const (identifier|typeIdentifier|lowercase) = (\/.*?\/u);/g, (_, key, pattern) => {
          const ascii = pattern.replaceAll('\\p{L}', 'a-zA-Z').replace('\\p{Lu}', '[A-Z]').replace('\\p{Ll}', '[a-z]').slice(0, -1);
          return 'const ' + key + ' = {test: word => (/[^\\x00-\\x7f]/.test(word) ? ' + pattern + ' : ' + ascii + ').test(word)};';
        })
        .replaceAll('macroOpeners.has(', 'openGroups.has(')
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

// Compile flat alternations into the same word sets as the grammar.
// Only exact ASCII matches are eligible. In particular, Unicode lowercasing
// would otherwise make a Kelvin sign match the K in WORK.
function fixedWords(source) {
  if (single) return source;
  const lists = /const (sqlReserved|sqlTypeName|tsPrimitive|memberPrimitive) = \/\^\(\?:([a-z|]+)\)\$\/(i?);/g;
  assert.equal(source.match(lists)?.length, 4);
  const specialized = source.replace(lists, (_, key, words, flag) => {
    assert.equal(flag, key.startsWith('sql') ? 'i' : '');
    return "const " + key + " = wordSet('" + words.replaceAll('|', ' ') + "');";
  })
    .replace(/(tsPrimitive|memberPrimitive)\.test\(/g, '$1.has(')
    .replace(/function sqlIdentifiers[\s\S]*?\n\}/, body => body
      .replace("if (value.length === 3 && parts[i + 1]?.value === '.' && value.toLowerCase() === 'dbo')", [
        "const name = /^[a-z]+$/i.test(value) ? value.toLowerCase() : '';",
        "if (parts[i + 1]?.value === '.' && name === 'dbo')",
      ].join('\n'))
      .replace("value.length === 4 && value.toLowerCase() === 'full'", "name === 'full'")
      .replace(/(sqlReserved|sqlTypeName)\.test\(value\)/g, '$1.has(name)'));
  assert.ok(specialized.includes('sqlReserved.has(name)') && specialized.includes("name === 'dbo'"));
  assert.doesNotMatch(specialized, /(?:sqlReserved|sqlTypeName|tsPrimitive|memberPrimitive)\.test\(/);
  return specialized;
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
    .replace('const lines = htmlLines(source, embeddedRows)', 'const breaks = [], lines = htmlLines(source, embeddedRows, breaks)')
    .replace('emit(checkedRow(source[i], lines[i]))', 'emit(checkedRow(source[i], lines[i]), breaks[i])')
    .replace(/const css = \{[^}]+\};/, '')
    .replace(/export const cssRows = [\s\S]*?\n};/, "import { cssRows } from './eight-css.js'; export { cssRows };")
    .replace(/function embeddedRows\(id, source\) \{[\s\S]*?\n\}/, [
      "import { javascriptRows } from './direct-script.js';",
      'function embeddedRows(id, source) {',
      '  const rows = [];',
      "  const scan = id === 'css' ? cssRows : javascriptRows;",
      // Only a residual CR can make the embedded scanner and HTML disagree
      // on line boundaries. Keep the outer source in that case.
      "  const original = source.includes('\\r') && source.split('\\n');",
      '  scan(source, parts => rows.push(original ? checkedRow(original[rows.length], parts) : parts));',
      '  return rows;',
      '}',
    ].join('\n'));
  assert.ok(code.includes('breaks[i]') && code.includes('embeddedRows, breaks)'));
  assert.ok(code.includes("from './eight-css.js'") && !/cssGrammar\.|parseScript\(code|styleLine\(tokens/.test(code));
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
  if (!single) {
    const shared = name === 'dark' ? '' : 'export const indices=' + JSON.stringify(index) + ';';
    const make = name === 'dark' ? '' : "function tags(colors) { const open = colors.split(' ').map(c=>'<span style=\"color:#'+c+'\">'); return open.concat(open.map(tag=>'</span>'+tag)); }";
    return shared + make + 'export const ' + name + '=tags("' + colors.join(' ') + '");';
  }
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
