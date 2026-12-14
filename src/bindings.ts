import type { Part } from './parts.js';

const upper = /^[\p{Lu}_]/u;
const prologBuiltins = new Set(
  'assert assertz retract retractall abolish clause consult read write writeln writeq nl format get_char get_code get_single_char put_char put_code tty_size tty_goto tty_clear floor ceil ceiling round truncate abs sqrt sin cos tan exp log'.split(
    ' ',
  ),
);
const predicate = /^[a-z]\w*$/;
const name = /^[\p{L}_][\p{L}\d_'-]*$/u;
const witTypes = new Set(
  'bool u8 s8 u16 s16 u32 s32 u64 s64 f32 f64 char string list option result tuple future stream borrow own'.split(' '),
);
const witDeclarations = new Set(['type', 'record', 'enum', 'flags', 'resource', 'variant', 'interface', 'world']);
const bindingLanguages = new Set(['elm', 'haskell', 'purescript', 'ocaml', 'fsharp']);
const prefixKeywords = new Set(['let', 'rec', 'and', 'private', 'inline', 'mutual']);
const directives = new Set(
  'if elseif else endif foreach endforeach for endfor unless endunless include extends section endsection yield php endphp component endcomponent slot endslot auth endauth guest endguest class props push endpush stack'.split(
    ' ',
  ),
);

export function decorateBindings(id: string, parts: Part[]) {
  if (bindingLanguages.has(id)) {
    functionalBinding(id, parts);
  }
  if (id === 'prolog') {
    predicates(parts);
  }
  if (id === 'wit') {
    witNames(parts);
  }
  if (id === 'just') {
    recipe(parts);
  }
  if (id === 'blade' || id === 'edge') {
    templateDirectives(parts);
  }
  if (id === 'bsl') {
    bslKeywords(parts);
    bslNames(parts);
  }
  if (id === 'cue' || id === 'gdresource') {
    dataNames(id, parts);
  }
  if (id === 'powerquery' || id === 'ada') {
    qualifiedCall(parts);
  }
}

function functionalBinding(id: string, parts: Part[]) {
  const words = parts.filter((p) => p.type !== 'space');
  let i = 0;
  if ((id === 'ocaml' || id === 'fsharp') && words[0]?.value !== 'let' && words[0]?.value !== 'and') {
    return;
  }
  while (words[i]?.type === 'keyword' && prefixKeywords.has(words[i].value)) {
    i++;
  }
  const first = words[i];
  if (!first || first.type !== 'identifier' || !name.test(first.value)) {
    return;
  }
  if (
    words[i + 1]?.value === ':' ||
    (words[i + 1]?.value !== '=' && words.slice(i + 2).some((t) => t.type === 'sign' && t.value === '='))
  ) {
    first.type = 'function';
  }
}

function predicates(parts: Part[]) {
  for (const [i, part] of parts.entries()) {
    if (part.type === 'class' && upper.test(part.value)) {
      part.type = 'variable';
    }
    if (
      (part.type === 'identifier' || part.type === 'property') &&
      predicate.test(part.value) &&
      parts[i + 1]?.value === '('
    ) {
      part.type = i === 0 ? 'function' : prologBuiltins.has(part.value) ? 'class' : 'identifier';
    }
  }
}

function witNames(parts: Part[]) {
  let prev: Part | undefined;
  for (const part of parts) {
    if (part.type === 'space') {
      continue;
    }
    if (part.type === 'identifier' && (witTypes.has(part.value) || witDeclarations.has(prev?.value ?? ''))) {
      part.type = 'typeName';
    }
    if (part.type === 'property') {
      part.type = 'variable';
    }
    prev = part;
  }
}

function recipe(parts: Part[]) {
  const [first, colon, equals] = parts.filter((p) => p.type !== 'space');
  if (first?.type === 'identifier' && colon?.value === ':' && equals?.value !== '=') {
    first.type = 'function';
  }
}

function templateDirectives(parts: Part[]) {
  for (const [i, part] of parts.entries()) {
    if (part.type === 'identifier' && parts[i - 1]?.value === '@' && directives.has(part.value)) {
      parts[i - 1].type = 'keyword';
      part.type = 'keyword';
    }
  }
}

const bslConstant = /^(?:истина|ложь|неопределено|новый)$/iu;
const bslDeclaration = /^(?:функция|процедура)$/iu;
function bslKeywords(parts: Part[]) {
  for (const part of parts) {
    if (part.type === 'keyword' && bslConstant.test(part.value)) {
      part.type = 'class';
    }
    if (part.type === 'sign' && (part.value === ';' || part.value === '=')) {
      part.type = 'keyword';
    }
  }
}
const bslIdentifiers = new Set(['property', 'class', 'identifier']);
function bslNames(parts: Part[]) {
  const words = parts.filter((t) => t.type !== 'space');
  const declaration = bslDeclaration.test(words[0]?.value ?? '');
  for (const [i, t] of words.entries()) {
    if (!bslIdentifiers.has(t.type)) {
      continue;
    }
    if (!name.test(t.value) || bslConstant.test(t.value)) {
      continue;
    }
    if (declaration && i === 1) {
      t.type = 'function';
    } else if (declaration || (words[i + 1]?.value === '=' && words[i - 1]?.value !== '.')) {
      t.type = 'variable';
    } else {
      t.type = 'identifier';
    }
  }
}
const cueTypes = new Set([
  'string',
  'int',
  'float',
  'bytes',
  'number',
  'bool',
  'uint',
  'uint8',
  'uint16',
  'uint32',
  'uint64',
  'int8',
  'int16',
  'int32',
  'int64',
]);
function dataNames(id: string, parts: Part[]) {
  for (const part of parts) {
    if (id === 'cue' && part.type === 'identifier' && cueTypes.has(part.value)) {
      part.type = 'class';
    }
    if (part.type === 'property' && name.test(part.value)) {
      part.type = 'identifier';
    }
    if (id === 'gdresource' && (part.value === 'true' || part.value === 'false')) {
      part.type = 'class';
    }
  }
}

function qualifiedCall(parts: Part[]) {
  const words = parts.filter((t) => t.type !== 'space');
  for (const [i, part] of words.entries()) {
    if (
      (part.type === 'class' || part.type === 'identifier') &&
      part.value.includes('.') &&
      words[i + 1]?.value === '('
    ) {
      part.type = 'function';
    }
  }
}
