import { rowsFor } from './highlight.js';
import { codeLanguage } from './language-catalog.js';
import { type HighlightInput, type HighlightPacket, packet, styleIndex } from './packet.js';
import { resumeScript } from './engine.js';
import { isLikelyTypeScript, type ScriptProgress, type ScriptState } from '../lib/presets/javascript-runtime.js';

interface Frame {
  state?: ScriptState;
  tags: number[];
}

// A plain statement boundary erases earlier expression context. A generic
// or template can still depend on earlier rows, so never splice inside one.
function neutral({ state, tags }: Frame) {
  if (!state) return true;
  const [last, , , , jsx, tag, , , quote, pending, , templates] = state;
  return last === ';' && !jsx && !tag && !quote && !pending && !templates.length && !tags.length;
}

const simpleLine = /^[\w \t=+,;]*\r?$/;

export function createIncrementalHighlighter(language: string, theme: HighlightInput['theme']) {
  const id = codeLanguage(language);
  const visit = rowsFor(language);
  const script = id === 'javascript' || id === 'typescript' || id === 'tsx' || id === 'jsx';
  let typed = id === 'typescript' || id === 'tsx';
  const eligible = script || id === 'sql' || id === 'python';
  let prefix = '';
  let saved: HighlightPacket | undefined;
  let reused = 0;
  let generic: ScriptProgress['generic'];
  // Keep packet offsets separate so suffix style remapping cannot mutate lexer state.
  const ends = [0], counts = [0], colors = [0];
  const frames: Frame[] = [{ tags: [] }];

  function reset() {
    prefix = '';
    saved = undefined;
    generic = undefined;
    reused = 0;
    ends.length = counts.length = colors.length = frames.length = 1;
  }

  function update(content: string): HighlightPacket {
    if (!visit) return { styles: [], runs: new Uint32Array() };
    if (!eligible) return packet(content, theme, visit);
    if ((id === 'javascript' || id === 'jsx') && typed !== isLikelyTypeScript(content)) {
      reset();
      typed = !typed;
    }

    let row = ends.length - 1;
    let stop = content.length;
    let suffix = 0;
    let retained: Frame[] = [];
    let offsets: number[] = [];
    const changed = !content.startsWith(prefix);
    if (changed) {
      let i = 0;
      while (i < prefix.length && prefix.charCodeAt(i) === content.charCodeAt(i)) i++;
      while (ends[row] > i) row--;
      // Rejoin a matching suffix only at a checkpoint in both revisions.
      if (saved && content.endsWith('\n')) {
        let old = prefix.length;
        while (old > i && stop > i && prefix.charCodeAt(old - 1) === content.charCodeAt(stop - 1)) {
          old--;
          stop--;
        }
        let j = row + 1;
        while (ends[j] < old) j++;
        stop += ends[j] - old;
        if (stop > ends[row] && stop < content.length && neutral(frames[j])) {
          suffix = counts[j];
          retained = frames.slice(j + 1);
          offsets = ends.slice(j + 1).map(end => end - ends[j] + stop);
        } else stop = content.length;
      }
      ends.length = counts.length = colors.length = frames.length = row + 1;
    }
    reused = ends[row];
    let prior = saved;
    if (changed && saved) {
      prior = row ? {
        runs: saved.runs.subarray(0, counts[row]),
        styles: saved.styles.slice(0, colors[row]),
      } : undefined;
    }
    function scan(to: number) {
      const tail = content.slice(reused, to);
      const tags = frames[row].tags.slice();
      function save(end: number, state?: ScriptState) {
        if (tags.length > 128) return;
        ends.push(end);
        frames.push({ state, tags: tags.slice() });
      }
      if (script) {
        const progress = { start: reused, until: 0, state: frames[row].state, save, generic };
        const next = packet(tail, theme, (_, emit) =>
          resumeScript(content.slice(0, to), id!, typed, progress, tags, emit), prior);
        generic = progress.until > to ? progress.generic : undefined;
        return next;
      }
      let start = reused;
      for (let lf = content.indexOf('\n', start); lf >= 0 && lf < to; lf = content.indexOf('\n', start)) {
        if (!simpleLine.test(content.slice(start, lf))) break;
        save(start = lf + 1);
      }
      return packet(tail, theme, visit!, prior);
    }
    let result = scan(stop);
    if (stop < content.length && (ends.at(-1) !== stop || !neutral(frames.at(-1)!))) {
      ends.length = frames.length = row + 1;
      stop = content.length;
      result = scan(stop);
    }
    if (saved && stop < content.length) {
      for (const frame of retained) frames.push(frame);
      for (const offset of offsets) ends.push(offset);
      // Drop the synthetic empty final row and reindex styles by first use.
      let n = result.runs.length - 1;
      const runs = new Uint32Array(n + saved.runs.length - suffix + 1);
      runs.set(result.runs);
      const map: number[] = [];
      for (let i = suffix; i < saved.runs.length; i++) {
        const word = saved.runs[i], key = word & 31;
        runs[n++] = word && word - key + (map[key] ??= styleIndex(result.styles, saved.styles[key]));
      }
      result.runs = runs;
      reused += content.length - stop;
    }
    let count = counts[row], size = colors[row];
    let end = ends[row];
    while (row + 1 < ends.length) {
      const word = result.runs[count++];
      if (word) size = Math.max(size, (word & 31) + 1);
      else {
        end = content.indexOf('\n', end) + 1;
        if (end === ends[row + 1]) {
          counts[++row] = count;
          colors[row] = size;
        }
        if (!end) throw new Error('Invalid lexer checkpoint');
      }
    }
    if (changed || end !== prefix.length) {
      prefix = content.slice(0, end);
      if (end) {
        // Keep spare capacity private. Callers can transfer the returned
        // ArrayBuffer and mutate every style without invalidating this cache.
        const buffer = saved?.runs.buffer;
        const storage = buffer && buffer.byteLength >= count * 4
          ? new Uint32Array(buffer) : new Uint32Array(count + Math.min(count, 16384));
        const start = buffer === storage.buffer ? prior?.runs.length ?? 0 : 0;
        storage.set(result.runs.subarray(start, count), start);
        const styles = !changed && saved?.styles.length === size
          ? saved.styles : result.styles.slice(0, size).map(s => ({ ...s }));
        saved = { runs: storage.subarray(0, count), styles };
      } else saved = undefined;
    }
    return result;
  }
  return { update, reset, get reusedUnits() { return reused; } };
}
