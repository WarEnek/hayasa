import type { Part } from './parts.js';

const declarations = new Set([
  'defun',
  'defmacro',
  'defsubst',
  'defgeneric',
  'defmethod',
  'defcustom',
  'defvar',
  'defparameter',
  'defconstant',
]);
const clarityTypes = new Set(
  'int uint principal bool trait tuple list buff string-ascii string-utf8 optional response'.split(' '),
);
const clarityValues = new Set('tx-sender contract-caller block-height burn-block-height true false none'.split(' '));
const unsigned = /^u\d+$/;
const symbol = /^[\p{L}_$][\p{L}\p{N}_.?!'-]*$/u;
const vhdlTypes =
  /^(?:integer|natural|positive|real|time|string|boolean|std_logic(?:_vector)?|unsigned|signed|bit(?:_vector)?)$/i;
const odinType = /^(?:[iu](?:8|16|32|64|128|nt)|f(?:16|32|64)|uint|bool|byte|rune|c?string|uintptr|rawptr)$/;
const special = new Map<string, (words: Part[]) => void>([
  ['clarity', clarity],
  ['polar', polar],

  ['vhdl', vhdl],
  ['odin', odin],
  ['tcl', tcl],
  ['gn', gn],
  ['sdbl', queryWords],
  ['lean', leanNames],
  ['rel', relations],
  ['gdresource', resourceNames],
  ['kotlin', kotlinImports],
  ['csharp', namespaces],
  ['go', goTypes],
  ['java', javaNames],
  ['php', phpNames],
  ['vb', visualBasic],
  ['rosmsg', messageTypes],

  ['lua', luaNames],
  ['toml', tomlNames],
  ['swift', swiftNames],
  ['gleam', callSites],
  ['luau', callSites],
  ['gnuplot', plotSettings],
  ['fish', shellBuiltins],
  ['graphql', graphqlNames],
  ['narrat', dialogue],

  ['terraform', terraform],
  ['dotenv', environment],
  ['jsonnet', jsonnet],
  ['cobol', cobol],
  ['bicep', plainProperties],
  ['pkl', plainProperties],
  ['racket', racket],
  ['qml', qml],
  ['kusto', kusto],
  ['imba', imba],
  ['gdshader', shader],
  ['r', rNames],
]);
export function dialectNames(id: string, parts: Part[]) {
  if (id === 'powershell') {
    powershell(parts);
    return;
  }
  const apply = special.get(id);

  if (id === 'c') {
    cNames(
      parts.filter((p) => p.type !== 'space' && p.value.length > 0),
      parts[0]?.type === 'space',
    );
  }
  if (apply) {
    apply(parts.filter((p) => p.type !== 'space' && p.value.length > 0));
  }
}
function isName(p: Part) {
  return (p.type === 'identifier' || p.type === 'class' || p.type === 'property') && symbol.test(p.value);
}
// Quoted forms and top-level association lists contain data, not calls.
interface FormState {
  prev: string;
  before: string;
  depth: number;
  dataDepth: number;
}
export function lispForms(lines: Part[][]) {
  const state: FormState = { prev: '', before: '', depth: 0, dataDepth: 0 };
  for (const line of lines) {
    for (const p of line) {
      if (!p.value || p.type === 'space' || p.type === 'comment') {
        continue;
      }
      visitForm(p, state);
      state.before = state.prev;
      state.prev = p.value;
    }
  }
}
function visitForm(p: Part, state: FormState) {
  const { prev, before, depth, dataDepth } = state;
  if (p.value === '(') {
    state.depth++;
    if (!dataDepth && (prev === "'" || prev === 'quote')) {
      state.dataDepth = state.depth;
    }
    return;
  }
  if (p.value === ')') {
    if (depth === dataDepth) {
      state.dataDepth = 0;
    }
    state.depth = Math.max(0, depth - 1);
    return;
  }
  if (dataDepth) {
    return;
  }
  if (depth === 2 && before === '(' && prev === '(' && p.value.toLowerCase() !== 'lambda') {
    state.dataDepth = 1;
    return;
  }
  lispName(p, prev, before);
}
function lispName(p: Part, prev: string, before: string) {
  if (!isName(p)) {
    return;
  }
  if (declarations.has(prev) || (prev === ':' && before !== ':')) {
    p.type = 'function';
  } else if (prev === '(') {
    p.type = 'class';
  }
}
function clarity(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (clarityTypes.has(p.value) || (words[i - 1]?.value === '(' && words[i - 2]?.value.startsWith('define-'))) {
      p.type = 'typeName';
    } else if (unsigned.test(p.value)) {
      p.type = 'number';
    } else if (clarityValues.has(p.value)) {
      p.type = 'class';
    }
  }
}
const polarStatement = new Set(['test', 'setup', 'assert', 'assert_not', 'actor', 'resource']);
const polarBuiltin = new Set(['and', 'or', 'not', 'matches', 'on', 'false', 'true', 'in']);
function polar(words: Part[]) {
  const head = words[0]?.value;
  const predicate =
    words.some((p) => p.value === 'if' || p.value === ':') ||
    polarStatement.has(head) ||
    words.some((p, i) => p.value === '{' && words[i + 1]?.type === 'string');
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1];
    if (polarStatement.has(p.value)) {
      p.type = i === 0 ? 'keyword' : 'identifier';
    } else if (polarBuiltin.has(p.value) || (p.value === 'if' && prev?.type === 'string')) {
      p.type = 'class';
    } else if (p.value === '=') {
      p.type = 'keyword';
    } else {
      polarName(words, i, predicate);
    }
  }
}
function polarName(words: Part[], i: number, head: boolean) {
  const p = words[i];
  const prev = words[i - 1];
  if ((isName(p) || p.value === 'allow') && words[i + 1]?.value === '(') {
    p.type = head ? 'class' : 'identifier';
  } else if (p.type === 'property' || (prev?.value === 'matches' && p.type === 'typeName')) {
    p.type = 'identifier';
  } else if ((p.value === '{' && words[i + 1]?.type === 'string') || (p.value === '}' && prev?.type === 'string')) {
    p.type = 'class';
  }
}
function vhdl(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    const prev = words[i - 1]?.value.toLowerCase();
    if (prev === 'entity' || prev === 'architecture' || prev === 'of' || prev === 'component') {
      p.type = 'typeName';
    } else if (vhdlTypes.test(p.value)) {
      p.type = 'class';
    } else if (prev === '.' && p.type === 'property') {
      p.type = 'identifier';
    }
  }
}
function odin(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (words[i + 1]?.value === ':') {
      p.type = odinBinding(words[i + 3]?.value);
    } else if (words[i + 1]?.value === '=' && words[i + 2]?.value !== '=') {
      p.type = 'variable';
    } else if (odinType.test(p.value)) {
      p.type = 'class';
    }
  }
}
function odinBinding(value: string | undefined) {
  if (value === 'proc') {
    return 'function';
  }
  return value === 'struct' || value === 'union' || value === 'enum' ? 'typeName' : 'variable';
}
function tcl(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (words[i - 1]?.value === 'proc') {
      p.type = 'function';
    } else if (p.value.startsWith('$')) {
      p.type = 'class';
    }
  }
}

