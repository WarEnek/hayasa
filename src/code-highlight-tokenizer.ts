import { rowsFor } from './highlight.js';
import { type HighlightInput, type HighlightPacket, packet } from './packet.js';

export type { HighlightInput, HighlightPacket, HighlightPaint } from './packet.js';

export function tokenizeCode({ content, language, theme }: HighlightInput): HighlightPacket {
  const visit = rowsFor(language);
  return visit ? packet(content, theme, visit) : { styles: [], runs: new Uint32Array() };
}
