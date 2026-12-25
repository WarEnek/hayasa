import { describe, expect, it } from 'vitest';
import { codeLanguages, tokenizeCode, visitRuns, type HighlightInput } from '../src/index.js';
import { renderHtml } from '../src/render.js';

function packetHtml(input: HighlightInput) {
  const source = input.content;
  let html = '<pre><code>';
  let cursor = 0;
  visitRuns(tokenizeCode(input), source, (_, start, end, { color, fontStyle = 0 }) => {
    html += source.slice(cursor, start).replaceAll('\r\n', '\n');
    let css = 'color:' + color;
    if (fontStyle & 1) css += ';font-style:italic';
    if (fontStyle & 2) css += ';font-weight:bold';
    if (fontStyle & 4) css += ';text-decoration:underline';
    const text = source.slice(start, end).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    html += '<span style="' + css + '">' + text + '</span>';
    cursor = end;
  });
  return html + source.slice(cursor).replaceAll('\r\n', '\n') + '</code></pre>';
}

describe('direct HTML', () => {
  it('escapes unknown languages and handles empty documents', () => {
    expect(renderHtml({ content: '</code>&\r\n', language: '?', theme: 'light' }))
      .toBe('<pre><code>&lt;/code&gt;&amp;\n</code></pre>');
    expect(renderHtml({ content: '', language: 'js', theme: 'dark' })).toBe('<pre><code></code></pre>');
  });

  it('keeps user markup inert', () => {
    const html = renderHtml({ content: '</span><img src=x>&', language: 'html', theme: 'dark' });
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;');
    expect(html).toContain('&amp;');
  });

  it('keeps Sass selector styling separate from plain CSS whitespace', () => {
    const content = '. name';
    const sass = renderHtml({ content, language: 'sass', theme: 'light' });
    const css = renderHtml({ content, language: 'css', theme: 'light' });
    expect(sass).toContain('<span style="color:#6f42c1"> </span>');
    expect(css).not.toContain('<span style="color:#6f42c1"> </span>');
  });

  it.each([
    '.grid-2 { --line-height: 2; margin-top: -1rem; width: .5vw; }',
    '.élève::before { --цвет: red; content: "🧩"; }\r\n/* a\r\nb */',
    '@media (min-width: 20px) { #x { transform: translateX(5%) } }',
    'a { height: 12px; }\r\r\n\nb { color: #abc; /* incomplete',
  ])('preserves CSS source when splitting dimensions in %s', content => {
    const input = { language: 'css', theme: 'dark', content } as const;
    const html = renderHtml(input);
    expect(html.replace(/<[^>]+>/g, '')).toBe(content.replaceAll('\r\n', '\n'));
    expect(html).toBe(packetHtml(input));
  });

  it('preserves range boundaries, source and styles across themes', () => {
    const themes: HighlightInput['theme'][] = ['dark', 'light'];
    const examples = new Map([
      ['css', '.a:hover { width: 1rem; --n: 50%; }'],
      ['sql', 'SELECT dbo.x, TIMESTAMP(6) WITH LOCAL TIME ZONE, $20.50 FROM t;'],
      ['python', 'def f() -> int:\n    return 42'],
      ['markdown', '# Header\n**bold** *italic* [link](path)'],
      ['javascript', 'const x = \x60<\x24{a + 1}>\x60;'],
    ]);
    for (const { id: language } of codeLanguages) {
      for (const theme of themes) {
        const content = (examples.get(language) ?? 'let n = 42;') + '\r\n\nα 🐈 <tag> & "test"\n';
        const input = { language, theme, content };
        expect(renderHtml(input), language).toBe(packetHtml(input));
      }
    }
  });
});
