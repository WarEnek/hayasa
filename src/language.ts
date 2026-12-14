import { display, type RowSource } from './engine.js';
import { type HighlightInput, packet } from './packet.js';

export function bindLanguage(visit: RowSource) {
  return {
    highlightSyntax(code: string, mode?: 'tokens' | 'display') {
      return display(code, visit, mode);
    },
    tokenizeCode({ content, theme }: Omit<HighlightInput, 'language'>) {
      return packet(content, theme, visit);
    },
  };
}