const gnBuiltins = new Set(
  'import assert declare_args defined exec_script foreach get_label_info get_path_info get_target_outputs getenv not_needed print process_file_template read_file rebase_path set_default_toolchain set_defaults set_sources_assignment_filter string_join string_replace string_split write_file action action_foreach bundle_data copy create_bundle executable generated_file group loadable_module shared_library source_set static_library target template tool toolchain config pool'.split(
    ' ',
  ),
);
const gnProperties = new Set(
  'sources testonly data data_deps deps public_deps public sources_assignment_filter configs public_configs visibility defines include_dirs cflags cflags_c cflags_cc ldflags libs lib_dirs outputs inputs script args output_name output_dir'.split(
    ' ',
  ),
);
function gn(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.value === 'if' || p.value === 'else') {
      p.type = 'keyword';
    } else if (gnBuiltins.has(p.value) || gnProperties.has(p.value) || literals.test(p.value)) {
      p.type = 'class';
    } else if (isName(p) && words[i + 1]?.value !== '(') {
      p.type = 'variable';
    }
  }
}
function imba(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (words[i - 1]?.value === 'def' || words[i - 1]?.value === 'tag') {
      p.type = 'function';
    } else if (words[i + 1]?.value === ':' || words[i - 1]?.value === ':') {
      p.type = 'class';
    } else if (words[i - 1]?.value === '<' && i === 1) {
      p.type = 'entity';
    }
  }
}
function shader(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (words[i - 1]?.value === 'render_mode') {
      p.type = 'typeName';
    } else if (words[i - 1]?.type === 'class' && words[i + 1]?.value !== '(') {
      p.type = 'variable';
    }
  }
}
function rNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (words[i + 1]?.value === '(') {
      p.type = 'function';
    } else if (p.value.includes('.') || p.value.startsWith('$') || words[i + 1]?.value === '<') {
      p.type = 'variable';
    }
  }
}

