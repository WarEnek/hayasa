import type { Part } from './parts.js';

type Role = Part['type'];
type Selector = Partial<Record<keyof typeof fields, string>>;
type Branch = readonly [Role, ...Selector[]];
export type ContextGrammar = Partial<Record<Role, readonly Branch[]>>;
interface Rule {
  role: Role;
  conditions: { read: Reader; value: string }[];
}
interface Compiled {
  rules: Partial<Record<Role, Rule[]>>;
  scope: boolean;
  local: boolean;
  history: boolean;
  contextual: boolean;
  lineFields: Set<string>;
}
// Retain only the compiled rules for languages that have actually been used.
export type PaintFactory = () => ContextGrammar;
const cache = new WeakMap<PaintFactory, Compiled>();
type BasePaint = (part: Part) => Role;

// Resolve colors from the original tokens. Never feed an override back into
// parsing (particularly for embedded languages and incomplete literals).
export function applyContextPaint(id: string, source: string[], lines: Part[][], basePaint: BasePaint, grammar?: PaintFactory) {
  if (!grammar || !usesContext(id, lines)) {
    return;
  }
  const compiled = cache.get(grammar) ?? compile(grammar);
  const { rules } = compiled;
  const row: Lexeme[] = [];
  const view: View = { row, i: 0, context: undefined };
  // Reuse slots only within this call. The active row must end at its
  // own length for lookahead, even when the previous row was longer.
  const pool: Lexeme[] = [];
  const protectComments = protectSourceComments(id, lines);
  const state: Context = {
    brackets: [],
    blocks: [],
    prior: '',
    terminator: '',
    fence: '',
    previousOption: '',
    previousEnd: '',
  };
  function needsPaint(part: Part) {
    return rules[part.type] ||
      (compiled.scope && part.type !== 'string' && part.type !== 'comment' && bracket.test(part.value));
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Only selectors that read previous lines need state from an unmatched row.
    if (!compiled.history && !line.some(needsPaint)) continue;
    // RST only carries fence state between lines. Plain prose without a
    // selector trigger or backtick cannot affect this or any later line.
    if (line.length === 1 && id === 'rst' && line[0].type === 'identifier' &&
        !/^\s*[#\d]|[*:\[\]\x60]/.test(line[0].value)) continue;
    // INI only carries fence state. In ABAP the only prior-word selector
    // tests for "get", which the leading comment marker rules out.
    if (line.length === 1 && line[0].type === 'comment' && (id === 'abap' || id === 'ini') &&
        /^[*";#]/.test(line[0].value)) {
      state.prior = '';
      continue;
    }
    lexemes(line, state, compiled, row, pool);
    view.context = compiled.contextual || compiled.history
      ? lineContext(row, state, source[i] ?? '', compiled.lineFields)
      : undefined;
    let split = false;
    for (let j = 0; j < row.length; j++) {
      const atom = row[j];
      const options = rules[atom.type];
      if (!options || literalEscape(id, line[atom.index]) || (protectComments && atom.type === 'comment')) continue;
      view.i = j;
      const paint = resolve(options, view);
      if (!paint) continue;
      const part = line[atom.index];
      // Whole-token changes need no second pass. Keep partial edits separate
      // so splitPaint never applies a semantic override twice.
      if (atom.value.length === part.value.length) {
        const base = basePaint(part);
        if (paint !== base) line[atom.index] = { type: part.type, value: part.value, paint: semanticPaint(base, paint) };
      } else {
        atom.paint = paint;
        split = true;
      }
    }
    if (split) lines[i] = splitPaint(line, row, basePaint);
  }
}

function protectSourceComments(id: string, lines: Part[][]) {
  if (id !== 'ocaml') {
    return false;
  }
  return !lines.some((line) => line[0]?.value === 'utop' && line.some((p) => p.value === '#'));
}

const bracket = /[()[\]{}]/;
const contextHeader = /^\*{3} (?=\S)/;
const mermaidFence = /^\s*\x60{3}mermaid\b/;
function usesContext(id: string, lines: Part[][]) {
  if (id === 'mermaid') {
    return lines.some((line) => mermaidFence.test(line.map((p) => p.value).join('')));
  }
  if (id === 'diff') {
    return lines.some((line) => contextHeader.test(line[0]?.value ?? ''));
  }
  return true;
}
function compile(grammar: PaintFactory) {
  const rules: Record<string, Rule[]> = Object.create(null);
  const fields = new Set<string>();
  for (const [type, branches] of Object.entries(grammar())) {
    const list: Rule[] = [];
    for (const [role, ...alternatives] of branches) {
      for (const alternative of alternatives) {
        const conditions = Object.entries(alternative).map(([key, value]) => {
          fields.add(key);
          const read = readers.get(key);
          if (!read) {
            throw new Error(`Unknown syntax selector ${key}`);
          }
          return { read, value };
        });
        list.push({ role, conditions });
      }
    }
    rules[type] = list;
  }
  const uses = (...keys: string[]) => keys.some(key => fields.has(key));
  const compiled = {
    rules,
    lineFields: fields,
    contextual: uses('indent', 'indexed', 'update', 'stars', 'assignment', 'parameters'),
    scope: uses('scope', 'block', 'outer'),
    local: uses('owner', 'field', 'quote', 'previousName'),
    history: uses('prior', 'terminator', 'previousEnd', 'previousOption', 'fence'),
  };
  cache.set(grammar, compiled);
  return compiled;
}

function resolve(rules: Rule[], view: View) {
  alternatives: for (let k = 0; k < rules.length; k++) {
    const rule = rules[k];
    const conditions = rule.conditions;
    for (let j = 0; j < conditions.length; j++) {
      const test = conditions[j];
      if (test.read(view) !== test.value) continue alternatives;
    }
    return rule.role;
  }
}

const escapedClass = /^\\[dDwWsSbB]$/;
function literalEscape(id: string, part: Part) {
  return id === 'regexp' && escapedClass.test(part.value);
}
function splitPaint(parts: Part[], row: Lexeme[], basePaint: BasePaint) {
  const result: Part[] = [];
  let i = 0;
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    let cursor = 0;
    const paint = basePaint(part);
    while (i < row.length && row[i].index === index) {
      const atom = row[i++];
      if (!atom.paint || atom.paint === paint) {
        continue;
      }
      if (cursor < atom.offset) {
        result.push({ type: part.type, paint, value: part.value.slice(cursor, atom.offset) });
      }
      result.push({ type: part.type, paint: semanticPaint(paint, atom.paint), value: atom.value });
      cursor = atom.offset + atom.value.length;
    }
    if (cursor === 0) {
      result.push(part);
    } else if (cursor < part.value.length) {
      result.push({ type: part.type, paint, value: part.value.slice(cursor) });
    }
  }
  return result;
}

// Retain the semantic CSS category when the palette draws a number or
// a tag in the surrounding text color.
function semanticPaint(base: Role, paint: Role): Role {
  if (base === 'number') {
    if (paint === 'sign') {
      return 'plainNumber';
    }
    if (paint === 'keyword') {
      return 'operatorNumber';
    }
    if (paint === 'string') {
      return 'stringNumber';
    }
  }
  if (base === 'entity' || base === 'componentTag') {
    if (paint === 'sign') {
      return 'tagDelimiter';
    }
    if (paint === 'class') {
      return 'componentTag';
    }
  }
  return paint;
}
const quotedWords = /(?<=\\)[abfnrtv]|[\p{L}]+|[0-9]+|[^\s]/gu;
const words = /[\p{L}]+|[0-9]+|[^\s]/gu;
const letter = /^\p{L}/u;
const upper = /^\p{Lu}/u;
const lower = /\p{Ll}/u;
const camel = /\p{Lu}/u;
const separators = new Set(['(', '[', '{']);
const close = new Map([
  [')', '('],
  [']', '['],
  ['}', '{'],
]);
class Lexeme {
  value!: string;
  type!: Role;
  paint?: Role;
  form!: string;
  offset!: number;
  start!: number;
  index!: number;
  scope!: string;
  block!: string;
  outer!: string;
  quote!: string;
  owner!: string;
  field!: string;
  previousName!: string;
}
interface Context {
  brackets: string[];
  blocks: string[];
  prior: string;
  terminator: string;
  fence: string;
  previousOption: string;
  previousEnd: string;
}
interface RowState {
  owners: string[];
  quote: string;
  previous: string;
  field: string;
  length: number;
}

function wordPattern(part: Part) {
  return part.type === 'string' ? quotedWords : words;
}
// The complete token is a single lexeme in the common case. Classify ASCII
// identifiers in one pass, leaving mixed tokens and Unicode to the grammar.
function asciiForm(text: string) {
  let capitals = false;
  let lowercase = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 65 && c <= 90) capitals = true;
    else if (c >= 97 && c <= 122) lowercase = true;
    else if (text.length === 1 && c > 32 && c < 127) return c >= 48 && c <= 57 ? 'digits' : text;
    else return;
  }
  if (!capitals) return 'word';
  return !lowercase ? 'caps' : text.charCodeAt(0) < 97 ? 'title' : 'camel';
}
function lexemes(parts: Part[], state: Context, compiled: Compiled, atoms: Lexeme[], pool: Lexeme[]) {
  let count = 0;
  const local: RowState = { owners: [], quote: '', previous: '', field: '', length: 0 };
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    const text = part.value;
    if (!text || text === ' ' || text === '\t' || (part.type === 'space' && !/\S/.test(text))) {
      local.length += text.length;
      continue;
    }
    const form = asciiForm(text);
    if (form) {
      append(text, 0, index, part.type, form);
    } else {
      const pattern = wordPattern(part);
      pattern.lastIndex = 0;
      for (let match; (match = pattern.exec(text));) append(match[0], match.index, index, part.type, asciiForm(match[0]) ?? shape(match[0]));
    }
    local.length += text.length;
  }

  atoms.length = count;
  function append(value: string, offset: number, index: number, type: Role, form: string) {
    const structural = compiled.scope && type !== 'comment' && type !== 'string';
    const name = form === 'word' || form === 'camel' || form === 'title' || form === 'caps';
    if (!name) {
      if (compiled.local) updateLocal(local, value);
      if (structural) popScope(state, value);
    }
    const depth = state.brackets.length;
    const atom = (pool[count] ??= new Lexeme());
    atoms[count++] = atom;
    atom.value = value;
    atom.type = type;
    atom.form = form;
    atom.paint = undefined;
    atom.start = local.length + offset;
    atom.offset = offset;
    atom.index = index;
    if (compiled.scope) {
      atom.scope = depth ? state.brackets[depth - 1] : 'root';
      atom.block = depth ? state.blocks[depth - 1] : 'root';
      atom.outer = depth > 1 ? state.brackets[depth - 2] : 'root';
    }
    if (compiled.local) {
      atom.quote = local.quote;
      atom.owner = local.owners.length ? local.owners[local.owners.length - 1] : '';
      atom.field = local.field;
      atom.previousName = local.previous;
    }
    if (name) {
      if (compiled.local) local.previous = value.toLowerCase();
    } else if (structural) pushScope(state, atoms, value);
  }
}
function pushScope(state: Context, row: Lexeme[], value: string) {
  if (separators.has(value)) {
    state.brackets.push(value);
    state.blocks.push(row[0].value.toLowerCase());
  }
}
function popScope(state: Context, value: string) {
  const end = close.get(value);
  if (end && end === state.brackets.at(-1)) {
    state.brackets.pop();
    state.blocks.pop();
  }
}
function updateLocal(row: RowState, value: string) {
  if (value === ':') {
    row.field = 'type';
  }
  if (value === '=' || value === ';') {
    row.field = '';
  }
  if (separators.has(value)) {
    row.owners.push(row.previous);
  }
  if (close.has(value)) {
    row.owners.pop();
  }
  if (value === '"' || value === "'" || value === '\x60') {
    if (!row.quote || row.quote === value) {
      row.quote = row.quote ? '' : value;
    }
  }
}
function shape(value: string) {
  if (/^\d/.test(value)) return 'digits';
  if (!letter.test(value)) {
    return value;
  }
  if (upper.test(value)) {
    return lower.test(value) ? 'title' : 'caps';
  }
  return camel.test(value) ? 'camel' : 'word';
}

