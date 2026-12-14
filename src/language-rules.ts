import type { Part } from './parts.js';

function significant(p: Part) {
  return p.type !== 'space' && p.type !== 'comment' && p.value.length > 0;
}
type Classifier = (words: Part[]) => void;
export function classify(rule: Classifier) {
  return (_source: string[], lines: Part[][]) => {
    for (const line of lines) {
      const words = line.filter(significant);
      if (words.length > 0) {
        rule(words);
      }
    }
  };
}
export const languageRules = new Map([
  ['pascal', [classify(pascal)]],
  ['prisma', [classify(prisma)]],
  ['proto', [classify(protobuf)]],
  ['bird2', [classify(bird)]],
  ['jssm', [classify(jssm)]],
  ['splunk', [splunkLines]],
  ['apex', [classify(apex)]],
  ['glsl', [classify(glsl)]],
  ['typespec', [typeSpecLines]],
]);
const name = /^[a-zA-Z_]\w*$/;
const routine = /^(?:procedure|function|constructor|destructor)$/i;
function pascal(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (!name.test(p.value) || p.type === 'keyword') {
      continue;
    }
    const declared =
      routine.test(words[i - 1]?.value) || (words[i - 1]?.value === '.' && routine.test(words[i - 3]?.value));
    p.type = declared && words[i + 1]?.value !== '.' ? 'function' : 'identifier';
  }
}

const declaration = /^(?:model|enum|type|generator|datasource|view)$/;
const prismaValue = /^(?:true|false|null)$/;
function prisma(words: Part[]) {
  let depth = 0;
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1]?.value;
    const next = words[i + 1]?.value;
    if (p.value === '(') {
      depth++;
    }
    if (p.value === ')') {
      depth--;
    }
    if (prismaAnnotation(p.value, prev)) {
      p.type = 'function';
    } else if (p.value === '=' || p.value === '?' || (depth === 0 && (p.value === '[' || p.value === ']'))) {
      p.type = 'operator';
    } else if (name.test(p.value) && !declaration.test(p.value)) {
      p.type = prismaName(p.value, i, next, depth);
    }
  }
}
function prismaAnnotation(value: string, previous: string | undefined) {
  return value === '@' || previous === '@' || (previous !== undefined && declaration.test(previous));
}
function prismaName(value: string, i: number, next: string | undefined, depth: number): Part['type'] {
  if (next === ':') {
    return 'variable';
  }
  if (next === '(' || prismaValue.test(value) || i === 1 || depth > 0) {
    return 'class';
  }
  return 'identifier';
}

const protoType = /^(?:double|float|[su]?int(?:32|64)|s?fixed(?:32|64)|bool|string|bytes)$/;
const protoDeclaration = /^(?:message|enum|service|rpc|oneof)$/;
const method = /^(?:get|post|put|delete|patch|body)$/;
function protobuf(words: Part[]) {
  let option = false;
  let brackets = 0;
  for (const [i, p] of words.entries()) {
    if (p.value === '[') {
      brackets++;
    }
    if (p.value === ']') {
      brackets--;
    }
    if (p.value === '(' && (brackets > 0 || words[i - 1]?.value === 'option')) {
      option = true;
    }
    if (option) {
      p.type = 'class';
      if (p.value === ')') {
        option = false;
      }
      continue;
    }
    protoName(words, i, brackets);
  }
}
function protoName(words: Part[], i: number, brackets: number) {
  const p = words[i];
  const prev = words[i - 1]?.value;
  if (words[0].value === 'package' && i > 0 && p.value !== ';') {
    p.type = 'string';
  } else if (p.value === '=' && !brackets) {
    p.type = 'operator';
  } else if (protoType.test(p.value) || (method.test(p.value) && words[i + 1]?.value === ':')) {
    p.type = 'keyword';
  } else if (prev === 'option') {
    p.type = 'class';
  } else if (protoDeclaration.test(prev) || (prev === '(' && name.test(p.value) && p.value !== 'stream')) {
    p.type = 'typeName';
  }
}

