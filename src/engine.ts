import { createBashScanner } from './bash.js';
import { type ParsedLine, type ParseOptions, visitParsedLines } from '../lib/core.js';
import { parseScript, type ScriptProgress } from '../lib/presets/javascript-runtime.js';
import { checkedRow, sourceRow, paintKey, matchesLine } from './rows.js';
import { cairoBlocks, delimitedRows } from './block-syntax.js';
import type { documentLines } from './document-syntax.js';
import { htmlLines } from './html.js';
import { applyContextPaint, type PaintFactory } from './paint-context.js';
import { decorate, type Part, styleLine } from './parts.js';
import { nativePreset } from './embedded-presets.js';
import { documentation, refineRegions, refineSingleRow } from './regions.js';
import { isSmcl, smclLines } from './smcl.js';
import { visitPython } from './python-strings.js';
import { stringParser } from './string-parser.js';
import { decorateTags } from './tag-styles.js';
import { structuredLine } from './structured-lines.js';
import { wenyanLines } from './wenyan.js';

const docLanguages = new Set(['typescript', 'javascript', 'jsx', 'tsx', 'codeql']);
const lineBreak = /\r?\n/;

export interface Grammar {
  id: string;
  preset: (id: string) => ParseOptions;
  paint?: PaintFactory;
  document?: typeof documentLines;
}

// A standalone document without context overrides needs no paint engine.
// Fences still use the complete lexer, including every registered preset.
export function visitDocument(code: string, grammar: Required<Pick<Grammar, 'document' | 'id' | 'preset'>>,
  emit: (parts: Part[]) => void) {
  const source = code.split(lineBreak);
  let i = 0;
  grammar.document(grammar.id, source, (lang, body) => embeddedSource(lang, body, grammar.preset),
    parts => { if (i < source.length) emit(checkedRow(source[i++], parts)); });
  while (i < source.length) emit(checkedRow(source[i++]));
}

// Emit independent prose rows immediately. Grammars whose rules read
// adjacent rows must finish region and context analysis before emission.
export function visitLines(code: string, grammar: Grammar | undefined, emit: (parts: Part[]) => void) {
  if (!grammar) {
    for (const value of code.split(lineBreak)) emit([{ type: 'identifier', value }]);
    return;
  }
  const { id, preset, document, paint } = grammar;
  if (canStream(grammar)) {
    streamRows(code, id, preset(id), emit);
    return;
  }

  const source = code.split(code.includes('\r') ? lineBreak : '\n');
  let index = 0;
  function checked(parts?: Part[]) {
    if (index < source.length) emit(checkedRow(source[index++], parts));
  }
  if (id === 'shellscript' && !paint) {
    const scan = createBashScanner();
    for (const line of source) emit(sourceRow(line, scan(line)));
    return;
  }
  if (document) {
    const buffered: Part[][] = [];
    document(id, source, (lang, body) => embeddedSource(lang, body, preset),
      paint ? (row) => buffered.push(row) : checked);
    if (paint) {
      applyContextPaint(id, source, buffered, paintKey, paint);
      for (const parts of buffered) checked(parts);
    }
  } else {
    const lines = syntaxLines(id, code, source, preset);
    applyContextPaint(id, source, lines, paintKey, paint);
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
  if (id === 'python') return visitPython(code, options, emit);
  const script = id === 'javascript' || id === 'typescript';
  if (!code.length) {
    emit(checkedRow(''));
    return;
  }
  // CSS assembles line.value directly from these tokens. styleLine only
  // reclassifies them or splits a dimension into its two original slices.
  if (id === 'css') {
    // Match the built-in CSS word rule without loading Unicode tables for ASCII.
    if (!/[^\x00-\x7f]/.test(code)) options = { ...options, word: /-*[a-z_$][\w$]*(?:-+[\w$]+)*/iy };
    return visitParsedLines(code, options, ({ value, tokens }) => emit(sourceRow(value, styleLine(tokens, value))));
  }
  function accept(line: ParsedLine) {
    const text = line.value;
    const parts = decorateLine(id, text, line);
    emit(checkedRow(text, refineSingleRow(id, text, parts)));
  }
  if (script) parseScript(code, id === 'typescript' ? { ...options, typescript: true } : options, accept);
  else visitParsedLines(code, options, accept);
}

// Keep TSX tag decoration in lockstep with the scanner. A resumed row is
// never the file's first line, even when the suffix starts with a hashbang.
export function resumeScript(code: string, id: string, typescript: boolean, progress: ScriptProgress,
  tags: number[], emit: (parts: Part[]) => void) {
  if (progress.start === code.length) return emit([]);
  parseScript(code, { typescript }, line => {
    const text = line.value;
    const markup = id === 'jsx' || id === 'tsx';
    if (!matchesLine(line.tokens, text)) {
      progress.until = Infinity;
      if (markup) return emit(checkedRow(text));
    }
    const parts = decorateLine(id, text, progress.start ? { ...line, index: line.index + 1 } : line);
    if (markup) decorateTags(id, [parts], tags);
    emit(checkedRow(text, refineSingleRow('typescript', text, parts)));
  }, progress);
}

function syntaxLines(id: string, code: string, source: string[], preset: Grammar['preset']): Part[][] {
  if (id === 'shellscript') return source.map(createBashScanner());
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
  const result: Part[][] = [];
  function collect(line: ParsedLine) {
    result.push(decorateLine(id, source[result.length] ?? '', line));
  }
  if (id === 'javascript' || id === 'typescript') {
    parseScript(code, id === 'typescript' ? { ...options, typescript: true } : options, collect);
  } else {
    visitParsedLines(code, parser?.config ?? options, collect);
  }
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
  if (id === 'css' || ((id === 'typescript' || id === 'javascript') && line.index !== 0)) return parts;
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
