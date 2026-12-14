import type { HighlightPacket, HighlightPaint } from './code-highlight-tokenizer.js';

export interface HighlightToken extends HighlightPaint {
  content: string;
  offset: number;
}

// Reconstruct text exclusively from the original source. A damaged packet
// must not silently produce a partial or misaligned rendering.
export function decodeRuns(packet: unknown, source: string): HighlightToken[][] | undefined {
  if (!isPacket(packet)) return;
  const { runs, styles } = packet;
  if (!runs.length) return styles.length === 0 ? [] : undefined;
  if (runs.length > source.length + 1 || runs[runs.length - 1] !== 0) return;
  const rows: HighlightToken[][] = [];
  let line: HighlightToken[] = [];
  let offset = 0;
  let newline = source.indexOf('\n');
  let end = lineEnd(source, newline);
  for (const word of runs) {
    if (!word) {
      if (offset !== end) return;
      rows.push(line);
      line = [];
      offset = newline < 0 ? source.length + 1 : newline + 1;
      newline = source.indexOf('\n', offset);
      end = lineEnd(source, newline);
      continue;
    }
    const length = word >>> 5;
    const paint = styles[word & 31];
    const next = offset + length;
    if (!paint || !length || next > end || splitsPair(source, next)) return;
    line.push({
      content: source.slice(offset, next),
      offset,
      color: paint.color,
      className: paint.className,
      fontStyle: paint.fontStyle,
    });
    offset = next;
  }
  return offset === source.length + 1 ? rows : undefined;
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
