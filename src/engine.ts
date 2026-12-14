import { type ParsedLine, type ParseOptions, parse, visitParsedLines } from '../lib/core.js';
import { parseScript } from '../lib/presets/javascript-runtime.js';
import palettes from './palettes.json' with { type: 'json' };
import { cairoBlocks, delimitedRows } from './block-syntax.js';
import type { documentLines } from './document-syntax.js';
import { htmlLines } from './html.js';
import { applyContextPaint, type PaintFactory } from './paint-context.js';
import { decorate, type Part } from './parts.js';
import { nativePreset } from './embedded-presets.js';
import { documentation, refineRegions, refineSingleRow } from './regions.js';
import { isSmcl, smclLines } from './smcl.js';
import { stringParser } from './string-parser.js';
import { structuredLine } from './structured-lines.js';
import { wenyanLines } from './wenyan.js';

const docLanguages = new Set(['typescript', 'javascript', 'jsx', 'tsx', 'codeql']);
const numericSegment = /^\d+(?:\.\d+)?$/;
const numeric = /^\d/;
const lineBreak = /\r?\n/;

export interface SyntaxToken {
  content: string;
  offset: number;
  color: string;
  className?: 'hljs-keyword' | 'hljs-string' | 'hljs-number' | 'hljs-tag';
  fontStyle?: number;

  htmlStyle: Record<string, string>;
  bgColor?: string;
}

export interface Grammar {
  id: string;
  preset: (id: string) => ParseOptions;
  paint?: PaintFactory;
  document?: typeof documentLines;
}

export type RowSource = (code: string, emit: (parts: Part[]) => void) => void;

export function display(code: string, visit: RowSource, mode: 'tokens' | 'display' = 'tokens') {
  let offset = 0;
  const tokens: SyntaxToken[][] = [];
  visit(code, (parts) => {
    const row: SyntaxToken[] = [];
    for (const part of parts) {
      const { value } = part;
      if (value.length === 0) {
        continue;
      }
      const key = paintKey(part);
      const color = palettes.light[key];
      const darkColor = palettes.dark[key];
      const className = classification(key);
      const fontStyle = fontStyles.get(key);
      const prev = mode === 'display' ? row.at(-1) : undefined;
      if (
        prev &&
        prev.color === color &&
        prev.htmlStyle['--syntax-dark'] === darkColor &&
        prev.className === className &&
        prev.fontStyle === fontStyle
      ) {
        prev.content += value;
      } else {
        row.push({
          content: value,
          offset,
          color,
          className,
          fontStyle,
          htmlStyle: { color, '--syntax-dark': darkColor },
        });
      }
      offset += value.length;
    }
    offset += code[offset] === '\r' ? 2 : 1;
    tokens.push(row);
  });
  return { tokens, bg: 'transparent', fg: 'inherit' };
}

// Emit independent prose rows immediately. Grammars whose rules read
// adjacent rows must finish region and context analysis before emission.
export function visitLines(code: string, grammar: Grammar | undefined, emit: (parts: Part[]) => void) {
  if (!grammar) {
    for (const value of code.split(lineBreak)) emit([{ type: plain, value }]);
    return;
  }
  const { id, preset, document, paint } = grammar;
  if (canStream(grammar)) {
    streamRows(code, id, preset(id), emit);
    return;
  }

  const source = code.split(lineBreak);
  let index = 0;
  function checked(parts?: Part[]) {
    if (index < source.length) emit(checkedRow(source[index++], parts));
  }
  if (document) {
    const buffered: Part[][] = [];
    document(id, source, (lang, body) => embeddedSource(lang, body, preset),
      paint ? (row) => buffered.push(row) : checked);
    if (paint) {
      applyContextPaint(id, buffered, paintKey, paint);
      for (const parts of buffered) checked(parts);
    }
  } else {
    const lines = syntaxLines(id, code, source, preset);
    applyContextPaint(id, lines, paintKey, paint);
    for (const parts of lines) checked(parts);
  }
  while (index < source.length) checked();
}

