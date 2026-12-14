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
  if (!id || content.length > 32768 || content.length < 32) {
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
  const visit = rowsFor(id);
  const html = repeatPlan(content, id, theme, visit, plan)
    ? render(content, tags.html, plan.subarray(1, plan[0] + 1))
    : renderRows(content, theme, visit, plan);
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

// Generated sources often repeat independent paragraphs with numbered
// identifiers and literals. Keep offsets local to this call. Only reuse a
// layout when decimal digits change in place and the lexer restarts cleanly.
function repeatPlan(source, id, theme, visit, plan) {
  if (source.length < 1024 || source.includes('\r') || !source.includes('\n\n')) return false;
  if (!direct.has(id) || id === 'json') return false;
  const blocks = source.split('\n\n');
  if (blocks.length < 4 || blocks.length > 512) return false;
  const layouts = new Map();
  const order = [];
  let scriptShape;
  for (const block of blocks) {
    // Rust primitive names (i32, f64, ...) depend on the actual digits.
    const key = id === 'rust'
      ? block.replace(/[iuf]\d+|\d/g, s => s.length === 1 ? '0' : s)
      : block.replace(/\d/g, '0');
    let layout = layouts.get(key);
    if (!layout) {
      if (layouts.size >= Math.min(16, blocks.length / 3) || !independent(block, id)) return false;
      // JS uses a document-wide TypeScript heuristic. Do not split
      // statements with different syntax into separate detection scopes.
      if (id === 'javascript') {
        const shape = key.replace(/0+/g, '0');
        if (scriptShape && scriptShape !== shape) return false;
        scriptShape = shape;
      }
      layout = { block };
      layouts.set(key, layout);
    }
    order.push(layout);
  }
  let n = 0;
  let base = 0;
  for (const layout of order) {
    if (!layout.words) {
      layout.words = new Uint32Array(layout.block.length + 1);
      renderRows(layout.block, theme, visit, layout.words);
    }
    if (base) {
      plan[++n] = 0;
      plan[++n] = 0;
      base += 2;
    }
    const words = layout.words;
    for (let i = 1; i <= words[0]; i++) {
      plan[++n] = words[i] && words[i] + base * 256;
    }
    base += layout.block.length;
  }
  plan[0] = n;
  return true;
}

function independent(block, id) {
  if (!block || block.length > 4096 || /[\\\x60]/.test(block)) return false;
  switch (id) {
    case 'javascript':
    case 'typescript': {
      if (!/^(?:\s*[A-Za-z_$]|\s*\/\/)/.test(block) || !/[};]$/.test(block) || /['"#]/.test(block)) return false;
      const code = block.replace(/^ *\/\/[^\n]*\n/gm, '\n');
      if (/[^\x09\x0a\x20-\x7e]|\/|\$/.test(code)) return false;
      // Exclude JSX and ambiguous '<' lookahead. Allow closed type lists
      // following an unambiguous name, and comparisons ending at a delimiter.
      const plain = code.replace(/\b(?:[A-Z]\w*|[a-z_$]\w*\d)<[\w ,:{}]+>|<\s+[\w .]+[);}]/g, '');
      return !plain.includes('<');
    }
    case 'rust':
      return /[};]$/.test(block) && !/['"\/]/.test(block.replace(/\/\/[^\n]*\n/g, '\n'));
    case 'sql':
      return block.endsWith(';') && !/['"/-]/.test(block.replace(/--[^\n]*\n|'[^'\n]*'|"[^"\n]*"/g, ''));
    case 'python': {
      const code = block.replace(/^ *"{3}[^"\n]*"{3} *$/gm, '');
      return !/['"]{3}|\.\s*$/.test(code) && !/[#'"]/.test(code.replace(/'[^'\n]*'|"[^"\n]*"/g, ''));
    }
    case 'html':
      return !/<(?:script|style|title)\b/i.test(block) &&
        !block.replace(/<!--.*?-->|<\/?[a-zA-Z][\w:.-]*(?:\s+[\w:.-]+(?:="[^"]*")?)*\s*\/?>/g, '').includes('<');
    case 'css': {
      if (block.includes('/*/')) return false;
      const code = block.replace(/\/\*[\s\S]*?\*\/|'[^'\n]*'|"[^"\n]*"/g, '');
      if (/['"\/]/.test(code) || !code.endsWith('}')) return false;
      // Declaration lookahead may otherwise reach a following rule.
      const stack = [];
      for (const c of code) {
        if (c === '(' || c === '[' || c === '{') stack.push(c);
        if (c === ')' && stack.pop() !== '(' || c === ']' && stack.pop() !== '[' ||
            c === '}' && stack.pop() !== '{') return false;
      }
      return !stack.length;
    }
    default: return false;
  }
}
