import { describe, expect, it } from 'vitest';
import { codeLanguages, highlightSyntax, tokenizeCode } from '../src/index.js';

describe('worker packets', () => {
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