// The lexer still scans a single continuous input. Only languages whose
// post-processing is local to a row can discard completed rows immediately.
const independentRows = new Set([
  'javascript', 'typescript', 'sql', 'json', 'python', 'rust', 'css', 'csharp', 'c', 'cpp', 'java',
]);

export function canStream(grammar: Grammar) {
  return !grammar.paint && !grammar.document && independentRows.has(grammar.id);
}

export function streamRows(code: string, id: string, options: ParseOptions, emit: (parts: Part[]) => void) {
  const script = id === 'javascript' || id === 'typescript';
  if (!code.length) {
    emit(checkedRow(''));
    return;
  }
  function accept(line: ParsedLine) {
    const text = line.value;
    const parts = decorateLine(id, text, line);
    emit(checkedRow(text, refineSingleRow(id, text, parts)));
  }
  if (script) parseScript(code, id === 'typescript' ? { ...options, typescript: true } : options, accept);
  else visitParsedLines(code, options, accept);
}

export function checkedRow(text: string, parts?: Part[]): Part[] {
  if (!parts || !matchesLine(parts, text)) return [{ type: plain, value: text }];
  return parts.length > 1 && surrogatePair.test(text) ? joinSurrogates(parts) : parts;
}

export function paintKey({ type, value, paint }: Part) {
  if (paint) {
    return paint;
  }
  if (
    (type === 'property' && numericSegment.test(value)) ||
    ((type === 'class' || type === 'identifier') && numeric.test(value))
  ) {
    return 'number';
  }
  return type;
}

export function syntaxPaint(key: Part['type'], theme: string) {
  const colors = theme === 'dark' ? palettes.dark : palettes.light;
  return { color: colors[key], className: classification(key), fontStyle: fontStyles.get(key) };
}

// Some presets classify UTF-16 code units separately. Never put the two
// halves of a scalar in different DOM nodes, even when their styles differ.
const surrogatePair = /[\uD800-\uDBFF][\uDC00-\uDFFF]/;
function joinSurrogates(parts: Part[]) {
  const result: Part[] = [];
  for (const part of parts) {
    let value = part.value;
    if (!value) continue;
    const previous = result.at(-1);
    if (previous && /^[\uDC00-\uDFFF]/.test(value) && /[\uD800-\uDBFF]$/.test(previous.value)) {
      result[result.length - 1] = { ...previous, value: previous.value + value[0] };
      value = value.slice(1);
    }
    if (value) result.push(value === part.value ? part : { ...part, value });
  }
  return result;
}

function matchesLine(parts: Part[], text: string) {
  let offset = 0;
  for (const { value } of parts) {
    if (!text.startsWith(value, offset)) {
      return false;
    }
    offset += value.length;
  }
  return offset === text.length;
}

const plain: Part['type'] = 'identifier';
const fontStyles = new Map<string, number>([
  ['strongEntity', 2],
  ['strongKeyword', 2],
  ['constantLink', 4],
  ['keywordLink', 4],
  ['heading', 2],
  ['bold', 2],
  ['italic', 1],
  ['link', 4],
  ['destination', 4],
  ['linkQuote', 4],
  ['invalidEscape', 1],
  ['invalid', 1],
]);