const hclBlock =
  /^(?:resource|data|module|output|variable|locals|provider|terraform|dynamic|moved|import|check|backend)$/;
const literals = /^(?:true|false|null)$/;
function terraform(words: Part[]) {
  const header = hclBlock.test(words[0]?.value) && words.at(-1)?.value === '{';
  for (let i = 0; i < words.length; i++) {
    terraformName(words, i, header);
  }
}
function terraformName(words: Part[], i: number, header: boolean) {
  const p = words[i];
  if (header && i === 0) {
    p.type = 'typeName';
  } else if (header && p.type === 'string') {
    p.type = 'class';
  } else if (p.type === 'property' && p.value.startsWith('"')) {
    p.type = 'string';
  } else if (p.type === 'property') {
    p.type = 'identifier';
  } else if (p.value === '.' || (p.value === '=' && words[i - 1]?.type !== 'string')) {
    p.type = 'keyword';
  } else if (literals.test(p.value) || (isName(p) && words[i + 1]?.value === '(')) {
    p.type = 'class';
  }
}
function plainProperties(words: Part[]) {
  for (const p of words) {
    if (p.type === 'property') {
      p.type = 'identifier';
    }
    if (literals.test(p.value)) {
      p.type = 'class';
    }
  }
}
const environmentLiteral = new Set(['comment', 'string']);
function environment(words: Part[]) {
  let interpolation = false;
  const equal = words.findIndex((p) => p.value === '=');
  for (const [i, p] of words.entries()) {
    if (environmentLiteral.has(p.type)) {
      continue;
    }
    if (p.value === '=') {
      p.type = 'keyword';
    } else if (i < equal) {
      p.type = environmentKey(p.value);
    } else if (interpolationStart(words, i)) {
      p.type = 'keyword';
      interpolation = true;
    } else if (interpolation && p.value === '}') {
      p.type = 'keyword';
      interpolation = false;
    } else if (interpolation) {
      p.type = environmentValue(p.value);
    } else {
      p.type = 'jsxliterals';
    }
  }
}
function jsonnet(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.type !== 'property' || words[i + 1]?.value !== ':') {
      continue;
    }
    p.type = p.value.startsWith('"') || p.value.startsWith("'") ? 'string' : 'variable';
    words[i + 1].type = p.type === 'string' ? 'keyword' : 'variable';
  }
}
const cobolWord = /^[a-z][\w-]*$/i;
const comparison = /^[<>=]+$/;
function cobol(words: Part[]) {
  for (let i = 0; i < words.length; i++) {
    cobolName(words, i);
  }
}
function cobolName(words: Part[], i: number) {
  const p = words[i];
  if (comparison.test(p.value) || p.value.toUpperCase() === 'GIVING') {
    p.type = 'keyword';
  }
  if ((p.type === 'property' || p.type === 'class') && cobolWord.test(p.value)) {
    if (words[i - 2]?.value.toUpperCase() === 'PROGRAM-ID' || words[i - 1]?.value.toUpperCase() === 'PROGRAM') {
      p.type = 'typeName';
    } else if (p.value === 'TRUE' || p.value === 'FALSE') {
      p.type = 'class';
    } else if (words[i - 1]?.value.toUpperCase() === 'PIC') {
      p.type = 'keyword';
    } else {
      p.type = 'identifier';
    }
  }
}
function racket(words: Part[]) {
  if (words[0]?.value === '#' && words[1]?.value === 'lang') {
    words[0].type = 'keyword';
    words[1].type = 'keyword';
  }
}
const handler = /^on[A-Z]/;
function qml(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (words[i + 1]?.value === ':' && handler.test(p.value)) {
      p.type = 'keyword';
      if (i >= 2 && words[i - 1].value === '.') {
        words[i - 2].type = 'keyword';
      }
    }
  }
}

