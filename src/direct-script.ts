import { parseScript } from '../lib/presets/javascript-runtime.js';
import { ownedTokens, scriptParts } from './parts.js';
import { checkedRow, type RowSource } from './rows.js';
import { refineScript } from './script-regions.js';

export const javascriptRows: RowSource = (code, emit) => script(code, emit, 'javascript');
export const typescriptRows: RowSource = (code, emit) => script(code, emit, 'typescript');

function script(code: string, emit: Parameters<RowSource>[1], id: 'javascript' | 'typescript') {
  if (!code) return emit(checkedRow(''));
  parseScript(code, id === 'typescript' ? { typescript: true } : {}, ({ value, tokens, index }) => {
    if (!index && value.startsWith('#!')) return emit([{ type: 'comment', value }]);
    emit(checkedRow(value, refineScript(value, scriptParts(id, ownedTokens(tokens), value))));
  });
}
