import type { ParsedToken, TokenType } from '../lib/core.js';
import { decorateBindings } from './bindings.js';
import { dialectNames } from './dialect-names.js';

export interface Part {
  paint?: Part['type'];
  type:
    | TokenType
    | 'constantLink'
    | 'keywordLink'
    | 'strongKeyword'
    | 'plainNumber'
    | 'operatorNumber'
    | 'stringNumber'
    | 'strongEntity'
    | 'deletion'
    | 'pattern'
    | 'typeName'
    | 'componentTag'
    | 'destination'
    | 'linkQuote'
    | 'interpolation'
    | 'invalidEscape'
    | 'invalid'
    | 'attribute'
    | 'tagDelimiter'
    | 'iri'
    | 'number'
    | 'heading'
    | 'quote'
    | 'encoded'
    | 'controlWord'
    | 'implicitKeyword'
    | 'declarationKeyword'
    | 'linkTarget'
    | 'link'
    | 'italic'
    | 'bold'
    | 'function'
    | 'operator'
    | 'added'
    | 'removed'
    | 'key'
    | 'selector'
    | 'yamlKey'
    | 'variable';
  value: string;
}
const functional = /* @__PURE__ */ wordSet('tsx jsx go java c cpp ruby swift kotlin dart scala php csharp zig lua julia shellscript glsl hlsl wgsl c3 r erlang gdscript codeql gn berry haxe objective-c objective-cpp bicep moonbit vala odin bird2 just typespec nim talonscript ts-tags glimmer-js glimmer-ts powerquery ada vhdl apex groovy gdshader pascal fsharp vue-vine');
const checkedOperators = /* @__PURE__ */ wordSet('javascript typescript tsx jsx go rust java python c cpp swift kotlin dart scala php csharp zig');
const stylesheets = new Set(['css', 'scss', 'less', 'sass', 'stylus', 'qss', 'postcss']);
const markup = /* @__PURE__ */ wordSet('xml xsl html html-derivative blade edge erb glimmer-js glimmer-ts templ soy angular-html vue svelte vue-html twig jinja liquid erb jsx tsx astro');
const json = new Set(['jsonc', 'json5', 'jsonl']);
const rustOperators = /^(?::|->|\.\.=?|[<>])$/;
const pythonOperators = /^[<>]+$/;
const grammarOperators = new Map([
  ['ruby', /^(?:[!=*+%-]+|\/)$/],
  ['lua', /^[=+*/-]+$/],
  ['luau', /^[=:<>+*/-]+$/],
  ['awk', /^[<>!=+*/%^-]+$/],
  ['viml', /^[<>!=+*/%~-]+$/],
  ['matlab', /^[&|]+$/],
  ['gleam', /^[+*/=-]+$/],
  ['cpp', /^[<>]+$/],
  ['imba', /^[=+*/-]+$/],
  ['gdshader', /^[=+*/-]+$/],
  ['r', /^[<>=+*/-]+$/],
  ['glsl', /^[+*/=!-]+$/],
  ['cue', /^[|*&]$/],
  ['nim', /^(?:=|:|\+|-|\*|\/|>|<)$/],
  ['just', /^(?:=|:|\/)$/],
  ['odin', /^(?:=|:|>|<)$/],
  ['nushell', /^(?:=|\|)$/],
  ['purescript', /^(?:=|:|-|>)$/],
  ['prolog', /^(?:\.|:|-|=|<|>)$/],
]);
const transition = /(?:[-=~]>|<[-=~])/;
const arrow = /^[<>=~-]+$/;
const operator = /^[=+*/%!&|^~-]+$/;

