import { paintKey, syntaxPaint } from './engine.js';
import { rowsFor } from './highlight.js';
import type { HighlightInput } from './packet.js';
import type { Part } from './parts.js';

// Only internally defined paint keys enter these tables. No source text is retained.
interface Tag {
  html: string;
  className?: string;
}
const light: Partial<Record<Part['type'], Tag>> = Object.create(null);
const dark: Partial<Record<Part['type'], Tag>> = Object.create(null);

/** Render trusted-size input. Use the guarded worker for unbounded user input. */
export function renderHtml({ content, language, theme }: HighlightInput): string {
  const visit = rowsFor(language);
  const escape = special.test(content);
  const tags = theme === 'dark' ? dark : light;
  let html = '<pre><code>';
  let first = true;
  if (!visit) return html + escapeText(content.replaceAll('\r\n', '\n')) + '</code></pre>';

  visit(content, parts => {
    if (!first) html += '\n';
    first = false;
    let previous: Tag | undefined;
    for (const part of parts) {
      if (!part.value) continue;
      const key = paintKey(part);
      const tag = tags[key] ??= openTag(key, theme);
      if (tag.html !== previous?.html || tag.className !== previous.className) {
        if (previous) html += '</span>';
        html += tag.html;
        previous = tag;
      }
      html += escape ? escapeText(part.value) : part.value;
    }
    if (previous) html += '</span>';
  });
  return html + '</code></pre>';
}

function openTag(key: Part['type'], theme: HighlightInput['theme']) {
  const { color, fontStyle = 0, className } = syntaxPaint(key, theme);
  let css = 'color:' + color;
  if (fontStyle & 1) css += ';font-style:italic';
  if (fontStyle & 2) css += ';font-weight:bold';
  if (fontStyle & 4) css += ';text-decoration:underline';
  return { html: '<span style="' + css + '">', className };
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
