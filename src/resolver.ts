import type { ParseOptions } from '../lib/core.js';
import { commentRules } from './comments.js';
import { literalRules } from './literals.js';

interface NativeLanguage {
  id: string;
  config?: ParseOptions;
}

function nativeGrammars(languages: readonly NativeLanguage[]) {
  const native = new Map<string, ParseOptions>();
  for (const language of languages) {
    if (language.config) {
      native.set(language.id, { ...language.config, ...literalRules(language.id) });
    }
  }

  return native;
}

// Distribution presets bake these set operations into the generated modules.
function prepareKeywords(native: Map<string, ParseOptions>) {
  for (const id of ['c', 'cpp']) {
    const config = native.get(id);
    if (config?.typeKeywords) {
      config.keywords = new Set([...(config.keywords ?? []), ...config.typeKeywords]);
      config.typeKeywords = new Set();
    }
  }
  const csharp = native.get('csharp');
  if (csharp?.typeKeywords?.has('void')) {
    csharp.typeKeywords = new Set(csharp.typeKeywords);
    csharp.typeKeywords.delete('void');
    csharp.keywords = new Set([...(csharp.keywords ?? []), 'void']);
  }
  const ruby = native.get('ruby');
  if (ruby) {
    ruby.keywords = new Set([
      ...(ruby.keywords ?? []),
      'raise',
      'fail',
      'require',
      'include',
      'attr_reader',
      'attr_writer',
      'attr_accessor',
    ]);
  }
  const sql = native.get('sql');
  if (sql) {
    extendSql(sql);
  }
  const php = native.get('php');
  if (php) {
    php.keywords = new Set([...(php.keywords ?? []), 'parent']);
  }
  const kotlin = native.get('kotlin');
  if (kotlin) {
    kotlin.keywords = new Set([
      ...(kotlin.keywords ?? []),
      'abstract',
      'annotation',
      'inner',
      'expect',
      'actual',
      'external',
      'companion',
      'tailrec',
      'vararg',
      'infix',
      'lateinit',
      'noinline',
      'crossinline',
    ]);
  }
  return native;
}

export const abstractBases = new Set(['lex', 'basic', 'config', 'data', 'asm', 'lisp']);