const quoted = /^["']/;
export const selector = /^[a-zA-Z][\w-]*$/;
const identifier = /^[\p{L}_$][\p{L}\d_$]*$/u;

// A built-in parser transfers a fresh array with each row. Keep a copy
// fallback for readonly providers with a frozen token array.
export function ownedTokens(tokens: readonly ParsedToken[]): Part[] {
  return isOwned(tokens) ? tokens : tokens.slice();
}

function isOwned(tokens: readonly ParsedToken[]): tokens is ParsedToken[] {
  return !Object.isFrozen(tokens);
}

export function decorate(
  id: string,
  tokens: readonly ParsedToken[],
  text: string,
  annotations: readonly string[],
): Part[] {
  if (id === 'diff') {
    return diffLine(text, annotations);
  }
  if (stylesheets.has(id)) {
    return id === 'qss' ? qtStyle(tokens) : styleLine(tokens, text, id, extensionRole);
  }
  const parts = ownedTokens(tokens);
  if (id === 'typescript' || id === 'javascript') {
    return scriptParts(id, parts, text);
  }
  if (id === 'python') return pythonParts(parts);
  if (id === 'sql') return sqlParts(parts, text);
  if (id === 'json') return jsonParts(parts);
  if (id === 'rust') return rustParts(parts);
  if (markup.has(id)) {
    decorateMarkup(id, parts);
  }
  decorateNames(id, parts);
  decorateBindings(id, parts);
  const operators = grammarOperators.get(id);
  if (operators) {
    markOperators(parts, operators);
  }
  specialNames(id, parts, text);
  dialectNames(id, parts);
  if (functional.has(id)) {
    expressions(parts, id);
    if (scriptLanguages.has(id)) {
      scriptBindings(parts, text);
    }
  }
  return finishLine(id, parts, text);
}
function finishLine(id: string, parts: Part[], text: string) {
  if (json.has(id) || id === 'reg') {
    objectKeys(id, parts);
  }
  if (id === 'docker') {
    dockerStage(parts, text);
  }
  if (id === 'tex' || id === 'latex') {
    texCommands(id, parts);
  }
  if (id === 'wasm') {
    return instructions(parts);
  }
  return parts;
}
function iterationKeyword(parts: Part[]) {
  let loop = false;
  for (const part of parts) {
    if (part.type === 'keyword' && part.value === 'for') {
      loop = true;
    }
    if (part.value === ')' || part.value === ';') {
      loop = false;
    }
    if (loop && part.type === 'identifier' && part.value === 'of') {
      part.type = 'keyword';
      loop = false;
    }
  }
}
function decorateMarkup(id: string, parts: Part[]) {
  if (id === 'html' || id === 'html-derivative') {
    unquotedAttributes(parts);
  }
  if (id !== 'jsx' && id !== 'tsx' && id !== 'jinja' && id !== 'twig') {
    restoreTagNames(parts);
  }
  markupNames(parts);
}
const localMacro = /^\x60[\w]+'$/;
const qualifiedAction = /^[\w$]+(?:\.[\w$]+)+$/;
const typeIdentifier = /^\p{Lu}[\p{L}\d_]*$/u;
const lowercase = /\p{Ll}/u;
const namedTypes = new Set([
  'codeql',
  'scala',
  'polar',
  'kotlin',
  'haxe',
  'purescript',
  'genie',
  'typespec',
  'moonbit',
  'vala',
  'csharp',
  'tsx',
  'ts-tags',
  'swift',
  'java',
  'apex',
  'go',
]);
const sqlTime = /^(?:timestamp|time)$/i;
const period = /^(?:with|without)$/i;
function decorateNames(id: string, parts: Part[]) {
  if (namedTypes.has(id)) {
    for (const part of parts) {
      if (part.type === 'class' && typeIdentifier.test(part.value) && lowercase.test(part.value)) {
        part.type = 'typeName';
      }
    }
  }
  if (id === 'stata') {
    stataNames(parts);
  }
  if (id === 'turtle') {
    markIris(parts);
  }
  if (id === 'llvm') {
    markLocals(parts);
  }
  if (id === 'talonscript') {
    markActions(parts);
  }
}
function stataNames(parts: Part[]) {
  let program = false;
  for (const part of parts) {
    if (part.type === 'space') {
      continue;
    }
    if (part.type === 'identifier' && localMacro.test(part.value)) {
      part.type = 'variable';
    }
    if (program && part.type === 'identifier') {
      part.type = 'function';
    }
    if (part.type !== 'keyword' || !['drop', 'define'].includes(part.value.toLowerCase())) {
      program = part.type === 'keyword' && part.value.toLowerCase() === 'program';
    }
  }
}
function markIris(parts: Part[]) {
  for (const part of parts) {
    if (part.type === 'string' && part.value.startsWith('<') && part.value.endsWith('>')) {
      part.type = 'iri';
    }
  }
}
function markLocals(parts: Part[]) {
  for (const part of parts) {
    if (part.type === 'identifier' && part.value.startsWith('%')) {
      part.type = 'variable';
    }
  }
}
function markActions(parts: Part[]) {
  for (const [index, part] of parts.entries()) {
    if (part.type === 'identifier' && qualifiedAction.test(part.value) && parts[index + 1]?.value === '(') {
      part.type = 'function';
    }
  }
}
function sqlTimeZone(parts: Part[]) {
  const words = parts.filter((p) => p.type !== 'space' && p.type !== 'comment');
  for (const [i, part] of words.entries()) {
    if (!sqlTime.test(part.value) || part.type === 'string') {
      continue;
    }
    const start = words[i + 1]?.value === '(' && words[i + 3]?.value === ')' ? i + 4 : i + 1;
    const end = zoneEnd(words, start);
    if (end === undefined) {
      continue;
    }
    part.type = 'keyword';
    for (let j = start; j <= end; j++) {
      words[j].type = 'keyword';
    }
  }
}

function zoneEnd(words: Part[], start: number) {
  if (!period.test(words[start]?.value ?? '')) {
    return;
  }
  const time = words[start + 1]?.value.toLowerCase() === 'local' ? start + 2 : start + 1;
  if (words[time]?.value.toLowerCase() === 'time' && words[time + 1]?.value.toLowerCase() === 'zone') {
    return time + 1;
  }
}
const sqlReserved =
  /^(?:year|month|day|status|sample|fulltext|ifnull|sid|before|prior|no|sql|data|rows|language|length|role|private|get|simple|system|work|action|read|write|start|end|time|level|user|left|right|next|first|last|name|comment|only|value)$/i;
const sqlTypeName =
  /^(?:timestamp|datetime|text|int|integer|real|binary|boolean|char|date|smallint|bigint|tinyint|mediumint|varchar|decimal|unsigned|numeric)$/i;
const sqlOperator = /^[*<>=!+%-]+$/;
const money = /^\$\d+(?:\.\d+)?$/;
function sqlIdentifiers(parts: Part[], text: string) {
  // The time-zone rule requires a literal ZONE token. Avoid building a
  // second list of significant words for ordinary statements.
  if (/zone/i.test(text)) sqlTimeZone(parts);
  let next: Part | undefined;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    const value = p.value;
    if (p.type === 'space') continue;
    if (value.length === 3 && parts[i + 1]?.value === '.' && value.toLowerCase() === 'dbo') {
      p.type = 'class';
    }
    if (p.type === 'class' && typeIdentifier.test(value) && lowercase.test(value) &&
        parts[i + 1]?.value !== '.' && parts[i + 1]?.value !== '(' && !sqlTypeName.test(value)) {
      p.type = 'identifier';
    }
    if (value.length === 4 && value.toLowerCase() === 'full' && parts[i - 2]?.value.toLowerCase() === 'recovery') {
      p.type = 'identifier';
    }
    if ((p.type === 'identifier' || p.type === 'class') && sqlReserved.test(value) ||
        p.type === 'class' && sqlTypeName.test(value) || p.type === 'sign' && sqlOperator.test(value)) {
      p.type = 'keyword';
    } else if (p.type === 'string' && value.startsWith('\x60')) {
      p.type = 'property';
    }
    if (next?.value === '(') callName('sql', p, next, undefined);
    next = p;
  }
}
function nimCalls(parts: Part[]) {
  for (const [i, part] of parts.entries()) {
    const next = parts[i + 1];
    if (
      (part.type === 'identifier' || part.type === 'class') &&
      next?.type === 'string' &&
      next.value.startsWith('"')
    ) {
      part.type = 'key';
    }
  }
}
function dockerStage(parts: Part[], text: string) {
  if (from.test(text)) {
    for (const part of parts) {
      if ((part.type === 'identifier' || part.type === 'class') && part.value.toLowerCase() === 'as') {
        part.type = 'keyword';
      }
    }
  }
}
const wasmType = /^(?:i32|i64|f32|f64|v128|funcref|externref)$/;
const functionReferences = new Set(['func', 'call', 'ref.func']);
function instructions(parts: Part[]) {
  const result: Part[] = [];
  let previous = '';
  for (const part of parts) {
    const { value, type } = part;
    if (type === 'space' || type === 'comment' || type === 'string') {
      result.push(part);
      continue;
    }
    if (watInstruction.test(value)) {
      const dot = value.indexOf('.');
      result.push({ type: 'controlWord', value: value.slice(0, dot) }, { type: 'keyword', value: value.slice(dot) });
    } else {
      instructionName(part, previous);
      result.push(part);
    }
    previous = value;
  }
  return result;
}
function instructionName(part: Part, previous: string) {
  const value = part.value;
  if (value === 'func') {
    part.type = 'declarationKeyword';
  } else if (value.startsWith('$') && functionReferences.has(previous)) {
    part.type = 'function';
  } else if (wasmType.test(value)) {
    part.type = 'typeName';
  }
}
function objectKeys(id: string, parts: Part[]) {
  for (const part of parts) {
    if (id === 'json5' && part.type === 'property') {
      part.type = 'string';
    } else if (part.type === 'property' && quoted.test(part.value)) {
      part.type = 'key';
    }
    if (part.type === 'keyword' && ['true', 'false', 'null'].includes(part.value)) {
      part.type = 'class';
    }
  }
}
const from = /^\s*FROM\s/i;
const watInstruction =
  /^(?:i32|i64|f32|f64|memory|table|ref|local|global|v128)\.(?:const|load|store|add|sub|mul|div|rem|eq|eqz|ne|le|lt|gt|ge|and|or|xor|shl|shr|rotl|rotr|clz|ctz|popcnt|abs|neg|min|max|ceil|floor|sqrt|copysign|trunc|nearest|size|grow|copy|fill|get|set|tee|null|is_null|func)(?:8|16|32|64)?(?:_[us])?$/;

