import type { Part } from './parts.js';

export interface Edit {
  start: number;
  stop: number;
  parts: Part[];
}
export function applyEdits(parts: Part[], edits: Edit[]) {
  const result: Part[] = [];
  let i = 0;
  let offset = 0;
  for (const part of parts) {
    const end = offset + part.value.length;
    let cursor = offset;
    while (i < edits.length && edits[i].start < end) {
      const edit = edits[i];
      if (edit.start >= cursor) {
        appendSlice(result, part, cursor - offset, edit.start - offset);
        for (const item of edit.parts) {
          result.push(item);
        }
      }
      cursor = edit.stop;
      if (cursor > end) {
        break;
      }
      i++;
    }
    appendSlice(result, part, cursor - offset, part.value.length);
    offset = end;
  }
  return result;
}

function appendSlice(result: Part[], part: Part, start: number, end: number) {
  if (start < end) {
    result.push({ type: part.type, value: part.value.slice(start, end) });
  }
}
