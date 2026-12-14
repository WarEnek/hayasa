import { rowsFor } from './highlight.js';
import { codeLanguage } from './language-catalog.js';
import { type HighlightInput, type HighlightPacket, packet } from './packet.js';
import { isLikelyTypeScript } from '../lib/presets/javascript-runtime.js';

// Only restart after complete, context-free lines. Exclude quotes, comments,
// JSX, escapes and nested groups. Script statements must end with a semicolon.
const scriptLine = /^[\w$ .\t=+*-]*;[ \t]*\r?$/;
const simpleLine = /^[\w \t=+,;]*\r?$/;

export function createIncrementalHighlighter(language: string, theme: HighlightInput['theme']) {
  const id = codeLanguage(language);
  const visit = rowsFor(language);
  const script = id === 'javascript' || id === 'typescript';
  const eligible = script || id === 'sql' || id === 'python';
  let prefix = '';
  let saved: HighlightPacket | undefined;
  let reused = 0;

  function reset() {
    prefix = '';
    saved = undefined;
    reused = 0;
  }

  function update(content: string): HighlightPacket {
    if (!visit) return { styles: [], runs: new Uint32Array() };
    if (!eligible) return packet(content, theme, visit);
    // A later annotation may change keywords at the beginning of a JS file.
    if (id === 'javascript' && isLikelyTypeScript(content)) {
      reset();
      return packet(content, theme, visit);
    }
    if (!content.startsWith(prefix)) reset();
    reused = prefix.length;
    let end = reused;
    let rows = 0;
    for (let lf = content.indexOf('\n', end); lf >= 0; lf = content.indexOf('\n', end)) {
      const line = content.slice(end, lf);
      if (!(script ? scriptLine : simpleLine).test(line)) break;
      rows++;
      end = lf + 1;
    }
    const tail = content.slice(reused);
    // Restore the previous significant token and prevent a misplaced hashbang.
    const result = saved && script
      ? packet(';\n' + tail, theme, (code, emit) => {
          let seed = true;
          visit(code, parts => {
            if (!seed) emit(parts);
            seed = false;
          });
        }, saved)
      : packet(tail, theme, visit, saved);
    if (rows) {
      let count = saved?.runs.length ?? 0;
      let colors = saved?.styles.length ?? 0;
      while (rows && count < result.runs.length) {
        const word = result.runs[count++];
        if (!word) rows--;
        else colors = Math.max(colors, (word & 31) + 1);
      }
      prefix = content.slice(0, end);
      // Callers can mutate styles and transfer the returned ArrayBuffer.
      saved = { runs: result.runs.slice(0, count), styles: result.styles.slice(0, colors).map(s => ({ ...s })) };
    }
    return result;
  }
  return { update, reset, get reusedUnits() { return reused; } };
}