const birdOperator = /^(?:[+*~<>!-]|->|!=|>=|<=)$/;
const attribute = /^(?:bgp_\w+|net|proto|source|dest|gw|ifname|ifindex|true|false)$/;
const decimal = /^\d/;
function bird(words: Part[]) {
  const header = words[0].value === 'protocol' ? words.findIndex((p) => p.value === '{') : -1;
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1]?.value;
    const next = words[i + 1]?.value;
    if (header >= 2 && header <= 3 && i > 0 && i < header) {
      p.type = 'function';
    } else if (p.value === 'filter' && i === 0) {
      p.type = 'keyword';
    } else if (prev === 'filter' && name.test(p.value)) {
      p.type = 'function';
    } else if (attribute.test(p.value)) {
      p.type = 'class';
    } else {
      birdLiteral(p, prev, next);
    }
  }
}
function birdLiteral(p: Part, prev: string, next: string) {
  if ((p.value === '=' && prev !== '[' && next !== ']') || birdOperator.test(p.value)) {
    p.type = 'operator';
  } else if ((p.value === '.' || p.value === '/' || p.value === ':') && (decimal.test(prev ?? '') || prev === ':')) {
    p.type = 'number';
  } else if (name.test(p.value) && (p.type === 'property' || p.type === 'class')) {
    p.type = 'identifier';
  }
}

const leexSection = /^(?:Definitions|Rules|Erlang code)\.$/;
export function erlangLines(source: string[], lines: Part[][]) {
  let scanner = false;
  for (const [i, line] of lines.entries()) {
    if (leexSection.test(source[i])) {
      scanner = source[i] !== 'Erlang code.';
    }
    if (scanner) {
      continue;
    }
    const words = line.filter(significant);
    if (words.length > 0) {
      erlang(words);
    }
  }
}
const atom = /^[a-z]\w*$/;
const erlangOperator = /^(?:[-=]>|[+!=#*/]|==|=:=|=\/=|<|>)$/;
function erlang(words: Part[]) {
  const directive = words[0].value === '-' && words[2]?.value === '(';
  const guard = words.findIndex((p) => p.value === 'when');
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1]?.value;
    const next = words[i + 1]?.value;
    if (isBranchArrow(words, i, guard)) {
      p.type = 'sign';
    } else if (directive && i === 1 && p.value !== 'define') {
      p.type = 'keyword';
    } else if (erlangOperator.test(p.value) || (p.value === '-' && next === '>')) {
      p.type = 'operator';
    } else if (atom.test(p.value) && p.type !== 'keyword') {
      p.type = erlangAtom(words, i, prev, next);
    }
  }
}
function isBranchArrow(words: Part[], i: number, guard: number) {
  const value = words[i].value;
  return (
    clauseArrow(value, words[i - 1]?.value, words[i + 1]?.value) &&
    !functionHead(words, value === '>' ? i - 1 : i, guard)
  );
}
function clauseArrow(value: string, prev: string | undefined, next: string | undefined) {
  return value === '->' || (value === '-' && next === '>') || (value === '>' && prev === '-');
}
function functionHead(words: Part[], arrow: number, guard: number) {
  return (
    (words[arrow - 1]?.value === ')' && (guard < 0 || guard > arrow)) ||
    words[0].value === 'fun' ||
    (atom.test(words[0].value) && words[1]?.value === '(')
  );
}
function erlangAtom(words: Part[], i: number, prev: string | undefined, next: string | undefined): Part['type'] {
  if (
    prev === '#' ||
    next === ':' ||
    next === '(' ||
    (i === 3 && words[0].value === '-' && ['module', 'record', 'behaviour'].includes(words[1].value))
  ) {
    return 'function';
  }
  if (next === '=' || prev === '.' || (words[1]?.value === 'record' && i > 3)) {
    return 'identifier';
  }
  return 'class';
}

const pureOperator = /^(?:[∀→λ←⇒$+\\<>/]|\x60\w+\x60)$/;
const capital = /^[A-Z]/;
export function pureScript(words: Part[]) {
  if (words[0].value === 'import' || words[0].value === 'module') {
    pureImports(words);
    return;
  }
  const signature =
    words.some((p, i) => p.value === ':' && words[i + 1]?.value === ':') ||
    ['class', 'instance', 'type', 'newtype', 'data'].includes(words[0].value);
  const quantified = words.some((p) => p.value === '∀' || p.value === 'forall');
  pureBindings(words, signature, quantified);
}
function pureBindings(words: Part[], signature: boolean, quantified: boolean) {
  for (const [i, p] of words.entries()) {
    if (isPureOperator(words, i, quantified)) {
      p.type = 'operator';
    } else if (i === 0 && p.type === 'function' && !signature) {
      p.type = 'identifier';
    } else if (
      words[0].value !== 'instance' &&
      words[i + 1]?.value === ':' &&
      words[i + 2]?.value === ':' &&
      name.test(p.value)
    ) {
      p.type = 'function';
    } else if (capital.test(p.value) && name.test(p.value)) {
      p.type = signature ? 'typeName' : 'entity';
    }
  }
}
function isPureOperator(words: Part[], i: number, quantified: boolean) {
  const p = words[i];
  return (
    p.value === '\x60' ||
    (words[i - 1]?.value === '\x60' && words[i + 1]?.value === '\x60') ||
    pureOperator.test(p.value) ||
    (p.value === '.' && quantified)
  );
}
function pureImports(words: Part[]) {
  let depth = 0;
  for (const p of words.slice(1)) {
    if (p.value === '(') {
      depth++;
    }
    if (depth > 1 || (depth === 1 && !['(', ')', ','].includes(p.value))) {
      p.type = 'typeName';
    }
    if (!depth && p.value !== 'where' && p.value !== 'as' && p.value !== 'hiding') {
      p.type = 'class';
    }
    if (p.value === ')') {
      depth--;
    }
  }
}