const tick = /^\s*\x60{3}(\w*)/;
const digitsInName = /\p{L}\d/u;
const separated = /^\s/;
const member = /\bwith\b/;
const endMatch = /^\s*\*{3}/;
const parameter = /\w=/;
const multiField = /=[^=]*=/;
function lineContext(row: Lexeme[], state: Context, text: string, fields: Set<string>) {
  const match = fields.has('fence') && tick.exec(text);
  const fence = state.fence;
  if (match) {
    state.fence = fence ? '' : match[1] || 'raw';
  }
  const assignment = (fields.has('assignment') || fields.has('previousOption')) && parameter.test(text)
    ? 'assignment'
    : 'bare';
  const context = {
    prior: state.prior,
    terminator: state.terminator,
    fence: fence || state.fence || 'none',
    indent: separated.test(text) ? 'indented' : 'flush',
    indexed: fields.has('indexed') && digitsInName.test(text) ? 'indexed' : 'simple',
    update: member.test(text) ? 'with' : 'plain',
    stars: endMatch.test(text) ? 'stars' : '',
    assignment,
    previousOption: state.previousOption,
    previousEnd: state.previousEnd,
    parameters: fields.has('parameters') && multiField.test(text) ? 'multiple' : 'one',
  };
  state.previousOption = assignment;
  state.prior = row[0]?.value.toLowerCase() ?? '';
  state.terminator = row.at(-1)?.form ?? 'blank';
  if (row.length > 0) {
    state.previousEnd = state.terminator;
  }
  return context;
}

