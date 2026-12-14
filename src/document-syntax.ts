import { parse } from '../lib/core.js';
import { codeLanguage } from './language-catalog.js';
import type { Part } from './parts.js';
import { preset } from './presets.js';

const headings = new Map([
  ['asciidoc', /^={1,6}\s/],
  ['wikitext', /^={1,6}[^=].*=\s*$/],
  ['org', /^\*+\s/],
  ['rst', /^\.\. [\w-]+::/],
  ['markdown', /^ {0,3}#{1,6}\s/],
  ['mdx', /^ {0,3}#{1,6}\s/],
  ['mdc', /^ {0,3}#{1,6}\s/],
]);
const inlineCode = /\x60+[^\x60]*\x60+/g;
const inline =
  /\x60+[^\x60]*\x60+|\[\[[^[\]]+\]\]|\{\{[^}|]+|\[[^[\]]+\]\([^)]*\)|\*\*[^*]+\*\*|\*[^*]+\*|\b_[^_]+_\b|<\/?[\w.:-]+[^>]*>/g;
const fence = /^ {0,3}(\x60{3,}|~{3,})\s*([\w.+#-]*)/;
const component = /^(\s*(?:::|#))([\w.-]+)/;
const mdxTag = /^\s*<\/?[\w.:-]/;
const mdxScript = /^\s*(?:import|export)\s/;
const wikiStart = /^\s*\|\s*[^=]+=/;
const attribute = /^:[\w-]+:/;
const blockquote = /^ {0,3}>/;
const separatorLine = /^ {0,3}(?:[-=]{3,}|[-:| ]{3,})\s*$/;
const underlined = /^(?:=+|-+)$/;
const rstTarget = /^(\s*\.\.\s+)(_[^:\n]+:)(\s*)(.*)$/;
const rstComment = /^\s*\.\.(?:\s|$)/;
const comment = /^\s*(?:\/\/|<!--)/;

export function isDocument(id: string) {
  return headings.has(id);
}

export function documentLines(
  id: string,
  source: string[],
  renderFence: (id: string, source: string[]) => Part[][],
  emit: (parts: Part[]) => void,
) {
  let inTag = false;
  for (let i = 0; i < source.length; i++) {
    const text = source[i];
    const open = id === 'rst' ? null : fence.exec(text);
    const yamlEnd = metadataEnd(id, source, i);
    if (yamlEnd > i) {
      appendMetadata({ source, emit, renderFence }, i, yamlEnd);
      i = yamlEnd;
    } else if (open) {
      i = appendFence({ source, emit, renderFence }, i, open, id);
    } else if (id === 'mdx' && (inTag || mdxTag.test(text))) {
      inTag = !text.includes('>');
      for (const item of embedded([text], text.trimStart().startsWith('<') ? 'jsx' : 'javascript')) {
        emit(item);
      }
    } else {
      emit(proseLine(id, text, source[i + 1]));
    }
  }
}

const componentBlock = /^\s*::[\w-]/;
function metadataEnd(id: string, source: string[], i: number) {
  if (id !== 'mdc' || source[i].trim() !== '---') {
    return -1;
  }
  if (i > 0 && !componentBlock.test(source[i - 1])) {
    return -1;
  }
  for (let j = i + 1; j < source.length; j++) {
    if (source[j].trim() === '---') {
      return j;
    }
    if (componentBlock.test(source[j])) {
      break;
    }
  }
  return -1;
}
function proseLine(id: string, text: string, next: string | undefined) {
  const parts = id === 'markdown' ? markdownLine(text) : documentLine(id, text, next);
  markdownBlocks(id, text, parts);
  return parts;
}
const quoteText = new Set(['identifier', 'jsxliterals']);
function markdownBlocks(id: string, text: string, parts: Part[]) {
  if (id !== 'markdown' && id !== 'mdx' && id !== 'mdc') {
    return;
  }
  if (blockquote.test(text)) {
    for (const part of parts) {
      if (quoteText.has(part.type)) {
        part.type = 'quote';
      }
    }
  } else if (text.includes('---') && !text.includes('|') && separatorLine.test(text)) {
    const role = id === 'markdown' ? 'heading' : 'class';
    for (const part of parts) {
      part.type = role;
    }
  }
}
function isUnderlined(id: string, text: string, next: string | undefined) {
  return id === 'rst' && text.trim() !== '' && underlined.test(next ?? '');
}
function findEnd(source: string[], start: number, delimiter: string) {
  for (let i = start; i < source.length; i++) {
    const line = source[i].trim();
    if (line.startsWith(delimiter) && Array.from(line).every((char) => char === delimiter[0])) {
      return i;
    }
  }
  return source.length;
}
function embedded(body: string[], language: string) {
  const id = codeLanguage(language);
  const lines = id ? parse(body.join('\n'), preset(id)).lines : [];
  return body.map((text, i): Part[] =>
    lines[i]?.value === text ? [...lines[i].tokens] : [{ type: 'string', value: text }],
  );
}
function rstLink(id: string, text: string) {
  return id === 'rst' ? rstTarget.exec(text) : null;
}
function documentLine(id: string, text: string, next: string | undefined): Part[] {
  if (isUnderlined(id, text, next) || headings.get(id)?.test(text)) {
    return [{ type: 'heading', value: text }];
  }
  const target = rstLink(id, text);
  if (target) {
    return [
      { type: 'sign', value: target[1] },
      { type: 'attribute', value: target[2] },
      { type: 'space', value: target[3] },
      { type: 'link', value: target[4] },
    ];
  }
  if (comment.test(text) || (id === 'rst' && rstComment.test(text) && !text.includes('::'))) {
    return [{ type: 'comment', value: text }];
  }
  if (id === 'mdx' && mdxScript.test(text)) {
    return embedded([text], 'jsx')[0];
  }
  if (id === 'mdc') {
    const match = component.exec(text);
    if (match) {
      return [
        { type: 'keyword', value: match[1] },
        { type: 'entity', value: match[2] },
        ...embedded([text.slice(match[0].length)], 'javascript')[0],
      ];
    }
  }
  if (id === 'wikitext' && wikiStart.test(text)) {
    const split = text.indexOf('=');
    return [
      { type: 'typeName', value: text.slice(0, split) },
      { type: 'keyword', value: '=' },
      ...inlineParts(text.slice(split + 1)),
    ];
  }
  if (id === 'asciidoc' && attribute.test(text)) {
    return [{ type: 'property', value: text }];
  }
  return inlineParts(text);
}
function inlineParts(text: string): Part[] {
  const parts: Part[] = [];
  let start = 0;
  for (const match of text.matchAll(inline)) {
    const value = match[0];
    parts.push({ type: 'identifier', value: text.slice(start, match.index) });
    if (value.startsWith('[[')) {
      const boundary = value.indexOf('|');
      const end = boundary === -1 ? value.length - 2 : boundary;
      parts.push(
        { type: 'string', value: '[[' },
        { type: 'linkTarget', value: value.slice(2, end) },
        { type: 'string', value: value.slice(end) },
      );
    } else if (value.startsWith('[') && value.includes('\x60')) {
      let offset = 0;
      for (const span of value.matchAll(inlineCode)) {
        parts.push({ type: 'link', value: value.slice(offset, span.index) }, { type: 'string', value: span[0] });
        offset = span.index + span[0].length;
      }
      parts.push({ type: 'link', value: value.slice(offset) });
    } else if (value.startsWith('<')) {
      for (const item of embedded([value], 'html')[0]) {
        parts.push(item);
      }
    } else {
      parts.push({ type: inlineRole(value), value });
    }
    start = match.index + value.length;
  }
  parts.push({ type: 'identifier', value: text.slice(start) });
  return parts;
}
function inlineRole(text: string): Part['type'] {
  if (text.startsWith('[')) {
    return 'link';
  }
  if (text.startsWith('{{')) {
    return 'entity';
  }
  if (text.startsWith('**')) {
    return 'bold';
  }
  if (text.startsWith('*') || text.startsWith('_')) {
    return 'italic';
  }
  return 'string';
}

interface FenceContext {
  source: string[];
  emit: (parts: Part[]) => void;
  renderFence: (id: string, source: string[]) => Part[][];
}
function appendMetadata({ source, emit, renderFence }: FenceContext, start: number, end: number) {
  emit([{ type: 'sign', value: source[start] }]);
  for (const row of renderFence('yaml', source.slice(start + 1, end))) {
    emit(row);
  }
  emit([{ type: 'sign', value: source[end] }]);
}
function appendFence({ source, emit, renderFence }: FenceContext, index: number, open: RegExpExecArray, id: string) {
  const delimiter = id === 'markdown' ? 'sign' : 'keyword';
  const close = findEnd(source, index + 1, open[1]);
  emit([{ type: delimiter, value: source[index] }]);
  const body = source.slice(index + 1, close);
  const lang = codeLanguage(open[2]);
  const rows =
    lang && !isDocument(lang)
      ? renderFence(lang, body)
      : id === 'markdown'
        ? body.map((value): Part[] => [{ type: 'jsxliterals', value }])
        : embedded(body, open[2]);
  for (const row of rows) {
    emit(row);
  }
  if (close < source.length) {
    emit([{ type: delimiter, value: source[close] }]);
  }
  return close;
}

const mdSeparator = /^ {0,3}(?:={3,}|-{3,}|\*{3,}|_{3,})\s*$/;
const listBullet = /^\s*(?:[-+*]|\d+[.)])(?=\s)/;
const mdSpans =
  /\\[\\\x60*_[\]{}()#+.!>-]|\x60+[^\x60]+\x60+|\[(?:\^[^\]]+|[xX])\]|\[[^[\]]*\]\([^)]*\)|\*\*[^*]+\*\*|\*[^*]+\*|\b_[^_]+_\b|<\/?[\w.:-]+[^>]*>/g;
const mdTitle = /\s+("[^"]*"|'[^']*')$/;
function markdownLine(text: string): Part[] {
  if (mdSeparator.test(text) || headings.get('markdown')?.test(text)) {
    return [{ type: 'heading', value: text }];
  }
  if (comment.test(text)) {
    return [{ type: 'comment', value: text }];
  }
  const marker = listBullet.exec(text)?.[0] ?? '';
  const parts: Part[] = marker ? [{ type: 'variable', value: marker }] : [];
  const body = text.slice(marker.length);
  let offset = 0;
  for (const match of body.matchAll(mdSpans)) {
    if (offset < match.index) {
      parts.push({ type: 'jsxliterals', value: body.slice(offset, match.index) });
    }
    markdownSpan(match[0], parts);
    offset = match.index + match[0].length;
  }
  if (offset < body.length) {
    parts.push({ type: 'jsxliterals', value: body.slice(offset) });
  }
  return parts;
}
function markdownSpan(value: string, parts: Part[]) {
  if (value.startsWith('[')) {
    markdownLink(value, parts);
    return;
  }
  if (value.startsWith('<')) {
    for (const item of embedded([value], 'html')[0]) {
      parts.push(item);
    }
    return;
  }
  const code = value.startsWith('\\') || value.startsWith('\x60');
  parts.push({ type: code ? 'key' : inlineRole(value), value });
}
function markdownLink(value: string, parts: Part[]) {
  const end = value.indexOf(']');
  parts.push({ type: 'sign', value: '[' });
  const label = value.slice(1, end);
  let offset = 0;
  for (const code of label.matchAll(inlineCode)) {
    parts.push({ type: 'link', value: label.slice(offset, code.index) }, { type: 'key', value: code[0] });
    offset = code.index + code[0].length;
  }
  parts.push({ type: 'link', value: label.slice(offset) });
  if (end === value.length - 1) {
    parts.push({ type: 'sign', value: ']' });
    return;
  }
  const target = value.slice(end + 2, -1);
  const title = mdTitle.exec(target);
  parts.push({ type: 'sign', value: '](' }, { type: 'destination', value: target.slice(0, title?.index) });
  if (title) {
    parts.push(
      { type: 'space', value: title[0].slice(0, -title[1].length) },
      { type: 'linkQuote', value: '"' },
      { type: 'link', value: title[1].slice(1, -1) },
      { type: 'linkQuote', value: '"' },
    );
  }
  parts.push({ type: 'sign', value: ')' });
}