function diffLine(value: string, annotations: readonly string[]): Part[] {
  if (annotations.includes('diff-add')) {
    return [{ type: 'added', value }];
  }
  if (annotations.includes('diff-remove')) {
    return [{ type: 'removed', value }];
  }
  if (annotations.includes('diff-hunk')) {
    return [{ type: 'function', value }];
  }
  return [{ type: annotations.includes('diff-meta') ? 'heading' : 'identifier', value }];
}

const tsPrimitive = /^(?:string|number|boolean|bigint|symbol|never|unknown|any|object|void|undefined)$/;
const rustPrimitive = /^(?:[iu](?:8|16|32|64|128|size)|f32|f64|str|char|bool)$/;
const shaderType = /^(?:void|bool|float|double|int|uint|[biud]?vec[234]|d?mat[234](?:x[234])?|[iu]?sampler\w+)$/;
const typedScript = new Set(['typescript', 'tsx', 'ts-tags', 'vue-vine']);
function expressions(parts: Part[], id: string) {
  const operators = checkedOperators.has(id);
  const typed = typedScript.has(id);
  const script = scriptLanguages.has(id);
  let next: Part | undefined;
  let after: Part | undefined;
  for (let index = parts.length - 1; index >= 0; index--) {
    const part = parts[index];
    if (part.type === 'space') {
      continue;
    }
    if (typed && next?.value === '<' && part.type === 'identifier' && parts[index - 2]?.value === 'function') {
      part.type = 'function';
    }
    if (typed && next?.value === '?' && after?.value === ':') {
      optionalMember(part, next, after);
    }
    if (typed && next?.value === ':' && !declarations.has(parts[index - 2]?.value)) {
      memberType(id, part, next, after);
    }
    primitive(id, part, next);
    if (operators && part.type === 'sign' && operator.test(part.value)) {
      part.type = 'operator';
    }
    if (next?.value === '(' || id === 'rust') callName(id, part, next, after);
    if (script) {
      // Keep array access in this loop. Passing rows from different parsers
      // through scriptRole repeatedly deoptimizes its indexed loads in V8.
      scriptRole(id, part, parts[index - 1]?.value, parts[index - 2]?.value, parts[index - 3]?.value);
    } else expressionRole(id, parts, index, next);
    after = next;
    next = part;
  }
}
function expressionRole(id: string, parts: Part[], index: number, next?: Part) {
  const part = parts[index];
  if (id === 'swift' && part.type === 'function' && part.value === 'print') {
    part.type = 'class';
  }
  if (id === 'ruby' && part.type === 'property' && parts[index - 1]?.value === '.') {
    part.type = 'function';
  }
  if (
    id === 'rust' &&
    part.value === '!' &&
    macroOpeners.has(next?.value ?? '') &&
    parts[index - 1]?.type !== 'space' &&
    identifier.test(parts[index - 1]?.value ?? '')
  ) {
    part.type = 'function';
  }
}
const scriptLanguages = new Set(['typescript', 'javascript', 'jsx', 'tsx']);
const memberPrimitive = /^(?:string|number|bigint|boolean|symbol|unknown|never|any|void)$/;
function memberType(id: string, part: Part, next: Part | undefined, after: Part | undefined) {
  if (next?.value !== ':' || part.type !== 'identifier' || !typedScript.has(id)) {
    return;
  }
  if (
    (after?.type === 'class' || after?.type === 'typeName') &&
    (memberPrimitive.test(after.value) || typeIdentifier.test(after.value))
  ) {
    part.type = 'variable';
    next.type = 'operator';
  }
}
function optionalMember(name: Part, question: Part, colon: Part) {
  if (name.type !== 'identifier' && name.type !== 'property' && name.type !== 'class') {
    return;
  }
  name.type = 'variable';
  question.type = 'operator';
  colon.type = 'operator';
}
const capitalizedCalls = new Set([
  'go',
  'javascript',
  'typescript',
  'tsx',
  'jsx',
  'ada',
  'apex',
  'csharp',
  'powerquery',
  'pascal',
  'bsl',
  'odin',
]);
const macroOpeners = new Set(['(', '[', '{']);