function kusto(words: Part[]) {
  for (const [i, word] of words.entries()) {
    if (isName(word) && words[i - 1]?.value === 'let') {
      word.type = 'typeName';
    }
    if (isName(word) && words[i + 1]?.value === '(' && word.value.startsWith('format_')) {
      word.type = 'class';
    }
    if (
      word.type === 'class' &&
      words[i + 1]?.value === '(' &&
      (word.value === 'datetime' || word.value === 'timespan')
    ) {
      word.type = 'keyword';
    }
  }
}

const sdblOperators = new Set(['=', ',', '<>', '+', '-', '*', '/']);
function queryWords(words: Part[]) {
  for (const word of words) {
    if (word.type === 'property' || (word.type === 'class' && symbol.test(word.value))) {
      word.type = 'identifier';
    }
    if (word.type === 'sign' && sdblOperators.has(word.value)) {
      word.type = 'keyword';
    }
  }
}
const leanDef = new Set(['def', 'theorem', 'lemma', 'structure', 'inductive', 'class', 'abbrev']);
function leanNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!isName(p)) {
      continue;
    }
    if (leanDef.has(words[i - 1]?.value)) {
      p.type = 'function';
    } else if (p.type === 'class') {
      p.type = 'identifier';
    }
  }
}
const relationVariable = /^[A-Z]/;
function relations(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.type === 'class' && symbol.test(p.value)) {
      p.type = 'identifier';
    }
    if (p.value === '=' || p.value === '@') {
      p.type = 'keyword';
    }
    if (isName(p) && words[i - 1]?.value === ':' && !relationVariable.test(p.value)) {
      p.type = 'variable';
      words[i - 1].type = 'variable';
    }
  }
}
function resourceNames(words: Part[]) {
  const isHeader = words[0]?.value === '[';
  for (const [i, p] of words.entries()) {
    if (p.type === 'string' && (words[i - 1]?.value === '(' || (isHeader && words[i - 1]?.value === '='))) {
      p.type = 'class';
    }
    if (words[i - 1]?.value === '/' && words[i + 1]?.value === '/') {
      p.type = 'jsxliterals';
    }
  }
}
function kotlinImports(words: Part[]) {
  if (words[0]?.value !== 'import' && words[0]?.value !== 'package') {
    return;
  }
  for (const p of words.slice(1)) {
    if (p.type === 'comment' || p.type === 'keyword') {
      continue;
    }
    if (p.value === '.' || isName(p) || p.value.startsWith('\x60')) {
      p.type = 'typeName';
    }
  }
}

