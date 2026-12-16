import type { Part } from './parts.js';

const builtins = /^(?:cd|echo|printf|read|set|unset|shift|source|test|pwd|trap|exit|true|false|eval|exec|type|command|pushd|popd|wait|alias|jobs|kill|umask|shopt|getopts|builtin|hash|\.|:)$/;
const control = /^(?:if|then|elif|else|fi|while|until|for|do|done|case|esac|in|function|select|time|return|break|continue)$/;
const delimiter = /<<(-?)[ \t]*(?:'([^']*)'|"([^"]*)"|\\?([\w.-]+))/y;
const simple = /\$(?:[A-Za-z_]\w*|[\d?@!#$*-])/y;
// Stop before a nested expansion so the same scanner can consume its own operator and name.
const variable = /\$\{([#!]?)([A-Za-z_]\w*|\d+|[?@!#$*-])(?:\[([@*\d]+)\])?(?:(:?[-+?=]|%%?|##?|\^\^?|,,?|\/\/?)([^{}$]*)|:((?:[^{}$]|\$[\w#?@*!])*))?(\}|(?=\$))/y;
const redirect = /(\d*)([<>]&-?|<<<|>>?|<(?!<))([ \t]*)/y;
const expression = /(?:\\.|[^\s\\$"'])+/y;
const word = /(?:\\.|[^\s\\'"`$;&|<>()])+/y;
const special = /^\$[\d@*?#!$]/;
const assignment = /[A-Za-z_]\w*\+?=/y;

export function createBashScanner() {
  // A body starts on the next logical line. Several redirects can share a command.
  const bodies: { end: string; strip: boolean; literal: boolean }[] = [];
  let body = 0;
  let caseDepth = 0;
  let pattern = false;
  let loopVariable = false;
  let expectingIn = '';
  let arithmetic = 0;
  let quote = '';
  let declaration = false;
  let argument = false;
  let test = false;
  let substitution = '';
  let regex = false;
  let command = true;
  let continued = false;
  const outer: [
    command: boolean, quote: string, declaration: boolean,
    argument: boolean, test: boolean, substitution: string, regex: boolean,
  ][] = [];
  // Substitutions run a command even inside a quoted assignment or array.
  function enter(kind: 'process' | '=' | '(' | '$(' | '`') {
    outer.push([command, quote, declaration, argument, test, substitution, regex]);
    quote = '';
    substitution = kind;
    regex = false;
    test = (test || arithmetic > 0) && kind === '(';
    declaration = argument = false;
    command = kind !== '=' && !test;
  }
  return (line: string): Part[] => {
    const parts: Part[] = [];
    let i = 0;
    function add(type: Part['type'], value: string | undefined) {
      if (value) parts.push({ type, value });
    }
    // Scan non-empty matches without allocating a split array for every glob or slice.
    function split(
      value: string,
      pattern: RegExp,
      base: Part['type'],
      accent: Part['type'] | ((token: string) => Part['type']) = 'operator',
    ) {
      let start = 0;
      let hit;
      while ((hit = pattern.exec(value)) && pattern.lastIndex > start) {
        if (hit.index > start) add(base, value.slice(start, hit.index));
        const token = hit[0];
        add(typeof accent === 'function' ? accent(token) : accent, token);
        start = pattern.lastIndex;
      }
      if (start < value.length) add(base, value.slice(start));
    }
    function match(pattern: RegExp) {
      pattern.lastIndex = i;
      return pattern.exec(line);
    }
    const here = !continued && bodies[body];
    if (here) {
      const end = (here.strip ? line.replace(/^\t+/, '') : line) === here.end;
      if (end) body++;
      if (end || here.literal) return [{ type: 'string', value: line }];
    }
    if (!continued && !quote && !test) {
      command = substitution !== '=';
      argument = declaration = false;
    }
    continued = false;
    while (i < line.length) {
      const c = line[i];
      if (c === '$' && (!quote || quote === '"')) {
        if (!here && line[i + 1] === '(') {
          if (line[i + 2] === '(') arithmetic++;
          add(quote || substitution === 'process' ? 'string' : 'sign', '$(');
          enter('$(');
          i += 2;
          continue;
        }
        if (!quote && !here && line[i + 1] === "'") {
          quote = "$'";
          add('string', quote);
          i += 2;
          continue;
        }
        const braced = line[i + 1] === '{';
        const expansion = match(braced ? variable : simple);
        if (expansion) {
          const ref = expansion[0];
          if (braced) {
            const [, prefix, name, index, operator, fallback, slice, close] = expansion;
            const positional = name[0] >= '0' && name[0] <= '9';
            const edge = positional ? 'key' : quote || here ? 'string' : 'identifier';
            add(edge, '${');
            add('operator', prefix);
            add(name === '@' ? 'operator' : positional ? 'key' : 'identifier', name);
            if (index) {
              add(edge, '[');
              add(/[@*]/.test(index) ? 'operator' : 'number', index);
              add(edge, ']');
            }
            add('operator', operator);
            if (fallback && operator[0] === '/') {
              // Only the first unescaped slash separates pattern and replacement.
              const pattern = /^(?:\\.|[^\\/])*/.exec(fallback)![0];
              split(pattern, /\\./g, pattern[0] === '[' ? edge : 'identifier', 'key');
              if (pattern.length < fallback.length) {
                add('operator', '/');
                add('identifier', fallback.slice(pattern.length + 1));
              }
            } else if (slice !== undefined) {
              add('operator', ':');
              // Offset and length are arithmetic expressions, including positional parameters.
              split(slice, /\$(?:[A-Za-z_]\w*|[\d#@*?!])|\d+|[:+*/%-]/g, 'identifier', sliceTokenType);
            } else if (fallback && /^[#%]/.test(operator)) {
              split(fallback, /[/*?]+/g, 'identifier');
            } else add('identifier', fallback);
            add(edge, close);
          } else if (special.test(ref)) {
            add(quote || test || ref === '$?' ? 'key' : 'variable', ref);
          } else add('identifier', ref);
          i += ref.length;
          if (!quote && !argument) command = false;
          continue;
        }
      }
      if (c === '`' && !here && (!quote || quote === '"') && substitution !== c) {
        add('string', c);
        enter(c);
        i++;
        continue;
      }
      if (here || quote || c === '"' || c === "'") {
        let start = i;
        if (!here && !quote) quote = line[i++];
        while (i < line.length) {
          const ch = line[i++];
          if (ch === '\\' && quote !== "'" && i < line.length) {
            if (quote === "$'" || '"$\\`'.includes(line[i])) {
              add('string', line.slice(start, i - 1));
              add('key', line.slice(i - 1, i + 1));
              start = ++i;
              break;
            } else i++;
          } else if (ch === quote || (ch === "'" && quote === "$'")) { quote = ''; break; }
          else if ((ch === '$' || (!here && ch === '`')) && (!quote || quote === '"') && i > start + 1) { i--; break; }
        }
        add(command && !argument && !here && !declaration && !pattern ? 'function' : 'string', line.slice(start, i));
        if (!quote && !argument) command = false;
        continue;
      }
      if (c === ' ' || ((c < ' ' || c > '~') && /\s/.test(c))) {
        const start = i++;
        while (line[i] === ' ' || line[i] === '\t') i++;
        add('space', i === start + 1 ? c : line.slice(start, i));
        if (regex) regex = parts.at(-2)?.value === '=~';
        argument = false;
        continue;
      }
      if (c === '#' && !regex && (!i || /[\s;|&()]/.test(line[i - 1]))) {
        add('comment', line.slice(i));
        break;
      }
      if (c === '<' && !test && line[i - 1] !== '<' && line[i + 2] !== '<') {
        const m = match(delimiter);
        if (m) {
          const op = '<<' + m[1];
          add('operator', op);
          add('string', m[0].slice(op.length));
          bodies.push({ end: m[2] ?? m[3] ?? m[4], strip: !!m[1], literal: !m[4] || m[0].includes('\\') });
          i += m[0].length;
          continue;
        }
      }
      if (!test && (c === '<' || c === '>') && line[i + 1] === '(') {
        add('string', c + '(');
        enter('process');
        i += 2;
        continue;
      }
      const startsWithDigit = c >= '0' && c <= '9';
      const io = !test && (c === '>' || c === '<' || startsWithDigit) && match(redirect);
      if (io) {
        argument = !io[2].endsWith('-');
        add('number', io[1]);
        add('operator', io[2]);
        add('space', io[3]);
        i += io[0].length;
        continue;
      }
      if (pattern && (c === ')' || c === '(')) {
        add('operator', c);
        pattern = c === '(';
        command = !pattern;
        i++;
        continue;
      }
      if (caseDepth && c === ';' && line[i + 1] === ';') pattern = true;
      if (!regex && ';&|()`'.includes(c)) {
        const op = c === line[i + 1] && '&|'.includes(c) ? c + c : c;
        if (c === '(' && line[i + 1] === '(' && line[i - 1] !== '(') arithmetic++;
        if (arithmetic && c === ')' && line[i + 1] === ')') arithmetic--;
        if (c === ')' || c === '`') {
          const parent = outer.pop();
          const closing = substitution === 'process' || c !== ')';
          if (parent) [command, quote, declaration, argument, test, substitution, regex] = parent;
          add(quote || closing || substitution === 'process' ? 'string' : 'sign', c);
          command = command && (!!quote || argument);
        } else {
          add(c === '|' || op === '&&' ? 'operator' : 'sign', op);
          if (c === '(') enter(argument && line[i - 1] === '=' ? '=' : c);
          else {
            command = !test;
            declaration = argument = false;
          }
        }
        i += op.length;
        continue;
      }
      if (c === '\\' && i + 1 === line.length) {
        continued = true;
        add('key', c);
        break;
      }
      const binding = (command || declaration) && !argument && match(assignment);
      if (binding) {
        const op = binding[0].endsWith('+=') ? '+=' : '=';
        add('identifier', binding[0].slice(0, -op.length));
        add('operator', op);
        i += binding[0].length;
        argument = true;
        continue;
      }
      const token = regex ? expression : word;
      token.lastIndex = i;
      const value = token.test(line) && token.lastIndex > i + 1 ? line.slice(i, token.lastIndex) : c;
      i += value.length;
      if (regex) {
        split(value, /\\./g, 'identifier', 'key');
      } else if (substitution === '=' || argument) {
        add(startsWithDigit && /^\d+$/.test(value) ? 'number' : 'string', value);
      } else if (declaration) {
        add(c === '-' ? 'key' : 'identifier', value);
      } else if (loopVariable) {
        add('identifier', value);
        loopVariable = false;
      } else if (value === 'esac' && caseDepth && command) {
        add('keyword', value);
        caseDepth--;
        pattern = false;
      } else if (pattern || (test && value.length > 1 && value.includes('*'))) {
        split(value, /\\.|[*?]+/g, pattern ? 'pattern' : 'identifier');
      } else if (value === '!' && command) {
        add('operator', value);
      } else if (command ? (value === '[' || value === '[[') : test && (value === ']' || value === ']]')) {
        test = value[0] === '[';
        add('sign', value);
        command = false;
      } else if (test && /^(?:-[a-zA-Z]+|!?=+|=~|[!<>+*/-])$/.test(value)) {
        regex = value === '=~';
        add('operator', value);
      } else if (test) add(startsWithDigit && /^\d+$/.test(value) ? 'key' : 'identifier', value);
      else if (value === '{' || value === '}') {
        add('sign', value);
        command = true;
      } else if (command && isDeclaration(value)) {
        add('keyword', value);
        declaration = true;
      } else if ((value === 'in' ? expectingIn : command) && control.test(value)) {
        add('keyword', value);
        if (value === 'case') caseDepth++;
        if (value === 'in') pattern = expectingIn === 'case';
        loopVariable = value === 'for' || value === 'select';
        expectingIn = loopVariable || value === 'case' ? value : '';
        command = !/^(?:return|in|break|continue|case)$/.test(value);
      } else if (command) {
        add(builtins.test(value) ? 'class' : 'function', value);
        command = false;
      } else if (value.includes('*') || value.includes('\\')) {
        split(value, /\\.|\*+/g, 'string', 'key');
      } else {
        const isOption = c === '-' && value.length > 1;
        const isNumber = startsWithDigit && /^\d+(?:\.\d+)?$/.test(value);
        add(isOption || isNumber ? 'key' : 'string', value);
      }
    }
    return parts;
  };
}

function isDeclaration(value: string) {
  return value === 'local' || value === 'declare' || value === 'export' || value === 'readonly' || value === 'typeset';
}

function sliceTokenType(value: string): Part['type'] {
  if (value[0] === '$') return special.test(value) ? 'key' : 'identifier';
  return value[0] >= '0' && value[0] <= '9' ? 'number' : 'operator';
}
