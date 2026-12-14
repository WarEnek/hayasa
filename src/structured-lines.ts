import { logLine, serverConfig } from './config-lines.js';
import type { Part } from './parts.js';

const directiveLine = /^(\s*)([a-zA-Z_][\w-]*)([ \t]+)(.*)$/;
const hashbang = new Set(['javascript', 'typescript', 'jsx', 'tsx']);
const httpComment = /^\s*\/\//;
const yamlKey = /^(\s*(?:-\s+)?)([^\s"'#[\]{},|>][^:#\n]*?|"(?:\\.|[^"\\])*"|'(?:''|[^'])*')(:)(?=\s|$)/;
const scalar = /^(\s*(?:-\s+)?)([^\s[\]{}"'&*!|>#]+(?:[ \t]+[^\s#[\]{}]+)*)(\s*(?:#.*)?)$/;
const typed = /^(?:true|false|null|~|[+-]?(?:0x[\da-f]+|0o[0-7]+|\d+(?:\.\d*)?(?:e[+-]?\d+)?))$/i;
const configValue = /^(\s*[^;#=\s][^=]*?)(\s*=\s*)([^"'\s#;].*)$/;
const templateTag = /^(\s*%?)([a-zA-Z][\w:-]*)(.*)$/;
const templateComment = /^\s*(?:\/\/|-?\/|-\s*#)/;
const templateCommands = new Set([
  'if',
  'else',
  'each',
  'while',
  'doctype',
  'extends',
  'include',
  'block',
  'mixin',
  'unless',
  'case',
  'when',
]);
const unitValue =
  /^(?:simple|exec|forking|oneshot|dbus|notify|notify-reload|idle|always|on-success|on-failure|on-abnormal|on-watchdog|on-abort|yes|no|true|false|on|off|infinity|\d+(?:\.\d+)?(?:ms|s|min|h|d|w)?)$/i;
const unitAssignment = /^([^#;=]+)(=)(.*)$/;
const sasStatement = /^(\s*\*[^;]*;)(.*)$/;
const sqlBatch = /^\s*go(?:\s+\d+)?\s*(?:--.*)?$/i;
const requestLine = /^(\s*)(GET|HEAD|OPTIONS|POST|PUT|DELETE|PATCH|TRACE|CONNECT)(\s+)(\S+)(.*)$/;
const hurlHeader = /^([\w-]+)(:\s*)(.+)$/;
const talonCommand = /^([^#\s][^:#]*)(:)(?=\s|$)/;
const templateCommentLine = /^\s*\/\//;
const yamlBool = /^(?:yes|no|on|off|true|false|null)$/i;
const yamlSequence = /^(\s*-\s+)(["'].*)$/;
const yamlVersion = /^%YAML[ \t]+(\d+\.\d+)(?=[ \t]|$)/;
const clearCommand = /^(\s*)clear\s+[\w*]+(?:\s+[\w*]+)*\s*;?\s*(?:%.*)?$/;
const matlabName = /^[a-zA-Z_]\w*$/;
const section = /^\s*\[[^\]]+\]\s*$/;

export function structuredLine(id: string, text: string, parts: Part[], index: number): Part[] {
  const custom = specialLine(id, text, parts) ?? languageLine(id, text, parts);
  if (custom) {
    return custom;
  }
  if (index === 0 && text.startsWith('#!') && hashbang.has(id)) {
    return [{ type: 'comment', value: text }];
  }
  if (id === 'sql') return sqlBatchLine(text, parts);
  if (id === 'matlab' && clearCommand.test(text)) {
    return parts.map((part) =>
      part.type !== 'comment' && part.value !== 'clear' && matlabName.test(part.value)
        ? { type: 'string', value: part.value }
        : part,
    );
  }
  return configurationLine(id, text, parts);
}
function configurationLine(id: string, text: string, parts: Part[]): Part[] {
  if (id === 'http' && httpComment.test(text)) {
    return [{ type: 'comment', value: text }];
  }
  if (id === 'nginx') {
    return nginxLine(text, parts);
  }
  if (id === 'yaml') {
    return yamlLine(text, parts);
  }
  if (id === 'systemd') {
    if (section.test(text)) {
      return [{ type: 'typeName', value: text }];
    }
    const match = unitAssignment.exec(text);
    if (match) {
      return [
        { type: 'entity', value: match[1] },
        { type: 'keyword', value: '=' },
        { type: unitValue.test(match[3].trim()) ? 'class' : 'jsxliterals', value: match[3] },
      ];
    }
  }
  if (id === 'ini') {
    return configLine(text, parts);
  }
  if (id === 'haml' || id === 'pug') {
    return templateLine(text, id, parts);
  }
  return parts;
}

function languageLine(id: string, text: string, parts: Part[]): Part[] | undefined {
  if (id === 'codeowners' || id === 'git-commit' || id === 'git-rebase' || id === 'gherkin') {
    return textLine(id, text, parts);
  }
  if (id === 'apache' || id === 'ssh-config') {
    return serverConfig(id, text, parts);
  }
  if (id === 'sas') {
    return sasLine(text, parts);
  }
  if (id === 'log') {
    return logLine(text, parts);
  }
  if (id === 'desktop' || id === 'fluent') {
    return messageLine(id, text, parts);
  }
  if (id === 'hurl') {
    return hurlLine(text);
  }
  return templateSyntax(id, text);
}
function templateSyntax(id: string, text: string): Part[] | undefined {
  if ((id === 'glimmer-ts' || id === 'glimmer-js' || id === 'soy') && templateCommentLine.test(text)) {
    return [{ type: 'comment', value: text }];
  }
  if (id === 'diff' && text.startsWith('#')) {
    return [{ type: 'comment', value: text }];
  }
}
const owner = /(@[a-zA-Z0-9_.-]+(?:\/[\w.-]+)?)/g;
const gitStatus = /^(#\s+)((?:modified|deleted|renamed|new file|copied|typechange|both modified):.*)$/;
const rebase =
  /^(\s*(?:pick|reword|edit|squash|fixup|exec|break|drop|label|reset|merge|[presfxbdltm]))(\s+)(?:([a-f\d]{4,64})\b)?(.*)$/;
const scenario = /^(\s*(?:Scenario(?: Outline)?|Feature|Background|Examples|Rule))(:)(.*)$/;
function textLine(id: string, text: string, parts: Part[]): Part[] {
  if (id === 'git-commit') {
    const status = gitStatus.exec(text);
    if (status) {
      return [
        { type: 'comment', value: status[1] },
        { type: 'variable', value: status[2] },
      ];
    }
  }
  if (text.trimStart().startsWith('#')) {
    return parts;
  }
  if (id === 'codeowners') {
    return text.split(owner).map((value, i) => ({ type: i % 2 ? 'keyword' : 'jsxliterals', value }));
  }
  if (id === 'git-rebase') {
    const m = rebase.exec(text);
    if (m) {
      return [
        { type: 'class', value: m[1] },
        { type: 'space', value: m[2] },
        { type: 'encoded', value: m[3] ?? '' },
        { type: 'jsxliterals', value: m[4] },
      ];
    }
  }
  return scenarioLine(id, text, parts);
}
function scenarioLine(id: string, text: string, parts: Part[]): Part[] {
  if (id === 'gherkin') {
    const m = scenario.exec(text);
    if (m) {
      return [
        { type: 'keyword', value: m[1] },
        { type: 'sign', value: m[2] },
        { type: 'string', value: m[3] },
      ];
    }
    for (const p of parts) {
      if (p.type === 'class' || p.type === 'number') {
        p.type = 'jsxliterals';
      }
    }
    return parts;
  }
  return [{ type: 'jsxliterals', value: text }];
}
function sasLine(text: string, parts: Part[]): Part[] {
  const match = sasStatement.exec(text);
  if (match) {
    return [{ type: 'comment', value: match[1] }, ...after(parts, match[1].length)];
  }
  return parts;
}
function hurlLine(text: string): Part[] | undefined {
  const request = requestLine.exec(text);
  if (request) {
    const [, indent, method, space, url, rest] = request;
    return [
      { type: 'space', value: indent },
      { type: 'keyword', value: method },
      { type: 'space', value: space },
      { type: 'string', value: url },
      { type: rest.trimStart().startsWith('#') ? 'comment' : 'identifier', value: rest },
    ];
  }
  if (section.test(text)) {
    return [{ type: 'typeName', value: text }];
  }
  const header = hurlHeader.exec(text);
  if (header) {
    return [
      { type: 'entity', value: header[1] },
      { type: 'sign', value: header[2] },
      { type: 'string', value: header[3] },
    ];
  }
}
function yamlLine(text: string, parts: Part[]): Part[] {
  const version = yamlVersion.exec(text);
  if (version) {
    return [
      { type: 'keyword', value: version[0].slice(0, -version[1].length) },
      { type: 'number', value: version[1] },
      ...after(parts, version[0].length),
    ];
  }
  const match = yamlKey.exec(text);
  const prefix: Part[] = match
    ? [
        { type: 'space', value: match[1] },
        { type: yamlBool.test(match[2]) ? 'class' : 'yamlKey', value: match[2] },
        { type: 'sign', value: ':' },
      ]
    : [];
  const start = match?.[0].length ?? 0;
  const tail = text.slice(start);
  const sequence = yamlSequence.exec(tail);
  if (sequence) {
    return [...prefix, { type: 'sign', value: sequence[1] }, { type: 'string', value: sequence[2] }];
  }
  if (tail.trim() === '|' || tail.trim() === '>') {
    return [...prefix, { type: 'keyword', value: tail }];
  }
  if (tail.trimStart().startsWith('${{')) {
    return [...prefix, { type: 'string', value: tail }];
  }
  const plain = scalar.exec(tail);
  if (!plain || plain[2].includes(': ') || plain[2] === '---' || plain[2] === '...') {
    return match ? [...prefix, ...after(parts, start)] : parts;
  }
  const value = plain[2];
  const type = typed.test(value) ? 'class' : 'string';
  return [...prefix, { type: 'space', value: plain[1] }, { type, value }, { type: 'comment', value: plain[3] }];
}

const desktopEntry = /^([A-Za-z0-9-]+)((?:\[[^\]]+\])?\s*=\s*)(.*)$/;
const desktopKeys = new Set(
  'Type Version Name GenericName NoDisplay Comment Icon Hidden OnlyShowIn NotShowIn DBusActivatable TryExec Exec Path Terminal Actions MimeType Categories Implements Keywords StartupNotify StartupWMClass URL PrefersNonDefaultGPU SingleMainWindow'.split(
    ' ',
  ),
);
const message = /^(\s*\.?-?[a-zA-Z][\w-]*\s*=|[ \t]+\*?\[[^\]]+\]|[ \t]+)(.*)$/;
const placeholder = /\{[^{}]*(?:\}|$)/g;
function fluentLine(text: string, parts: Part[]): Part[] {
  const match = message.exec(text);
  if (!match || text.trimStart().startsWith('#')) {
    return parts;
  }
  const result: Part[] = [{ type: 'property', value: match[1] }];
  const value = match[2];
  let pos = 0;
  for (const m of value.matchAll(placeholder)) {
    const closed = m[0].endsWith('}');
    result.push(
      { type: 'string', value: value.slice(pos, m.index) },
      { type: 'keyword', value: '{' },
      { type: 'identifier', value: m[0].slice(1, closed ? -1 : undefined) },
    );
    if (closed) {
      result.push({ type: 'keyword', value: '}' });
    }
    pos = m.index + m[0].length;
  }
  result.push({ type: 'string', value: value.slice(pos) });
  return result;
}

function configLine(text: string, parts: Part[]): Part[] {
  if (section.test(text)) {
    return [{ type: 'heading', value: text }];
  }
  const match = configValue.exec(text);
  if (!match || parts.some((t) => t.type === 'comment')) {
    return parts;
  }
  return [
    { type: 'property', value: match[1] },
    { type: 'sign', value: match[2] },
    { type: 'string', value: match[3] },
  ];
}

function templateLine(text: string, id: string, parts: Part[]): Part[] {
  if (templateComment.test(text)) {
    return [{ type: 'comment', value: text }];
  }
  const tag = templateTag.exec(text);
  if (!tag || (id === 'haml' && !tag[1].endsWith('%'))) {
    return parts;
  }
  const type = templateCommands.has(tag[2]) ? 'keyword' : 'entity';
  return [{ type: 'sign', value: tag[1] }, { type, value: tag[2] }, ...after(parts, tag[1].length + tag[2].length)];
}

function after(parts: Part[], offset: number) {
  const rest: Part[] = [];
  let pos = 0;
  for (const part of parts) {
    if (pos >= offset) {
      rest.push(part);
    } else if (pos + part.value.length > offset) {
      rest.push({ ...part, value: part.value.slice(offset - pos) });
    }
    pos += part.value.length;
  }
  return rest;
}

const nginxConstants = new Set(['on', 'off', 'none', 'any', 'default_server', 'ssl', 'http2', 'main']);

const nginxVariable = /\$(\w+)/g;
function nginxVariables(part: Part): Part | Part[] {
  if (part.type !== 'string' || !part.value.includes('$')) {
    return part;
  }
  const result: Part[] = [];
  let offset = 0;
  for (const match of part.value.matchAll(nginxVariable)) {
    result.push(
      { type: 'string', value: part.value.slice(offset, match.index + 1) },
      { type: 'interpolation', value: match[1] },
    );
    offset = match.index + match[0].length;
  }
  if (offset < part.value.length) {
    result.push({ type: 'string', value: part.value.slice(offset) });
  }
  return result;
}
const nginxTarget = /^(?:proxy_pass|fastcgi_pass|uwsgi_pass|grpc_pass|server)$/;
const addressNumber = /^\d/;
function nginxLine(text: string, parts: Part[]): Part[] {
  const tokens = text.includes('$') ? parts.flatMap(nginxVariables) : parts;

  const head = directiveLine.exec(text);
  if (!head) {
    return tokens;
  }
  const rest = after(tokens, head[1].length + head[2].length);
  const result: Part[] = [
    { type: 'space', value: head[1] },
    { type: 'keyword', value: head[2] },
  ];
  const state = { name: head[2], pattern: head[2] === 'rewrite' };
  for (const part of rest) {
    if (part.type === 'space') {
      if (result.at(-1)?.type === 'string') {
        state.pattern = false;
      }
    } else if (part.type !== 'comment') {
      nginxPart(part, state);
    }
    result.push(part);
  }
  return result;
}

function messageLine(id: string, text: string, parts: Part[]): Part[] {
  if (id === 'desktop') {
    const entry = desktopEntry.exec(text);
    if (entry) {
      return [
        { type: desktopKeys.has(entry[1]) || entry[1].startsWith('X-') ? 'keyword' : 'identifier', value: entry[1] },
        { type: 'keyword', value: entry[2] },
        { type: typed.test(entry[3]) ? 'class' : 'identifier', value: entry[3] },
      ];
    }
  }
  return id === 'fluent' ? fluentLine(text, parts) : configLine(text, parts);
}

const nginxParams = new Set(['weight', 'max_fails', 'fail_timeout']);
const nginxBoundary = new Set(['{', ';', '}']);
interface DirectiveState {
  parameter?: boolean;
  name: string;
  pattern: boolean;
}
function nginxPart(part: Part, state: DirectiveState) {
  if (nginxTarget.test(state.name) && addressNumber.test(part.value) && !state.parameter) {
    part.type = 'sign';
    return;
  }
  if (part.value === '=' || part.value === '~') {
    state.pattern = part.value === '~';
    state.parameter = part.value === '=';
    part.type = 'operator';
    return;
  }
  if (state.name === 'location' && part.value === '/' && !state.pattern) {
    part.type = 'function';
    return;
  }

  nginxArgumentPart(part, state);
}
function nginxArgumentPart(part: Part, state: DirectiveState) {
  if (part.type === 'sign' && nginxBoundary.has(part.value)) {
    state.parameter = false;
    state.name = '';
    state.pattern = false;
    return;
  }
  if (!state.name) {
    if (part.type === 'identifier' || part.type === 'property') {
      part.type = 'keyword';
    }
    state.name = part.value;
    state.pattern = part.value === 'rewrite';
  } else if (state.pattern && part.value !== '*') {
    part.type = 'string';
  } else if (part.type === 'identifier' || part.type === 'property' || part.type === 'keyword') {
    part.type = state.name === 'upstream' ? 'typeName' : nginxArgument(part.value);
  }
}
function nginxArgument(value: string) {
  if (value.startsWith('$') || nginxParams.has(value)) {
    return 'variable';
  }
  return nginxConstants.has(value) ? 'class' : 'identifier';
}

function specialLine(id: string, text: string, parts: Part[]) {
  if (id === 'make') {
    return makeLine(text, parts);
  }
  if (id === 'hjson') {
    return hjsonLine(text, parts);
  }
  if (id === 'http') {
    return httpLine(text);
  }
  if (id === 'reg') {
    return registryLine(text);
  }
  if (id === 'talonscript') {
    return talonLine(text, parts);
  }
}
const registryHeader = /^(?:Windows Registry Editor Version \d+\.\d+|REGEDIT4)$/i;
const registryKey = /^\s*\[-?HKEY_\w+.*\]\s*$/i;
const registryString = /^(\s*)("@?"|"(?:\\.|[^"\\])*"|@)(\s*=\s*)"(.*)"\s*$/;
const registryComment = /^\s*[;#]/;
function registryLine(text: string): Part[] | undefined {
  if (registryHeader.test(text)) {
    return [{ type: 'keyword', value: text }];
  }
  if (registryKey.test(text)) {
    return [{ type: 'typeName', value: text }];
  }
  if (registryComment.test(text)) {
    return [{ type: 'comment', value: text }];
  }
  const m = registryString.exec(text);
  if (!m) {
    return;
  }
  const [, indent, key, equal, content] = m;
  const name = key === '@' ? key : key.slice(1, -1);
  const quote = key === '@' ? '' : '"';
  return [
    { type: 'sign', value: indent + quote },
    { type: 'class', value: name },
    { type: 'sign', value: `${quote}${equal}"` },
    { type: 'string', value: content },
    { type: 'sign', value: text.slice(indent.length + key.length + equal.length + content.length + 1) },
  ];
}
const capture = /(<[\w.]+>)/g;
const listRef = /^(\w+)(_)(list)$/;
function talonLine(text: string, parts: Part[]): Part[] {
  const m = talonCommand.exec(text);
  const result: Part[] = [];
  if (m) {
    for (const [i, value] of m[1].split(capture).entries()) {
      if (value) {
        result.push({ type: i % 2 ? 'variable' : 'entity', value });
      }
    }
    result.push({ type: 'sign', value: ':' });
  }
  const body = m ? after(parts, m[0].length) : parts;
  return talonBody(body, result);
}
function talonBody(body: Part[], result: Part[]) {
  let depth = 0;
  let key = false;
  for (const [i, p] of body.entries()) {
    if (p.value === '(') {
      depth++;
      key = body[i - 1]?.value === 'key';
    }
    if (depth > 0 && p.type !== 'string' && p.type !== 'comment') {
      talonArgument(p, key, result);
    } else {
      result.push(p);
    }
    if (p.value === ')') {
      depth = Math.max(0, depth - 1);
    }
  }
  return result;
}
function talonArgument(p: Part, key: boolean, out: Part[]) {
  const m = listRef.exec(p.value);
  if (m) {
    out.push({ type: 'variable', value: m[1] }, { type: 'operator', value: m[2] }, { type: 'class', value: m[3] });
  } else {
    out.push({ type: key && (p.value === '(' || p.value === ')') ? 'function' : 'variable', value: p.value });
  }
}

const makeTarget = /^([^\s#:=][^:=]*?)(\s*:{1,2})(?!=)/;
function makeLine(text: string, parts: Part[]) {
  const m = makeTarget.exec(text);
  const out: Part[] = m
    ? [
        { type: 'function', value: m[1] },
        { type: 'sign', value: m[2] },
      ]
    : [];
  const rest = m ? after(parts, m[0].length) : parts;
  for (const p of rest) {
    if (p.type === 'property') {
      p.type = 'identifier';
    }
    if (m && p.value === '\\') {
      p.type = 'class';
    }
    out.push(p);
  }
  return out;
}
const unquotedValue = /^(\s*[\w.-]+\s*:\s*)([a-zA-Z][^,#{}[\]"]*)$/;
function hjsonLine(text: string, parts: Part[]): Part[] | undefined {
  const m = unquotedValue.exec(text);
  if (!m || typed.test(m[2])) {
    return;
  }
  const rest = after(parts, m[1].length);
  if (rest.length === 0) {
    return;
  }
  return [...parts.slice(0, parts.length - rest.length), { type: 'string', value: m[2] }];
}
const httpVersion = /^(\s*HTTP)(\/)(\d(?:\.\d)?)$/;
function httpLine(text: string): Part[] | undefined {
  const request = requestLine.exec(text);
  if (request) {
    const [, indent, method, space, url, tail] = request;
    const parts: Part[] = [
      { type: 'space', value: indent },
      { type: 'keyword', value: method },
      { type: 'jsxliterals', value: space + url },
    ];
    const version = httpVersion.exec(tail);
    if (version) {
      parts.push(
        { type: 'keyword', value: version[1] },
        { type: 'sign', value: '/' },
        { type: 'number', value: version[3] },
      );
    } else {
      parts.push({ type: 'jsxliterals', value: tail });
    }
    return parts;
  }
  const header = hurlHeader.exec(text);
  if (header) {
    return [
      { type: 'entity', value: header[1] },
      { type: 'keyword', value: header[2] },
      { type: 'string', value: header[3] },
    ];
  }
}

export function sqlBatchLine(text: string, parts: Part[]): Part[] {
  if (sqlBatch.test(text)) {
    return parts.map((part) =>
      (part.type === 'identifier' || part.type === 'class') && part.value.toLowerCase() === 'go'
        ? { type: 'keyword', value: part.value }
        : part,
    );
  }
  return parts;
}
