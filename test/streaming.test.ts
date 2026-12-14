import { describe, expect, it } from 'vitest';
import { parse, SugarHigh, visitParsedLines, type ParsedLine } from '../lib/core.js';
import { tokenize } from '../lib/presets/javascript-runtime.js';
import { decodeRuns, highlightSyntax, tokenizeCode, visitRuns } from '../src/index.js';
import { tokenizeInWorker } from '../src/guard.js';

describe('fixed comment delimiters', () => {
  it.each(['/*/', '/**/', '/* one */', '/*', '/*\r\nend */', '/*😀\n*/', '/*open'])(
    'preserves callback boundaries for %j',
    body => {
      const code = body + ' next';
      const onCommentStart = (current: string, next: string) => current === '/' && next === '*';
      const expected = parse(code, {
        onCommentStart,
        onCommentEnd: (previous, current) => previous === '*' && current === '/',
      });
      expect(parse(code, { onCommentStart, commentEnds: ['*/'] })).toEqual(expected);
    },
  );

  it('uses the callback for kinds without a fixed end', () => {
    const parsed = parse('!left! #right\r\nend', {
      commentEnds: ['\n'],
      onCommentStart: c => c === '#' ? 1 : c === '!' ? 2 : 0,
      onCommentEnd: (_, c) => c === '!' ? 2 : 0,
    });
    expect(parsed.lines[0].tokens.filter(p => p.type === 'comment').map(p => p.value)).toEqual(['!left!', '#right']);
    expect(parsed.lines[1].value).toBe('end');
  });
});

describe('script scanner shortcuts', () => {
  it('preserves spaces, line endings and the token pending at EOF', () => {
    const result = tokenize('a   + b\r\n  c', {});
    expect(result.map(([, value]) => value)).toEqual(['a', ' ', '  ', '+', ' ', 'b', '\r\n', '  ', 'c']);
    expect(result.map(([type]) => SugarHigh.TokenTypes[type])).toEqual([
      'identifier', 'space', 'space', 'sign', 'space', 'identifier', 'break', 'space', 'identifier',
    ]);
  });

  it('keeps tag and type argument lookahead after ordinary runs', () => {
    const source = 'let v = pair<Map, X>(id); return <a title="a">{x + 2}</a>';
    const tokens = tokenize(source, {});
    expect(tokens.map(([, value]) => value).join('')).toBe(source);
    expect(tokens.filter(([type]) => SugarHigh.TokenTypes[type] === 'entity').map(([, value]) => value))
      .toEqual(['a', 'a']);
    expect(tokens.filter(([type]) => SugarHigh.TokenTypes[type] === 'class').map(([, value]) => value))
      .toEqual(['Map', 'X', '2']);
  });

  it('keeps property context across whitespace but resets it on comments', () => {
    const parsed = parse('obj. \r\nmember obj./*x*/name', {
      onCommentStart: (c, next) => c === '/' && next === '*',
      onCommentEnd: (prev, c) => prev === '*' && c === '/',
    });
    expect(parsed.lines[1].tokens[0]).toEqual({ type: 'property', value: 'member' });
    expect(parsed.lines[1].tokens.at(-1)).toEqual({ type: 'identifier', value: 'name' });
  });

  it('respects custom keyword and comment hooks on punctuation', () => {
    const tokens = tokenize('a+b c', { keywords: new Set(['+', ' ']) });
    expect(tokens.map(([kind]) => SugarHigh.TokenTypes[kind])).toEqual([
      'identifier', 'keyword', 'identifier', 'keyword', 'identifier',
    ]);
    const custom = tokenize('n!skip!+2', {
      onCommentStart: char => char === '!',
      onCommentEnd: (_, char, index, _source, start) => index > start && char === '!',
    });
    expect(custom.map(([, value]) => value)).toEqual(['n', '!skip!', '+', '2']);
  });

  it('distinguishes regex character classes, division and unfinished expressions', () => {
    const source = 'const Δ = /[a/]+/g; a / 2; let y = /open';
    const tokens = tokenize(source, {});
    expect(tokens.map(([, value]) => value).join('')).toBe(source);
    expect(tokens.filter(([kind]) => SugarHigh.TokenTypes[kind] === 'string').map(([, value]) => value))
      .toEqual(['/[a/]+/g']);
    expect(tokens.filter(([, value]) => value === '/')).toHaveLength(2);
  });
});

describe('row streaming', () => {
  it.each(['', '\n', '\r\n', '\n\n', '"a\r\nb"\n', 'x\r\r\ny\n', 'x = 1'])(
    'preserves core line boundaries for %j', (input) => {
      const rows: ParsedLine[] = [];
      visitParsedLines(input, {}, (row) => rows.push(row));
      expect(rows).toEqual(parse(input).lines);
    },
  );

  it('preserves state across comments, template expressions and doc annotations', () => {
    const content = '/** @param {string} name\r\n * details */\nconst x = ' + '\x60a\n\x24{name}\x60;\n';
    const { tokens } = highlightSyntax(content, 'ts');
    expect(tokens.map((line) => line.map((part) => part.content).join(''))).toEqual(content.split(/\r?\n/));
    expect(tokens[1][0].color).toBe('#6a737d');
    expect(tokens[2][0].className).toBe('hljs-keyword');
  });

  it('visits exact source ranges without materializing token objects', () => {
    const content = '\r\nconst cat = "🐈";\r\n\nx\n';
    const packet = tokenizeCode({ content, language: 'js', theme: 'dark' });
    const expected = decodeRuns(packet, content);
    const actual: string[] = [];
    const count = visitRuns(packet, content, (line, start, end, paint) => {
      actual.push([line, start, content.slice(start, end), paint.color].join('|'));
    });
    expect(count).toBe(5);
    expect(actual).toEqual(expected?.flatMap((row, index) =>
      row.map((token) => [index, token.offset, token.content, token.color].join('|'))));
  });

  it('rejects bad data before emitting any prefix', () => {
    let calls = 0;
    const visit = () => { calls++; };
    expect(visitRuns({ runs: Uint32Array.of(32, 33, 0), styles: [{ color: '#000000' }] }, 'ab', visit)).toBeUndefined();
    expect(visitRuns({ runs: Uint32Array.of(0), styles: [] }, '', visit)).toBe(1);
    expect(visitRuns({ runs: new Uint32Array(), styles: [] }, 'unsupported', visit)).toBe(0);
    expect(calls).toBe(0);
  });

  it('keeps compact worker mode within the existing limits', async () => {
    const result = await tokenizeInWorker(() => { throw new Error('unexpected worker'); },
      { content: 'x'.repeat(16385), language: 'sql', theme: 'light' });
    expect(result).toEqual({ status: 'plain', reason: 'limit' });
  });
});
