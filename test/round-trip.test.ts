import { describe, expect, it } from 'vitest';
import { parse } from '../lib/core.js';
import * as javascript from '../lib/lang/javascript.js';
import { codeLanguages, decodeRuns, highlightSyntax, tokenizeCode } from '../src/index.js';
import { checkedRow } from '../src/rows.js';

describe('scanner progress', () => {
  it('provides the start offset to JavaScript comment callbacks', () => {
    const offsets = new Set<number>();
    parse('x // ok', {
      ...javascript,
      onCommentStart: (current, next) => current === '/' && next === '/',
      onCommentEnd: (_, __, index, source, start) => {
        offsets.add(start);
        return index === source.length - 1;
      },
    });
    expect([...offsets]).toEqual([2]);
  });

  it('ignores zero-width matches away from the start of a line', () => {
    expect(parse('a+b', { word: /(?=\+)/y }).lines[0].value).toBe('a+b');
  });

  it.each([-1, 0, 0.5, Infinity, NaN])('ignores invalid literal length %s', (length) => {
    expect(parse('a+b', { onLiteral: () => length }).lines[0].value).toBe('a+b');
  });
});

describe('source fidelity', () => {
  it('keeps returned styles independent across tokens and calls', () => {
    const source = 'echo one two';
    const { tokens } = highlightSyntax(source, 'bash');
    const first = tokens[0][2];
    const second = tokens[0][4];
    const expected = { ...first.htmlStyle };
    first.htmlStyle.color = 'red';
    first.htmlStyle['--syntax-dark'] = 'blue';
    expect(second.htmlStyle).toEqual(expected);
    expect(highlightSyntax(source, 'bash').tokens[0][2].htmlStyle).toEqual(expected);
  });

  it('keeps the style of a single token only when the whole line matches', () => {
    const value = '# note';
    expect(checkedRow(value, [{ type: 'comment', value }])).toEqual([{ type: 'comment', value }]);
    for (const mismatch of ['', '# not', '# nope', '# notes']) {
      expect(checkedRow(value, [{ type: 'comment', value: mismatch }])).toEqual([{ type: 'identifier', value }]);
    }
  });

  it('preserves scalars, UTF-16 offsets and line breaks in every language', () => {
    const content = 'x🐈α\r\n𝔸 = "👨‍👩‍👧"\n\n';
    const themes: ('light' | 'dark')[] = ['light', 'dark'];
    for (const { id: language } of codeLanguages) {
      const { tokens } = highlightSyntax(content, language);
      for (const token of tokens.flat()) {
        expect(token.content.isWellFormed(), language).toBe(true);
        expect(content.slice(token.offset, token.offset + token.content.length)).toBe(token.content);
      }
      for (const theme of themes) {
        const rows = decodeRuns(tokenizeCode({ content, language, theme }), content);
        expect(rows?.map((line) => line.map((t) => t.content).join('')), language).toEqual(content.split(/\r?\n/));
        expect(rows?.[1][0].offset).toBe(6);
        const expected = tokens.flat().flatMap((t) =>
          Array(t.content.length).fill(theme === 'dark' ? t.htmlStyle['--syntax-dark'] : t.color),
        );
        expect(rows?.flat().flatMap((t) => Array(t.content.length).fill(t.color)), language).toEqual(expected);
      }
    }
  });

  it('distinguishes unknown languages from a single empty row', () => {
    expect(decodeRuns(tokenizeCode({ content: 'x', language: 'unknown', theme: 'light' }), 'x')).toEqual([]);
    expect(decodeRuns({ styles: [], runs: Uint32Array.of(0) }, '')).toEqual([[]]);
  });

  it.each([
    { source: 'x', words: [32] },
    { source: 'x', words: [33, 0] },
    { source: 'x', words: [64, 0] },
    { source: 'x', words: [0, 0] },
    { source: 'x\n', words: [32, 0] },
    { source: '🐈', words: [32, 32, 0] },
    { source: 'a\r\nb', words: [64, 0, 32, 0] },
  ])('rejects a misaligned packet $words for $source', ({ source, words }) => {
    expect(decodeRuns({ styles: [{ color: '#000000' }], runs: Uint32Array.from(words) }, source)).toBeUndefined();
  });
});

describe('packet palette boundaries', () => {
  it.each([
    { color: '#abc' },
    { color: 'currentColor' },
    { color: '#123456', fontStyle: -1 },
    { color: '#123456', fontStyle: 0.5 },
    { color: '#123456', fontStyle: 8 },
  ])('rejects invalid paint $color and flags $fontStyle', (style) => {
    expect(decodeRuns({ styles: [style], runs: Uint32Array.of(32, 0) }, 'a')).toBeUndefined();
  });

  it('accepts all 32 indices and rejects an oversized palette', () => {
    const styles = Array.from({ length: 32 }, (_, i) => ({ color: '#ABCDEF00', fontStyle: i % 8 }));
    const runs = Uint32Array.from([...styles.map((_, i) => 32 + i), 0]);
    const source = 'x'.repeat(32);
    const line = decodeRuns({ styles, runs }, source)?.[0];
    expect(line?.[0].fontStyle).toBe(0);
    expect(line?.[31].fontStyle).toBe(7);
    expect(decodeRuns({ styles: [...styles, styles[0]], runs }, source)).toBeUndefined();
  });
});
