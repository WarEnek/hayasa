import { paintKey, syntaxPaint, type RowSource, type SyntaxToken } from './engine.js';
import type { Part } from './parts.js';

export interface HighlightInput {
  content: string;
  language: string;
  theme: 'light' | 'dark';
}

export type HighlightPaint = Pick<SyntaxToken, 'color' | 'className' | 'fontStyle'>;

export interface HighlightPacket {
  styles: HighlightPaint[];
  runs: Uint32Array;
}

export function packet(content: string, theme: HighlightInput['theme'], visit: RowSource, prefix?: HighlightPacket): HighlightPacket {
  // A run carries a five-bit index into this packet, independent of earlier requests.
  const palette = createPalette(theme, prefix?.styles.map(style => ({ ...style })));
  let count = prefix?.runs.length ?? 0;
  let runs = new Uint32Array(count + Math.max(32, Math.min(Math.ceil(content.length / 3), 393216)));
  if (prefix) runs.set(prefix.runs);
  function emit(word: number) {
    if (count === runs.length) {
      runs = resize(runs, 2 * runs.length);
    }
    runs[count++] = word;
  }
  visit(content, (parts) => {
    for (const part of parts) {
      const length = part.value.length;
      if (!length) {
        continue;
      }
      const style = palette.index(paintKey(part));
      const last = runs[count - 1];
      if (last && (last & 31) === style && (last >>> 5) + length <= maxLength) {
        runs[count - 1] += length * 32;
      } else {
        for (let left = length; left > 0; left -= maxLength) {
          emit(Math.min(left, maxLength) * 32 + style);
        }
      }
    }
    emit(0);
  });
  return { styles: palette.styles, runs: count === runs.length ? runs : resize(runs, count) };
}

// Prefer moving the backing store when supported. Never expose spare capacity
// in a transferable packet, even when the worker reuses its lexer.
function resize(words: Uint32Array<ArrayBuffer>, size: number) {
  const buffer = words.buffer;
  if (words.length >= 1024 && 'transferToFixedLength' in buffer && typeof buffer.transferToFixedLength === 'function') {
    return new Uint32Array(buffer.transferToFixedLength(size * 4));
  }
  if (size < words.length) return words.slice(0, size);
  const next = new Uint32Array(size);
  next.set(words);
  return next;
}

const maxLength = 0x07ffffff;
function createPalette(theme: string, styles: HighlightPaint[] = []) {
  const byKey: Partial<Record<Part['type'], number>> = Object.create(null);
  function index(key: Part['type']) {
    const known = byKey[key];
    if (known !== undefined) {
      return known;
    }
    const paint = syntaxPaint(key, theme);
    let i = styles.findIndex(
      (s) => s.color === paint.color && s.className === paint.className && s.fontStyle === paint.fontStyle,
    );
    if (i < 0) {
      i = styles.push(paint) - 1;
      if (i >= 32) {
        throw new Error('Too many syntax styles');
      }
    }
    byKey[key] = i;
    return i;
  }
  return { styles, index };
}
