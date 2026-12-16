import { describe, expect, it } from 'vitest';
import { decodeRuns, highlightSyntax, tokenizeCode } from '../src/index.js';
import palettes from '../src/palettes.json' with { type: 'json' };

function at(source: string, language: string, text: string, occurrence = 0) {
  let offset = -1;
  for (let n = 0; n <= occurrence; n++) offset = source.indexOf(text, offset + 1);
  expect(offset).toBeGreaterThanOrEqual(0);
  return highlightSyntax(source, language)
    .tokens.flat()
    .find((token) => token.offset <= offset && token.offset + token.content.length > offset);
}

describe('streaming syntax classifications', () => {
  it('classifies nullish operators, property access and arrow initializers', () => {
    const source = 'const pick = (user: User) => user.id ?? "empty";';
    expect(at(source, 'typescript', '??')).toMatchObject({ color: palettes.light.keyword, className: 'hljs-keyword' });
    expect(at(source, 'typescript', 'id ??')).toMatchObject({ color: palettes.light.identifier });
    expect(at(source, 'typescript', 'pick')).toMatchObject({ color: palettes.light.function });
    expect(at(source, 'typescript', '=>')).toMatchObject({ color: palettes.light.keyword, className: 'hljs-keyword' });
    expect(at('const rows = users.map(user => user.id);', 'typescript', 'rows')).toMatchObject({
      color: palettes.light.class,
    });
  });
  it('distinguishes Python builtins, class declarations, imported names and return arrows', () => {
    const source =
      'from collections import Counter\nclass Report: pass\ndef count(text: str) -> Counter[str]:\n    return Counter(text)\n';
    expect(at(source, 'python', 'str')).toMatchObject({ color: palettes.light.class });
    expect(at(source, 'python', 'Counter')).toMatchObject({ color: palettes.light.identifier });
    expect(at(source, 'python', 'Report')).toMatchObject({ color: palettes.light.typeName });
    expect(at(source, 'python', '->')).toMatchObject({ color: palettes.light.sign });
    expect(at('x = user.name', 'python', 'name')).toMatchObject({ color: palettes.light.identifier });
  });
  it('styles the spaces inside SQL keyword phrases without changing string literals', () => {
    const source = "SELECT 'GROUP BY' FROM logs GROUP BY tag ORDER BY tag";
    const tokens = highlightSyntax(source, 'sql').tokens.flat();
    for (const phrase of ['GROUP BY tag', 'ORDER BY tag']) {
      const offset = source.indexOf(phrase) + phrase.indexOf(' ');
      expect(tokens.find((t) => t.offset <= offset && t.offset + t.content.length > offset)).toMatchObject({
        color: palettes.light.keyword,
        className: 'hljs-keyword',
      });
    }
    expect(at(source, 'sql', "'GROUP")).toMatchObject({ color: palettes.light.string });
  });
  it('retains embedded expression colors and classes in Python f-strings', () => {
    const source = 'print(f"{word}: {count}")';
    expect(at(source, 'python', 'f"')).toMatchObject({ color: palettes.light.keyword, className: 'hljs-keyword' });
    expect(at(source, 'python', '{')).toMatchObject({ color: palettes.light.key, className: 'hljs-string' });
    expect(at(source, 'python', 'word')).toMatchObject({ color: palettes.light.identifier, className: 'hljs-string' });
    expect(at(source, 'python', ': ')).toMatchObject({ color: palettes.light.string, className: 'hljs-string' });
    expect(at(source, 'python', 'word')?.htmlStyle['--syntax-dark']).toBe(palettes.dark.identifier);
  });
  it('handles formatting, literal braces, functions and multiline strings', () => {
    expect(at('f"{amount:.2f}"', 'python', ':.2f')).toMatchObject({ color: palettes.light.keyword });
    expect(at('f"{{literal}}"', 'python', '{{')).toMatchObject({ color: palettes.light.key });
    expect(at('f"{greet(user)}"', 'python', 'greet')).toMatchObject({
      color: palettes.light.identifier,
      className: 'hljs-string',
    });
    const source = 'f"""first {name}\r\nsecond {count}"""';
    expect(at(source, 'python', 'count')).toMatchObject({ color: palettes.light.identifier, className: 'hljs-string' });
  });
  it('releases literal spans between rows and bounds deeply nested format fields', () => {
    const source = Array.from({ length: 100 }, (_, i) => 'f"{value' + i + '}"').join('\n');
    const tokens = highlightSyntax(source, 'python').tokens;
    expect(tokens).toHaveLength(100);
    expect(tokens[99].find((t) => t.content === 'value99')).toMatchObject({ color: palettes.light.identifier });
    const deep = 'f"' + '{value:'.repeat(200) + 'x' + '}'.repeat(200) + '"';
    const result = highlightSyntax(deep, 'python').tokens;
    expect(
      result
        .flat()
        .map((t) => t.content)
        .join(''),
    ).toBe(deep);
  });
  it.each([
    '',
    'f',
    'f"',
    'f"{',
    'f"{name',
    'f"{name}',
    'f"{name}"',
    'f"{{name}}"',
    'rf"path\\{name}"',
    'f"{item!r}"',
    'f"{value:{width}}"',
    'f"{value:{width}.{precision}f}"',
    'f"""start {name}\r\nnext {count}"""\r\n',
    'f"🐈 {user.name} {1 + 2}"',
    'plain = "{name}"\n# f"{ignored}"',
  ])('preserves text, offsets and packet colors for %j', (source) => {
    const displayed = highlightSyntax(source, 'python').tokens;
    expect(displayed.map((row) => row.map((t) => t.content).join('')).join('\n')).toBe(source.replaceAll('\r\n', '\n'));
    for (const theme of ['light', 'dark'] as const) {
      const rows = decodeRuns(tokenizeCode({ content: source, language: 'python', theme }), source);
      expect(rows).toBeDefined();
      for (const token of rows?.flat() ?? []) {
        expect(source.slice(token.offset, token.offset + token.content.length)).toBe(token.content);
        for (let offset = token.offset; offset < token.offset + token.content.length; offset++) {
          const reference = displayed.flat().find((t) => t.offset <= offset && offset < t.offset + t.content.length);
          expect(token.color).toBe(theme === 'light' ? reference?.color : reference?.htmlStyle['--syntax-dark']);
          expect(token.className).toBe(reference?.className);
        }
      }
    }
  });
});
