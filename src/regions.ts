import { parse } from '../lib/core.js';
import { lispForms } from './dialect-names.js';
import { groovyNames, kotlinNames, processNames } from './jvm-names.js';
import { classify, erlangLines, languageRules, pureScript } from './language-rules.js';
import { decorate, type Part } from './parts.js';
import { nativePreset } from './embedded-presets.js';
import { nixLines, nushellLines } from './shell-syntax.js';
import { decorateTags } from './tag-styles.js';
import { applyEdits, type Edit } from './token-edits.js';

const yamlBlock = /^( *)(?:- +)?(?:[^#:'"{}]+:\s*)?[>|](?:[1-9][+-]?|[+-][1-9]?)?\s*(?:#.*)?$/;
const indentation = /^\s*/;
const conditionalComment = /^\s*\/\[if\b/i;
const startOfComment = /^\s*(?:-#|\/(?![/*])|\/\/-?)/;
const commentBody = /^<!--/;
const statement = /^(?:\{%|\{\{[#/])/;
const templateKeywords = new Set(
  'if elif endif else for endfor in is not and or as set endset block endblock extends include macro endmacro with endwith only assign capture endcapture import from filter endfilter raw endraw each unless'.split(
    ' ',
  ),
);
const bladeComment = /\{\{--[\s\S]*?(?:--\}\}|$)/g;
const soySyntax = /\/\*[\s\S]*?(?:\*\/|$)|\{\/?@?[a-zA-Z][\w?]*/g;
const liquidComment = /\{%-?\s*comment\s*-?%\}[\s\S]*?(?:\{%-?\s*endcomment\s*-?%\}|$)/g;
const liquidStart = /^\{%-?\s*comment\b/;
const cssTag = /^\/\*\s*css\s*\*\/$/i;
const tags = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)/g;
const templates = /\{#[\s\S]*?(?:#\}|$)|\{\{![\s\S]*?(?:\}\}|$)|\{%[\s\S]*?(?:%\}|$)|\{\{[^{}]*\}\}/g;
const jsonnetBlock = /\|\|\|[^\n]*\n[\s\S]*?(?:\n[ \t]*\|\|\||$)/g;
const mermaidSyntax =
  /%%.*|"(?:[^"\\]|\\.)*"|(?<=[\w-])>(?:<br\s*\/?>|[^<>\]\n])*\]|(?:--+|==+|-\.)(?:\.?-)?[>ox]?|<--+|\[[^\]\n]*\]|\([^()\n]*\)|\{[^{}\n]*\}/g;

type RegionRule = (source: string[], lines: Part[][], id: string) => void;

export function refineRegions(id: string, source: string[], lines: Part[][]) {
  decorateTags(id, lines);
  const rules = regionRules.get(id);
  if (rules) {
    for (const rule of rules) {
      rule(source, lines, id);
    }
  }
}
// Row-local rules are also used by the smaller language-specific entries.
// Keep them independent of the full cross-line region registry.
export function refineSingleRow(id: string, text: string, parts: Part[]) {
  if (id === 'javascript' || id === 'typescript') {
    if (text.includes('@')) {
      const row = [parts];
      documentation(row);
      parts = row[0];
    }
    if (text.includes('\x24{')) templatePunctuation(parts);
  } else if (id === 'java' || id === 'c' || id === 'cpp') {
    return formatRow(text, parts, id === 'java' ? escapeSequence : formatSequence, '%');
  }
  return parts;
}

function scriptStrings(source: string[], lines: Part[][]) {
  for (const [i, text] of source.entries()) {
    if (text.includes('\x24{')) {
      templatePunctuation(lines[i]);
    }
  }
}
function formatStrings(pattern: RegExp, marker = '%'): RegionRule {
  return (source, lines) => {
    for (const [i, line] of lines.entries()) {
      lines[i] = formatRow(source[i], line, pattern, marker);
    }
  };
}

function formatRow(text: string, line: Part[], pattern: RegExp, marker: string) {
  if (!text.includes(marker) && !text.includes('\\')) return line;
  return line.flatMap((part) => formatPieces(part, pattern));
}

function gnStrings(source: string[], lines: Part[][]) {
  for (const [i, line] of lines.entries()) {
    if (source[i].includes('$')) {
      lines[i] = line.flatMap(gnSubstitutions);
    }
  }
}
function templatePunctuation(parts: Part[]) {
  let depth = 0;
  for (const p of parts) {
    if (p.type !== 'sign') {
      continue;
    }
    if (p.value === '${') {
      depth++;
    }
    if (!depth) {
      continue;
    }
    if (p.value === '{') {
      depth++;
    }
    if (p.value === '}' || p.value === '[' || p.value === ']' || p.value === '${') {
      p.type = 'string';
    }
    if (p.value === '}') {
      depth--;
    }
  }
}
const escapeSequence = /\\(?:[abfnrtv\\'"0]|x[\da-fA-F]{2}|u[\da-fA-F]{4})/g;
const formatSequence =
  /\\(?:[abfnrtv\\'"0]|x[\da-fA-F]{2}|u[\da-fA-F]{4})|%[-+ #0]*\d*(?:\.\d+)?[hlL]*[vTtbcdoOxXUeEfFgGspqiu%]/g;
function formatPieces(p: Part, pattern: RegExp): Part | Part[] {
  if (p.type !== 'string') {
    return p;
  }
  const result: Part[] = [];
  let start = 0;
  for (const m of p.value.matchAll(pattern)) {
    if (m.index > start) {
      result.push({ type: 'string', value: p.value.slice(start, m.index) });
    }
    result.push({ type: 'key', value: m[0] });
    start = m.index + m[0].length;
  }
  if (!start) {
    return p;
  }
  if (start < p.value.length) {
    result.push({ type: 'string', value: p.value.slice(start) });
  }
  return result;
}
const importPath = /^(["\x60])(.+)\1$/;
function goImports(lines: Part[][]) {
  let block = false;
  for (const [i, line] of lines.entries()) {
    const first = line.find((p) => p.type !== 'space' && p.value.length > 0);
    if (first?.value === ')') {
      block = false;
    }
    if (!block && first?.value !== 'import') {
      continue;
    }
    if (line.some((p) => p.value === '(')) {
      block = true;
    }
    lines[i] = line.flatMap((p): Part | Part[] => {
      const m = p.type === 'string' && importPath.exec(p.value);
      return m
        ? [
            { type: 'string', value: m[1] },
            { type: 'linkTarget', value: m[2] },
            { type: 'string', value: m[1] },
          ]
        : p;
    });
  }
}
const gnSubstitution = /(?<!\\)\$\{?([a-zA-Z_]\w*)/g;
function gnSubstitutions(p: Part): Part[] {
  if (p.type !== 'string') {
    return [p];
  }
  const result: Part[] = [];
  let start = 0;
  for (const m of p.value.matchAll(gnSubstitution)) {
    const end = m.index + m[0].length;
    result.push({ type: 'string', value: p.value.slice(start, end - m[1].length) }, { type: 'class', value: m[1] });
    start = end;
  }
  result.push({ type: 'string', value: p.value.slice(start) });
  return result;
}
const styleStart = /^\s*<style(?:\s[^>]*)?>\s*$/i;
const styleEnd = /^\s*<\/style\s*>/i;
function vueStyles(source: string[], lines: Part[][]) {
  let css = false;
  for (const [i, text] of source.entries()) {
    if (css && styleEnd.test(text)) {
      css = false;
    }
    if (css && text.includes('{') && !text.includes('/*')) {
      lines[i] = embeddedParts({ type: 'identifier', value: text }, 'css');
    }
    if (styleStart.test(text) && !text.includes('lang=') && lines[i].some((p) => p.type === 'entity')) {
      css = true;
    }
  }
}
const erbTag = /<%(?!%)[\s\S]*?%>/g;
const rubyOperator = /^(?:[<>=!+*%~-]|==|!=|<=|>=|=>|&&|\|\|)$/;
const erbPrefix = /^<%[-=]?/;
function erbParts(text: string): Part[] {
  if (text.startsWith('<%#')) {
    return [{ type: 'comment', value: text }];
  }
  const open = erbPrefix.exec(text)?.[0] ?? '<%';
  const end = text.endsWith('-%>') ? '-%>' : '%>';
  const body = embeddedParts({ type: 'identifier', value: text.slice(open.length, -end.length) }, 'ruby');
  for (const [index, part] of body.entries()) {
    if (part.type === 'property' && body[index - 1]?.value === '.') {
      part.type = 'function';
    }
    if (part.type === 'sign' && rubyOperator.test(part.value)) {
      part.type = 'operator';
    }
  }
  return [{ type: 'sign', value: open }, ...body, { type: 'sign', value: end }];
}
const bibComment = /^\s*@comment\s*([{(])/i;
function bibComments(lines: Part[][]) {
  let depth = 0;
  let open = '';
  for (const parts of lines) {
    if (!depth) {
      open = bibComment.exec(parts.map((p) => p.value).join(''))?.[1] ?? '';
    }
    if (!open) {
      continue;
    }
    depth = commentDepth(parts, open, depth);
  }
}
function commentDepth(parts: Part[], open: string, initial: number) {
  let depth = initial;
  for (const p of parts) {
    if (p.type !== 'string') {
      if (p.value === open) {
        depth++;
      }
      if (p.value === (open === '{' ? '}' : ')')) {
        depth = Math.max(0, depth - 1);
      }
    }
    p.type = 'comment';
  }
  return depth;
}
const docTag = /(?:^|\s)(@[a-zA-Z][\w-]*(?:\.[\w-]+)*)(?:[ \t]+(\{[^{}]*\}))?/g;
const docLine = /^\s*(?:\/\*\*|\*)/;
export function documentation(lines: Part[][]) {
  for (const [row, parts] of lines.entries()) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      if (part.type !== 'comment' || !part.value.includes('@') || !docLine.test(part.value)) {
        continue;
      }
      const spans = docParts(part.value);
      if (spans) {
        lines[row] = parts.slice(0, i).concat(spans, lines[row].slice(i + 1));
      }
    }
  }
}

const nodeName = /^[\p{L}_][\p{L}\p{N}_-]*$/u;
function kdlNodes(lines: Part[][]) {
  let depth = 0;
  for (const parts of lines) {
    const words = parts.filter((p) => p.type !== 'space' && p.value !== '');
    if (depth || (words[0]?.value === '/' && words[1]?.value === '-')) {
      depth = commentNode(parts, depth);
    } else {
      nodeParts(words);
    }
  }
}
function commentNode(parts: Part[], initialDepth: number) {
  let depth = initialDepth;
  for (const part of parts) {
    if (part.type === 'sign' && part.value === '{') {
      depth++;
    }
    if (part.type === 'sign' && part.value === '}') {
      depth = Math.max(0, depth - 1);
    }
    part.type = 'comment';
  }
  return depth;
}
function nodeParts(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.type !== 'identifier' || !nodeName.test(p.value)) {
      continue;
    }
    if (i === 0) {
      p.type = 'entity';
    } else if (words[i + 1]?.value === '=') {
      p.type = 'typeName';
    } else {
      p.type = 'string';
    }
  }
}
function soyRegion(value: string): Part[] {
  return [{ type: value.startsWith('/*') ? 'comment' : 'keyword', value }];
}
function indentBlocks(id: string, source: string[], lines: Part[][]) {
  let depth: number | undefined;
  for (const [index, text] of source.entries()) {
    const spaces = indentation.exec(text)?.[0].length ?? 0;
    if (depth !== undefined && (text.trim() === '' || spaces > depth)) {
      lines[index] = [{ type: id === 'yaml' ? 'string' : 'comment', value: text }];
      continue;
    }
    depth = undefined;
    if (id === 'yaml' ? yamlBlock.test(text) : startOfComment.test(text) && !conditionalComment.test(text)) {
      depth = spaces;
    }
  }
}

const diagramStyle = /^(\s*)(classDef|style)(\s+)([\w,-]+)(\s+)([^;]+)(;?)$/;
function diagramStyles(source: string[], lines: Part[][]) {
  for (const [i, text] of source.entries()) {
    const match = diagramStyle.exec(text);
    if (match && !text.includes('%%')) {
      lines[i] = [
        { type: 'space', value: match[1] },
        { type: 'keyword', value: match[2] },
        { type: 'space', value: match[3] },
        { type: 'variable', value: match[4] },
        { type: 'space', value: match[5] },
        { type: 'string', value: match[6] },
        { type: 'sign', value: match[7] },
      ];
    }
  }
}
function diagramRegion(value: string): Part[] {
  if (value.startsWith('%%')) {
    return [{ type: 'comment', value }];
  }
  if (value.startsWith('"')) {
    return [{ type: 'string', value }];
  }
  if ('[({>'.includes(value[0])) {
    return [
      { type: 'operator', value: value[0] },
      { type: 'string', value: value.slice(1, -1) },
      { type: 'operator', value: value.at(-1) ?? '' },
    ];
  }
  return [{ type: 'keyword', value }];
}

function xmlRegion(value: string): Part[] {
  return [{ type: commentBody.test(value) ? 'comment' : 'string', value }];
}
function templateRegion(value: string): Part[] {
  if (value.startsWith('{#') || value.startsWith('{{!')) {
    return [{ type: 'comment', value }];
  }
  const inner = value.slice(2, -2);
  const parts: Part[] = [{ type: 'operator', value: value.slice(0, 2) }];
  const grammar = { ...nativePreset('python'), keywords: templateKeywords };
  if (!statement.test(value)) {
    grammar.keywords = new Set();
  }
  const lines = parse(inner, grammar).lines;
  for (const [i, line] of lines.entries()) {
    if (i) {
      parts.push({ type: 'space', value: '\n' });
    }
    for (const item of line.tokens) {
      parts.push(item);
    }
  }
  parts.push({ type: 'operator', value: value.slice(-2) });
  return parts;
}

// Consume source and token ranges from left to right, including multi-line constructs.
function replaceRegions(source: string[], lines: Part[][], pattern: RegExp, replacement: (s: string) => Part[]) {
  const matches = source.join('\n').matchAll(pattern);
  let match = matches.next().value;
  let offset = 0;
  for (const [index, text] of source.entries()) {
    if (!match) {
      return;
    }
    const end = offset + text.length;
    if (match.index >= end) {
      offset = end + 1;
      continue;
    }
    const edits: Edit[] = [];
    while (match && match.index < end) {
      const stop = match.index + match[0].length;
      const start = Math.max(0, match.index - offset);
      const slice = text.slice(start, stop - offset);
      const parts = localParts(match[0], slice, replacement);
      edits.push({ start, stop: Math.min(text.length, stop - offset), parts });
      if (stop > end) {
        break;
      }
      match = matches.next().value;
    }
    lines[index] = applyEdits(lines[index] ?? [], edits);
    offset = end + 1;
  }
}

function localParts(value: string, slice: string, replacement: (s: string) => Part[]): Part[] {
  return value.length === slice.length ? replacement(slice) : [{ type: regionRole(value), value: slice }];
}
function regionRole(value: string): Part['type'] {
  if (value.startsWith('/*') || value.startsWith('{{--') || liquidStart.test(value)) {
    return 'comment';
  }
  if (value.startsWith('<!--') || value.startsWith('{#') || value.startsWith('{{!')) {
    return 'comment';
  }
  return value.startsWith('<') || value.startsWith('|||') ? 'string' : 'identifier';
}
function taggedTemplates(lines: Part[][]) {
  let language: string | undefined;
  for (const [i, line] of lines.entries()) {
    const result: Part[] = [];
    for (const [j, part] of line.entries()) {
      if (part.type === 'string' && part.value === '\x60') {
        language = language ? undefined : templateLanguage(line[j - 1]);
      } else if (language && part.type === 'string' && part.value) {
        for (const item of embeddedParts(part, language)) {
          result.push(item);
        }
        continue;
      }
      result.push(part);
    }
    lines[i] = result;
  }
}
function templateLanguage(previous: Part | undefined) {
  if (previous?.value === 'html' || previous?.value === 'vine') {
    return 'html';
  }
  if (previous?.value === 'css' || cssTag.test(previous?.value ?? '')) {
    return 'css';
  }
  return undefined;
}

function embeddedParts(part: Part, language: string): Part[] {
  const embedded = parse(part.value, nativePreset(language)).lines[0];
  if (embedded?.value !== part.value) {
    return [part];
  }
  const result = decorate(language, embedded.tokens, part.value, embedded.annotations);
  if (language === 'html') {
    decorateTags(language, [result]);
  }
  return result;
}

const namedTag = /^@(?:template|param|arg|argument|typeParam|property|prop|typedef)$/;
const documentedName = /^[ \t]+([\w$]+)\b/;
function docParts(value: string) {
  const spans: Part[] = [];
  let pos = 0;
  for (const m of value.matchAll(docTag)) {
    const start = m.index + m[0].indexOf('@');
    spans.push({ type: 'comment', value: value.slice(pos, start) }, { type: 'keyword', value: m[1] });
    pos = start + m[1].length;
    if (m[2]) {
      const end = m.index + m[0].length;
      spans.push({ type: 'comment', value: value.slice(pos, end - m[2].length) }, { type: 'typeName', value: m[2] });
      pos = end;
    }
    if (namedTag.test(m[1])) {
      const name = documentedName.exec(value.slice(pos));
      if (name) {
        spans.push(
          { type: 'comment', value: name[0].slice(0, -name[1].length) },
          { type: m[1] === '@typedef' ? 'typeName' : 'identifier', value: name[1] },
        );
        pos += name[0].length;
      }
    }
  }
  if (pos) {
    spans.push({ type: 'comment', value: value.slice(pos) });
    return spans;
  }
}

const headerName = /^"([a-zA-Z][\w-]*)(:\s*)(.*)"$/;
const referenceLine = /^(#:\s*)(.+)$/;
function translationHeaders(source: string[], lines: Part[][]) {
  let header = false;
  for (const [i, text] of source.entries()) {
    if (text === 'msgid ""' && source[i + 1] === 'msgstr ""') {
      header = true;
    }
    if (text === '') {
      header = false;
    }
    const ref = referenceLine.exec(text);
    if (ref) {
      lines[i] = [
        { type: 'comment', value: ref[1] },
        { type: 'keyword', value: ref[2] },
      ];
    } else if (text.startsWith('//')) {
      lines[i] = [{ type: 'invalid', value: text }];
    } else if (header) {
      lines[i] = translationHeader(text) ?? lines[i];
    }
  }
}
function translationHeader(text: string): Part[] | undefined {
  if (text === 'msgid ""' || text === 'msgstr ""') {
    return [{ type: 'comment', value: text }];
  }
  const m = headerName.exec(text);
  if (m) {
    return [
      { type: 'sign', value: '"' },
      { type: 'class', value: m[1] },
      { type: 'sign', value: m[2] },
      { type: 'string', value: m[3] },
      { type: 'sign', value: '"' },
    ];
  }
}
const pragma = /^(\s*\{-#\s*)([A-Z_]+)(.*?)(#-\}\s*)$/;
const quotedStart = /\[(\w+)\|/;
function haskellBlocks(source: string[], lines: Part[][]) {
  let quote = false;
  for (const [i, text] of source.entries()) {
    const m = pragma.exec(text);
    if (m) {
      lines[i] = [
        { type: 'sign', value: m[1] },
        { type: 'keyword', value: m[2] },
        { type: m[2] === 'LANGUAGE' ? 'keyword' : 'identifier', value: m[3] },
        { type: 'sign', value: m[4] },
      ];
      continue;
    }
    if (text.trimStart().startsWith('{-#')) {
      lines[i] = [{ type: 'jsxliterals', value: text }];
      continue;
    }
    if (quote) {
      lines[i] = [{ type: text.trim() === '|]' ? 'keyword' : 'jsxliterals', value: text }];
      quote = !text.includes('|]');
      continue;
    }
    if (lines[i]) {
      haskellDeclaration(lines[i]);
    }
    quote = quotedStart.test(text) && !text.includes('|]');
  }
}
function haskellDeclaration(line: Part[]) {
  const words = line.filter((p) => p.type !== 'space' && p.value);
  const keyword = words[0]?.value;
  for (const [i, p] of words.entries()) {
    if (p.value === '=') {
      p.type = 'keyword';
    } else if (p.type === 'class' && keyword === 'import') {
      p.type = 'typeName';
    } else if (p.type === 'class' && (keyword === 'instance' || (keyword === 'data' && i === 1))) {
      p.type = 'keyword';
    } else if (p.value === '[' && words[i + 2]?.value === '|') {
      p.type = 'keyword';
      words[i + 1].type = 'function';
      words[i + 2].type = 'keyword';
    }
  }
}
const queryType = /^(?:table|text|list|logical|number|date|datetime|duration|binary|record|any|_)$/;
const queryEscape = /(#\([^)]*\))/;
const queryName = /^[A-Za-z_]\w*$/;
function queryExpressions(lines: Part[][]) {
  for (const [i, line] of lines.entries()) {
    lines[i] = line.flatMap(queryPart);
  }
}
function queryPart(p: Part): Part | Part[] {
  if (p.type === 'string' && p.value.includes('#(')) {
    return p.value.split(queryEscape).map((value, i) => ({ type: i % 2 ? 'key' : 'string', value }));
  }
  if (p.value === '=' || p.value === '>' || queryType.test(p.value)) {
    p.type = 'keyword';
  }
  if (p.type === 'function' && p.value.includes('.')) {
    const n = p.value.indexOf('.');
    return [
      { type: 'typeName', value: p.value.slice(0, n) },
      { type: 'identifier', value: p.value.slice(n) },
    ];
  }
  if ((p.type === 'property' || p.type === 'class') && queryName.test(p.value)) {
    p.type = 'typeName';
  }
  return p;
}
const jsonnetEscape = /\\(?:u[0-9a-fA-F]{4}|.)/g;
const legalEscape = /^\\(?:["'\\/bfnrt]|u[0-9a-fA-F]{4})$/;
function jsonnetStrings(lines: Part[][]) {
  for (const [i, line] of lines.entries()) {
    lines[i] = line.flatMap(jsonnetString);
  }
}
function jsonnetString(p: Part): Part | Part[] {
  if (p.type !== 'string' || !p.value.includes('\\')) {
    return p;
  }
  const parts: Part[] = [];
  let start = 0;
  for (const m of p.value.matchAll(jsonnetEscape)) {
    parts.push(
      { type: 'string', value: p.value.slice(start, m.index) },
      { type: legalEscape.test(m[0]) ? 'key' : 'invalidEscape', value: m[0] },
    );
    start = m.index + m[0].length;
  }
  parts.push({ type: 'string', value: p.value.slice(start) });
  return parts;
}

const bladeQuoted = /(?<=")@\w+(?=")/g;
function bladeString(value: string): Part[] {
  return [{ type: 'function', value }];
}
const bladeExpression =
  /\{\{(?!-)[^\n]*?\}\}|\{!![^\n]*?!!\}|(?<!\S):[\w-]+="[^"]*"|^[ \t]*@[a-zA-Z_]\w*(?:[ \t]*\(.*)?$/gm;
const bladeDirective = /^(\s*@\w+)(.*)$/;
const bladeAttribute = /^(:[\w-]+=)"(.*)"$/;
const bladePair = /^[ \t]*'[^'\n]+'\s*=>\s*.*$/gm;
function bladeExpressions(source: string[], lines: Part[][]) {
  replaceRegions(source, lines, bladeQuoted, bladeString);
  replaceRegions(source, lines, bladeExpression, bladeParts);
  replaceRegions(source, lines, bladePair, bladePhp);
  for (const [i, line] of lines.entries()) {
    if (source[i].trimStart().startsWith('#')) {
      lines[i] = [{ type: 'jsxliterals', value: source[i] }];
      continue;
    }
    let quoted = false;
    for (const p of line) {
      if (p.type === 'string' && p.value === '"') {
        quoted = !quoted;
      } else if (quoted && p.type === 'sign' && (p.value === '(' || p.value === ')')) {
        p.type = 'string';
      }
    }
  }
}
function bladeParts(value: string): Part[] {
  const attr = bladeAttribute.exec(value);
  if (attr) {
    return [
      { type: 'attribute', value: attr[1].slice(0, -1) },
      { type: 'sign', value: '=' },
      { type: 'string', value: '"' },
      ...bladePhp(attr[2]),
      { type: 'string', value: '"' },
    ];
  }
  const directive = bladeDirective.exec(value);
  if (directive) {
    return [{ type: 'keyword', value: directive[1] }, ...bladePhp(directive[2])];
  }
  const n = value.startsWith('{!!') ? 3 : 2;
  return [
    { type: 'class', value: value.slice(0, n) },
    ...bladePhp(value.slice(n, -n)),
    { type: 'class', value: value.slice(-n) },
  ];
}
function bladePhp(value: string) {
  const parts = embeddedParts({ value, type: 'identifier' }, 'php');
  for (const [i, p] of parts.entries()) {
    if (p.value === '>' && parts[i - 1]?.value === '=') {
      p.type = 'operator';
    }
    if (p.type === 'property' || p.value.startsWith('$')) {
      p.type = 'identifier';
    }
  }
  return parts;
}

function regions(pattern: RegExp, render: (value: string) => Part[]): RegionRule {
  return (source, lines) => replaceRegions(source, lines, pattern, render);
}
function onlyLines(apply: (lines: Part[][]) => void): RegionRule {
  return (_, lines) => apply(lines);
}
function asComment(value: string): Part[] {
  return [{ type: 'comment', value }];
}
// Rules run in order. Child dialects share immutable passes, with the most
// specific overlay last so a comment can protect a whole template expression.
const groovyRules = [onlyLines(groovyNames)];
const lispRules = [onlyLines(lispForms)];
const jsRules = [scriptStrings];
const cRules = [formatStrings(formatSequence)];
const xmlRules = [regions(tags, xmlRegion)];
const templateRules = [regions(templates, templateRegion)];
const indentRules: RegionRule[] = [(source, lines, id) => indentBlocks(id, source, lines)];
const regionRules = new Map<string, readonly RegionRule[]>([
  ...languageRules,
  ['erlang', [erlangLines, formatStrings(/~[-+\d.*]*[a-zA-Z~]/g, '~')]],
  ['purescript', [classify(pureScript), formatStrings(escapeSequence)]],
  ['groovy', groovyRules],
  ['nextflow-groovy', groovyRules],
  ['nextflow', [...groovyRules, onlyLines(processNames)]],
  ['kotlin', [onlyLines(kotlinNames)]],
  ['common-lisp', lispRules],
  ['emacs-lisp', lispRules],
  ['nushell', [onlyLines(nushellLines)]],
  ['nix', [onlyLines(nixLines)]],
  ['javascript', jsRules],
  ['typescript', jsRules],
  ['tsx', jsRules],
  ['jsx', jsRules],
  ['c', cRules],
  ['cpp', cRules],
  ['objective-cpp', cRules],
  ['odin', cRules],
  ['go', [onlyLines(goImports), ...cRules]],
  ['java', [formatStrings(escapeSequence)]],
  ['gn', [gnStrings]],
  ['vue', [vueStyles]],
  ['po', [translationHeaders]],
  ['haskell', [haskellBlocks]],
  ['powerquery', [onlyLines(queryExpressions)]],
  ['bibtex', [onlyLines(bibComments)]],
  ['erb', [regions(erbTag, erbParts)]],
  ['blade', [bladeExpressions, regions(bladeComment, asComment)]],
  ['edge', [regions(bladeComment, asComment)]],
  ['soy', [regions(soySyntax, soyRegion)]],
  ['ts-tags', [onlyLines(taggedTemplates)]],
  ['vue-vine', [onlyLines(taggedTemplates)]],
  ['yaml', indentRules],
  ['haml', indentRules],
  ['pug', indentRules],
  ['xml', xmlRules],
  ['xsl', xmlRules],
  ['jinja', templateRules],
  ['handlebars', templateRules],
  ['twig', templateRules],
  ['liquid', [...templateRules, regions(liquidComment, asComment)]],
  ['jsonnet', [onlyLines(jsonnetStrings), regions(jsonnetBlock, (value) => [{ type: 'string', value }])]],
  ['kdl', [onlyLines(kdlNodes)]],
  ['mermaid', [regions(mermaidSyntax, diagramRegion), diagramStyles]],
]);
