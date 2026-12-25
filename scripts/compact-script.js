// This scanner is bundled only for the opt-in browser profile. Tokens
// always own contiguous source slices. No external grammars or styles.
import { Keywords_Js as js, Keywords_Ts as ts } from '../dist/fixed-script.js';
import { keywords as python } from '../lib/lang/python.js';
import { keywords as rust } from '../lib/lang/rust.js';
import { keywords as sql, typeKeywords } from '../lib/lang/sql.js';

const spaces = /[^\S\r\n]+|\r?\n/;
const comments = /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)/;
const quoted = /"(?:[^"\\]|\\[\s\S])*(?:"|\\?$)|'(?:[^'\\]|\\[\s\S])*(?:'|\\?$)/;
const numbers = /(?:\d[\d_]*(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?\w*/;
const names = /[$\w\u0080-\uffff]+/;
const any = /[\s\S]/;
const join = (...rules) => new RegExp(rules.map(r => r.source).join('|'), 'g');
const script = join(spaces, comments, /\x60(?:[^\x60\\]|\\[\s\S])*(?:\x60|\\?$)/, quoted, numbers, names, any);
const grammar = {
  javascript: [script, js],
  typescript: [script, new Set([...js, ...ts])],
  python: [join(spaces, /#[^\r\n]*|(?:[fFrRbBuU]{0,2})(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))/, quoted, numbers, names, any), python],
  rust: [join(spaces, comments, /'\w+(?!['\w])/, quoted, numbers, names, any), rust],
  sql: [join(spaces, /--[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|\x60[^\x60]*(?:\x60|$)|'(?:[^']|'')*(?:'|$)/, quoted, numbers, names, any), new Set([...sql, ...typeKeywords])],
  css: [join(spaces, /\/\*[\s\S]*?(?:\*\/|$)|[#.@-]?[-\w\u0080-\uffff]+/, quoted, any)],
  json: [join(spaces, comments, quoted, numbers, names, any)],
};
const tags = /<!--[\s\S]*?(?:-->|$)|<\/?!?[A-Za-z][\w:.-]*|&[#\w]+;|[^<&\r\n]+|\r?\n|[\s\S]/g;
const attrs = join(spaces, quoted, /\/?>|[^\s=/>"']+/, any);

export function scanner(language) {
  return (source, emit) => {
    let parts = [];
    function add(type, value, safe) {
      if (value.includes('\n')) {
        const lines = value.split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
          if (i) {
            emit(parts, safe);
            parts = [];
          }
          if (lines[i]) parts.push({ type, value: lines[i] });
        }
      } else parts.push({ type, value });
    }
    function code(id, text, outer) {
      const [pattern, words] = grammar[id];
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(text))) {
        const word = match[0], first = word[0], next = text[pattern.lastIndex];
        let type = 'identifier';
        // A physical newline between tokens is a safe restart. A newline
        // inside a string, comment, HTML attribute or raw body is not.
        if (word === '\n' || word === '\r\n') {
          emit(parts, outer);
          parts = [];
          continue;
        }
        if (word.startsWith('/*') || (id === 'python' ? first === '#' : id === 'sql' ? word.startsWith('--') : word.startsWith('//'))) type = 'comment';
        else if (first === '"' || first === "'" || first === '\x60' || (id === 'python' && /["']/.test(word)))
          type = id === 'json' && next === ':' ? 'key' : 'string';
        else if (id === 'css') {
          if (/^[@.]/.test(word) || next === '{' || next === ',') type = 'selector';
          else if (next === ':' && /^[-\w]/.test(word)) type = 'property';
          else if (/^#|^-?\d/.test(word)) type = 'number';
          else if (next === '(') type = 'function';
        } else if (/^\d|^\.\d|^(?:true|false|null|True|False|None)$/.test(word)) type = 'number';
        else if (words?.has(id === 'sql' ? word.toLowerCase() : word) || /^[=+*\/%!&|^~?<>-]/.test(word)) type = 'keyword';
        else if ((next === '(' || next === '!') && /^\w/.test(word)) type = 'function';
        else if (/^[A-Z]/.test(word)) type = 'typeName';
        add(type, word);
      }
    }
    if (language === 'html') {
      tags.lastIndex = 0;
      let match;
      while ((match = tags.exec(source))) {
        const word = match[0];
        if (word.startsWith('<!--')) add('comment', word);
        else if (word[0] !== '<' || word.length === 1) add(word[0] === '&' ? 'class' : 'identifier', word, true);
        else {
          add('entity', word);
          attrs.lastIndex = tags.lastIndex;
          while ((match = attrs.exec(source))) {
            const attr = match[0];
            tags.lastIndex = attrs.lastIndex;
            if (attr === '>' || attr === '/>') {
              add('entity', attr);
              if (attr === '>' && /^<(?:script|style)$/i.test(word)) {
                const script = word.toLowerCase() === '<script';
                const close = script ? /<\/script\s*>/ig : /<\/style\s*>/ig;
                close.lastIndex = tags.lastIndex;
                const end = close.exec(source)?.index ?? source.length;
                code(script ? 'javascript' : 'css', source.slice(tags.lastIndex, end), false);
                tags.lastIndex = end;
              }
              break;
            }
            add(/^["']/.test(attr) ? 'string' : /^[\s=]/.test(attr) ? 'identifier' : 'attribute', attr);
          }
        }
      }
    } else code(language, source, true);
    emit(parts);
  };
}