const typeScope = /^(?:interface|model|namespace|enum|union)$/;
function typeSpecLines(_source: string[], lines: Part[][]) {
  const scope = { depth: 0, declaration: false };
  for (const line of lines) {
    const words = line.filter(significant);
    if (words.length === 0) {
      continue;
    }
    if (scope.depth === 0 && !scope.declaration) {
      topLevelTypeSpec(words);
    } else {
      typeSpec(words);
    }
    for (const p of words) {
      updateTypeScope(scope, p.value);
    }
  }
}
function updateTypeScope(scope: { depth: number; declaration: boolean }, value: string) {
  if (typeScope.test(value)) {
    scope.declaration = true;
  }
  if (value === '{') {
    scope.depth++;
  }
  if (value === '}') {
    scope.depth = Math.max(0, scope.depth - 1);
  }
  if (value === ';' || value === '{') {
    scope.declaration = false;
  }
}
function topLevelTypeSpec(words: Part[]) {
  const declaration = words.some((p) => typeScope.test(p.value) || p.value === 'op');
  if (!declaration && words[0].value === '@') {
    standaloneDecorators(words);
  } else {
    typeSpec(words);
  }
}
function standaloneDecorators(words: Part[]) {
  let depth = 0;
  for (const [i, p] of words.entries()) {
    if (p.value === '@' || words[i - 1]?.value === '@') {
      p.type = 'entity';
    } else if (!depth && name.test(p.value) && p.type !== 'keyword') {
      p.type = 'identifier';
    }
    if (p.value === '(' && words[i - 2]?.value === '@') {
      depth++;
    }
    if (p.value === ')') {
      depth = Math.max(0, depth - 1);
    }
  }
}
function typeSpec(words: Part[]) {
  for (const [i, p] of words.entries()) {
    const prev = words[i - 1]?.value;
    if (p.value === '@' || prev === '@') {
      p.type = 'entity';
    } else if (p.value === ':' || p.value === '...' || p.value === '..') {
      p.type = 'operator';
    } else if (name.test(p.value) && words[i + 1]?.value === ':') {
      p.type = 'variable';
    } else if (
      name.test(p.value) &&
      (prev === ':' || prev === '|' || prev === '.' || prev === '...' || words[i + 1]?.value === '(')
    ) {
      p.type = 'typeName';
    }
  }
}

const scalar = /^(?:void|boolean|integer|decimal|double|long|string|object|date|datetime|time|blob|id)$/i;
function apex(words: Part[]) {
  for (const [i, p] of words.entries()) {
    if (p.value === '=') {
      p.type = 'operator';
      continue;
    }
    if (!name.test(p.value) || words[i - 1]?.value === 'class') {
      continue;
    }
    if (apexType(words, i)) {
      p.type = 'keyword';
    } else if (words[i + 1]?.value === '.' && capital.test(p.value)) {
      p.type = 'identifier';
    } else if (words[i - 1]?.value === ']' || (words[i - 1]?.type === 'keyword' && scalar.test(words[i - 1].value))) {
      p.type = 'typeName';
    }
  }
}
function apexType(words: Part[], i: number) {
  if (words[i - 1]?.value === 'new' || scalar.test(words[i].value)) {
    return true;
  }
  if (!capital.test(words[i].value)) {
    return false;
  }
  const end = words[i + 1]?.value === '.' ? i + 2 : i;
  if (words[end + 1]?.value === '(') {
    return words[i - 3]?.value === 'new' && words[i - 1]?.value === '.';
  }
  if (words[end + 1]?.value === '[') {
    return true;
  }
  if (!name.test(words[end + 1]?.value ?? '')) {
    return false;
  }
  words[end + 1].type = 'typeName';
  return true;
}