function syntaxLines(id: string, code: string, source: string[], preset: Grammar['preset']): Part[][] {
  if (id === 'csv' || id === 'tsv') {
    return delimitedRows(source, id === 'csv' ? ',' : '\t');
  }
  if (id === 'erb') {
    const lines = htmlLines(source, embeddedSource);
    refineRegions(id, source, lines);
    return lines;
  }
  if (id === 'html' || id === 'html-derivative') {
    return htmlLines(source, embeddedSource);
  }
  if (id === 'wenyan') {
    return wenyanLines(source);
  }
  if (id === 'astro' && source[0].trim() === '---') {
    return astroLines(source, preset);
  }
  if (id === 'stata' && isSmcl(source)) {
    return smclLines(source);
  }
  return parsedLines(id, code, source, preset);
}
function astroLines(source: string[], preset: Grammar['preset']): Part[][] {
  const end = source.findIndex((line, i) => i > 0 && line.trim() === '---');
  const separator: Part[] = [{ type: 'keyword', value: source[0] }];
  const script = embeddedSource('typescript', source.slice(1, end === -1 ? source.length : end));
  if (end === -1) {
    return [separator, ...script];
  }
  return [
    separator,
    ...script,
    [{ type: 'keyword', value: source[end] }],
    ...parsedLines('astro', source.slice(end + 1).join('\n'), source.slice(end + 1), preset),
  ];
}
function parsedLines(id: string, code: string, source: string[], preset: Grammar['preset']) {
  const options = preset(id);
  const parser = stringParser(id, options);
  const parsed = id === 'javascript' || id === 'typescript'
    ? parseScript(code, id === 'typescript' ? { ...options, typescript: true } : options)
    : parse(code, parser?.config ?? options);
  const result = parsed.lines.map((line, index) => decorateLine(id, source[index] ?? '', line));
  if (id === 'cairo') {
    cairoBlocks(result);
  }
  if (id === 'hurl') {
    hurlBodies(source, result, preset);
  }
  if (docLanguages.has(id) && code.includes('@')) {
    documentation(result);
  }
  parser?.apply(code, result);
  refineRegions(id, source, result);
  return result;
}

function decorateLine(id: string, text: string, line: ParsedLine): Part[] {
  if (text !== line.value) return [{ type: 'identifier', value: text }];
  const parts = decorate(id, line.tokens, text, line.annotations);
  if ((id === 'typescript' || id === 'javascript') && line.index !== 0) return parts;
  return structuredLine(id, text, parts, line.index);
}

const hurlFence = /^\s*\x60{3}([\w-]*)/;
const encodedBody = /^\s*(base64|hex),/;
const bodyFormats = new Set(['xml', 'json', 'graphql', 'html']);
function hurlBodies(source: string[], lines: Part[][], preset: Grammar['preset']) {
  let encoded = false;
  for (let i = 0; i < source.length; i++) {
    const text = source[i];
    if (encoded || encodedBody.test(text)) {
      encoded = !text.includes(';');
      lines[i] = [{ type: 'encoded', value: text }];
      continue;
    }
    const fence = hurlFence.exec(text);
    if (!fence) {
      continue;
    }
    lines[i] = [{ type: 'string', value: text }];
    const start = i + 1;
    while (++i < source.length && !hurlFence.test(source[i])) {}
    const nested = bodyFormats.has(fence[1]) ? embeddedSource(fence[1], source.slice(start, i), preset) : [];
    for (let j = start; j < i; j++) {
      lines[j] = nested[j - start] ?? [{ type: 'string', value: source[j] }];
    }
    if (i < source.length) {
      lines[i] = [{ type: 'string', value: source[i] }];
    }
  }
}
function embeddedSource(id: string, source: string[], preset: Grammar['preset'] = nativePreset): Part[][] {
  return source.length > 0 ? syntaxLines(id, source.join('\n'), source, preset) : [];
}
const stringTypes = new Set([
  'pattern',
  'interpolation',
  'string',
  'key',
  'yamlKey',
  'linkTarget',
  'link',
  'linkQuote',
  'invalidEscape',
]);
const tagTypes = new Set(['entity', 'selector', 'attribute', 'tagDelimiter', 'componentTag']);
function classification(type: Part['type']): SyntaxToken['className'] {
  if (
    type === 'constantLink' ||
    type === 'strongKeyword' ||
    type === 'keywordLink' ||
    type === 'keyword' ||
    type === 'controlWord' ||
    type === 'implicitKeyword' ||
    type === 'declarationKeyword'
  ) {
    return 'hljs-keyword';
  }
  if (stringTypes.has(type)) {
    return 'hljs-string';
  }
  if (tagTypes.has(type)) {
    return 'hljs-tag';
  }
  if (type === 'number' || type === 'plainNumber' || type === 'operatorNumber' || type === 'stringNumber') {
    return 'hljs-number';
  }
  return undefined;
}
