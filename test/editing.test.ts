import { afterEach, describe, expect, it, vi } from 'vitest';
import { createIncrementalHighlighter } from '../src/incremental.js';
import { type HighlightInput, tokenizeCode } from '../src/index.js';
import { createWorkerSession } from '../src/session.js';

describe('edit checkpoints', () => {
  for (const [language, prefix] of [
    ['js', 'const total = items.length + 42;\r\n'], ['ts', 'let x = 42;\n'],
    ['python', 'n = 42\n'], ['sql', 'SELECT 1;\n'],
  ]) {
    it('owns its cached ranges for ' + language, () => {
      const theme = 'dark';
      const editor = createIncrementalHighlighter(language, theme);
      for (const tail of ['a', '', '🐈', '#!test', '/abc/i', 'a.\nb', '/*\nx', '"b\n', 'x\n\n']) {
        const content = prefix + tail;
        const packet = editor.update(content);
        expect(packet).toEqual(tokenizeCode({ content, language, theme }));
        expect(editor.reusedUnits).toBe(tail === 'a' ? 0 : prefix.length);
        packet.styles.length = 0;
        structuredClone(packet, { transfer: [packet.runs.buffer] });
      }
      editor.update('');
      expect(editor.reusedUnits).toBe(0);
      editor.reset();
      expect(editor.reusedUnits).toBe(0);
    });
  }

  it('restarts for global type detection, multiline state and document grammars', () => {
    for (const [language, prefix, tail] of [
      ['js', 'const type = v;\n', 'interface Foo {}'], ['js', '/* hello\n', '*/'],
      ['python', 'a.\n', 'name'], ['sql', "SELECT 'x\n", "y'"], ['md', 'hello\n', '==='],
      ['unsupported', 'x\n', ''],
    ]) {
      const editor = createIncrementalHighlighter(language, 'light');
      editor.update(prefix);
      expect(editor.update(prefix + tail)).toEqual(tokenizeCode({ language, content: prefix + tail, theme: 'light' }));
      expect(editor.reusedUnits).toBe(0);
    }
  });
});

describe('worker queue', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const input: HighlightInput = { content: 'a', language: 'js', theme: 'dark' };
  function setup(maxQueue = 4) {
    const order: string[] = [];
    const terminate = vi.fn();
    vi.stubGlobal('Worker', class {
      terminate = terminate;
      onmessage?: (event: MessageEvent) => void;
      postMessage(request: HighlightInput) {
        order.push(request.content);
        queueMicrotask(() => this.onmessage?.(new MessageEvent('message', { data: tokenizeCode(request) })));
      }
    });
    const session = createWorkerSession(() => new Worker('test'), { maxQueue, idleMs: 10 });
    return { ...session, order, terminate };
  }

  it('keeps one worker until the idle deadline and prioritizes waiting tasks', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const session = setup(2);
    const pending = [session.tokenize(input), session.tokenize({ ...input, content: 'b' }),
      session.tokenize({ ...input, content: 'c' }, { priority: 1 })];
    expect(await session.tokenize(input)).toEqual({ status: 'plain', reason: 'limit' });
    for (const result of await Promise.all(pending)) expect(result.status).toBe('highlighted');
    expect(session.order).toEqual(['a', 'c', 'b']);
    vi.advanceTimersByTime(9);
    expect(session.terminate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(session.terminate).toHaveBeenCalledTimes(1);
    session.dispose();
  });

  it('supersedes running and pending requests, then rejects work after disposal', async () => {
    const session = setup();
    const options = { key: 'editor' };
    const a = session.tokenize(input, options);
    const b = session.tokenize(input, options);
    const c = session.tokenize(input, options);
    for (const job of [a, b]) expect(await job).toEqual({ status: 'plain', reason: 'aborted' });
    expect((await c).status).toBe('highlighted');
    session.dispose();
    expect(session.terminate).toHaveBeenCalledTimes(2);
    expect(await session.tokenize(input)).toEqual({ status: 'plain', reason: 'aborted' });
  });

  it('checks options, input, cancellation and a zero backlog', async () => {
    expect(() => setup(-1)).toThrow(RangeError);
    const session = setup(0);
    expect(await session.tokenize(input, { priority: NaN })).toMatchObject({ reason: 'invalid' });
    expect(await session.tokenize({ ...input, language: '?' })).toMatchObject({ reason: 'unsupported' });
    const controller = new AbortController();
    const running = session.tokenize(input, { signal: controller.signal });
    const waiting = session.tokenize(input);
    controller.abort();
    expect(await waiting).toMatchObject({ reason: 'limit' });
    expect(await running).toMatchObject({ reason: 'aborted' });
    session.dispose();
  });
});
