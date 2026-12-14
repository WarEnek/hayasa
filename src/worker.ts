import { createIncrementalHighlighter } from './incremental.js';
import { isRequest, withinLimits } from './limits.js';

// Dedicated module worker only. Importing this entry in a page must not
// install a window message listener.
if (typeof document === 'undefined' && typeof self !== 'undefined' && 'importScripts' in self) {
  let previous: { language: string; theme: string; highlighter: ReturnType<typeof createIncrementalHighlighter> } | undefined;
  self.addEventListener('message', (event: MessageEvent<unknown>) => {
    const input = event.data;
    if (!isRequest(input) || !withinLimits(input.content)) {
      self.postMessage(null);
      return;
    }
    const { language, theme } = input;
    if (!previous || previous.language !== language || previous.theme !== theme) {
      previous = { language, theme, highlighter: createIncrementalHighlighter(language, theme) };
    }
    const packet = previous.highlighter.update(input.content);
    self.postMessage(packet, { transfer: [packet.runs.buffer] });
  });
}
