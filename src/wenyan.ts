import type { Part } from './parts.js';

const keywords =
  /乃行是術曰|欲行是術|必先得|名之曰|恆為是|不大於|不小於|不等於|乃止|乃得|等於|大於|小於|吾有|今有|物之|是謂|若非|若然|昔之|是矣|云云|書之|之長|中之|之術|乃歸空無|乃歸|若|有|術|數|言|爻|列|物|曰|為|遍|充|銜|夫|以|也|矣|者|今|其|之|乘|除|加|減|施|於|取|噫|變/uy;
const number = /負?[零〇一二三四五六七八九十百千萬億兆京垓秭穰溝澗正載極又分釐毫絲忽微纖沙塵埃渺漠]+/uy;
const notes = new Set(['批曰', '疏曰', '注曰']);

interface QuoteState {
  end: string;
  type: Part['type'];
}
export function wenyanLines(source: string[]): Part[][] {
  const state: QuoteState = { end: '', type: 'identifier' };
  return source.map((text) => {
    const parts: Part[] = [];
    let i = 0;
    while (i < text.length) {
      const token = nextToken(text, i, state);
      parts.push(token);
      i += token.value.length;
    }
    return parts;
  });
}
function nextToken(text: string, i: number, state: QuoteState): Part {
  if (state.end) {
    return readQuoted(text, i, state);
  }
  if (text.startsWith('//', i)) {
    return { type: 'comment', value: text.slice(i) };
  }
  const prefix = text.slice(i, i + 2);
  if (notes.has(prefix)) {
    state.type = 'comment';
    return { type: 'comment', value: prefix };
  }
  if (text[i] === '「' || text[i] === '『') {
    state.end = text[i] === '『' ? '』' : text[i + 1] === '「' ? '」」' : '」';
    if (state.type !== 'comment') {
      state.type = state.end === '」' ? 'identifier' : 'string';
    }
    return { type: state.type, value: text.slice(i, i + state.end.length) };
  }
  return wenyanWord(text, i);
}

function wenyanWord(text: string, i: number): Part {
  keywords.lastIndex = i;
  number.lastIndex = i;
  const word = keywords.exec(text)?.[0];
  const digits = word ? undefined : number.exec(text)?.[0];
  const value = word ?? digits ?? String.fromCodePoint(text.codePointAt(i) ?? 0);
  return {
    type: word ? 'keyword' : digits ? 'number' : value === '陽' || value === '陰' ? 'class' : 'identifier',
    value,
  };
}

function readQuoted(text: string, i: number, state: QuoteState): Part {
  const end = text.indexOf(state.end, i);
  const type = state.type;
  const value = end < 0 ? text.slice(i) : text.slice(i, end + state.end.length);
  if (end >= 0) {
    state.end = '';
    state.type = 'identifier';
  }
  return { type, value };
}
