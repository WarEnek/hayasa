import { paintKey, syntaxPaint, type RowSource, type SyntaxToken } from './rows.js';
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
  const styles = prefix?.styles.map(style => ({ ...style })) ?? [];
  const byKey: Partial<Record<Part['type'], number>> = Object.create(null);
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
      let length = part.value.length;
      if (!length) {
        continue;
      }
      const key = paintKey(part);
      const style = (byKey[key] ??= styleIndex(styles, syntaxPaint(key, theme)));
      const last = count && runs[count - 1];
      if (last && (last & 31) === style && (last >>> 5) + length <= maxLength) {
        runs[count - 1] = last + length * 32;
      } else {
        while (length > maxLength) {
          emit(maxLength * 32 + style);
          length -= maxLength;
        }
        emit(length * 32 + style);
      }
    }
    emit(0);
  });
  return { styles, runs: count === runs.length ? runs : resize(runs, count) };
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

export function styleIndex(styles: HighlightPaint[], paint: HighlightPaint) {
  for (let i = 0; i < styles.length; i++) {
    const s = styles[i];
    if (s.color === paint.color && s.className === paint.className && s.fontStyle === paint.fontStyle) return i;
  }
  if (styles.length >= 32) throw new Error('Too many syntax styles');
  return styles.push(paint) - 1;
}
