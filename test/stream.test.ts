import { describe, expect, it, vi } from 'vitest';
import { decodeRuns, tokenizeCode, type HighlightInput } from '../src/index.js';
import { createStreamScheduler, streamingSource, type HighlightWorker, type HighlightRequest } from '../src/stream.js';
import { createHighlighter } from '../src/pierre.js';

function fixture() {
  const jobs: HighlightRequest[] = [];
  const worker: HighlightWorker = {
    onmessage: null, onerror: null, onmessageerror: null,
    postMessage: job => jobs.push(job),
    terminate: vi.fn(),
  };
  const scheduler = createStreamScheduler(() => worker);
  const receive = vi.fn();
  const client = Symbol();
  function send(content: string, language = 'ts', key = client, theme: HighlightInput['theme'] = 'light') {
    return scheduler.request(key, { content, language, theme }, receive);
  }
  function reply(job: HighlightRequest, packet = tokenizeCode(job)) {
    worker.onmessage?.(new MessageEvent('message', { data: { id: job.id, ...packet } }));
  }
  return { jobs, worker, send, receive, reply };
}

describe('stream worker', () => {
  it.each([
    ['ts', 'const x = 1;\r\n', 'const y = 2;'],
    ['py', 'x = 42\n', 'print(x)'],
    ['json', '{\n', '"value": 0}'],
  ])('preserves full %s offsets when sending a suffix', async (language, prefix, tail) => {
    const { send, jobs, receive, reply } = fixture();
    send(prefix, language);
    await Promise.resolve();
    reply(jobs[0]);
    const cancel = send(prefix + tail, language);
    expect(jobs[1].content).toBe(tail);
    reply(jobs[1]);
    const content = prefix + tail;
    expect(receive).toHaveBeenLastCalledWith(decodeRuns(tokenizeCode({content, language, theme: 'light'}), content));
    cancel();
  });
  it('keeps the latest pending request and isolates views', async () => {
    const { send, jobs, receive, reply } = fixture();
    send('a;\n');
    send('a;\nb;');
    send('a;\nbc;');
    await Promise.resolve();
    reply(jobs[0]);
    expect(receive).not.toHaveBeenCalled();
    expect(jobs[1].content).toBe('bc;');
    reply(jobs[0]);
    reply(jobs[1]);
    expect(receive).toHaveBeenCalledOnce();
    const cancel = send('a;\nbc;\nd;', 'ts', Symbol());
    expect(jobs[2].content).toBe('a;\nbc;\nd;');
    cancel();
  });
  it('rejects a missing payload for a supported language', async () => {
    const { send, jobs, worker, reply, receive } = fixture();
    send('x');
    await Promise.resolve();
    reply(jobs[0], { styles: [], runs: new Uint32Array() });
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(receive).toHaveBeenCalledWith([]);
  });
  it('rejects a malformed packet and releases the worker', async () => {
    const { send, jobs, receive, worker, reply } = fixture();
    send('x');
    await Promise.resolve();
    reply(jobs[0], {styles: [], runs: new Uint32Array([32, 0])});
    expect(receive).toHaveBeenCalledWith([]);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
  it('limits intermediate SQL, retains whole statements and defers other languages', () => {
    const source = ' '.repeat(4095) + ';';
    expect(streamingSource(source, 'sql')).toBe(source);
    expect(streamingSource(source + ' ', 'sql')).toBe('');
    expect(streamingSource('SELECT 1; SEL', 'sql')).toBe('SELECT 1;');
    expect(streamingSource('x\n', 'ruby')).toBe('');
  });
});

describe('FileDiff adapter', () => {

  it.each(['light', 'dark', undefined])('keeps Markdown font styles across edits (%s)', theme => {
    const highlighter = createHighlighter();
    highlighter.loadLanguageSync('markdown');
    if (theme) highlighter.loadThemeSync({ name: theme, type: theme, colors: {} });
    const tree = highlighter.codeToHast('*edit* **bold** [link](url)', {
      lang: 'markdown', theme, cssVariablePrefix: '--token-', transformers: [],
      decorations: [{ start: { line: 0, character: 1 }, end: { line: 0, character: 5 }, properties: { mark: 'edit' } }],
    });
    const code = tree.children[0].children[0];
    if (code.type !== 'element') throw new Error('Expected code');
    const line = code.children[0];
    if (line.type !== 'element') throw new Error('Expected an element');
    const spans = line.children.filter(node => node.type === 'element');
    const styles = spans.map(span => span.properties.style);
    expect(spans[1].properties.mark).toBe('edit');
    for (const prefix of theme ? [''] : ['--token-light-', '--token-dark-']) {
      for (const style of styles.slice(0, 3)) expect(style).toContain(prefix + 'font-style:italic');
      expect(styles.some(style => style.includes(prefix + 'font-weight:bold'))).toBe(true);
      expect(styles.some(style => style.includes(prefix + 'text-decoration:underline'))).toBe(true);
    }
    highlighter.dispose();
  });

  it('splits a token at inline decoration boundaries and applies transformers', () => {
    const highlighter = createHighlighter();
    highlighter.loadLanguageSync('ts');
    const line = vi.fn();
    const tree = highlighter.codeToHast('const', {
      lang: 'ts', cssVariablePrefix: '--token-', transformers: [{line}],
      decorations: [{start: {line: 0, character: 1}, end: {line: 0, character: 4}, properties: {mark: 'edit'}}],
    });
    expect(line).toHaveBeenCalledOnce();
    expect(JSON.stringify(tree)).toContain('"value":"ons"');
    expect(JSON.stringify(tree)).toContain('--token-dark');
    expect(JSON.stringify(tree)).toContain('"mark":"edit"');
    highlighter.dispose();
  });
});
