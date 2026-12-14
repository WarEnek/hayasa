import { visitLines, paintKey, syntaxPaint, type Grammar, type SyntaxToken } from './engine.js';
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

export function packet(content: string, theme: HighlightInput['theme'], grammar: Grammar): HighlightPacket {
  // A run carries a five-bit index into this packet, independent of earlier requests.
  const palette = createPalette(theme);
  let runs = new Uint32Array(Math.max(32, Math.min(content.length >>> 2, 262144)));
  let count = 0;
  function emit(word: number) {
    if (count === runs.length) {
      const next = new Uint32Array(2 * runs.length);
      next.set(runs);
      runs = next;
    }
    runs[count++] = word;
  }
  visitLines(content, grammar, (parts) => {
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
  return { styles: palette.styles, runs: runs.slice(0, count) };
}

const maxLength = 0x07ffffff;
function createPalette(theme: string) {
  const styles: HighlightPaint[] = [];
  const byKey = new Map<Part['type'], number>();
  function index(key: Part['type']) {
    const known = byKey.get(key);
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
    byKey.set(key, i);
    return i;
  }
  return { styles, index };
}