function namespaces(words: Part[]) {
  const qualified = (words[0]?.value === 'using' && words[1]?.value !== '(') || words[0]?.value === 'namespace';
  for (let i = 0; i < words.length; i++) {
    csharpName(words, i, qualified);
  }
}
function csharpName(words: Part[], i: number, qualified: boolean) {
  const p = words[i];
  const prev = words[i - 1]?.value;
  const next = words[i + 1]?.value;
  if (p.value === 'var' || p.value === 'string' || (p.value === '>' && prev === '=')) {
    p.type = 'keyword';
  } else if (p.type === 'property' && qualified) {
    p.type = 'typeName';
  } else if (csharpBinding(words, i)) {
    p.type = 'typeName';
  } else if (p.type === 'property' && next === '<') {
    p.type = 'function';
  } else if ((p.type === 'property' && next !== '(') || (p.type === 'typeName' && next === '.' && !qualified)) {
    p.type = 'identifier';
  }
}
const exported = /^\p{Lu}/u;
const javaBuiltins = /^(?:String|boolean|byte|char|short|int|long|float|double|void)$/;
function javaNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1];
    const next = words[i + 1];
    if (
      p.type === 'identifier' &&
      (next?.value === ')' || next?.value === ',') &&
      (prev?.type === 'typeName' || prev?.value === ']' || javaBuiltins.test(prev?.value))
    ) {
      p.type = 'variable';
    }
  }
  for (const [i, p] of words.entries()) {
    if (javaBuiltins.test(p.value)) {
      p.type = 'keyword';
    } else if (p.type === 'property' && words[i + 1]?.value !== '(') {
      p.type = 'identifier';
    } else if (
      p.type === 'typeName' &&
      words[i - 1]?.value !== 'class' &&
      words[i - 1]?.value !== 'new' &&
      words[i + 1]?.value !== '('
    ) {
      p.type = 'identifier';
    }
  }
}
const phpMagic = /^__(?:DIR|FILE|LINE|CLASS|FUNCTION|METHOD|NAMESPACE|TRAIT)__$/;
function phpNames(words: Part[]) {
  const namespace = words[0]?.value === 'namespace';
  for (let i = 0; i < words.length; i++) {
    phpName(words, i, namespace);
  }
}
function phpName(words: Part[], i: number, namespace: boolean) {
  const p = words[i];
  const prev = words[i - 1]?.value;
  if (phpOperator(words, i)) {
    p.type = 'keyword';
  } else if ((p.value === 'php' && prev === '?') || p.value === '$this' || phpMagic.test(p.value)) {
    p.type = 'class';
  } else if (namespace && i > 0 && (isName(p) || p.value === '\\')) {
    p.type = 'typeName';
  } else if (words[0]?.value === 'use' && p.value === '\\') {
    p.type = 'class';
  } else if (isName(p) && (prev === 'as' || prev === 'class' || prev === 'extends' || prev === 'implements')) {
    p.type = 'typeName';
  }
}
const cType = /^(?:(?:un)?signed|char|int|short|long|float|double|void|size_t|bool)$/;
function callSites(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (isName(p) && words[i + 1]?.value === '(') {
      p.type = 'function';
    }
    if (p.value === ':' && words[i - 1]?.value === ')') {
      p.type = 'sign';
    }
    if (words[i - 1]?.value === ':' && (p.value === 'number' || p.value === 'string' || p.value === 'boolean')) {
      p.type = 'class';
    }
  }
}
function plotSettings(words: Part[]) {
  if (
    words.length > 1 &&
    (words[0].value === 'set' || words[0].value === 'unset') &&
    words[1].type !== 'comment' &&
    !words[1].value.startsWith('no')
  ) {
    words[1].type = 'class';
  }
}
const fishCommands = new Set(
  'set set_color echo printf read test cd pwd string contains count status math command functions type source'.split(
    ' ',
  ),
);
function shellBuiltins(words: Part[]) {
  for (const p of words) {
    if (fishCommands.has(p.value)) {
      p.type = 'class';
    }
  }
}
function cNames(words: Part[], indented: boolean) {
  const declaration = !indented && words[0]?.type === 'keyword' && words[2]?.value === '(';
  for (let i = 0; i < words.length; i++) {
    cName(words, i, declaration);
  }
}
function cName(words: Part[], i: number, declaration: boolean) {
  const p = words[i];
  const prev = words[i - 1]?.value;
  const next = words[i + 1]?.value;
  if (p.value === '<' || p.value === '>' || (p.value === '[' && next === ']') || (p.value === ']' && prev === '[')) {
    p.type = 'keyword';
  } else if (prev === 'define') {
    p.type = 'typeName';
  } else if (p.type === 'class' && symbol.test(p.value)) {
    p.type = 'identifier';
  } else if (
    (p.type === 'identifier' && words[0]?.value !== 'void' && next === '[') ||
    (p.type === 'identifier' && declaration && cType.test(prev) && (next === ',' || next === ')' || next === '['))
  ) {
    p.type = 'variable';
  }
}
function goTypes(words: Part[]) {
  const signature = words[0]?.value === 'func';
  for (let i = 0; i < words.length; i++) {
    goName(words, i, signature);
  }
}
function goName(words: Part[], i: number, signature: boolean) {
  const p = words[i];
  if (p.type === 'property' && exported.test(p.value) && words[i + 1]?.value !== '(') {
    p.type = signature ? 'typeName' : 'identifier';
  }
  if (p.value === 'nil' || p.value === 'true' || p.value === 'false') {
    p.type = 'class';
  }
  if (!signature || p.type !== 'identifier') {
    if (isName(p) && words[i - 1]?.value === 'package') {
      p.type = 'typeName';
    }
    return;
  }
  goParameter(words, i);
}
function goParameter(words: Part[], i: number) {
  const p = words[i];
  if (words[i + 1]?.value === '.') {
    p.type = 'typeName';
  } else if (
    (words[i - 1]?.value === '(' || words[i - 1]?.value === ',') &&
    (words[i + 1]?.value === '*' || isName(words[i + 1] ?? p))
  ) {
    p.type = 'variable';
  }
}
function graphqlNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (isName(p) && p.value.startsWith('$')) {
      p.type = 'variable';
    }
    if (isName(p) && words[i - 1]?.value === 'query') {
      p.type = 'function';
    }
  }
}
function dialogue(words: Part[]) {
  const first = words[0];
  if (first && words[1]?.value === ':') {
    if (first.type === 'property' && first.value.startsWith('"')) {
      first.type = 'string';
    } else if (isName(first)) {
      first.type = 'function';
    }
  }
  let variable = false;
  for (const [i, p] of words.entries()) {
    variable = p.value.startsWith('$') || (variable && (p.value === '.' || words[i - 1]?.value === '.'));
    if (variable && isName(p)) {
      p.type = 'variable';
    }
  }
}

