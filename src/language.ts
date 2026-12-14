import { display, type Grammar } from './engine.js';
import { type HighlightInput, packet } from './packet.js';

export function bindLanguage(grammar: Grammar) {
  return {
    id: grammar.id,
    highlightSyntax(code: string, mode?: 'tokens' | 'display') {
      return display(code, grammar, mode);
    },
    tokenizeCode({ content, theme }: Omit<HighlightInput, 'language'>) {
      return packet(content, theme, grammar);
    },
  };
}
