import { decodeRuns, type HighlightToken } from './decode.js';
import { codeLanguage } from './language-catalog.js';
import { isRequest, limits, withinLimits } from './limits.js';
import type { HighlightInput } from './packet.js';

export { limits } from './limits.js';

export type WorkerResult =
  | { status: 'highlighted'; tokens: HighlightToken[][] }
  | { status: 'plain'; reason: 'limit' | 'unsupported' | 'aborted' | 'invalid' | 'timeout' | 'worker' };

// The factory must create a dedicated worker. A timeout has to terminate the
// executing thread, since a synchronous lexer cannot service cancellation.
export async function highlightInWorker(
  createWorker: () => Worker,
  input: HighlightInput,
  signal?: AbortSignal,
): Promise<WorkerResult> {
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
    return await new Promise<WorkerResult>((resolve) => {
      abort = () => resolve({ status: 'plain', reason: 'aborted' });
      signal?.addEventListener('abort', abort, { once: true });
      if (signal?.aborted) return abort();
      timer = setTimeout(() => resolve({ status: 'plain', reason: 'timeout' }), limits.timeoutMs);
      const fail = () => resolve({ status: 'plain', reason: 'worker' });
      active.onerror = fail;
      active.onmessageerror = fail;
      active.onmessage = (event: MessageEvent<unknown>) => {
        const tokens = decodeRuns(event.data, content);
        resolve(tokens?.length ? { status: 'highlighted', tokens } : { status: 'plain', reason: 'invalid' });
      };
      active.postMessage({ content, language, theme });
    });
  } catch {
    return { status: 'plain', reason: 'worker' };
  } finally {
    if (abort) signal?.removeEventListener('abort', abort);
    clearTimeout(timer);
    worker?.terminate();
  }
}
