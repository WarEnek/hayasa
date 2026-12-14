import languages from './languages.json' with { type: 'json' };
export const codeLanguages = Object.freeze(
  languages.map(({ id, name, aliases }) => Object.freeze({ id, name, aliases: Object.freeze(aliases) })),
);
const names = new Map<string, string>();
for (const { id, aliases } of languages) {
  for (const name of [id, ...aliases]) {
    names.set(name, id);
  }
}
export const languageNames = Object.freeze([...names.keys()]);
export function codeLanguage(name: string) {
  return names.get(name);
}
