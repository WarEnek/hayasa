import { renderHtml } from '../dist/eight.js';

self.onmessage = async ({ data }) => {
  const { seq, full, content, language, theme, tokens } = data;
  const catalog = full || tokens ? await import('./catalog.js?v=2') : null;
  const render = full ? catalog.renderHtml : renderHtml;
  const start = performance.now();
  const html = render({ content, language, theme });
  const ms = performance.now() - start;
  const rows = tokens ? catalog.highlightSyntax(content, language).tokens : null;
  const integration =
    data.integration && renderHtml({ content: data.integration, language: 'javascript', theme: 'dark' });
  postMessage({ seq, html, ms, rows, integration });
};
