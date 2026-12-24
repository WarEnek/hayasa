import { expect, it } from 'vitest';
import { isDeepStrictEqual } from 'node:util';
import { createIncrementalHighlighter } from '../src/incremental.js';
import { tokenizeCode } from '../src/index.js';

const snippets = [
  '<Box title="\ntext"\n role="button" />;\n',
  '<T,>\n\r\n<A</A>\na.b a.b  <div>str;</A><T\na: stringif a.b<A',
  'const a = <Card\n  title="hello"\n  value={<Box n={2} />}\n>\n  <>\n    {xs.map(x => (\n      <Item key={x}>{x}</Item>\n    ))}\n  </>\n</Card>;\n',
  'const t = \x60🐈\nhi \x24{items.map(x => {\n  return \x60nested\n\x24{x.id}\x60;\n})}\nlast\x60;\n',
  'const value = make<\n Map<"x\\">",\n Array<{ cb: (n: number) => T }>>\n>(v);\n',
  'const f = <T extends Record<string,\nunknown>,>(x: T)\n: T => x;\nconst node = <X />;\n',
  'const view = <div>\n// hi\n  <Button\n  onClick={() => {\n alert(\x60abc\n\x24{value}\x60);\n }} />\n</div>;\n',
  'a.\nname;\n/abc/.test("x");\n/* hi\nx */\nconst x = a < b\n ? "x" : "y";\n',
];

for (const language of ['js', 'ts', 'tsx', 'jsx']) {
  it('replays ' + language + ' at every UTF-16 split and after rewinding edits', () => {
    const editor = createIncrementalHighlighter(language, 'dark');
    function check(content: string) {
      const packet = editor.update(content);
      const full = tokenizeCode({ language, theme: 'dark', content });
      if (!isDeepStrictEqual(packet, full)) {
        expect(packet, JSON.stringify({ content, reused: editor.reusedUnits })).toEqual(full);
      }
      structuredClone(packet, { transfer: [packet.runs.buffer] });
      packet.styles.length = 0;
    }
    for (const text of snippets) {
      for (const code of [text, text.replaceAll('\n', '\r\n')]) {
        editor.reset();
        for (let i = 0; i <= code.length; i++) check(code.slice(0, i));
        for (let i = code.length - 1; i > 0; i -= 7) {
          check(code.slice(0, i) + '\n' + code.slice(i + 1));
          check(code);
        }
      }
    }
  });
}

it('resumes within template text, JSX child expressions and after an arrow generic', () => {
  for (const head of [
    'const t = \x60first\nsecond\n',
    'const node = <Box>\n  {items.map(x => (\n',
    'const f = <T,>(x: T) => {\n',
  ]) {
    const editor = createIncrementalHighlighter('tsx', 'dark');
    editor.update(head);
    editor.update(head + 'next');
    expect(editor.reusedUnits, head).toBe(head.length);
  }
});
