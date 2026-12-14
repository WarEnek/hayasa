import * as cssGrammar from '../lib/lang/css.js';
import * as jsonGrammar from '../lib/lang/json.js';
import * as rustGrammar from '../lib/lang/rust.js';
import { parse, visitParsedLines } from '../lib/core.js';
import * as pythonGrammar from '../lib/lang/python.js';
import * as sqlGrammar from '../lib/lang/sql.js';
import { parseScript } from '../lib/presets/javascript-runtime.js';
import { htmlLines } from './html.js';
import { checkedRow, type RowSource } from './rows.js';
import { pythonString, sqlLiteral } from './literals.js';
import { ownedTokens, jsonParts, type Part, pythonParts, rustParts, scriptParts, sqlParts, styleLine } from './parts.js';
import { refineScript } from './script-regions.js';
import { extendSql } from './resolver.js';
import { sqlBatchLine } from './structured-lines.js';

const css = {
  keywords: cssGrammar.keywords,
  onCommentStart: cssGrammar.onCommentStart,
  onCommentEnd: cssGrammar.onCommentEnd,
  onLiteral: cssGrammar.onLiteral,
  tokenize: cssGrammar.tokenize,
  word: cssGrammar.word,
};

const json = {
  keywords: jsonGrammar.keywords,
  onCommentStart: jsonGrammar.onCommentStart,
  onCommentEnd: jsonGrammar.onCommentEnd,
  keys: jsonGrammar.keys,
};

const sql = {
  keywords: sqlGrammar.keywords,
  onCommentStart: sqlGrammar.onCommentStart,
  onCommentEnd: sqlGrammar.onCommentEnd,
  caseInsensitive: sqlGrammar.caseInsensitive,
  typeKeywords: sqlGrammar.typeKeywords,
  onLiteral: sqlLiteral,
};

const python = {
  keywords: pythonGrammar.keywords,
  onCommentStart: pythonGrammar.onCommentStart,
  onCommentEnd: pythonGrammar.onCommentEnd,
  onLiteral: pythonString,
};

const rust = {
  keywords: rustGrammar.keywords,
  onCommentStart: rustGrammar.onCommentStart,
  onCommentEnd: rustGrammar.onCommentEnd,
  word: rustGrammar.word,
};

export const pythonRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  visitParsedLines(code, python, ({ value, tokens }) => {
    emit(checkedRow(value, pythonParts(ownedTokens(tokens))));
  });
};

let sqlReady = false;
export const sqlRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  if (!sqlReady) {
    extendSql(sql);
    sqlReady = true;
  }
  visitParsedLines(code, sql, ({ value, tokens }) => {
    emit(checkedRow(value, sqlBatchLine(value, sqlParts(ownedTokens(tokens), value))));
  });
};

export const rustRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  visitParsedLines(code, rust, ({ value, tokens }) => emit(checkedRow(value, rustParts(ownedTokens(tokens)))));
};

export const jsonRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  visitParsedLines(code, json, ({ value, tokens }) => emit(checkedRow(value, jsonParts(ownedTokens(tokens)))));
};

export const cssRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  visitParsedLines(code, css, ({ value, tokens }) => emit(checkedRow(value, styleLine(tokens, value))));
};

export const htmlRows: RowSource = (code, emit) => {
  const source = code.split(/\r?\n/);
  const lines = htmlLines(source, embeddedRows);
  for (let i = 0; i < source.length; i++) emit(checkedRow(source[i], lines[i]));
};

function embeddedRows(id: string, source: string[]) {
  const code = source.join('\n');
  const parsed = id === 'css' ? parse(code, css) : parseScript(code, {});
  return parsed.lines.map(({ tokens, value }, i): Part[] => {
    // The enclosing HTML owns row boundaries, including a lone CR before CRLF.
    const text = source[i] ?? '';
    if (text !== value) return [{ type: 'identifier', value: text }];
    if (id === 'css') return styleLine(tokens, text);
    if (!i && text.startsWith('#!')) return [{ type: 'comment', value: text }];
    return refineScript(text, scriptParts(id, ownedTokens(tokens), text));
  });
}