function markupNames(parts: Part[]) {
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.type !== 'entity') {
      continue;
    }
    while (parts[i + 1]?.value === ':' && isTagName(parts[i + 2])) {
      parts[i + 1].type = 'entity';
      parts[i + 2].type = 'entity';
      i += 2;
    }
  }
}

const literalStyle = new Set(['string', 'comment']);
export const cssValues = /* @__PURE__ */ wordSet('absolute relative fixed sticky static inherit initial unset auto block inline inline-block flex grid hidden visible none solid dashed transparent center bold normal nowrap scroll pointer wrap left right top bottom contain cover black red green blue white gray yellow cyan url orange purple pink teal navy silver lime aqua olive maroon fuchsia currentColor');
function cssName(inSelector: boolean, previous: string | undefined, value: string): Part['type'] | undefined {
  if (inSelector && previous === '.' && selector.test(value)) {
    return 'typeName';
  }
  if (!inSelector && cssValues.has(value)) {
    return 'class';
  }
}
const qtClass = /^Q[A-Z]\w*$/;
const qtGradient = /^q(?:linear|radial|conical)gradient$/;
const qtStops = /^(?:cx|cy|fx|fy|stop|radius|angle)$/;
function qtStyle(tokens: readonly ParsedToken[]): Part[] {
  let url = false;
  const gradient = !tokens.some((t) => t.value === 'QLinearGradient');
  return tokens.map(({ value }, i): Part => {
    const prev = tokens[i - 1]?.value;
    if (value === ')') {
      url = false;
    }
    if (url) {
      return { type: 'string', value };
    }
    if (value === '(' && prev === 'url') {
      url = true;
    }
    return qtToken(tokens, i, gradient);
  });
}
function qtToken(tokens: readonly ParsedToken[], i: number, gradient: boolean): Part {
  const { type, value } = tokens[i];
  const prev = tokens[i - 1]?.value;
  if (type === 'comment') {
    return { type, value };
  }
  if (qtClass.test(value)) {
    return { type: tokens[i + 1]?.value === '(' ? 'identifier' : 'typeName', value };
  }
  if (value === 'url' || qtGradient.test(value)) {
    return { type: 'function', value };
  }
  if (qtStops.test(value) && tokens[i + 1]?.value === ':' && gradient) {
    return { type: 'variable', value };
  }
  if ((prev === ':' || prev === '!') && selector.test(value)) {
    return { type: qtState(tokens, i), value };
  }
  if (hexColor.test(value) || cssValues.has(value)) {
    return { type: 'class', value };
  }
  return { type, value };
}
const numericSegmentStart = /^\d/;
export const dimension = /^(\d*\.?\d+)(px|em|rem|vh|vw|vmin|vmax|fr|mm|cm|in|pt|pc|ex|ch|ms|s|deg|rad|turn|%)$/i;
const selectorOp = /^[>+~]$/;
const hexColor = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
export function styleLine(
  tokens: readonly ParsedToken[],
  text: string,
  id = 'css',
  extension?: typeof extensionRole,
): Part[] {
  let scope = text.includes('{');
  const bare = (id === 'sass' || id === 'stylus') && selector.test(text.trim());
  const result: Part[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const { type, value } = tokens[i];
    // Sass can assign a selector role even to whitespace following a dot.
    if (id === 'css' && (type === 'space' || type === 'comment' || (!scope && type === 'sign' && value !== '%'))) {
      result.push(tokens[i]);
      continue;
    }
    let role = id === 'css' && !scope && type !== 'string' && value !== '%' ? undefined : selectorRole(id, tokens, i, scope, extension);
    if (!role && !literalStyle.has(type)) {
      const previous = tokens[i - 1]?.value;
      role = cssName(scope, previous, value);
      if (!role && value.startsWith('$')) role = 'variable';
      if (!role) {
        if (value === '{') scope = false;
        if (selectorName(value, previous, bare || scope)) role = 'selector';
      }
    }
    const kind = role ?? type;
    const m = kind === 'class' || kind === 'number' ? dimension.exec(value) : undefined;
    if (m) {
      result.push({ type: 'number', value: m[1] }, { type: 'operator', value: m[2] });
    } else {
      result.push(kind === type ? tokens[i] : { type: kind, value });
    }
  }
  return result;
}

