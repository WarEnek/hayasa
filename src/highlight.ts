import { documentLines, isDocument } from './document-syntax.js';
import { type Grammar, visitLines } from './engine.js';
import { display, type RowSource } from './rows.js';
import { codeLanguage } from './language-catalog.js';
import { paintRules } from './paint-rules.js';
import { preset } from './presets.js';

export type { SyntaxToken } from './rows.js';

export function highlightSyntax(code: string, language: string, mode?: 'tokens' | 'display') {
  const visit = rowsFor(language);
  return display(code, visit ?? plainRows, mode);
}

const plainRows: RowSource = (code, emit) => visitLines(code, undefined, emit);

export function rowsFor(language: string): RowSource | undefined {
  const grammar = grammarFor(language);
  return grammar && ((code, emit) => visitLines(code, grammar, emit));
}

export function grammarFor(language: string): Grammar | undefined {
  const id = codeLanguage(language);
  if (!id) return;
  return { id, preset, paint: paintRules[id], document: isDocument(id) ? documentLines : undefined };
}
