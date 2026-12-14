import { requestPacket, type PacketResult } from './worker-request.js';
import { isRequest, withinLimits } from './limits.js';
import { codeLanguage } from './language-catalog.js';
import type { HighlightInput } from './packet.js';

interface JobOptions {
  key?: string;
  priority?: number;
  signal?: AbortSignal;
}

interface Job {
  input: HighlightInput;
  key?: string;
  priority: number;
  controller: AbortController;
  cancel: () => void;
  finish: (result: PacketResult) => void;
}

const aborted: PacketResult = Object.freeze({ status: 'plain', reason: 'aborted' });

export function createWorkerSession(createWorker: () => Worker, { idleMs = 15000, maxQueue = 32 } = {}) {
  if (!Number.isInteger(idleMs) || idleMs < 0 || idleMs > 2147483647 ||
      !Number.isSafeInteger(maxQueue) || maxQueue < 0) throw new RangeError('Invalid worker limits');
  let worker: Worker | undefined;
  let active: Job | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  const queue: Job[] = [];

  async function tokenize(input: HighlightInput, { key, priority = 0, signal }: JobOptions = {}): Promise<PacketResult> {
    if (closed || signal?.aborted) return aborted;
    if (!isRequest(input) || !Number.isFinite(priority)) return { status: 'plain', reason: 'invalid' };
    if (key !== undefined) {
      queue.find(job => job.key === key)?.cancel();
      if (active?.key === key) active.cancel();
    }
    if (!codeLanguage(input.language)) return { status: 'plain', reason: 'unsupported' };
    if (!withinLimits(input.content) || (active && queue.length >= maxQueue)) {
      return { status: 'plain', reason: 'limit' };
    }
    clearTimeout(timer);
    return new Promise(resolve => {
      const job: Job = {
        input: { content: input.content, language: input.language, theme: input.theme },
        key, priority, controller: new AbortController(),
        cancel() {
          if (active === job) job.controller.abort();
          else {
            const index = queue.indexOf(job);
            if (index >= 0) queue.splice(index, 1);
            job.finish(aborted);
          }
        },
        finish(result) {
          signal?.removeEventListener('abort', job.cancel);
          resolve(result);
        },
      };
      signal?.addEventListener('abort', job.cancel, { once: true });
      const index = queue.findIndex(other => other.priority < priority);
      queue.splice(index < 0 ? queue.length : index, 0, job);
      if (!active) void drain();
    });
  }

  async function drain() {
    for (let job = queue.shift(); job; job = queue.shift()) {
      active = job;
      const signal = job.controller.signal;
      const result = await requestPacket(() => worker ??= createWorker(), job.input, signal, 'session');
      if (signal.aborted || result.status !== 'highlighted') stop();
      job.finish(signal.aborted ? aborted : result);
      active = undefined;
    }
    if (worker) timer = setTimeout(stop, idleMs);
  }

  function stop() {
    worker?.terminate();
    worker = undefined;
  }

  function dispose() {
    closed = true;
    clearTimeout(timer);
    active?.cancel();
    for (const job of queue.splice(0)) job.finish(aborted);
    stop();
  }

  return { tokenize, dispose };
}
