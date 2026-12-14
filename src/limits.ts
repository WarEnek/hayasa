import type { HighlightInput } from './packet.js';

export const limits = Object.freeze({ units: 262144, lines: 20000, lineUnits: 16384, timeoutMs: 1500 });

export function isRequest(value: unknown): value is HighlightInput {
  return !!value && typeof value === 'object' &&
    'content' in value && typeof value.content === 'string' &&
    'language' in value && typeof value.language === 'string' && value.language.length <= 128 &&
    'theme' in value && (value.theme === 'dark' || value.theme === 'light');
}

export function withinLimits(text: string) {
  if (text.length > limits.units) return false;
  let lines = 1;
  let start = 0;
  for (let end = text.indexOf('\n'); end !== -1; end = text.indexOf('\n', start)) {
    const length = end - start - Number(text[end - 1] === '\r');
    if (++lines > limits.lines || length > limits.lineUnits) return false;
    start = end + 1;
  }
  return text.length - start <= limits.lineUnits;
}
