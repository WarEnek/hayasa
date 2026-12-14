import type { Part } from './parts.js';

const markup = new Set(
  'html xml xsl html-derivative blade edge erb astro svelte vue vue-html angular-html jsx tsx glimmer-js glimmer-ts soy templ liquid handlebars'.split(
    ' ',
  ),
);
const closing = new Set(['>', '/>', '?>']);
const component = /^[A-Z]/;
const attributeName = /^[\p{L}_:@][\p{L}\p{N}_.:@-]*$/u;

// A property inside a JSX expression or embedded script is not a tag attribute.
export function decorateTags(id: string, lines: Part[][]) {
  if (!markup.has(id)) {
    return;
  }
  const states: number[] = [];
  for (const line of lines) {
    for (const [index, part] of line.entries()) {
      if (isStart(part, line[index + 1])) {
        states.push(0);
        const name = line[index + 1];
        if (isComponent(id, name)) {
          name.type = 'componentTag';
        }
        part.type = 'tagDelimiter';
      } else if (states.length > 0) {
        updateTag(part, states);
      }
    }
  }
}
function updateTag(part: Part, states: number[]) {
  if (part.type === 'string' || part.type === 'comment') {
    return;
  }
  const i = states.length - 1;
  if (part.value === '{') {
    states[i]++;
  }
  if (part.value === '}') {
    states[i] = Math.max(0, states[i] - 1);
  }
  if (!(states[i] || tagPart(part))) {
    states.pop();
  }
}

function isStart(part: Part, next: Part | undefined) {
  return part.type === 'sign' && (part.value === '<' || part.value === '</') && next?.type === 'entity';
}

function tagPart(part: Part) {
  if (closing.has(part.value)) {
    part.type = 'tagDelimiter';
    return false;
  }
  if (part.type === 'sign' && part.value === '=') {
    part.type = 'tagDelimiter';
  }
  if ((part.type === 'property' || part.type === 'identifier') && attributeName.test(part.value)) {
    part.type = 'attribute';
  }
  return true;
}

function isComponent(id: string, name: Part) {
  return (id === 'jsx' || id === 'tsx') && component.test(name.value);
}
