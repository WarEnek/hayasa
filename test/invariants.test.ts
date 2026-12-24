import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import { createIncrementalHighlighter } from '../src/incremental.js';
import { decodeRuns, tokenizeCode } from '../src/index.js';
import { createStreamScheduler, type HighlightWorker, type HighlightRequest } from '../src/stream.js';

const lines = [
  'import { x } from "./x";', '// note 🐈', 'const x = "hi";', "let y = 'a';", 'f(x, y);',
  'x = 1', 'SELECT 1;', 'type X = 2;', '', 'const t = 3;', 'a;', 'x = 42;', '/*', '*/', '/* header */', '/* a\n * b\n */',
  'export interface Foo {', '  value: string;', '}', '\t', '"""', '🐈', 'a.\nb', '/x/g', '#!test', 'interface X {}', '<A>', '\x60$' + '{x}', '"\\', 'x +',
];

it('matches fresh parsing across edits and transferred buffers', () => {
  let seed = 271828;
  const pick = (n: number) => (seed = seed * 16807 % 2147483647) % n;
  for (const language of ['js', 'ts', 'python', 'sql']) {
    for (const theme of ['light', 'dark'] as const) {
      const fails = (history: string[]) => {
        const editor = createIncrementalHighlighter(language, theme);
        for (const content of history) {
          const actual = editor.update(content);
          if (!isDeepStrictEqual(actual, tokenizeCode({ language, theme, content }))) return true;
          const rows = decodeRuns(actual, content);
          if (rows?.map(row => row.map(t => t.content).join('')).join('\n') !== content.replaceAll('\r\n', '\n')) return true;
          actual.styles.forEach(s => s.color = '#000000');
          structuredClone(actual, { transfer: [actual.runs.buffer] });
        }
        return false;
      };
      for (let trial = 0; trial < 60; trial++) {
        const start = seed, rows: string[] = [], history: string[] = [];
        for (let i = 0; i < 12; i++) {
          const line = lines[pick(pick(3) ? 12 : lines.length)] + (pick(3) ? '\n' : '\r\n');
          rows.splice(pick(rows.length + 1), pick(2), line);
          history.push(rows.join('') + (pick(3) ? '' : lines[pick(lines.length)]));
        }
        if (!fails(history)) continue;
        // Shrink by replaying without each revision.
        for (let i = history.length - 1; i >= 0; i--) {
          if (fails(history.toSpliced(i, 1))) history.splice(i, 1);
        }
        throw new Error(JSON.stringify({ language, theme, start, history }));
      }
    }
  }
});

it('reuses both sides of edits and remaps the suffix palette', () => {
  const head = 'import { x } from "./x";\r\n// note\n';
  const tail = 'const z = 5;\nconst text = "ok";\n';
  const editor = createIncrementalHighlighter('ts', 'dark');
  for (const line of ['let i = 1;', 'f(x);', 'const v = "🐈";']) {
    const content = head + line + '\n' + tail;
    expect(editor.update(content)).toEqual(tokenizeCode({ language: 'ts', theme: 'dark', content }));
    if (line !== 'let i = 1;') expect(editor.reusedUnits).toBe(head.length + tail.length);
  }
});

it('restores only complete comments and invalidates a changed delimiter', () => {
  const editor = createIncrementalHighlighter('ts', 'light');
  const head = '/**\r\n * user 🐈\r\n */\r\n';
  const body = 'const value = 1;\n';
  for (const [content, reused] of [
    [head, 0], [head + body, head.length], [head.replace('*/', '*') + body, 0],
    [head + body, 0], ['/* a */ const x = /*\n' + body, 0],
  ] as const) {
    expect(editor.update(content)).toEqual(tokenizeCode({ language: 'ts', theme: 'light', content }));
    expect(editor.reusedUnits).toBe(reused);
  }
});

// Breadth first, so the first failing trace has minimal action count.
it('checks two views against a bounded model of cancellation and stale replies', async () => {
  const clients = [Symbol(), Symbol()];
  const actions = ['A', 'B', 'cancel', 'reply', 'stale'];
  let traces = [''];
  for (let depth = 1; depth <= 4; depth++) {
    traces = traces.flatMap(path => actions.map(action => (path + ' ' + action).trim()));
    for (const path of traces) {
      const deliveries: number[] = [], expected: number[] = [];
      const jobs: HighlightRequest[] = [];
      const worker: HighlightWorker = {
        onmessage: null, onerror: null, onmessageerror: null,
        postMessage(job) { jobs.push(job); }, terminate() { jobs.length = 0; },
      };
      const scheduler = createStreamScheduler(() => worker);
      const pending = new Map<number, number>();
      const latest = [-1, -1];
      const cancels: (() => void)[] = [];
      let active = -1, last = -1, stale = 999;
      for (const action of path.split(' ')) {
        if (action === 'A' || action === 'B') {
          const client = Number(action === 'B');
          latest[client] = ++last;
          if (active < 0) active = last;
          else pending.set(client, last);
          const id = last;
          cancels.push(scheduler.request(clients[client], { language: 'ts', content: 'x', theme: 'dark' },
            () => deliveries.push(id)));
        } else if (action === 'cancel' && last >= 0) {
          cancels[last]();
          const client = latest.indexOf(last);
          if (client >= 0) {
            latest[client] = -1;
            pending.delete(client);
          }
          if (!pending.size && !latest.includes(active)) active = -1;
        } else if (action === 'reply' && active >= 0) {
          const job = jobs.shift()!;
          expect(job?.id, path).toBe(active);
          stale = active;
          if (latest.includes(active)) expected.push(active);
          const next = pending.keys().next().value;
          active = next === undefined ? -1 : pending.get(next)!;
          if (next !== undefined) pending.delete(next);
          worker.onmessage!({ data: { id: job.id, ...tokenizeCode(job) } } as MessageEvent);
        } else if (action === 'stale') {
          worker.onmessage?.({ data: { id: stale } } as MessageEvent);
        }
        await Promise.resolve();
        expect(deliveries, path).toEqual(expected);
        expect(jobs.map(job => job.id), path).toEqual(active < 0 ? [] : [active]);
      }
      cancels.forEach(cancel => cancel());
      await Promise.resolve();
    }
  }
});
