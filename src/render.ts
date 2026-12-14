import { rowsFor } from './highlight.js';
import type { HighlightInput } from './packet.js';
import { renderRows } from './render-rows.js';

/** Render trusted-size input. Use the guarded worker for unbounded user input. */
export function renderHtml({ content, language, theme }: HighlightInput): string {
  return renderRows(content, theme, rowsFor(language));
}