const directive = /@[\w-]+|--?[\w-]+|[\p{L}_$][\p{L}\p{N}_$-]*/uy;
const regexOperator = /\\[dDsSwWbBAZ]|[()[\]{}.*+?^$|]/y;
const hyphenated = /[\p{L}_][\p{L}\p{N}_-]*/uy;
const apostropheSuffix = /[\p{L}_][\p{L}\p{N}_']*/uy;
const lispWord = /'|&?[\p{L}_][\p{L}\p{N}_?!*-]*/uy;
const nimNumeric = /(?:0[xX][\da-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)(?:'\w+)?/y;
const typedIdentifier = /'(?![a-zA-Z]')[a-zA-Z_][\w']*|[\p{L}_][\p{L}\p{N}_']*/uy;
const verilogNumber = /(?:\d+)?'[sS]?[bBoOhHdD][0-9a-fA-FxzXZ?_]+/y;
const stataMacro = /\x60[\w]+'/y;

const instruction = /[a-zA-Z_$][\w$.-]*/y;

export type Extensions = Record<string, [string, string, string]>;

export function createResolver(extensions: Extensions, languages: readonly NativeLanguage[]) {
  return resolvePresets(extensions, prepareKeywords(nativeGrammars(languages)));
}

// Only generated registries carry the final keyword sets. Isolated language
// entries still import the raw presets and use createResolver above.
type PresetTable = Extensions | ((id: string) => Extensions[string] | undefined);
export function createPreparedResolver(extensions: PresetTable, languages: readonly NativeLanguage[]) {
  return resolvePresets(extensions, nativeGrammars(languages));
}

function resolvePresets(extensions: PresetTable, native: Map<string, ParseOptions>) {
  const presets = new Map<string, ParseOptions>();
  return preset;

  function preset(id: string): ParseOptions {
    const cached = presets.get(id) ?? native.get(id);
    if (cached) {
      return cached;
    }
    const rules = typeof extensions === 'function' ? extensions(id)
      : Object.hasOwn(extensions, id) ? extensions[id] : undefined;
    if (!rules) {
      throw new Error(`Missing Sugar High preset for ${id}`);
    }
    const [base, marker, words] = rules;
    const grammar: ParseOptions = { ...(abstractBases.has(base) ? {} : preset(base)) };
    addKeywords(grammar, base, words);
    if (marker && id !== 'terraform') {
      grammar.commentEnds = undefined;
      Object.assign(grammar, commentRules(id, marker));
    }
    if (base === 'config') {
      grammar.keys = '=';
    }
    if (base === 'data' && !['nim', 'puppet', 'raku', 'matlab'].includes(id)) {
      grammar.keys = ':';
    }
    setWordPattern(grammar, id, base);
    Object.assign(grammar, literalRules(id));
    presets.set(id, grammar);
    return grammar;
  }
}

const texWord = /['"]|(?<=\\)[a-zA-Z@_]+(?::[a-zA-Z]+)?/y;
const wordsByLanguage = new Map([
  ['abnf', /[0-9]+|[A-Za-z][\w-]*|%[bdx][\da-f.-]+/iy],
  ['bnf', /::=|<[^>\r\n]+>/y],
  ['ebnf', /[=,;[\]{}]/y],
  ['brainfuck', /[+\-<>.,[\]]/y],
  ['bison', /%[\w-]+/y],
  ['cabal', hyphenated],
  ['cil', /\.?[A-Za-z][\w.]*/y],
  ['cooklang', />>|[@#~]/y],
  ['datalog', /:-|\?-/y],
  ['dataweave', /%dw/y],
  ['factor', /[\w-]+:|[:;]/y],
  ['gcode', /[a-z][-+]?(?:\d+\.?\d*|\.\d+)/iy],
  ['lilypond', /\\[A-Za-z]+/y],
  ['peoplecode', hyphenated],
  ['plantuml', /@\w+/y],
  ['smali', /\.?[\w-]+/y],
  ['sml', typedIdentifier],
  ['yang', hyphenated],
  ['wasm', instruction],
  ['wit', hyphenated],
  ['kdl', hyphenated],
  ['r', /(?:\.(?!\d)|[\p{L}])[\p{L}\d._]*/uy],
  ['powerquery', instruction],
  ['ada', instruction],
  ['just', hyphenated],
  ['tex', texWord],
  ['latex', texWord],
  ['verilog', verilogNumber],
  ['system-verilog', verilogNumber],
  ['regexp', regexOperator],
  ['stata', stataMacro],
  ['llvm', /[%@][\w$.-]+/y],
  ['nushell', hyphenated],
  ['talonscript', instruction],
  ['nim', nimNumeric],
  ['kusto', hyphenated],
  ['applescript', apostropheSuffix],
  ['pascal', /\$[\da-fA-F]+/y],
  ['hlsl', /\d+\.(?:\d+)?[fF]\b/y],
  ['matlab', /(?<=[\w)\]}.])'/y],
  ['mermaid', hyphenated],
  ['cobol', hyphenated],
  ['abap', hyphenated],
  ['haskell', apostropheSuffix],
  ['purescript', apostropheSuffix],
  ['tcl', apostropheSuffix],
  ['elm', apostropheSuffix],
  ['lean', apostropheSuffix],
  ['fsharp', typedIdentifier],
  ['ocaml', typedIdentifier],
]);
function setWordPattern(grammar: ParseOptions, id: string, base: string) {
  if (base === 'lisp') {
    grammar.word = lispWord;
  }
  if (base === 'css') {
    grammar.word = directive;
  }
  grammar.word = wordsByLanguage.get(id) ?? grammar.word;
}

function addKeywords(grammar: ParseOptions, base: string, words: string) {
  if (words) {
    if (base === 'sql' || base === 'basic' || base === 'asm') {
      grammar.caseInsensitive = true;
    }
    const keywords = grammar.caseInsensitive ? words.toLowerCase() : words;
    grammar.keywords = new Set([...(grammar.keywords ?? []), ...keywords.split(' ')]);
  }
}

export function extendSql(sql: ParseOptions) {
  sql.keywords = new Set([
    ...(sql.keywords ?? []),
    'to',
    'for',
    'using',
    'over',
    'partition',
    'offset',
    'fetch',
    'recursive',
    'schema',
    'function',
    'returns',
    'return',
    'after',
    'out',
    'security',
    'deterministic',
    'reads',
    'modifies',
    'definer',
    'invoker',
    'each',
    'row',
    'delimiter',
    'intersect',
    'except',
    'returning',
    'grant',
    'revoke',
    'savepoint',
    'commit',
    'rollback',
    'begin',
    'declare',
    'procedure',
    'trigger',
    'exists',
    'cascade',
    'replace',
    'use',
    'merge',
    'show',
    'warnings',
    'zone',
    'recovery',
    'bulk_logged',
    'user',
    'connect',
    'type',
    'identified',
    'resource',
    'if',
    'execute',
    'exec',
    'else',
    'auto_increment',
    'truncate',
    'describe',
    'explain',
    'window',
    'lateral',
    'conflict',
    'into',
  ]);
}
