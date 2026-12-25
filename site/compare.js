import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import light from 'shiki/themes/github-light.mjs';
import dark from 'shiki/themes/github-dark.mjs';

// The build injects the catalog of lazy grammar imports here.
const highlighter = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [light, dark],
  langs: [],
});
self.onmessage = async ({ data: { seq, language, theme, content } }) => {
  try {
    const h = await highlighter;
    await h.loadLanguage(await grammars[language]());
    const rows = h.codeToTokens(content, { lang: grammarNames[language] ?? language, theme: 'github-' + theme }).tokens;
    postMessage({ seq, rows: rows.map((row) => row.map((t) => [t.content, t.color, t.fontStyle])) });
  } catch {
    postMessage({ seq, error: true });
  }
};
