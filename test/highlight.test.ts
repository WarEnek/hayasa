// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { highlightSyntax } from '../src/highlight.js';
import { codeLanguages, languageNames } from '../src/language-catalog.js';
import { preset } from '../src/presets.js';

describe('Sugar High language coverage', () => {
  it('resets paint and lookahead when alternating long and short rows', () => {
    const inputs = ['S(2 .. A_7)', 'n', '', 'F(9)', 'n'];
    const rows = highlightSyntax(inputs.join('\r\n'), 'ada').tokens;
    for (const [index, text] of inputs.entries()) {
      const [single] = highlightSyntax(text, 'ada').tokens;
      const start = inputs.slice(0, index).reduce((n, value) => n + value.length + 2, 0);
      expect(rows[index]).toEqual(single.map(token => ({ ...token, offset: token.offset + start })));
    }
  });

  it('keeps numeric semantics when another Ada token needs a partial color override', () => {
    const [row] = highlightSyntax("S(2 .. S'Last);", 'ada').tokens;
    expect(row[2]).toMatchObject({ content: '2', offset: 2, className: 'hljs-number', color: '#24292e' });
    expect(row[4]).toMatchObject({ content: '..', offset: 4 });
  });
  it('preserves RST markers after plain prose, including numeric and bracketed references', () => {
    const { tokens } = highlightSyntax('Ordinary prose.\n# x\n1. abc\nthis: hi\n[ref]', 'rst');
    expect(tokens[0]).toHaveLength(1);
    expect(tokens[0][0]).toMatchObject({ content: 'Ordinary prose.', color: '#24292e' });
    expect(tokens[1][0]).toMatchObject({ content: '#', color: '#d73a49' });
    expect(tokens[2][0]).toMatchObject({ content: '1', color: '#d73a49' });
    expect(tokens[3][1]).toMatchObject({ content: ':', color: '#d73a49' });
    expect(tokens[4][1]).toMatchObject({ content: 'ref', color: '#22863a' });
  });
  it('resolves each published language and alias to the same preset', () => {
    expect(codeLanguages).toHaveLength(235);
    expect(languageNames).toHaveLength(332);
    const code = 'x = 42\n\n"<🐈>"\n';
    for (const { id, aliases } of codeLanguages) {
      expect(preset(id)).toBeDefined();
      const { tokens } = highlightSyntax(code, id);
      expect(tokens.map((row) => row.map((t) => t.content).join('')).join('\n'), id).toBe(code);
      for (const alias of aliases) {
        expect(highlightSyntax(code, alias).tokens, alias).toEqual(tokens);
      }
    }
  });
  it.each([
    ['scss', '@mixin card { color: $brand; } // note', '@mixin'],
    ['mermaid', 'flowchart TD\n A --> B', 'flowchart'],
    ['postcss', '@apply font-bold;', '@apply'],
    ['regexp', '^\\d+$', '\\d'],
    ['mermaid', 'stateDiagram-v2\n [*] --> Ready', 'stateDiagram-v2'],
    ['rust', 'fn main() {}', 'fn'],
    ['py', 'def f(): return 42', 'def'],
    ['go', 'package main', 'package'],
    ['solidity', 'contract Wallet {}', 'contract'],
    ['ts', 'const x = 42;', 'const'],
    ['sql', 'SELECT 42', 'SELECT'],
  ])('classifies %s syntax', (id, code, word) => {
    const tokens = highlightSyntax(code, id).tokens.flat();
    expect(tokens.find((t) => t.content === word)?.className).toBe('hljs-keyword');
  });
  it('keeps the keyword class across both colors of a WebAssembly instruction', () => {
    const code = '(module (func (result i32) i32.const 42)) ;; note';
    const tokens = highlightSyntax(code, 'wasm').tokens.flat();
    const start = code.indexOf('i32.const');
    const prefix = tokens.find((token) => token.offset === start);
    const opcode = tokens.find((token) => token.offset === start + 3);
    expect(prefix).toMatchObject({ content: 'i32', className: 'hljs-keyword' });
    expect(opcode).toMatchObject({ content: '.const', className: 'hljs-keyword' });
    expect(prefix?.color).not.toBe(opcode?.color);
  });
  it.each([
    ['scss', '// note'],
    ['wasm', ';; note'],
    ['wasm', '(; line 1\nline 2 ;)'],
    ['coq', '(* comment *)'],
  ])('recognizes %s comments', (language, comment) => {
    const tokens = highlightSyntax(comment, language).tokens.flat();
    const normal = highlightSyntax('value', language).tokens.flat()[0];
    expect(tokens[0].color).not.toBe(normal.color);
    expect(tokens.at(-1)?.color).toBe(tokens[0].color);
  });
  it.each([
    '',
    '\n',
    '<svg>🇦🇲</svg>\r\n\r\n',
    'const x = "unfinished',
    '<img src=x onerror=alert(1)>',
  ])('preserves offsets for %j', (code) => {
    const tokens = highlightSyntax(code, 'js').tokens;
    for (const token of tokens.flat()) {
      expect(code.slice(token.offset, token.offset + token.content.length)).toBe(token.content);
    }
    expect(tokens.map((line) => line.map((t) => t.content).join('')).join('\n')).toBe(code.replaceAll('\r\n', '\n'));
  });
});
