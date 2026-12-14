import { visitParsedLines } from '../lib/core.js';
import * as python from '../lib/lang/python.js';
import * as sql from '../lib/lang/sql.js';
import { parseScript } from '../lib/presets/javascript-runtime.js';
import { checkedRow, type RowSource } from './engine.js';
import { pythonString, sqlLiteral } from './literals.js';
import { pythonParts, scriptParts, sqlParts } from './parts.js';
import { refineScript } from './script-regions.js';
import { extendSql } from './resolver.js';
import { sqlBatchLine } from './structured-lines.js';

export const javascriptRows: RowSource = (code, emit) => script(code, emit, 'javascript');
export const typescriptRows: RowSource = (code, emit) => script(code, emit, 'typescript');

function script(code: string, emit: Parameters<RowSource>[1], id: 'javascript' | 'typescript') {
  if (!code) return emit(checkedRow(''));
  parseScript(code, id === 'typescript' ? { typescript: true } : {}, ({ value, tokens, index }) => {
    if (!index && value.startsWith('#!')) return emit([{ type: 'comment', value }]);
    emit(checkedRow(value, refineScript(value, scriptParts(id, tokens.slice(), value))));
  });
}


export const pythonRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  visitParsedLines(code, { ...python, onLiteral: pythonString }, ({ value, tokens }) => {
    emit(checkedRow(value, pythonParts(tokens.slice())));
  });
};

let sqlOptions: typeof sql & { onLiteral: typeof sqlLiteral } | undefined;
export const sqlRows: RowSource = (code, emit) => {
  if (!code) return emit(checkedRow(''));
  if (!sqlOptions) {
    sqlOptions = { ...sql, onLiteral: sqlLiteral };
    extendSql(sqlOptions);
  }
  visitParsedLines(code, sqlOptions, ({ value, tokens }) => {
    emit(checkedRow(value, sqlBatchLine(value, sqlParts(tokens.slice(), value))));
  });
};
