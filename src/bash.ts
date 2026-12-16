import type { Part } from './parts.js';

const builtins = new Set('cd echo printf read set unset shift source test pwd trap exit true false eval exec type command pushd popd wait alias jobs kill umask shopt getopts builtin hash . :'.split(' '));
const control = new Set('if then elif else fi while until for do done case esac in function select time return break continue export local declare readonly typeset'.split(' '));
const delimiter = /<<(-?)[ \t]*(?:'([^']*)'|"([^"]*)"|\\?([\w.-]+))/y;
const variable = /\$(?:[\w]+|[?@!#$*-]|\{[^{}]*\})/y;
const redirect = /\d*(?:[<>]&\d+|>>?|<)/y;
const word = /(?:\\.|[^\s\\'"$;&|<>()])+/y;
const assignment = /[A-Za-z_]\w*\+?=/y;

export function bashLines(lines: string[]): Part[][] {
  // A body starts on the next logical line. Several redirects can share a command.
  const bodies: { end: string; strip: boolean; literal: boolean }[] = [];
  let body = 0;
  let caseDepth = 0;
  let pattern = false;
  let loopVariable = false;
  let expectingIn = false;
  let arithmetic = 0;
  let quote = '';
  let command = true;
  let continued = false;
  const outer: string[] = [];
  return lines.map(line => {
    const parts: Part[] = [];
    function add(type: Part['type'], value: string) {
      if (value) parts.push({ type, value });
    }
    function match(pattern: RegExp) {
      pattern.lastIndex = i;
      return pattern.exec(line);
    }
    let i = 0;
    const here = !continued && bodies[body];
    if (here) {
      const end = (here.strip ? line.replace(/^\t+/, '') : line) === here.end;
      if (end) body++;
      if (end || here.literal) return [{ type: 'string', value: line }];
    }
    if (!continued && !quote) command = true;
    continued = false;
    let test = false;
    let argument = false;
    while (i < line.length) {
      const c = line[i];
      if (quote !== "'" && c === '$') {
        if (!here && line[i + 1] === '(') {
          if (line[i + 2] === '(') arithmetic++;
          outer.push(quote);
          quote = '';
          add(outer.at(-1) ? 'string' : 'sign', '$(');
          i += 2;
          command = true;
          continue;
        }
        const ref = match(variable)?.[0];
        if (ref) {
          if (ref[1] === '{') {
            const edge = quote || here ? 'string' : 'identifier';
            add(edge, ref.slice(0, 2));
            const name = ref.slice(2, -1);
            const operator = /:[-+?=]/.exec(name);
            if (operator) {
              add('identifier', name.slice(0, operator.index));
              add('operator', operator[0]);
              add('identifier', name.slice(operator.index + 2));
            } else add('identifier', name);
            add(edge, '}');
          } else if (/^\$[\d@*?#]/.test(ref)) {
            add(quote || ref === '$?' ? 'key' : 'variable', ref);
          } else add('identifier', ref);
          i += ref.length;
          command = false;
          continue;
        }
      }
      if (here || quote || c === '"' || c === "'") {
        const start = i;
        if (!here && !quote) quote = line[i++];
        while (i < line.length) {
          const ch = line[i++];
          if (quote !== "'" && ch === '\\' && i < line.length) i++;
          else if (ch === quote) { quote = ''; break; }
          else if (quote !== "'" && ch === '$' && i > start + 1) { i--; break; }
        }
        add('string', line.slice(start, i));
        command = false;
        continue;
      }
      if (/\s/.test(c)) {
        const start = i++;
        while (i < line.length && /\s/.test(line[i])) i++;
        add('space', line.slice(start, i));
        argument = false;
        continue;
      }
      if (c === '#' && (!i || /[\s;|&()]/.test(line[i - 1]))) {
        add('comment', line.slice(i));
        break;
      }
      if (!arithmetic && c === '<' && line[i - 1] !== '<' && line[i + 2] !== '<') {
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
      const io = match(redirect);
      if (io) {
        add('operator', io[0]);
        i += io[0].length;
        continue;
      }
      if (c === ')' && pattern) {
        add('operator', c);
        pattern = false;
        command = true;
        i++;
        continue;
      }
      if (caseDepth && line.startsWith(';;', i)) pattern = true;
      if (';&|<>()'.includes(c)) {
        const op = c === line[i + 1] && '&|<>'.includes(c) ? c + c : c;
        add(c === ')' && outer.at(-1) ? 'string' : c === '|' ? 'operator' : 'sign', op);
        if (line.startsWith('((', i) && line[i - 1] !== '(') arithmetic++;
        if (arithmetic && line.startsWith('))', i)) arithmetic--;
        if (c === '(') outer.push('');
        if (c === ')') quote = outer.pop() ?? '';
        command = ';&|('.includes(c);
        argument = false;
        i += op.length;
        continue;
      }
      if (c === '\\' && i + 1 === line.length) {
        continued = true;
        add('key', c);
        break;
      }
      const binding = command && !argument && match(assignment);
      if (binding) {
        add('identifier', binding[0].slice(0, -1));
        add('operator', '=');
        i += binding[0].length;
        argument = true;
        continue;
      }
      const value = match(word)?.[0] ?? c;
      i += value.length;
      if (loopVariable) {
        add('identifier', value);
        loopVariable = false;
      } else if (value === 'esac' && caseDepth && command) {
        add('keyword', value);
        caseDepth--;
        pattern = false;
      } else if (pattern) {
        add(value === '*' ? 'operator' : 'pattern', value);
      } else if (value === '!' && command) {
        add('operator', value);
      } else if (value === '[' || value === '[[' || value === ']' || value === ']]') {
        test = value[0] === '[';
        add('sign', value);
        command = false;
      } else if (test && /^(?:-[a-z]+|!?=+|=~|!)$/.test(value)) add('operator', value);
      else if (value === '{' || value === '}') {
        add('sign', value);
        command = true;
      } else if (!argument && (value === 'in' ? expectingIn : command) && control.has(value)) {
        add('keyword', value);
        if (value === 'case') caseDepth++;
        if (value === 'in' && caseDepth) pattern = true;
        expectingIn = /^(case|for|select)$/.test(value);
        loopVariable = value === 'for' || value === 'select';
        command = !/^(?:return|in|break|continue|case)$/.test(value);
      } else if (command && !argument) {
        add(builtins.has(value) ? 'class' : 'function', value);
        command = false;
      } else add(/^(?:-|[0-9]+$)/.test(value) ? 'key' : 'string', value);
    }
    return parts;
  });
}
