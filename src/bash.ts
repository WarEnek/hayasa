import type { Part } from './parts.js';

const builtins =
  /^(?:cd|echo|printf|read|set|unset|shift|source|test|pwd|trap|exit|true|false|eval|exec|type|command|pushd|popd|wait|alias|jobs|kill|umask|shopt|getopts|builtin|hash|\.|:)$/;
const control =
  /^(?:if|then|elif|else|fi|while|until|for|do|done|case|esac|in|function|select|time|return|break|continue)$/;
const delimiter = /<<(-?)[ \t]*(?:'([^']*)'|"([^"]*)"|\\?([\w.-]+))/y;
const simple = /\$(?:[A-Za-z_]\w*|[\d?@!#$*-])/y;
// Leave nested expansions and double-quoted operands to the stateful scanner.
const variable =
  /\$\{([#!]?)([A-Za-z_]\w*|\d+|[?@!#$*-])(?:\[([@*]|\w+)\])?(?:(:?[-+?=]|%%?|##?|\^\^?|,,?|\/\/?)((?:\\.|[^{}$"\\])*)|:((?:[^{}$]|\$[\w#?@*!])*))?(\}|(?=[$"]))/y;
const redirect = /(\d*)([<>]&-?|<>|<<<|>>?|<(?!<))([ \t]*)/y;
// Match escapes and bracket expressions first so their punctuation stays literal.
const regexParts = /\\.|\[(?:\\.|[^\]\\])*(?:\]|$)|\{\d+(?:,\d*)?\}|[?*|()+]/g;
const expression = /(?:\\.|[^\s\\$"'])+/y;
const word = /(?:\\.|[^\s\\'"`$;&|<>()])+/y;
const special = /^\$[\d@*?#!$]/;
const assignment = /[A-Za-z_]\w*\+?=/y;

export function createBashScanner() {
  // A body starts on the next logical line. Several redirects can share a command.
  let parts: Part[] = [];
  // Every emitted value is an unchanged source slice or a matched delimiter.
  // Count while emitting so the row does not need a second substring-validation pass.
  let emittedLength = 0;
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
  let testBracket = '';
  let isLoopTest = false;
  let isFirstArithmetic = false;
  let inForList = false;
  let continuesGroup = false;
  let closedCommandGroup = false;
  let substitution = '';
  let regex = false;
  let command = true;
  let continued = false;
  let plainArguments = false;
  let hasEnvironmentPrefix = false;
  let ambientPaint: Part['type'] | undefined;
  const parameters: { depth: number; outerQuote: string; edge: Part['type']; inOperandQuote: boolean }[] = [];
  const outer: [
    command: boolean,
    quote: string,
    declaration: boolean,
    argument: boolean,
    test: boolean,
    substitution: string,
    regex: boolean,
    plainArguments: boolean,
    hasEnvironmentPrefix: boolean,
    testBracket: string,
    isLoopTest: boolean,
    isFirstArithmetic: boolean,
    ambientPaint: Part['type'] | undefined,
  ][] = [];
  // Substitutions run a command even inside a quoted assignment or array.
  function enter(kind: 'process' | '=' | '(' | '$(' | '`') {
    outer.push([
      command,
      quote,
      declaration,
      argument,
      test,
      substitution,
      regex,
      plainArguments,
      hasEnvironmentPrefix,
      testBracket,
      isLoopTest,
      isFirstArithmetic,
      ambientPaint,
    ]);
    if (quote) ambientPaint = command && !argument && !hasEnvironmentPrefix ? 'function' : 'string';
    else if (kind === 'process' || kind === '`' || (kind === '$(' && arithmetic)) ambientPaint ??= 'string';
    if (kind === '(' && arithmetic) isFirstArithmetic = true;
    hasEnvironmentPrefix = false;
    plainArguments = false;
    quote = '';
    substitution = kind;
    regex = false;
    test = (test || arithmetic > 0) && kind === '(';
    declaration = argument = false;
    command = kind !== '=' && !test;
  }
  function appendToken(type: Part['type'], value: string, paint?: Part['type']) {
    emittedLength += value.length;
    parts.push({ type, value, paint });
  }
  function add(type: Part['type'], value: string | undefined, paint?: Part['type']) {
    if (value) appendToken(type, value, paint);
  }
  // Scan non-empty matches without allocating a split array for every glob or slice.
  function split(
    value: string,
    pattern: RegExp,
    base: Part['type'],
    accent: Part['type'] | ((token: string) => Part['type']) = 'operator',
    styles?: { base?: Part['type']; accent?: Part['type'] | ((token: string) => Part['type']) },
  ) {
    let start = 0;
    let hit;
    while ((hit = pattern.exec(value)) && pattern.lastIndex > start) {
      if (hit.index > start) add(base, value.slice(start, hit.index), styles?.base);
      const token = hit[0];
      add(
        typeof accent === 'function' ? accent(token) : accent,
        token,
        typeof styles?.accent === 'function' ? styles.accent(token) : styles?.accent,
      );
      start = pattern.lastIndex;
    }
    if (start < value.length) add(base, value.slice(start), styles?.base);
  }
  function regexText(value: string) {
    let depth = 0;
    let start = 0;
    let hit;
    while ((hit = regexParts.exec(value))) {
      const part = hit[0];
      const first = part[0];
      if (first === '(') depth++;
      if (first === ')' && depth) depth--;
      if (first === '[' || first === '(' || first === ')') continue;
      add('identifier', value.slice(start, hit.index), 'identifier');
      if (first === '+' && !depth && value[regexParts.lastIndex] !== '(') {
        add('operator', part, 'identifier');
      } else if (first === '{') {
        // GitHub emphasizes interval bounds inside grouped expressions.
        if (depth || !part.includes(',')) {
          split(part, /\d+|,/g, 'identifier', (token) => token === ',' ? 'operator' : 'number');
        } else add('identifier', part);
      } else if (first === '\\') add('key', part);
      else add('operator', part);
      start = regexParts.lastIndex;
    }
    add('identifier', value.slice(start), 'identifier');
  }
  function parameterText(value: string, type: Part['type'], positional = false, quoted = !!quote) {
    const pattern = /[\w-]+|[^]/g;
    let match;
    while ((match = pattern.exec(value))) {
      const token = match[0];
      const paint = /^[\w-]+$/.test(token)
        ? positional && /^\d+$/.test(token)
          ? 'key'
          : 'identifier'
        : /[!:/%#*@]/.test(token)
          ? 'operator'
          : quoted
            ? 'string'
            : 'identifier';
      add(type, token, paint);
    }
  }
  function emitParameter(expansion: RegExpExecArray, here: boolean) {
    const [, prefix, name, index, operator, fallback, slice, close] = expansion;
    const positional = name[0] >= '0' && name[0] <= '9';
    const edge = positional ? (quote || here ? 'key' : 'variable') : quote || here ? 'string' : 'identifier';
    const commandPaint =
      command && quote && !argument && !hasEnvironmentPrefix && !declaration
        ? 'function'
        : edge === 'identifier' && outer.some((parent) => parent[1])
          ? 'string'
          : undefined;
    add(edge, '${', commandPaint);
    add('operator', prefix);
    add(name === '@' ? 'operator' : positional ? edge : 'identifier', name);
    if (index) {
      add(edge, '[', commandPaint);
      if (/[@*]/.test(index)) appendToken('operator', index);
      else appendToken(/^\d+$/.test(index) ? 'number' : 'identifier', index, edge);
      add(edge, ']', commandPaint);
    }
    if (operator) {
      const first = operator[0];
      const paint = '^,'.includes(first) ? edge
        : ':/#%!'.includes(first) ? undefined
        : positional ? 'string' : 'identifier';
      appendToken('operator', operator, paint);
    }
    if (fallback && operator[0] === '/') {
      // Only the first unescaped slash separates pattern and replacement.
      const pattern = /^(?:\\.|[^\\/])*/.exec(fallback)![0];
      const base = pattern[0] === '[' ? edge : 'identifier';
      split(pattern, /\\.|:/g, base, (token) => (token[0] === '\\' ? 'key' : base), {
        accent: (token) => (token[0] === '\\' ? 'key' : 'operator'),
      });
      if (pattern.length < fallback.length) {
        add('operator', '/');
        parameterText(fallback.slice(pattern.length + 1), 'identifier');
      }
    } else if (slice !== undefined) {
      add('operator', ':');
      // Offset and length are arithmetic expressions, including positional parameters.
      const offsetStart = /^\s+(?=-)/.exec(slice)?.[0];
      add('identifier', offsetStart, quote ? 'string' : undefined);
      split(slice.slice(offsetStart?.length ?? 0), /\$(?:[A-Za-z_]\w*|[\d#@*?!])|\d+|[:+*/%-]/g, 'identifier', sliceTokenType, {
        base: 'identifier',
        accent: (token) => (token === ':' ? 'operator' : special.test(token) ? 'key' : 'identifier'),
      });
    } else if (fallback && /^[#%]/.test(operator)) {
      split(fallback, /[/*?]+|[:=]/g, 'identifier', (token) => (/[:=]/.test(token) ? 'identifier' : 'operator'), {
        base: 'identifier',
        accent: (token) => token === '=' ? edge : 'operator',
      });
    } else if (fallback) {
      parameterText(fallback, 'identifier', positional, !!quote || here);
    }
    add(edge, close, commandPaint);
    if (!close) parameters.push({ depth: outer.length, outerQuote: quote, edge, inOperandQuote: false });
  }
  function quoted(line: string, i: number, here: boolean) {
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
      } else if (ch === quote || (ch === "'" && quote === "$'")) {
        quote = '';
        break;
      } else if ((ch === '$' || (!here && ch === '`')) && (!quote || quote === '"') && i > start + 1) {
        i--;
        break;
      }
    }
    add(
      command && !argument && !here && !declaration && !pattern ? 'function' : 'string',
      line.slice(start, i),
      hasEnvironmentPrefix ? 'string' : undefined,
    );
    if (!quote && !argument) command = false;
    return i;
  }
  return (line: string): Part[] => {
    parts = [];
    emittedLength = 0;
    let i = 0;
    let isDescriptorTarget = false;
    let hasGroupRedirect = false;
    plainArguments = false;
    const isContinuedEnvironment = continued && hasEnvironmentPrefix;
    const isGroupContinuation = continuesGroup;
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
      argument = declaration = hasEnvironmentPrefix = false;
    }
    continued = false;
    while (i < line.length) {
      const c = line[i];
      const code = line.charCodeAt(i);
      const startsWithDigit = code >= 48 && code <= 57;
      const folded = code | 32;
      const wordStart = (folded >= 97 && folded <= 122) || code === 95;
      if (c === '$' && (!quote || quote === '"')) {
        if (!here && line[i + 1] === '(') {
          if (line[i + 2] === '(') arithmetic++;
          add(
            quote || substitution === 'process' ? 'string' : 'sign',
            '$(',
            command && quote && !argument && !hasEnvironmentPrefix ? 'function' : undefined,
          );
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
        const expansion = braced ? match(variable) : undefined;
        simple.lastIndex = i;
        if (expansion || (!braced && simple.test(line))) {
          const ref = expansion ? expansion[0] : line.slice(i, simple.lastIndex);
          if (expansion) {
            emitParameter(expansion, !!here);
          } else if (special.test(ref)) {
            add(
              quote || test || ref === '$?' ? 'key' : 'variable',
              ref,
              ref === '$!' || ref === '$$' || substitution === '`' ? 'key' : undefined,
            );
          } else add('identifier', ref);
          if (!quote && !argument) {
            if (command) {
              // GitHub leaves arguments of an unindented variable command unstyled.
              plainArguments =
                i === 0 ||
                (line[i - 1] !== ' ' && line[i - 1] !== '\t') ||
                /(?:^|\s)(?:if|then|elif|else|do|while|until) $/.test(line.slice(0, i));
            }
            command = false;
          }
          i += ref.length;
          continue;
        }
      }
      if (c === '`' && !here && (!quote || quote === '"') && substitution !== c) {
        add('string', c);
        enter(c);
        i++;
        continue;
      }
      const parameter = parameters.length ? parameters[parameters.length - 1] : undefined;
      if (parameter && parameter.depth === outer.length && c !== '$') {
        // A quoted operand can contain expansions and literal closing braces.
        // Resume the enclosing quote only after this operand's own quote closes.
        if (parameter.inOperandQuote || c === '"' || (c === "'" && !parameter.outerQuote)) {
          if (!parameter.inOperandQuote) quote = '';
          i = quoted(line, i, false);
          parameter.inOperandQuote = !!quote;
          if (!quote) quote = parameter.outerQuote;
          continue;
        }
        if (c === '}') {
          add('string', c, parameter.edge);
          parameters.pop();
          i++;
          continue;
        }
        if (c !== '\x60') {
          const tail = /^(?:\\.|[^$}"'\x60\\])+/.exec(line.slice(i));
          if (tail) {
            parameterText(tail[0], 'string');
            i += tail[0].length;
            continue;
          }
        }
      }
      if (here || quote || c === '"' || c === "'") {
        i = quoted(line, i, !!here);
        continue;
      }
      if (c === ' ' || ((c < ' ' || c > '~') && /\s/.test(c))) {
        const start = i++;
        let space;
        while ((space = line.charCodeAt(i)) === 32 || space === 9) i++;
        appendToken(
          'space',
          i === start + 1 ? c : line.slice(start, i),
          arithmetic && substitution === '(' && outer.at(-1)?.[5] === '$(' && !outer.at(-2)?.[1]
            ? undefined
            : ambientPaint,
        );
        if (regex) regex = parts.at(-2)?.value === '=~';
        argument = false;
        isDescriptorTarget = hasGroupRedirect = false;
        continue;
      }
      if (c === '#' && !regex && (!i || /[\s;|&()]/.test(line[i - 1]))) {
        appendToken('comment', line.slice(i));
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
      const io = !test && (c === '>' || c === '<' || startsWithDigit) && match(redirect);
      if (io) {
        argument = !io[2].endsWith('-');
        isDescriptorTarget = io[2].includes('&');
        hasGroupRedirect = line.lastIndexOf('}', i) >= 0 && /(?:^|[\s;])}\s*$/.test(line.slice(0, i));
        if (!plainArguments && io[1].length > 1 && io[2][0] === '>') {
          add('number', io[1].slice(0, -1));
          add('number', io[1].slice(-1), 'operator');
        } else {
          add(
            'number',
            io[1],
            (plainArguments || io[2][0] === '>') && !/\)\s*$/.test(line.slice(0, i)) ? 'operator' : undefined,
          );
        }
        add(
          'operator',
          io[2],
          isGroupContinuation && io[2] === '<' && !line.slice(0, i).trim() ? 'identifier' : undefined,
        );
        add('space', io[3], ambientPaint);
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
        const wasArithmetic = arithmetic > 0;
        const op = c === line[i + 1] && '&|'.includes(c) ? c + c : c;
        if (c === '(' && line[i + 1] === '(' && line[i - 1] !== '(') arithmetic++;
        if (arithmetic && c === ')' && line[i + 1] === ')') arithmetic--;
        if (c === ')' || c === '`') {
          if (c === ')') closedCommandGroup = substitution !== 'process';
          const parent = outer.pop();
          const closing = substitution === 'process' || c !== ')';
          if (parent)
            [
              command,
              quote,
              declaration,
              argument,
              test,
              substitution,
              regex,
              plainArguments,
              hasEnvironmentPrefix,
              testBracket,
              isLoopTest,
              isFirstArithmetic,
              ambientPaint,
            ] = parent;
          add(
            quote || closing || substitution === 'process' ? 'string' : 'sign',
            c,
            command && quote && !argument && !hasEnvironmentPrefix
              ? 'function'
              : (arithmetic || wasArithmetic) && outer.some((parent) => parent[1])
                ? 'string'
                : undefined,
          );
          command = command && (!!quote || argument);
        } else {
          add(
            c === '|' || op === '&&' ? 'operator' : 'sign',
            op,
            op === '&&' && !test
              ? outer.some((parent) => parent[1])
                ? 'string'
                : 'sign'
              : c === '(' && arithmetic && outer.some((parent) => parent[1])
                ? 'string'
                : undefined,
          );
          if (c === '(') enter(argument && line[i - 1] === '=' ? '=' : c);
          else {
            command = !test;
            plainArguments = false;
            declaration = argument = hasEnvironmentPrefix = false;
          }
        }
        i += op.length;
        continue;
      }
      if (c === '\\' && i + 1 === line.length) {
        continued = true;
        appendToken('key', c, inForList || expectingIn || test ? 'identifier' : undefined);
        break;
      }
      assignment.lastIndex = i;
      const binding = wordStart && (command || declaration) && !argument && assignment.test(line);
      if (binding) {
        hasEnvironmentPrefix ||= command && !declaration;
        const end = assignment.lastIndex;
        const op = line[end - 2] === '+' ? '+=' : '=';
        add('identifier', line.slice(i, end - op.length));
        add('operator', op, isContinuedEnvironment ? 'identifier' : undefined);
        i = end;
        argument = true;
        continue;
      }
      const token = regex ? expression : word;
      token.lastIndex = i;
      const value = token.test(line) && token.lastIndex > i + 1 ? line.slice(i, token.lastIndex) : c;
      i += value.length;
      if (regex) {
        regexText(value);
      } else if (substitution === '=' || argument) {
        const equals = value.indexOf('=');
        if (substitution === '=' && c === '-' && equals > 1) {
          add('string', value.slice(0, equals), 'function');
          add('string', '=', 'operator');
          add('string', value.slice(equals + 1), /^\d+$/.test(value.slice(equals + 1)) ? 'number' : undefined);
        } else if (argument && equals > 0 && /^[A-Za-z_]\w*=/.test(value)) {
          add('string', value.slice(0, equals), 'identifier');
          add('string', '=', 'operator');
          add('string', value.slice(equals + 1));
        } else {
          const type = startsWithDigit && /^\d+$/.test(value) ? 'number' : 'string';
          add(
            type,
            value,
            isDescriptorTarget
              ? 'operator'
              : argument && value === '.'
                ? 'string'
                : plainArguments || hasGroupRedirect || (declaration && type === 'string')
                  ? 'identifier'
                  : declaration
                    ? undefined
                    : 'string',
          );
        }
      } else if (declaration) {
        add(c === '-' ? 'key' : 'identifier', value);
      } else if (loopVariable) {
        add('identifier', value);
        loopVariable = false;
      } else if (value === 'esac' && caseDepth && command) {
        appendToken('keyword', value);
        caseDepth--;
        pattern = false;
      } else if (pattern || (test && value.length > 1 && value.includes('*'))) {
        split(value, /\\.|[*?]+/g, pattern ? 'pattern' : 'identifier');
      } else if (value === '!' && command) {
        appendToken('operator', value);
      } else if (command ? value === '[' || value === '[[' : test && (value === ']' || value === ']]')) {
        if (command) {
          testBracket = value;
          isLoopTest = value === '[' && /\b(?:while|until) $/.test(line.slice(0, i - value.length));
        }
        test = value[0] === '[';
        appendToken('sign', value, test && isLoopTest ? 'string' : undefined);
        command = false;
      } else if (test && /^(?:-[a-zA-Z]+|!?=+|=~|[!<>+*/-])$/.test(value)) {
        regex = value === '=~';
        appendToken(
          'operator',
          value,
          isLoopTest
            ? 'key'
            : arithmetic && value !== '*' && outer.some((parent) => parent[5] === '$(')
              ? 'string'
              : undefined,
        );
      } else if (arithmetic && test && (value.includes('++') || value.includes('--'))) {
        split(value, /\+\+|--/g, 'identifier');
        isFirstArithmetic = false;
      } else if (test) {
        appendToken(
          startsWithDigit && /^\d+$/.test(value) ? 'key' : 'identifier',
          value,
          arithmetic && testBracket === '[' && !isFirstArithmetic ? 'string' :
            value === 'true' || value === 'false' ? 'key' : undefined,
        );
        isFirstArithmetic = false;
      } else if (value === '{' || value === '}') {
        appendToken('sign', value, ambientPaint);
        command = true;
        plainArguments = false;
      } else if (command && isDeclaration(value)) {
        appendToken('keyword', value);
        declaration = true;
      } else if ((value === 'in' ? expectingIn : command) && control.test(value)) {
        appendToken('keyword', value);
        if (value === 'case') caseDepth++;
        if (value === 'in') {
          pattern = expectingIn === 'case';
          inForList = !pattern;
        } else inForList = false;
        loopVariable = value === 'for' || value === 'select';
        expectingIn = loopVariable || value === 'case' ? value : '';
        command = !/^(?:return|in|break|continue|case)$/.test(value);
      } else if (command) {
        appendToken(
          builtins.test(value) ? 'class' : 'function',
          value,
          value === 'stat'
            ? 'class'
            : value === 'test' && /\b(?:while|until) ! $/.test(line.slice(0, i - value.length))
              ? 'string'
              : undefined,
        );
        command = false;
      } else if (c === '{' && /^\{-?\d+\.\.-?\d+(?:\.\.-?\d+)?\}$/.test(value)) {
        split(value, /-?\d+|\.\./g, 'sign', (token) => token === '..' ? 'operator' : 'number');
      } else if (value.includes('*') || value.includes('\\')) {
        split(value, /\\.|\*+/g, 'string', 'key');
      } else {
        if (plainArguments && value.includes('{') && value.includes('}')) {
          const edge = value.indexOf('{') + 1;
          add('string', value.slice(0, edge), 'identifier');
          add('string', value.slice(edge));
          plainArguments = false;
          continue;
        }
        const isOption = c === '-' && value.length > 1;
        // A quoted segment can split a single --option=... argument into several parts.
        const optionSuffix = c === '=' && parts.at(-2)?.value.startsWith('--') && parts.at(-1)?.type === 'string';
        const isNumber = startsWithDigit && /^\d+(?:\.\d+)*$/.test(value);
        if (!plainArguments && !isOption && !optionSuffix && value.includes('=')) {
          split(value, /\b\d+(?:\.\d+)*\b|(?<==)(?:true|false)$/g, 'string', 'string', {
            accent: (token) => /^\d/.test(token) ? 'number' : 'key',
          });
          continue;
        }
        appendToken(
          isOption || isNumber ? 'key' : 'string',
          value,
          plainArguments && !value.includes('{') && !value.includes('}')
            ? 'identifier'
            : optionSuffix || value === 'true' || value === 'false'
              ? 'key'
              : undefined,
        );
      }
    }
    continuesGroup = continued && closedCommandGroup && /\)\s*\\$/.test(line);
    return emittedLength === line.length ? parts : [{ type: 'identifier', value: line }];
  };
}

function isDeclaration(value: string) {
  return value === 'local' || value === 'declare' || value === 'export' || value === 'readonly' || value === 'typeset';
}

function sliceTokenType(value: string): Part['type'] {
  if (value[0] === '$') return special.test(value) ? 'key' : 'identifier';
  return value[0] >= '0' && value[0] <= '9' ? 'number' : 'operator';
}
