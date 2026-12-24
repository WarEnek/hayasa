import { decodeRuns, type HighlightToken } from './decode.js';
import type { HighlightInput } from './packet.js';

export type HighlightTokens = HighlightToken[][];
export interface HighlightRequest extends HighlightInput {
  id: number;
}
export interface HighlightWorker {
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent<unknown>) => void) | null;
  postMessage(job: HighlightRequest): void;
  terminate(): void;
}
interface Job extends Request {
  id: number;
  receive: ((tokens: HighlightTokens) => void) | null;
}

// Retain one running request and only the latest queued request per view.
export function createStreamScheduler(
  createWorker: () => HighlightWorker | Promise<HighlightWorker>,
) {
  const stream = createHighlightStream();
  const pending = new Map<symbol, Job>();
  let active: Job | null = null;
  let worker: HighlightWorker | null = null;
  let nextId = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let idle: ReturnType<typeof setTimeout> | undefined;
  return { request };

  function request(
    client: symbol,
    input: HighlightInput,
    receive: (tokens: HighlightTokens) => void,
  ) {
    const job: Job = { id: nextId++, client, input, receive };
    const replaced = pending.get(client);
    if (replaced) {
      replaced.receive = null;
    }
    if (active?.client === client) {
      active.receive = null;
    }
    pending.set(client, job);
    clearTimeout(idle);
    void dispatch();
    return () => {
      job.receive = null;
      if (pending.get(client) === job) {
        pending.delete(client);
      }
      // A view may cancel a request immediately before replacing it.
      // Retain the active worker until that synchronous replacement can enter the bounded queue.
      queueMicrotask(() => {
        if (!(pending.size > 0 || active?.receive)) {
          release();
        }
      });
    };
  }
  async function dispatch() {
    if (active) {
      return;
    }
    const job = pending.values().next().value;
    if (!job) {
      idle = setTimeout(release, 10_000);
      return;
    }
    pending.delete(job.client);
    active = job;
    timeout = setTimeout(fail, 30_000);
    try {
      if (!worker) {
        const nextWorker = await createWorker();
        if (active !== job) {
          nextWorker.terminate();
          return;
        }
        worker = nextWorker;
        worker.onmessage = receiveResult;
        worker.onerror = fail;
        worker.onmessageerror = fail;
      }
      worker.postMessage({
        id: job.id,
        ...job.input,
        content: stream.prepare(job),
      });
    } catch {
      if (active === job) {
        fail();
      }
    }
  }
  function receiveResult(event: MessageEvent<unknown>): void {
    const data = event.data;
    if (!data || typeof data !== 'object' || !('id' in data) ||
        typeof data.id !== 'number' || !Number.isSafeInteger(data.id) || data.id < 0) {
      fail();
      return;
    }
    const job = active;
    if (!job || data.id !== job.id) return;

    const tokens = stream.finish(job, data);
    if (!tokens || (!tokens.length && supportsStreaming(job.input.language))) {
      fail();
      return;
    }
    clearTimeout(timeout);
    active = null;
    try {
      job.receive?.(tokens);
    } finally {
      void dispatch();
    }
  }

  function fail() {
    const failed = [active, ...pending.values()];
    pending.clear();
    release();
    for (const job of failed) {
      job?.receive?.([]);
    }
  }
  function release() {
    clearTimeout(timeout);
    clearTimeout(idle);
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
    }
    stream.reset();
    worker = null;
    active = null;
  }
}

const incrementalLanguages = new Set([
  "typescript",
  "ts",
  "python",
  "py",
  "json",
  "jsonc",
]);
const maxCachedLength = 1024 * 1024;
const maxSqlStreamLength = 4 * 1024;
interface Request {
  client: symbol;
  input: HighlightInput;
}
interface Previous extends Request {
  tokens: HighlightTokens;
}

export function supportsStreaming(language: string) {
  return language === "sql" || incrementalLanguages.has(language);
}

export function streamingSource(content: string, language: string): string {
  if (language === "sql") {
    // Reparse bounded SQL prefixes so quotes and comments keep
    // their context. Prepaint a statement ending just before the closing fence.
    if (content.length > maxSqlStreamLength) return "";
    const end = Math.max(content.lastIndexOf("\n"), content.lastIndexOf(";"));
    return content.slice(0, end + 1);
  }
  if (!incrementalLanguages.has(language) || content.length > maxCachedLength) {
    return "";
  }
  return content.slice(0, content.lastIndexOf("\n") + 1);
}

// Only the last completed request can supply rows, and only to the same mounted block.
function createHighlightStream() {
  let previous: Previous | undefined;
  let start = 0;
  let keep = 0;
  function prepare({ client, input }: Request) {
    if (
      !previous ||
      previous.client !== client ||
      !isAppend(previous.input, input)
    ) {
      reset();
      return input.content;
    }
    const prior = previous.input;
    while (start < prior.content.length) {
      const end = prior.content.indexOf("\n", start);
      if (
        end < 0 ||
        !isBoundary(prior.content.slice(start, end), prior.language)
      ) {
        break;
      }
      start = end + 1;
      keep++;
    }
    if (input.content.startsWith("#!", start)) {
      reset();
    }
    return input.content.slice(start);
  }
  function finish({ client, input }: Request, packet: unknown) {
    const suffix = decodeRuns(packet, input.content.slice(start));
    if (start && suffix) {
      if (!suffix.length) return;
      for (const line of suffix) {
        for (const token of line) token.offset += start;
      }
    }
    if (!suffix) {
      return;
    }
    const tokens =
      previous && keep ? previous.tokens.slice(0, keep).concat(suffix) : suffix;
    if (
      tokens.length > 0 &&
      incrementalLanguages.has(input.language) &&
      input.content.length <= maxCachedLength
    ) {
      previous = { client, input, tokens };
    } else {
      reset();
    }
    return tokens;
  }
  function reset() {
    previous = undefined;
    start = 0;
    keep = 0;
  }
  return { prepare, finish, reset };
}
function isAppend(prev: HighlightInput, next: HighlightInput) {
  return (
    prev.theme === next.theme &&
    prev.language === next.language &&
    next.content.length > prev.content.length &&
    next.content.startsWith(prev.content)
  );
}

// A conservative checkpoint. Stop before templates, escapes, block comments,
// ambiguous JSX, or an unclosed quote. Reparse the entire suffix from there.
const quoted = /"[^"\\]*"|'[^'\\]*'/g;
const slashComment = /\/\/.*$/;
const hashComment = /#.*$/;
const unsafe = /["'\\/\x60<]/;
const tripleQuote = /"""|'''/;
const trailingDot = /\.\s*$/;
const statementEnd = /[;{}]\s*$/;
const jsonEnd = /[,{}[\]]\s*$/;
function isBoundary(text: string, language: string) {
  const python = language === "python" || language === "py";
  if (python && tripleQuote.test(text)) {
    return false;
  }
  const line = text
    .replace(quoted, "S")
    .replace(python ? hashComment : slashComment, "");
  if (unsafe.test(line)) {
    return false;
  }
  if (python) {
    return !trailingDot.test(line);
  }
  return language === "json" || language === "jsonc"
    ? jsonEnd.test(line)
    : statementEnd.test(line);
}
