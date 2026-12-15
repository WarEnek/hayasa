import { renderHtml } from '../dist/eight.js';

self.onmessage = async ({ data }) => {
  const { seq, full, content, language, theme } = data;
  const render = full ? (await import('./catalog.js')).renderHtml : renderHtml;
  const start = performance.now();
  const html = render({ content, language, theme });
  postMessage({ seq, html, ms: performance.now() - start });
};