function environmentValue(value: string) {
  return value === '{' ? 'keyword' : 'variable';
}

function environmentKey(name: string) {
  return name === 'export' ? 'keyword' : 'variable';
}

function interpolationStart(words: Part[], i: number) {
  return words[i].value === '$' && words[i + 1]?.value === '{';
}

function csharpBinding(words: Part[], i: number) {
  const prev = words[i - 1]?.value;
  const next = words[i + 1]?.value;
  return (
    isName(words[i]) &&
    (prev === 'var' || (prev === ']' && next === ')') || (next === '=' && words[i + 2]?.value === '>'))
  );
}

function phpOperator(words: Part[], i: number) {
  const p = words[i];
  const prev = words[i - 1]?.value;
  return (
    (p.value === '<' && words[i + 1]?.value === '?') ||
    (p.value === '?' && prev === '<') ||
    (p.value === '>' && prev === '-') ||
    p.value === '.' ||
    (p.value === ':' && prev === ')') ||
    p.value === 'void'
  );
}

const swiftBuiltins = new Set(
  'Int Int8 Int16 Int32 Int64 UInt Float Double String Bool Array Dictionary Set Optional Character print debugPrint'.split(
    ' ',
  ),
);
function swiftNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1]?.value;
    if (swiftBuiltins.has(p.value)) {
      p.type = 'class';
    } else if (p.value === '?' || (p.value === '>' && prev === '-')) {
      p.type = 'keyword';
    } else if (p.type === 'typeName' && (prev === ':' || prev === '[' || prev === '>')) {
      p.type = 'identifier';
    } else if (isName(p) && prev === '(' && words[i + 1]?.value === ':') {
      p.type = 'typeName';
    }
  }
}
function luaNames(words: Part[]) {
  for (const [i, p] of words.entries()) {
    luaName(words, i, p);
  }
}
function luaName(words: Part[], i: number, p: Part) {
  if (p.value === 'self' && words[i + 1]?.value === '.') {
    p.type = 'class';
  } else if (
    isName(p) &&
    (words[i + 1]?.value === ':' || (words[i + 1]?.value === '=' && words[i + 2]?.value === 'function'))
  ) {
    p.type = 'function';
  } else if (p.type === 'property' && words[i + 1]?.value === '=') {
    p.type = 'typeName';
  } else if (isName(p) && words[i + 1]?.value === '(' && (words[i - 1]?.value === '.' || words[i - 1]?.value === ':')) {
    p.type = 'class';
  }
}
const datePiece = /^\d/;
function tomlNames(words: Part[]) {
  const table = words[0]?.value === '[';
  for (const [i, p] of words.entries()) {
    if (table && isName(p)) {
      p.type = 'typeName';
    } else if (p.type === 'property') {
      p.type = 'identifier';
    } else if (literals.test(p.value)) {
      p.type = 'class';
    } else if (
      (p.value === '-' || p.value === ':' || p.value === '+') &&
      datePiece.test(words[i - 1]?.value) &&
      datePiece.test(words[i + 1]?.value)
    ) {
      p.type = 'encoded';
    }
  }
}