const mathNumber = /^\$\d+\$$/;
const commandName = /^[a-zA-Z@_]+(?::[a-zA-Z]+)?$/;
const latexStructure = new Set([
  'documentclass',
  'usepackage',
  'begin',
  'end',
  'section',
  'subsection',
  'chapter',
  'item',
  'label',
  'ref',
  'cite',
]);
function texCommands(id: string, parts: Part[]) {
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].type === 'identifier' && mathNumber.test(parts[i].value)) {
      parts[i].type = 'number';
    }
    if (parts[i - 1]?.value === '\\' && commandName.test(parts[i].value)) {
      const role = texRole(id, parts, i);
      parts[i].type = role;
      parts[i - 1].type = role;
    }
  }
}

const texControl = /^(?:if[a-zA-Z@]*|else|fi|or|left|right|unless|repeat|loop)$/;
function texRole(id: string, parts: Part[], i: number): Part['type'] {
  if (texControl.test(parts[i].value) || (id === 'latex' && latexStructure.has(parts[i].value))) {
    return 'keyword';
  }
  if (parts[i - 2]?.type === 'space' && parts[i - 3]?.value === '\\') {
    return 'controlWord';
  }
  return 'class';
}

function unquotedAttributes(parts: Part[]) {
  let inTag = false;
  let afterEquals = false;
  for (const part of parts) {
    if (part.type === 'entity') {
      inTag = true;
    }
    if (part.type === 'sign' && part.value.endsWith('>')) {
      inTag = false;
    }
    if (!inTag || part.type === 'space') {
      continue;
    }
    if (afterEquals && part.type === 'identifier') {
      part.type = 'string';
    }
    afterEquals = part.type === 'sign' && part.value === '=';
  }
}

const tagStart = /^<\/?$/;
const tagName = /^[\p{L}_:][\p{L}\p{N}_.:-]*$/u;
function isTagName(name: Part | undefined) {
  return (
    name &&
    (name.type === 'identifier' || name.type === 'property' || name.type === 'class') &&
    tagName.test(name.value)
  );
}
function restoreTagNames(parts: Part[]) {
  for (let i = 1; i < parts.length; i++) {
    const prev = parts[i - 1];
    const name = parts[i];
    if (prev.type === 'sign' && tagStart.test(prev.value) && isTagName(name)) {
      name.type = 'entity';
    }
  }
}

const pascalHex = /^\$[\da-f]+$/i;
function pascalNumbers(parts: Part[]) {
  for (const part of parts) {
    if (pascalHex.test(part.value) && part.type !== 'comment' && part.type !== 'string') {
      part.type = 'number';
    }
  }
}

function markOperators(parts: Part[], pattern: RegExp) {
  for (const part of parts) {
    if (part.type === 'sign' && pattern.test(part.value)) {
      part.type = 'keyword';
    }
  }
}

