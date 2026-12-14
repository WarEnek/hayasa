import { grammarFor } from './highlight.js';
import { type HighlightInput, type HighlightPacket, packet } from './packet.js';

export type { HighlightInput, HighlightPacket, HighlightPaint } from './packet.js';

export function tokenizeCode({ content, language, theme }: HighlightInput): HighlightPacket {
  const grammar = grammarFor(language);
  return grammar ? packet(content, theme, grammar) : { styles: [], runs: new Uint32Array() };
}
