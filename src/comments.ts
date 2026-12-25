import type { ParseOptions } from '../lib/core.js';

interface Delimiters {
  line: string[];
  blocks: [string, string][];
}
const cStyle: [string, string] = ['/*', '*/'];
const mlStyle: [string, string] = ['(*', '*)'];
const overrides: Record<string, Delimiters> = {
  editorconfig: { line: ['#', ';'], blocks: [] },
  nsis: { line: ['#', ';'], blocks: [cStyle] },
  iecst: { line: ['//'], blocks: [mlStyle] },
  peoplecode: { line: [], blocks: [cStyle, ['<*', '*>']] },
  plantuml: { line: ["'"], blocks: [["/'", "'/"]] },
  xquery: { line: [], blocks: [['(:', ':)']] },
  lilypond: { line: ['%'], blocks: [['%{', '%}']] },
  cooklang: { line: ['--'], blocks: [['[-', '-]']] },
  maxscript: { line: ['--'], blocks: [cStyle] },
  vcl: { line: ['#', '//'], blocks: [cStyle] },
  thrift: { line: ['#', '//'], blocks: [cStyle] },
  'common-lisp': { line: [';'], blocks: [['#|', '|#']] },
  scheme: { line: [';'], blocks: [['#|', '|#']] },

  d: { line: ['//'], blocks: [cStyle, ['/+', '+/']] },
  mipsasm: { line: ['#', ';'], blocks: [cStyle] },
  riscv: { line: ['#'], blocks: [cStyle] },
  narrat: { line: ['//', '#'], blocks: [cStyle] },
  pascal: { line: ['//'], blocks: [['{', '}'], mlStyle] },
  ini: { line: [';', '#'], blocks: [] },
  systemd: { line: [';', '#'], blocks: [] },
  lean: { line: ['--'], blocks: [['/-', '-/']] },
  dax: { line: ['--', '//'], blocks: [cStyle] },
  hjson: { line: ['#', '//'], blocks: [cStyle] },
  jsonnet: { line: ['#', '//'], blocks: [cStyle] },
  http: { line: ['#'], blocks: [] },
  fsharp: { line: ['//'], blocks: [mlStyle] },
  ocaml: { line: [], blocks: [mlStyle] },
  applescript: { line: ['--', '#'], blocks: [mlStyle] },
  nim: { line: ['#'], blocks: [['#[', ']#']] },
  plsql: { line: ['--'], blocks: [cStyle] },
  sdbl: { line: ['//'], blocks: [] },
  sas: { line: [], blocks: [cStyle] },
};

const fixedFormComment = /^[cC*!]$/;

export function commentRules(id: string, marker: string): ParseOptions {
  if (id === 'smalltalk') {
    return { onCommentStart: (c) => c === '"', onCommentEnd: (_, c) => c === '"' };
  }
  if (id === 'common-lisp' || id === 'scheme' || id === 'd' || id === 'nim') {
    return nestedComments(id, marker);
  }
  if (id === 'raku') {
    return rakuComments();
  }
  if (id === 'perl') {
    return podComments();
  }
  const { line, blocks } = delimiters(id, marker);
  if (id === 'wasm') {
    return watComments();
  }
  if (id === 'viml') {
    return vimComments();
  }
  // Most tokens cannot open a comment. Filter them before checking
  // column positions and multi-character delimiters.
  const initials = '*/:cC!' + line.join('') + blocks.flat().join('');
  return {
    commentEnds: ['\n', ...blocks.map(pair => pair[1])],
    onCommentStart: (current, next, index, text) => {
      if (!initials.includes(current)) return 0;
      if (columnComment(id, current, next, index, text)) {
        return 1;
      }
      for (let i = 0; i < blocks.length; i++) {
        const open = blocks[i][0];
        if (current === open[0] && text.startsWith(open, index)) {
          return i + 2;
        }
      }
      for (const separator of line) {
        if (current === separator[0] && text.startsWith(separator, index)) {
          return 1;
        }
      }
      return 0;
    },
  };
}