const awkField = /^\$\d+$/;
const preprocessing = /^(?:include|define|if|ifdef|ifndef|elif|endif|else|pragma|undef|error|warning)$/;
function specialNames(id: string, parts: Part[], text: string) {
  if (id === 'ruby') {
    rubyNames(parts);
  }
  if (id === 'awk' || id === 'viml') {
    commandNames(id, parts);
  }
  if (id === 'cpp' || id === 'c' || id === 'objective-c' || id === 'objective-cpp') {
    preprocessorNames(parts);
  }
  if (id === 'xml' || id === 'xsl') {
    xmlNames(text, parts);
  }
  if (id === 'jssm' && transition.test(text)) {
    transitionNames(parts);
  }
  if (id === 'pascal') {
    pascalNumbers(parts);
  }
  if (id === 'nim') {
    nimCalls(parts);
  }
}
function transitionNames(parts: Part[]) {
  for (const part of parts) {
    if (part.type === 'identifier' || part.type === 'class') {
      part.type = 'entity';
    }
    if (part.type === 'sign' && arrow.test(part.value)) {
      part.type = 'keyword';
    }
  }
}
function xmlNames(text: string, parts: Part[]) {
  if (text.trimStart().startsWith('<?xml')) {
    for (const p of parts) {
      if (p.value === 'xml') {
        p.type = 'entity';
      }
      if (p.value === 'version' || p.value === 'encoding' || p.value === 'standalone') {
        p.type = 'attribute';
      }
    }
  }
}
function preprocessorNames(parts: Part[]) {
  for (const [i, p] of parts.entries()) {
    if (p.value === '#' && preprocessing.test(parts[i + 1]?.value)) {
      p.type = 'keyword';
      parts[i + 1].type = 'keyword';
    }
    if (p.type === 'identifier' && (parts[i - 2]?.value === 'namespace' || parts[i + 1]?.value === '::')) {
      p.type = 'typeName';
    }
  }
}
function commandNames(id: string, parts: Part[]) {
  for (const p of parts) {
    if (id === 'awk' && (p.value === 'BEGIN' || p.value === 'END' || awkField.test(p.value))) {
      p.type = 'class';
    }
    if (id === 'viml' && (p.value === 'echo' || p.value === 'echom' || p.value === 'execute')) {
      p.type = 'class';
    }
  }
}
function rubyNames(parts: Part[]) {
  rubyBlock(parts);
  for (const [i, p] of parts.entries()) {
    if (p.type === 'class' && (parts[i - 2]?.value === 'class' || parts[i - 2]?.value === 'module')) {
      p.type = 'typeName';
    }
    if (p.value === ':' && parts[i + 1]?.type === 'identifier' && parts[i - 1]?.type === 'space') {
      p.type = 'class';
      parts[i + 1].type = 'class';
    }
  }
}

const pythonBuiltins = /* @__PURE__ */ wordSet('abs all any ascii bin bool breakpoint bytearray bytes callable chr classmethod compile complex delattr dict dir divmod enumerate eval exec filter float format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len list locals map max memoryview min next object oct open ord pow print property range repr reversed round set setattr slice sorted staticmethod str sum super tuple type vars zip __import__');
function pythonName(parts: Part[], index: number, next?: Part) {
  const p = parts[index];
  if (p.type === 'property') p.type = 'identifier';
  if (p.type === 'class' && typeIdentifier.test(p.value) && !/^(?:True|False|None|NotImplemented)$/.test(p.value)) {
    p.type = parts[index - 2]?.value === 'class' ? 'typeName' : 'identifier';
  }
  if (p.type === 'identifier' && pythonBuiltins.has(p.value) && parts[index - 1]?.value !== '.') p.type = 'class';
  if (p.type === 'function' && parts[index - 2]?.value !== 'def') {
    p.type = pythonBuiltins.has(p.value) && parts[index - 1]?.value !== '.' ? 'class' : 'identifier';
  }
  if (
    p.type === 'identifier' &&
    next?.value === '=' &&
    (parts[index - 1]?.value === '(' || (parts[index - 2]?.value === ',' && parts[index + 1]?.value === '='))
  ) {
    p.type = 'variable';
  }
}
function rubyBlock(parts: Part[]) {
  const blockNames = new Set<string>();
  let params = false;
  for (const [i, p] of parts.entries()) {
    if (p.value === '|' && (params || parts[i - 2]?.value === '{' || parts[i - 2]?.value === 'do')) {
      params = !params;
    }
    if (p.type !== 'identifier') {
      continue;
    }
    if (params) {
      blockNames.add(p.value);
    } else if (blockNames.has(p.value)) {
      p.type = 'class';
    }
  }
}
const declarations = new Set(['let', 'var', 'const']);
function scriptRole(id: string, p: Part, previous?: string, twoBack?: string, threeBack?: string) {
  if (p.value === '>' && previous === '=') {
    p.type = 'operator';
  }
  if (
    id === 'typescript' &&
    p.value === ':' &&
    (previous === ')' || declarations.has(threeBack ?? ''))
  ) {
    p.type = 'keyword';
  }
  if ((id === 'typescript' || id === 'javascript') && p.type === 'property' && previous === '.') {
    p.type = 'identifier';
  }
  if (id === 'javascript') {
    if (p.type === 'class' && typeIdentifier.test(p.value) && lowercase.test(p.value)) {
      p.type = 'identifier';
    }
    if (p.value === '*' && twoBack === 'import') {
      p.type = 'class';
    }
  }
  if (id === 'tsx' && p.type === 'property' && previous === '.') {
    p.type = 'identifier';
  }
  if (id === 'tsx' && p.type === 'typeName' && twoBack === 'default') {
    p.type = 'identifier';
  }
}
function primitive(id: string, part: Part, next: Part | undefined) {
  if (
    part.type === 'keyword' &&
    (scriptLanguages.has(id) || id === 'rust') &&
    (part.value === 'true' || part.value === 'false' || part.value === 'null')
  ) {
    part.type = 'class';
  }
  if (id === 'erlang' && part.type === 'class' && typeIdentifier.test(part.value)) {
    part.type = 'identifier';
  }
  if (part.type === 'keyword' && typedScript.has(id) && tsPrimitive.test(part.value)) {
    part.type = 'class';
  } else if (
    id === 'typescript' &&
    part.type === 'class' &&
    typeIdentifier.test(part.value) &&
    (part.value.length === 1 || lowercase.test(part.value))
  ) {
    part.type = 'typeName';
  } else if (id === 'rust' && part.type === 'identifier' && rustPrimitive.test(part.value)) {
    part.type = 'typeName';
  } else if (id === 'glsl' && part.type === 'class' && shaderType.test(part.value) && next?.value !== '(') {
    part.type = 'keyword';
  }
}