const basicPlain = /^(?:Imports|Inherits|Shared|Me)$/i;
const basicType = /^(?:as|inherits)$/i;
const vbRuntime = /^(?:Application|Console|String|Integer|Math|Environment|DateTime|Object)$/i;
function visualBasic(words: Part[]) {
  for (let i = 0; i < words.length; i++) {
    vbName(words, i);
  }
}
function vbName(words: Part[], i: number) {
  const p = words[i];
  const next = words[i + 1]?.value;
  const prev = words[i - 1]?.value;
  if (p.value === '=') {
    p.type = 'keyword';
  } else if (p.value.toLowerCase() === 'end' && next?.toLowerCase() === 'with') {
    p.type = 'class';
  } else if (basicPlain.test(p.value)) {
    p.type = 'identifier';
  } else if (isName(p)) {
    p.type = vbIdentifier(words, i, prev, next);
  }
}
function vbIdentifier(words: Part[], i: number, prev: string, next: string): Part['type'] {
  if (next === '(') {
    return prev === '.' && !vbRuntime.test(words[i - 2]?.value) ? 'class' : 'function';
  }
  if (basicType.test(prev) || vbRuntime.test(words[i].value)) {
    return 'class';
  }
  return 'identifier';
}
const messagePrimitive = /^(?:u?int(?:8|16|32|64)|float(?:32|64)|bool|string|wstring|byte|char|time|duration)$/;
function messageTypes(words: Part[]) {
  if (words.length === 0) {
    return;
  }
  if (words.length === 3 && words.every((w) => w.value === '-')) {
    for (const p of words) {
      p.type = 'heading';
    }
    return;
  }
  if (messagePrimitive.test(words[0].value)) {
    words[0].type = 'keyword';
  }
  if (words[1]?.value === '/') {
    words[0].type = 'class';
    words[1].type = 'class';
  }
  for (const [i, p] of words.entries()) {
    if (words[i + 1]?.value === '=' && isName(p)) {
      p.type = 'identifier';
    }
  }
}
const psOperator = /^(?:ne|eq|lt|le|gt|ge|like|match|and|or|not|contains|in|is)$/i;
function powershell(parts: Part[]) {
  for (const [i, p] of parts.entries()) {
    const prev = parts[i - 1];
    if (p.value === '=' || p.value === '-') {
      p.type = commandSeparator(p, prev);
    } else if (prev?.value === '-' && prev.type === 'keyword') {
      p.type = psOperator.test(p.value) ? 'keyword' : 'identifier';
    } else if (p.type === 'property') {
      p.type = 'identifier';
    }
  }
}

function commandSeparator(p: Part, prev?: Part) {
  return p.value === '-' && prev?.type === 'class' ? 'class' : 'keyword';
}
