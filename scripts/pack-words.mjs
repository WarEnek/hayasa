// Only nonempty ASCII words without spaces or escapes are eligible.
export function packWords(source) {
  return source.replace(/new Set\(\[(?:"[\w@-]+",){3,}"[\w@-]+"\]\)/g, match =>
    'new Set("' + JSON.parse(match.slice(8, -1)).join(' ') + '".split(" "))');
}
