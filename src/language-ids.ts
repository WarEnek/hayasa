import languages from './languages.json' with { type: 'json' };

// The distribution substitutes the packed rows at build time so that
// renderers don't need to import or freeze the display catalog.
const rows = languages.map(({ id, aliases }) => [id, ...aliases].join(' '));
export const names = new Map<string, string>();
export const ids = rows.map(row => {
  const fields = row.split(' ');
  for (const name of fields) names.set(name, fields[0]);
  return fields[0];
});

export function codeLanguage(name: string) {
  return names.get(name);
}