interface View {
  row: Lexeme[];
  i: number;
  context: ReturnType<typeof lineContext> | undefined;
}
type Reader = (view: View) => string | undefined;
// Only compute contextual values that a grammar actually inspects.
const fields = {
  form: ({ row, i }) => row[i].form,
  after: ({ row, i }) => row[i - 1]?.form ?? 'start',
  before: ({ row, i }) => row[i + 1]?.form ?? 'end',
  left: ({ row, i }) => row[i - 1]?.type ?? 'start',
  right: ({ row, i }) => row[i + 1]?.type ?? 'end',
  scope: ({ row, i }) => row[i].scope,
  head: ({ row }) => row[0].form,
  initial: ({ row }) => row[0].type,
  joinedLeft: ({ row, i }) => joined(row[i - 1], row[i]),
  joinedRight: ({ row, i }) => joined(row[i], row[i + 1]),
  back: ({ row, i }) => row[i - 2]?.form ?? 'start',
  ahead: ({ row, i }) => row[i + 2]?.form ?? 'end',
  first: ({ row, i }) => (row[i - 1]?.index === row[i].index ? 'inside' : 'first'),
  last: ({ row, i }) => (row[i + 1]?.index === row[i].index ? 'inside' : 'last'),
  tail: ({ row }) => row.at(-1)?.form ?? 'end',
  word: ({ row, i }) => row[i].value.toLowerCase(),
  follows: ({ row, i }) => row[i - 1]?.value.toLowerCase() ?? '',
  precedes: ({ row, i }) => row[i + 1]?.value.toLowerCase() ?? '',
  begins: ({ row }) => row[0].value.toLowerCase(),
  outer: ({ row, i }) => row[i].outer,
  block: ({ row, i }) => row[i].block,
  quote: ({ row, i }) => row[i].quote,
  owner: ({ row, i }) => row[i].owner,
  field: ({ row, i }) => row[i].field,
  previousName: ({ row, i }) => row[i].previousName,
  aheadWord: ({ row, i }) => row[i + 2]?.value.toLowerCase() ?? '',
  backWord: ({ row, i }) => row[i - 2]?.value.toLowerCase() ?? '',
  width: ({ row, i }) => (row[i].value.length === 1 ? 'single' : 'multi'),
  prior: ({ context }) => context?.prior,
  terminator: ({ context }) => context?.terminator,
  fence: ({ context }) => context?.fence,
  indent: ({ context }) => context?.indent,
  indexed: ({ context }) => context?.indexed,
  update: ({ context }) => context?.update,
  stars: ({ context }) => context?.stars,
  assignment: ({ context }) => context?.assignment,
  previousOption: ({ context }) => context?.previousOption,
  previousEnd: ({ context }) => context?.previousEnd,
  parameters: ({ context }) => context?.parameters,
} satisfies Record<string, Reader>;
const readers = new Map(Object.entries(fields));
function joined(left: Lexeme | undefined, right: Lexeme | undefined) {
  return left && right && left.start + left.value.length === right.start ? 'tight' : 'loose';
}