const vector = /^(?:[diub]?vec[234]|d?mat[234](?:x[234])?)$/;
const glType = /^(?:float|double|uint|int|bool|void)$/;
function shaderType(value: string) {
  return vector.test(value) || glType.test(value);
}
function localVector(words: Part[], i: number, params: boolean) {
  return vector.test(words[i].value) && ((i > 0 && params) || (i === 0 && words[2]?.value === '='));
}
function shaderIdentifier(p: Part) {
  return p.type === 'property' || (p.type === 'class' && name.test(p.value) && !glType.test(p.value));
}
function glsl(words: Part[]) {
  const params = words[2]?.value === '(' && shaderType(words[0].value);
  for (const [i, p] of words.entries()) {
    const next = words[i + 1]?.value;
    if (p.value === 'layout') {
      p.type = 'declarationKeyword';
    } else if (vector.test(p.value) && next === '(') {
      p.type = 'function';
    } else if (params && i > 2 && shaderType(words[i - 1].value) && name.test(p.value)) {
      p.type = 'variable';
    } else if (localVector(words, i, params)) {
      p.type = 'identifier';
    } else if (shaderIdentifier(p)) {
      p.type = 'identifier';
    }
  }
}

const machineProperty = /^(?:machine_name|machine_version|jssm_version)$/;
function jssm(words: Part[]) {
  if (words[1]?.value === ':') {
    const meta = machineProperty.test(words[0].value);
    words[0].type = meta ? 'class' : 'entity';
    words[1].type = meta ? 'class' : 'sign';
    for (const p of words.slice(2)) {
      if (p.type === 'string' || name.test(p.value)) {
        p.type = 'entity';
      }
      if (p.value === '.') {
        p.type = 'class';
      }
    }
  } else if (words[0].value === '#') {
    machineLabels(words);
  }
}
function machineLabels(words: Part[]) {
  for (const p of words) {
    if (p.value !== ':') {
      p.type = 'entity';
    }
  }
}

const wholeNumber = /^\d+$/;
const aggregate = /^(?:avg|count|max|min|sum|median|stdev|values|round|first|last|dc)$/i;
const macro = /^(\x60)([\w.:-]+)(\(.*\))?\x60$/;
const macroArg = /"(?:[^"\\]|\\.)*"/g;
function splunkLines(_source: string[], lines: Part[][]) {
  for (const [i, line] of lines.entries()) {
    const words = line.filter(significant);
    let depth = 0;
    for (const [j, p] of words.entries()) {
      if (p.value === '(') {
        depth++;
      }
      if (p.value === ')') {
        depth = Math.max(0, depth - 1);
      }
      const prev = words[j - 1]?.value;
      const next = words[j + 1]?.value;
      p.type = splunkRole(p, prev, next, depth);
    }
    lines[i] = line.flatMap(splunkMacro);
  }
}
function splunkRole(p: Part, prev: string | undefined, next: string | undefined, depth: number): Part['type'] {
  if (p.type === 'string') {
    return p.value.startsWith("'") ? 'variable' : 'string';
  }
  if (p.value === '=') {
    return 'operator';
  }
  if (name.test(p.value) && next === '=') {
    return 'variable';
  }
  if (p.type === 'keyword') {
    return splunkKeyword(p.value, prev);
  }
  if (aggregate.test(p.value) || (next === '(' && name.test(p.value))) {
    return 'class';
  }
  if (depth > 0 && (name.test(p.value) || p.value === '/' || (p.value === '+' && prev?.startsWith("'")))) {
    return 'variable';
  }
  if (wholeNumber.test(p.value)) {
    return 'number';
  }
  return 'sign';
}
function splunkKeyword(value: string, previous: string | undefined) {
  return !previous && value.toLowerCase() === 'search' ? 'implicitKeyword' : 'controlWord';
}
function splunkMacro(p: Part): Part | Part[] {
  if (p.type !== 'string' || !p.value.startsWith('\x60')) {
    return p;
  }
  const m = macro.exec(p.value);
  if (!m) {
    return p;
  }
  const args = m[3] ?? '';
  const result: Part[] = [
    { type: 'sign', value: m[1] },
    { type: 'function', value: m[2] },
  ];
  let offset = 0;
  for (const match of args.matchAll(macroArg)) {
    if (match.index > offset) {
      result.push({ type: 'sign', value: args.slice(offset, match.index) });
    }
    result.push({ type: 'string', value: match[0] });
    offset = match.index + match[0].length;
  }
  result.push({ type: 'sign', value: `${args.slice(offset)}\x60` });
  return result;
}
