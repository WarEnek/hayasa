import { tokenizeCode } from './code-highlight-tokenizer.js';
import { isRequest, withinLimits } from './limits.js';

// Dedicated module worker only. Importing this entry in a page must not
// install a window message listener.
if (typeof document === 'undefined' && typeof self !== 'undefined' && 'importScripts' in self) {
  self.addEventListener('message', (event: MessageEvent<unknown>) => {
    const input = event.data;
    if (!isRequest(input) || !withinLimits(input.content)) {
      self.postMessage(null);
      return;
    }
    const packet = tokenizeCode(input);
    self.postMessage(packet, { transfer: [packet.runs.buffer] });
  });
}
