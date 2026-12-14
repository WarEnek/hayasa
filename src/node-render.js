import { createHash } from 'node:crypto';
import { codeLanguage } from './language-catalog.js';
import { createRequire } from 'node:module';
import { javascriptRows, typescriptRows } from './direct-script.js';
import { cssRows, htmlRows, jsonRows, pythonRows, rustRows, sqlRows } from './direct.js';
import { dark, light } from './html-tags.js';
import { escapeText, renderRows } from './render-rows.js';

const direct = new Map([
  ['javascript', javascriptRows], ['typescript', typescriptRows], ['css', cssRows],
  ['html', htmlRows], ['json', jsonRows], ['python', pythonRows], ['rust', rustRows], ['sql', sqlRows],
]);
const require = createRequire(import.meta.url);
function rowsFor(id) {
  if (id) return direct.get(id) ?? require('./highlight.js').rowsFor(id);
}

// Bound the server's working set. Retain only digests and numeric ranges.
// Input and rendered strings never become part of the cache.
const plans = new Map();
const maxBytes = 128 * 1024;
let bytes = 0;

export function renderHtml({ content, language, theme }) {
  const id = codeLanguage(language);
  if (!id || content.length > 32768 || content.length < 64) {
    return renderRows(content, theme, rowsFor(id));
  }
  // UTF-8 would collapse distinct lone surrogates into the same digest.
  const digest = createHash('sha256').update(content, 'utf16le').digest('base64');
  const tags = theme === 'dark' ? dark : light;
  const key = id + (theme === 'dark' ? ':' : '/') + digest;
  const known = plans.get(key);
  if (known) return render(content, tags.html, known);

  // Word zero stores the count. The remaining words encode line breaks (0)
  // or an exclusive UTF-16 offset and the palette index in the low byte.
  const plan = new Uint32Array(content.length + 1);
  const html = renderRows(content, theme, rowsFor(id), plan);
  const ranges = plan.slice(1, plan[0] + 1);
  while (plans.size >= 32 || bytes + ranges.byteLength > maxBytes) {
    const oldest = plans.keys().next().value;
    bytes -= plans.get(oldest).byteLength;
    plans.delete(oldest);
  }
  plans.set(key, ranges);
  bytes += ranges.byteLength;
  return html;
}

function render(content, tags, ranges) {
  let html = '<pre><code>';
  let start = 0;
  const escape = /[&<>]/.test(content);
  for (let i = 0; i < ranges.length; i++) {
    const word = ranges[i];
    if (!word) {
      html += '\n';
      start += content[start] === '\r' && content[start + 1] === '\n' ? 2 : 1;
      continue;
    }
    const end = word >>> 8;
    const text = content.slice(start, end);
    html += tags[word & 255] + (escape ? escapeText(text) : text) + '</span>';
    start = end;
  }
  return html + '</code></pre>';
}
