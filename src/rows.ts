import palettes from './palettes.json' with { type: 'json' };
import type { Part } from './parts.js';

const numericSegment = /^\d+(?:\.\d+)?$/;

export interface SyntaxToken {
  content: string;
  offset: number;
  color: string;
  className?: 'hljs-keyword' | 'hljs-string' | 'hljs-number' | 'hljs-tag';
  fontStyle?: number;

  htmlStyle: Record<string, string>;
  bgColor?: string;
}

export type RowSource = (code: string, emit: (parts: Part[]) => void) => void;

// Only the fixed palette is shared. Each token owns its mutable htmlStyle.
type DisplayStyle = ReturnType<typeof syntaxPaint> & { darkColor: string };
const displayStyles: Partial<Record<Part['type'], DisplayStyle>> = /* @__PURE__ */ Object.create(null);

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
      const { color, darkColor, className, fontStyle } = (displayStyles[key] ??= {
        ...syntaxPaint(key, 'light'),
        darkColor: palettes.dark[key],
      });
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

export function checkedRow(text: string, parts?: Part[]): Part[] {
  if (!parts || !matchesLine(parts, text)) return [{ type: plain, value: text }];
  return sourceRow(text, parts);
}

// Built-in source-fragment scanners validate their emitted length themselves.
// Keep scalar boundaries intact without rescanning each unchanged substring.
export function sourceRow(text: string, parts: Part[]): Part[] {
  return parts.length > 1 && surrogatePair.test(text) ? joinSurrogates(parts) : parts;
}

export function paintKey({ type, value, paint }: Part) {
  if (paint) {
    return paint;
  }
  if (
    (type === 'property' && numericSegment.test(value)) ||
    ((type === 'class' || type === 'identifier') && value.charCodeAt(0) >= 48 && value.charCodeAt(0) <= 57)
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

export function matchesLine(parts: readonly Part[], text: string) {
  if (parts.length === 1) return parts[0].value === text;
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    const value = parts[i].value;
    if (value.length === 1 ? text.charCodeAt(offset) !== value.charCodeAt(0) : !text.startsWith(value, offset)) {
      return false;
    }
    offset += value.length;
  }
  return offset === text.length;
}

const plain: Part['type'] = 'identifier';
const fontStyles = /* @__PURE__ */ new Map<string, number>([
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
const stringTypes = /* @__PURE__ */ new Set([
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
const tagTypes = /* @__PURE__ */ new Set(['entity', 'selector', 'attribute', 'tagDelimiter', 'componentTag']);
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
