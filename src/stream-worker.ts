import { tokenizeCode } from './code-highlight-tokenizer.js';
import { isRequest } from './limits.js';

// Keep this protocol separate from the size-limited guard worker.
if (typeof document === 'undefined' && typeof self !== 'undefined' && 'importScripts' in self) {
  self.addEventListener('message', (event: MessageEvent<unknown>) => {
    const data = event.data;
    if (!isRequest(data) || !('id' in data) || typeof data.id !== 'number' ||
        !Number.isSafeInteger(data.id) || data.id < 0) {
      self.postMessage(null);
      return;
    }
    const packet = tokenizeCode(data);
    self.postMessage({ id: data.id, ...packet }, { transfer: [packet.runs.buffer] });
  });
}
