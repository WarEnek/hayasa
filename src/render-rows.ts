import { dark, light } from './html-tags.js';
import { paintKey, type RowSource } from './rows.js';
import type { HighlightInput } from './packet.js';

export function renderRows(content: string, theme: HighlightInput['theme'], visit?: RowSource): string {
  const escape = special.test(content);
  const tags = theme === 'dark' ? dark : light;
  let html = '<pre><code>';
  let first = true;
  if (!visit) return html + escapeText(content.replaceAll('\r\n', '\n')) + '</code></pre>';

  visit(content, parts => {
    if (!first) html += '\n';
    first = false;
    let previous = -1;
    for (const part of parts) {
      if (!part.value) continue;
      const tag = tags.index[paintKey(part)];
      if (tag !== previous) {
        if (previous >= 0) html += '</span>';
        html += tags.html[tag];
        previous = tag;
      }
      html += escape ? escapeText(part.value) : part.value;
    }
    if (previous >= 0) html += '</span>';
  });
  return html + '</code></pre>';
}

const special = /[&<>]/;
function escapeText(text: string) {
  if (text.length === 1) {
    if (text === '<') return '&lt;';
    if (text === '>') return '&gt;';
    if (text === '&') return '&amp;';
    return text;
  }
  return special.test(text) ? text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') : text;
}
