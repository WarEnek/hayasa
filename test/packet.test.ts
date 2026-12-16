import { describe, expect, it } from 'vitest';
import { codeLanguages, highlightSyntax, tokenizeCode } from '../src/index.js';
import { packet } from '../src/packet.js';

describe('worker packets', () => {
  it('splits oversized tokens without losing their five-bit style index', () => {
    const max = 0x07ffffff;
    for (const length of [max - 1, max, max + 1, 2 * max]) {
      const value = 'x'.repeat(length);
      const { runs } = packet('!' + value, 'dark', (_, emit) => {
        emit([{ type: 'operator', value: '!' }, { type: 'string', value }]);
      });
      const lengths = length <= max ? [length] : [max, length - max];
      expect([...runs]).toEqual([32, ...lengths.map(n => n * 32 + 1), 0]);
    }
  });

  it('reuses a full prefix palette and refuses a 33rd style', () => {
    const { styles } = packet('x', 'light', (value, emit) => emit([{ type: 'string', value }]));
    const colors = Array.from({ length: 31 }, (_, i) => ({ color: '#' + i.toString(16).padStart(6, '0') }));
    const lastStyle = 32 + 31;
    const prefix = {
      styles: [...colors, ...styles],
      runs: Uint32Array.of(lastStyle, 0),
    };
    const next = packet('y', 'light', (value, emit) => emit([{ type: 'string', value }]), prefix);
    expect([...next.runs]).toEqual([lastStyle, 0, lastStyle, 0]);
    expect(next.styles).toEqual(prefix.styles);
    expect(() => packet('1', 'light', (value, emit) => emit([{ type: 'number', value }]), prefix))
      .toThrow('Too many syntax styles');
    expect(prefix.styles).toHaveLength(32);
  });

  it('accepts empty source in every language, including Haskell', () => {
    for (const { id } of codeLanguages) {
      expect(highlightSyntax('', id).tokens, id).toEqual([[]]);
      expect(tokenizeCode({ content: '', language: id, theme: 'dark' }).runs, id).toEqual(new Uint32Array([0]));
    }
  });

  it('preserves UTF-16 lengths and trailing empty lines for both palettes', () => {
    const themes: ('dark' | 'light')[] = ['dark', 'light'];
    for (const theme of themes) {
      const { runs, styles } = tokenizeCode({ content: 'x = "🐈"\r\n\n', language: 'js', theme });
      expect([...runs.slice(-3)]).toEqual([0, 0, 0]);
      expect(runs.reduce((length, word) => length + (word >>> 5), 0)).toBe(8);
      for (const word of runs) expect(styles[word & 31]).toBeDefined();
    }
  });
});
