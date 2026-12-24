import type { HighlightPacket, HighlightPaint } from './code-highlight-tokenizer.js';

export interface HighlightToken extends HighlightPaint {
  content: string;
  offset: number;
}

export type RunVisitor = (line: number, start: number, end: number, style: Readonly<HighlightPaint>) => void;

// Validate the entire packet before sending anything to a renderer. The
// consumer owns the source, so we can pass ranges without retaining slices.
export function visitRuns(packet: unknown, source: string, visit: RunVisitor): number | undefined {
  if (!validPacket(packet, source)) return;
  return read(packet, source, visit);
}

export function decodeRuns(packet: unknown, source: string): HighlightToken[][] | undefined {
  if (!validPacket(packet, source)) return;
  const rows: HighlightToken[][] = [];
  const count = read(packet, source, (index, offset, end, paint) => {
    while (rows.length <= index) rows.push([]);
    rows[index].push({
      content: source.slice(offset, end),
      offset,
      color: paint.color,
      className: paint.className,
      fontStyle: paint.fontStyle,
    });
  });
  while (rows.length < count) rows.push([]);
  return rows;
}

// Internal proof of validation. A plain wire packet cannot enter read().
type CheckedPacket = HighlightPacket & { readonly __checked: unique symbol };

function read({ runs, styles }: CheckedPacket, source: string, visit: RunVisitor) {
  let line = 0;
  let offset = 0;
  for (const word of runs) {
    if (word === 0) {
      offset += source[offset] === '\r' ? 2 : 1;
      line++;
    } else {
      const next = offset + (word >>> 5);
      visit(line, offset, next, styles[word & 31]);
      offset = next;
    }
  }
  return line;
}

export function validPacket(packet: unknown, source: string): packet is CheckedPacket {
  if (!isPacket(packet)) return false;
  const { runs, styles } = packet;
  if (!runs.length) return styles.length === 0;
  if (runs.length > source.length + 1 || runs[runs.length - 1] !== 0) return false;
  let offset = 0;
  let newline = source.indexOf('\n');
  let end = lineEnd(source, newline);
  for (const word of runs) {
    if (!word) {
      if (offset !== end) return false;
      offset = newline < 0 ? source.length + 1 : newline + 1;
      newline = source.indexOf('\n', offset);
      end = lineEnd(source, newline);
      continue;
    }
    const length = word >>> 5;
    offset += length;
    if (!styles[word & 31] || !length || offset > end || splitsPair(source, offset)) return false;
  }
  return offset === source.length + 1;
}

const hexColor = /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i;
const classes = new Set(['hljs-keyword', 'hljs-number', 'hljs-string', 'hljs-tag']);

function isPacket(value: unknown): value is HighlightPacket {
  if (!value || typeof value !== 'object' || !('runs' in value) || !('styles' in value)) return false;
  const { runs, styles } = value;
  if (!(runs instanceof Uint32Array) || !Array.isArray(styles) || styles.length > 32) return false;
  for (const style of styles) {
    if (!validStyle(style)) return false;
  }
  return true;
}

function validStyle(style: HighlightPaint) {
  if (!style || typeof style.color !== 'string' || !hexColor.test(style.color)) return false;
  const { className, fontStyle } = style;
  if (className !== undefined && !classes.has(className)) return false;
  return fontStyle === undefined || (Number.isInteger(fontStyle) && fontStyle >= 0 && fontStyle <= 7);
}

function lineEnd(source: string, newline: number) {
  return newline < 0 ? source.length : newline - Number(source[newline - 1] === '\r');
}

function splitsPair(source: string, offset: number) {
  const next = source.charCodeAt(offset);
  if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
  const previous = source.charCodeAt(offset - 1);
  return previous >= 0xd800 && previous <= 0xdbff;
}
