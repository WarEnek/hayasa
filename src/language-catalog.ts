import languages from './languages.json' with { type: 'json' };
import { names } from './language-ids.js';

export const codeLanguages = /* @__PURE__ */ Object.freeze(
  /* @__PURE__ */ languages.map(({ id, name, aliases }) => Object.freeze({ id, name, aliases: Object.freeze(aliases) })),
);
export const languageNames = /* @__PURE__ */ Object.freeze([...names.keys()]);
export { codeLanguage } from './language-ids.js';
