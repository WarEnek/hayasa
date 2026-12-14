import { documentLines, isDocument } from './document-syntax.js';
import { display, type Grammar } from './engine.js';
import { codeLanguage } from './language-catalog.js';
import { paintRules } from './paint-rules.js';
import { preset } from './presets.js';

export type { SyntaxToken } from './engine.js';

export function highlightSyntax(code: string, language: string, mode?: 'tokens' | 'display') {
  return display(code, grammarFor(language), mode);
}

export function grammarFor(language: string): Grammar | undefined {
  const id = codeLanguage(language);
  if (!id) return;
  return { id, preset, paint: paintRules[id], document: isDocument(id) ? documentLines : undefined };
}