function callName(id: string, part: Part, next: Part | undefined, after: Part | undefined) {
  if (part.value === 'constructor' && part.type === 'identifier' && next?.value === '(' && typedScript.has(id)) {
    part.type = 'keyword';
    return;
  }
  if (
    (next?.value === '(' || (id === 'rust' && next?.value === '!' && macroOpeners.has(after?.value ?? ''))) &&
    (part.type === 'identifier' ||
      part.type === 'property' ||
      (capitalizedCalls.has(id) && part.type === 'class' && typeIdentifier.test(part.value))) &&
    identifier.test(part.value)
  ) {
    part.type = 'function';
  }
  if (id === 'just' && part.type === 'function' && next?.value === '(') {
    part.type = 'class';
  }
}

function scriptBindings(parts: Part[], text: string) {
  if (text.includes(' of ')) {
    iterationKeyword(parts);
  }
  const params = text.includes('function') || text.includes('=>');
  if (!(params || text.includes('const'))) {
    return;
  }
  if (!params && !text.includes(',') && !text.includes('[') && !text.includes('{')) {
    let binding = false;
    for (const part of parts) {
      if (part.type === 'space' || part.type === 'comment') continue;
      if (binding && part.type === 'identifier') part.type = 'class';
      binding = part.type === 'keyword' && part.value === 'const';
    }
    return;
  }
  const words = parts.filter((p) => p.type !== 'space' && p.type !== 'comment');
  if (params) {
    parameterNames(words);
  }
  for (let i = 0; i < words.length; i++) {
    const part = words[i];
    if (part.type === 'keyword' && part.value === 'const') {
      constNames(words, i + 1);
    }
  }
}

function arrowInitializer(words: Part[], start: number) {
  if (words[start]?.value === 'async') start++;
  if (words[start]?.value === 'function') return true;
  let end = start;
  if (words[start]?.value === '(') {
    let depth = 1;
    for (end = start + 1; end < words.length && end < start + 256; end++) {
      if (words[end].value === '(') depth++;
      if (words[end].value === ')' && --depth === 0) break;
    }
  } else if (words[start]?.type !== 'identifier' && words[start]?.type !== 'variable') return false;
  return words[end + 1]?.value === '=>' ||
    words[end + 1]?.value === '=' && words[end + 2]?.value === '>';
}
const openGroups = new Set(['(', '[', '{']);
const closeGroups = new Set([')', ']', '}']);
function constNames(words: Part[], start: number) {
  let depth = 0;
  for (let i = start; i < words.length; i++) {
    const token = words[i];
    if (token.type === 'keyword' && token.value === 'const') {
      return;
    }
    if (depth === 0 && (i === start || words[i - 1].value === ',')) {
      bindingName(words, i);
      if (token.type === 'class' && words[i + 1]?.value === '=' && arrowInitializer(words, i + 2)) token.type = 'function';
    }
    if (token.type !== 'sign') {
      continue;
    }
    depth += groupDelta(token.value);
    if (depth < 0 || (depth === 0 && token.value === ';')) {
      return;
    }
  }
}

function bindingName(words: Part[], start: number) {
  const first = words[start];
  if (first.type === 'identifier') {
    first.type = 'class';
    return;
  }
  if (first.value !== '[' && first.value !== '{') {
    return;
  }
  let depth = 1;
  for (let i = start + 1; i < words.length && depth > 0; i++) {
    const token = words[i];
    if (depth === 1 && token.type === 'identifier') {
      patternName(words, i);
    } else if (token.type === 'sign') {
      depth += groupDelta(token.value);
    }
  }
}
function groupDelta(value: string) {
  if (openGroups.has(value)) {
    return 1;
  }
  return closeGroups.has(value) ? -1 : 0;
}
const bindingPrefix = new Set(['[', '{', ',', ':', '...', '.']);
function patternName(words: Part[], i: number) {
  if (bindingPrefix.has(words[i - 1].value) && words[i + 1]?.value !== ':') {
    words[i].type = 'class';
  }
}
function parameterNames(words: Part[]) {
  let declaration = false;

  for (let i = 0; i < words.length; i++) {
    const p = words[i];
    if (p.type === 'keyword' && p.value === 'function') {
      declaration = true;
    }
    if (p.type !== 'sign' && p.type !== 'operator') {
      continue;
    }
    if (declaration && p.value === '(') {
      markParameters(words, i);
      declaration = false;
    } else if (p.value === '=>' || (p.value === '=' && words[i + 1]?.value === '>')) {
      markArrow(words, i);
    }
  }
}
function markArrow(words: Part[], i: number) {
  const prev = words[i - 1];
  if (prev?.type === 'identifier') {
    prev.type = 'variable';
    return;
  }
  if (prev?.value !== ')') {
    return;
  }
  let depth = 1;
  for (let j = i - 2; j >= 0 && j >= i - 256; j--) {
    if (words[j].value === ')') {
      depth++;
    }
    if (words[j].value === '(' && --depth === 0) {
      markParameters(words, j);
      return;
    }
  }
}
function markParameters(words: Part[], start: number) {
  let depth = 0;
  for (let j = start + 1; j < words.length && j <= start + 256; j++) {
    const p = words[j];
    if (p.value === ')' && depth === 0) {
      return;
    }
    parameterBinding(words, j, depth, start);
    if (p.type !== 'sign') {
      continue;
    }
    if ('([{'.includes(p.value)) {
      depth++;
    }
    if (')]}'.includes(p.value)) {
      depth--;
    }
  }
}

