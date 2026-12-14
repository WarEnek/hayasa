import { parse } from '../lib/core.js';
import dark from 'tm-themes/themes/github-dark.json' with { type: 'json' };
import light from 'tm-themes/themes/github-light.json' with { type: 'json' };
import { cairoBlocks, delimitedRows } from './block-syntax.js';
import { documentLines, isDocument } from './document-syntax.js';
import { htmlLines } from './html.js';
import { codeLanguage } from './language-catalog.js';
import { applyContextPaint } from './paint-context.js';
import { decorate, type Part } from './parts.js';
import { preset } from './presets.js';
import { documentation, refineRegions } from './regions.js';
import { isSmcl, smclLines } from './smcl.js';
import { stringParser } from './string-parser.js';
import { structuredLine } from './structured-lines.js';
import { wenyanLines } from './wenyan.js';

const palettes = { dark: palette(dark), light: palette(light) };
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

export function highlightSyntax(code: string, language: string, mode: 'tokens' | 'display' = 'tokens') {
  let offset = 0;
  const tokens = highlightLines(code, codeLanguage(language)).map((parts) => {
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
    return row;
  });
  return { tokens, bg: 'transparent', fg: 'inherit' };
}

export function highlightLines(code: string, id: string | undefined): Part[][] {
  const source = code.split(lineBreak);
  const lines = syntaxLines(id, code, source);
  if (id) {
    applyContextPaint(id, lines, paintKey);
  }
  return source.map((text, index) => {
    const parts = lines[index];
    return parts && matchesLine(parts, text) ? parts : [{ type: plain, value: text }];
  });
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

function syntaxLines(id: string | undefined, code: string, source: string[]): Part[][] {
  if (!id) {
    return [];
  }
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
    return astroLines(source);
  }
  if (id === 'stata' && isSmcl(source)) {
    return smclLines(source);
  }
  if (isDocument(id)) {
    return documentLines(id, source, embeddedSource);
  }
  return parsedLines(id, code, source);
}
function astroLines(source: string[]): Part[][] {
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
    ...parsedLines('astro', source.slice(end + 1).join('\n'), source.slice(end + 1)),
  ];
}
function parsedLines(id: string, code: string, source: string[]) {
  const options = preset(id);
  const parser = stringParser(id, options);
  const result: Part[][] = parse(code, parser?.config ?? options).lines.map((line, index) => {
    const text = source[index] ?? '';
    if (text !== line.value) {
      return [{ type: 'identifier', value: text }];
    }
    const parts = decorate(id, line.tokens, text, line.annotations);
    if ((id === 'typescript' || id === 'javascript') && index !== 0) {
      return parts;
    }
    return structuredLine(id, text, parts, index);
  });
  if (id === 'cairo') {
    cairoBlocks(result);
  }
  if (id === 'hurl') {
    hurlBodies(source, result);
  }
  if (docLanguages.has(id) && code.includes('@')) {
    documentation(result);
  }
  parser?.apply(code, result);
  refineRegions(id, source, result);
  return result;
}

const hurlFence = /^\s*\x60{3}([\w-]*)/;
const encodedBody = /^\s*(base64|hex),/;
const bodyFormats = new Set(['xml', 'json', 'graphql', 'html']);
function hurlBodies(source: string[], lines: Part[][]) {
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
    hurlPayload(fence[1], source, lines, start, i);
    if (i < source.length) {
      lines[i] = [{ type: 'string', value: source[i] }];
    }
  }
}
function embeddedSource(id: string, source: string[]): Part[][] {
  return source.length > 0 ? syntaxLines(id, source.join('\n'), source) : [];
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

interface Theme {
  colors: { 'editor.foreground': string };
  tokenColors: { scope?: string | string[]; settings: { foreground?: string } }[];
}
function palette(theme: Theme) {
  const base = theme.colors['editor.foreground'];
  function color(scope: string) {
    return (
      theme.tokenColors.find((rule) =>
        typeof rule.scope === 'string' ? rule.scope === scope : rule.scope?.includes(scope),
      )?.settings.foreground ?? base
    );
  }
  return {
    plainNumber: base,
    operatorNumber: color('keyword'),
    stringNumber: color('string'),
    strongEntity: color('entity'),
    strongKeyword: color('keyword'),
    constantLink: color('constant'),
    keywordLink: color('keyword'),
    deletion: color('invalid.illegal'),
    pattern: color('string.regexp'),
    number: color('constant'),
    keyword: color('keyword'),
    heading: color('constant'),
    link: color('string.other.link'),
    quote: color('entity.name.tag'),
    encoded: color('constant'),
    controlWord: color('constant'),
    implicitKeyword: base,
    declarationKeyword: color('entity'),
    linkTarget: color('entity'),
    bold: base,
    italic: base,
    function: color('entity'),
    typeName: color('entity'),
    attribute: color('entity'),
    componentTag: color('constant'),
    destination: base,
    linkQuote: color('string'),
    interpolation: base,
    invalidEscape: color('invalid.illegal'),
    invalid: color('invalid.illegal'),
    tagDelimiter: base,
    iri: color('entity'),
    operator: color('keyword'),
    added: color('entity.name.tag'),
    removed: color('keyword'),
    key: color('constant'),
    selector: color('entity.name.tag'),
    yamlKey: color('entity.name.tag'),
    variable: color('variable'),
    string: color('string'),
    comment: color('comment'),
    property: color('meta.property-name'),
    class: color('constant'),
    entity: color('entity.name.tag'),
    identifier: base,
    sign: base,
    space: base,
    break: base,
    jsxliterals: base,
  };
}

function hurlPayload(format: string, source: string[], lines: Part[][], start: number, i: number) {
  const nested = bodyFormats.has(format) ? embeddedSource(format, source.slice(start, i)) : [];
  for (let j = start; j < i; j++) {
    lines[j] = nested[j - start] ?? [{ type: 'string', value: source[j] }];
  }
}