function nestedComments(id: string, marker: string): ParseOptions {
  const { blocks } = delimiters(id, marker);
  const [open, close] = blocks.at(-1) ?? cStyle;
  let depth = 0;
  let lastDelimiter = 0;
  return {
    onCommentStart: (c, _, i, text) => {
      depth = 0;
      if (c === open[0] && text.startsWith(open, i)) {
        depth = 1;
        lastDelimiter = i + 1;
        return 2;
      }
      if (id === 'd' && c === '/' && text.startsWith('/*', i)) {
        return 3;
      }
      return c === marker[0] && text.startsWith(marker, i) ? 1 : 0;
    },
    onCommentEnd: (_, c, i, text, start) => {
      if (!depth) {
        return flatCommentEnd(id, text, start, i);
      }
      if (i <= lastDelimiter + 1) {
        return 0;
      }
      if (c === open[1] && text.endsWith(open, i + 1)) {
        depth++;
      } else if (c === close[1] && text.endsWith(close, i + 1)) {
        depth--;
      } else {
        return 0;
      }
      lastDelimiter = i;
      return depth === 0 ? 2 : 0;
    },
  };
}
function flatCommentEnd(id: string, text: string, start: number, index: number) {
  if (id === 'd' && text.startsWith('/*', start)) {
    return index >= start + 3 && text.endsWith('*/', index + 1) ? 3 : 0;
  }
  return text[index] === '\n' ? 1 : 0;
}
function delimiters(id: string, marker: string): Delimiters {
  if (Object.hasOwn(overrides, id)) {
    return overrides[id];
  }
  if (marker === '(*') {
    return { line: [], blocks: [mlStyle] };
  }
  if (marker === '--') {
    return { line: [marker], blocks: [['{-', '-}']] };
  }
  return { line: [marker], blocks: marker === '//' || marker === '%' ? [cStyle] : [] };
}

function columnComment(id: string, current: string, next: string, index: number, text: string) {
  if (id === 'cobol' && (current === '*' || current === '/') && index >= 6) {
    return index === 6 || text[index - 7] === '\n';
  }
  if (index !== 0 && text[index - 1] !== '\n') {
    return false;
  }
  if (id === 'fortran-fixed-form') {
    return fixedFormComment.test(current);
  }
  if (id === 'bat') {
    return current === ':' && next === ':';
  }
  return current === '*' && (id === 'abap' || id === 'stata');
}

function watComments(): ParseOptions {
  let depth = 0;
  return {
    onCommentStart: (current, next) => {
      depth = 0;
      if (current === ';' && next === ';') {
        return 1;
      }
      return current === '(' && next === ';' ? 2 : 0;
    },
    onCommentEnd: (prev, current, _index, code, start) => {
      if (code[start] === ';') {
        return current === '\n' ? 1 : 0;
      }
      if (prev === '(' && current === ';') {
        depth++;
      }
      if (prev === ';' && current === ')') {
        depth--;
      }
      return depth === 0 ? 2 : 0;
    },
  };
}

// In legacy Vim script a double quote starts a comment at a command boundary,
// but is a string delimiter after an assignment or expression command.
const vimExpression = /(?:[=(:,[.+]|^\s*:?\s*(?:echo(?:msg|err)?|execute|return|call|throw|if|elseif|while))\s*$/i;
function vimComments(): ParseOptions {
  return {
    onCommentStart: (current, _next, index, text) => {
      if (current !== '"') {
        return 0;
      }
      const start = Math.max(index - 100, text.lastIndexOf('\n', index - 1) + 1);
      return vimExpression.test(text.slice(start, index)) ? 0 : 1;
    },
    onCommentEnd: (_, current) => (current === '\n' ? 1 : 0),
  };
}

const podDirective = /=[a-zA-Z]/y;
function podComments(): ParseOptions {
  return {
    onCommentStart: (current, _next, index, code) => {
      if (current === '#') {
        return 1;
      }
      if (current !== '=' || (index > 0 && code[index - 1] !== '\n')) {
        return 0;
      }
      podDirective.lastIndex = index;
      return podDirective.test(code) ? 2 : 0;
    },
    onCommentEnd: (_prev, current, index, text, start) => {
      if (text[start] === '#') {
        return current === '\n' ? 1 : 0;
      }
      return current === 't' && text.endsWith('\n=cut', index + 1) ? 2 : 0;
    },
  };
}

function rakuComments(): ParseOptions {
  return {
    onCommentStart: (current, _, index, text) => {
      if (current === '#') {
        return 1;
      }
      if (current === '=' && (index === 0 || text[index - 1] === '\n') && text.startsWith('=begin ', index)) {
        return 2;
      }
      return 0;
    },
    onCommentEnd: (_, current, index, text, start) => {
      if (current !== '\n') {
        return 0;
      }
      if (text[start] === '#') {
        return 1;
      }
      const lineStart = text.lastIndexOf('\n', index - 1) + 1;
      return text.startsWith('=end ', lineStart) ? 2 : 0;
    },
  };
}
