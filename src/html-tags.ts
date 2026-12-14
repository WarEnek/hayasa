import { syntaxPaint } from './rows.js';
import palettes from './palettes.json' with { type: 'json' };

// The build serializes these tables so a browser needs only the tag lookups.
// Equal CSS with different token classes still requires a span boundary.
export const dark = tags('dark');
export const light = tags('light');

function tags(theme: 'dark' | 'light') {
  const ids = new Map<string, number>();
  const html: string[] = [];
  const index: Record<string, number> = {};
  for (const key in palettes[theme]) {
    if (!isPaint(key)) continue;
    const { color, fontStyle = 0, className } = syntaxPaint(key, theme);
    let css = 'color:' + color;
    if (fontStyle & 1) css += ';font-style:italic';
    if (fontStyle & 2) css += ';font-weight:bold';
    if (fontStyle & 4) css += ';text-decoration:underline';
    const id = css + className;
    let indexOfTag = ids.get(id);
    if (indexOfTag === undefined) {
      indexOfTag = html.length;
      ids.set(id, indexOfTag);
      html.push('<span style="' + css + '">');
    }
    index[key] = indexOfTag;
  }
  return { html, index };
}

function isPaint(key: string): key is keyof typeof palettes.dark {
  return Object.hasOwn(palettes.dark, key);
}
