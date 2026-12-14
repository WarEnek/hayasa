import { decodeRuns, type HighlightToken, validPacket } from './decode.js';
import { codeLanguage } from './language-catalog.js';
import { isRequest, limits, withinLimits } from './limits.js';
import type { HighlightInput, HighlightPacket } from './packet.js';

export { limits } from './limits.js';

type Plain = { status: 'plain'; reason: 'limit' | 'unsupported' | 'aborted' | 'invalid' | 'timeout' | 'worker' };
export type WorkerResult = Plain | { status: 'highlighted'; tokens: HighlightToken[][] };
export type PacketResult = Plain | { status: 'highlighted'; packet: HighlightPacket };

export async function highlightInWorker(
  createWorker: () => Worker,
  input: HighlightInput,
  signal?: AbortSignal,
): Promise<WorkerResult> {
  const result = await runWorker(createWorker, input, signal);
  if (result.status === 'plain') return result;
  const tokens = decodeRuns(result.data, result.source);
  return tokens?.length ? { status: 'highlighted', tokens } : { status: 'plain', reason: 'invalid' };
}

export async function tokenizeInWorker(
  createWorker: () => Worker,
  input: HighlightInput,
  signal?: AbortSignal,
): Promise<PacketResult> {
  return requestPacket(createWorker, input, signal);
}

export async function requestPacket(
  createWorker: () => Worker, input: HighlightInput, signal?: AbortSignal, lifetime: 'once' | 'session' = 'once',
): Promise<PacketResult> {
  const result = await runWorker(createWorker, input, signal, lifetime);
  if (result.status === 'plain') return result;
  const { data, source } = result;
  return validPacket(data, source) && data.runs.length
    ? { status: 'highlighted', packet: data }
    : { status: 'plain', reason: 'invalid' };
}

type Reply = Plain | { status: 'received'; data: unknown; source: string };

// The factory must create a dedicated worker. A timeout has to terminate the
// executing thread, since a synchronous lexer cannot service cancellation.
async function runWorker(
  createWorker: () => Worker,
  input: HighlightInput,
  signal?: AbortSignal,
  lifetime: 'once' | 'session' = 'once',
): Promise<Reply> {
  if (signal?.aborted) return { status: 'plain', reason: 'aborted' };
  if (!isRequest(input)) return { status: 'plain', reason: 'invalid' };
  const { content, language, theme } = input;
  if (!codeLanguage(language)) return { status: 'plain', reason: 'unsupported' };
  if (!withinLimits(content)) return { status: 'plain', reason: 'limit' };

  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let abort: (() => void) | undefined;
  try {
    const active = createWorker();
    worker = active;
    return await new Promise<Reply>((resolve) => {
      abort = () => resolve({ status: 'plain', reason: 'aborted' });
      signal?.addEventListener('abort', abort, { once: true });
      if (signal?.aborted) return abort();
      timer = setTimeout(() => resolve({ status: 'plain', reason: 'timeout' }), limits.timeoutMs);
      const fail = () => resolve({ status: 'plain', reason: 'worker' });
      active.onerror = fail;
      active.onmessageerror = fail;
      active.onmessage = (event: MessageEvent<unknown>) => {
        resolve({ status: 'received', data: event.data, source: content });
      };
      active.postMessage({ content, language, theme });
    });
  } catch {
    return { status: 'plain', reason: 'worker' };
  } finally {
    if (abort) signal?.removeEventListener('abort', abort);
    clearTimeout(timer);
    if (worker && lifetime === 'session') {
      worker.onmessage = worker.onmessageerror = worker.onerror = null;
    } else worker?.terminate();
  }
}
