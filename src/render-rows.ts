import { dark, light } from './html-tags.js';
import { paintKey, type RowSource } from './rows.js';
import type { HighlightInput } from './packet.js';

export function renderRows(content: string, theme: HighlightInput['theme'], visit?: RowSource, plan?: Uint32Array): string {
  const escape = special.test(content);
  const tags = theme === 'dark' ? dark : light;
  let html = '<pre><code>';
  let first = true;
  let cursor = 0;
  let n = 0;
  if (!visit) return html + escapeText(content.replaceAll('\r\n', '\n')) + '</code></pre>';

  visit(content, parts => {
    if (!first) {
      html += '\n';
      if (plan) {
        plan[++n] = 0;
        cursor += content[cursor] === '\r' && content[cursor + 1] === '\n' ? 2 : 1;
      }
    }
    first = false;
    let previous = -1;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part.value) continue;
      const tag = tags.index[paintKey(part)];
      const text = escape ? escapeText(part.value) : part.value;
      if (tag !== previous) {
        if (previous >= 0) html += '</span>';
        html += tags.html[tag];
        previous = tag;
        if (plan) n++;
      }
      html += text;
      if (plan) {
        cursor += part.value.length;
        plan[n] = cursor * 256 + tag;
      }
    }
    if (previous >= 0) html += '</span>';
  });
  if (plan) plan[0] = n;
  return html + '</code></pre>';
}

const special = /[&<>]/;
export function escapeText(text: string) {
  if (text.length === 1) {
    if (text === '<') return '&lt;';
    if (text === '>') return '&gt;';
    if (text === '&') return '&amp;';
    return text;
  }
  return special.test(text) ? text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') : text;
}