function parameterBinding(words: Part[], j: number, depth: number, start: number) {
  const p = words[j];
  if (
    depth === 1 &&
    words[start + 1]?.value === '{' &&
    p.type === 'identifier' &&
    (words[j - 1]?.value === '{' || words[j - 1]?.value === ',')
  ) {
    p.type = 'variable';
  }
  if (depth === 0 && p.type === 'identifier' && (j === start + 1 || words[j - 1].value === ',')) {
    p.type = 'variable';
  }
}

function selectorRole(id: string, tokens: readonly ParsedToken[], i: number, scope: boolean, extension?: typeof extensionRole): Part['type'] | undefined {
  const { type, value } = tokens[i];
  const prev = tokens[i - 1]?.value;
  const next = tokens[i + 1]?.value;
  if (type === 'string') {
    return hexColor.test(value) ? 'class' : undefined;
  }
  if (type === 'comment') {
    return;
  }
  if ((scope && id !== 'less' && selectorOp.test(value)) || (value === '%' && numericSegmentStart.test(prev ?? ''))) {
    return 'operator';
  }
  if ((scope || id === 'sass') && value === '.' && selector.test(next ?? '')) {
    return 'typeName';
  }
  if (scope && pseudoElement(tokens, i)) {
    return 'typeName';
  }
  return extension?.(id, prev, value, next, scope);
}
function pseudoElement(tokens: readonly ParsedToken[], i: number) {
  const prev = tokens[i - 1]?.value;
  const value = tokens[i].value;
  return (
    (value === ':' && (tokens[i + 1]?.value === ':' || prev === ':')) ||
    (prev === ':' && tokens[i - 2]?.value === ':' && selector.test(value))
  );
}
function extensionRole(
  id: string,
  prev: string,
  value: string,
  next: string,
  scope: boolean,
): Part['type'] | undefined {
  if (
    id === 'less' &&
    scope &&
    (value === '&' || (prev === '&' && (selector.test(value) || value.startsWith('-'))) || value.startsWith('&-'))
  ) {
    return 'typeName';
  }
  if (id === 'sass') {
    if (value === '%' || prev === '%' || prev === '.') {
      return 'typeName';
    }
    if (selector.test(value) && next === ':') {
      return 'property';
    }
  }
}

function qtState(tokens: readonly ParsedToken[], i: number) {
  return tokens[i - 2]?.value === ':' && tokens[i - 1]?.value === ':' ? 'typeName' : 'keyword';
}

function selectorName(value: string, prev: string, active: boolean) {
  return active && selector.test(value) && prev !== '.' && prev !== ':';
}

function monetaryLiteral(p: Part): Part | Part[] {
  if (p.type !== 'identifier' || !money.test(p.value)) {
    return p;
  }
  return [
    { type: 'sign', value: '$' },
    { type: 'number', value: p.value.slice(1) },
  ];
}

export function scriptParts(id: string, parts: Part[], text: string) {
  expressions(parts, id);
  scriptBindings(parts, text);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.type === 'operator' || (p.type === 'sign' && (p.value === '??' ||
        p.value === '?' && (parts[i - 1]?.value === '?' || parts[i + 1]?.value === '?')))) p.paint = 'keyword';
  }
  return parts;
}

export function pythonParts(parts: Part[]) {
  // Python only needs the next significant token. Resolve calls, operators
  // and return annotations together without visiting the script/type rules.
  let next: Part | undefined;
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    if (part.type === 'space') continue;
    if (part.value === '-' && parts[i + 1]?.value === '>' && part.type !== 'string' && part.type !== 'comment') {
      part.type = parts[i + 1].type = 'sign';
    } else if (part.type === 'sign') {
      if (pythonOperators.test(part.value)) part.type = 'keyword';
      else if (operator.test(part.value)) {
        part.type = 'operator';
        part.paint = 'keyword';
      }
    } else {
      if (next?.value === '(') callName('python', part, next, undefined);
      pythonName(parts, i, next);
    }
    next = part;
  }
  return parts;
}

export function sqlParts(parts: Part[], text: string) {
  sqlIdentifiers(parts, text);
  for (let i = 1; i < parts.length - 1; i++) {
    const p = parts[i];
    if (p.type === 'space' && /^(?:group|order)$/i.test(parts[i - 1].value) &&
        /^by$/i.test(parts[i + 1].value) && parts[i - 1].type === 'keyword' && parts[i + 1].type === 'keyword') p.paint = 'keyword';
  }
  return text.includes('$') ? parts.flatMap(monetaryLiteral) : parts;
}

export function rustParts(parts: Part[]) {
  markOperators(parts, rustOperators);
  expressions(parts, 'rust');
  return parts;
}

export function jsonParts(parts: Part[]) {
  objectKeys('json', parts);
  return parts;
}

function wordSet(words: string) {
  return new Set(words.split(' '));
}
