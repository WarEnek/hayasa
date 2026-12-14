import { describe, expect, it } from 'vitest';
import { generate, parse, render, type DisplayOptions } from '../lib/core.js';
import { highlight } from '../lib/index.js';
import { highlightInWorker, limits } from '../src/guard.js';
import { decodeRuns } from '../src/decode.js';
import { withinLimits } from '../src/limits.js';

describe('HTML boundaries', () => {
  it('escapes raw text on both HTML paths', () => {
    const text = '<em title="x">&</em>';
    for (const html of [highlight(text), render(parse(text))]) {
      expect(html).not.toContain('<em');
      expect(html).toContain('&lt;');
      expect(html).toContain('&amp;');
      expect(html).toContain('&quot;');
    }
  });

  it('keeps inert metadata and drops active properties in markup and AST', () => {
    const parsed = parse('foo');
    const hooks: DisplayOptions = {
      markLine(line) {
        line.properties['data-label'] = 'a"b';
        line.properties.OnClick = 'ignored';
      },
      mark(token) {
        token.properties.href = 'ignored';
        token.properties['aria-label'] = 'word';
      },
    };
    const html = render(parsed, hooks);
    expect(html).toContain('data-label="a&quot;b"');
    expect(html).toContain('aria-label="word"');
    expect(html).not.toContain('ignored');
    const [line] = generate(parsed, hooks);
    expect(line.properties).not.toHaveProperty('OnClick');
    expect(line.children[0].properties).not.toHaveProperty('href');
  });
});

describe('isolated rendering', () => {
  it.each([undefined, null, {}, { runs: [0], styles: [] }])('rejects malformed packet %j', (packet) => {
    expect(decodeRuns(packet, '')).toBeUndefined();
  });

  it('enforces exact UTF-16, line and CRLF limits', () => {
    const full = ('x'.repeat(1023) + '\n').repeat(limits.units / 1024);
    expect(withinLimits(full)).toBe(true);
    expect(withinLimits(full + 'x')).toBe(false);
    expect(withinLimits('\n'.repeat(limits.lines - 1))).toBe(true);
    expect(withinLimits('\n'.repeat(limits.lines))).toBe(false);
    const line = 'x'.repeat(limits.lineUnits);
    expect(withinLimits(line + '\r\n')).toBe(true);
    expect(withinLimits(line + 'x\r\n')).toBe(false);
    expect(withinLimits(line + 'x')).toBe(false);
  });

  it('avoids spawning a worker on rejection or cancellation', async () => {
    const factory = (): Worker => { throw new Error('unexpected worker'); };
    const content = 'x'.repeat(limits.units + 1);
    expect(await highlightInWorker(factory, { content, language: 'js', theme: 'dark' }))
      .toEqual({ status: 'plain', reason: 'limit' });
    expect(await highlightInWorker(factory, { content, language: 'unknown', theme: 'light' }))
      .toEqual({ status: 'plain', reason: 'unsupported' });
    expect(await highlightInWorker(factory, { content, language: 'js', theme: 'light' }, AbortSignal.abort()))
      .toEqual({ status: 'plain', reason: 'aborted' });
  });
});
