const budgets = [
  ['decodeRuns', 750],
  ['highlightInWorker', 5000, 'dist/guard.js'],
  ['codeLanguage', 2900],
  ['tokenizeCode', 76000],
  ['highlightSyntax', 76000],
  ['parse', 1600, 'lib/core.js'],
  ['themes', 850, 'dist/themes.js'],
  ['tokenizeCode', 45000, 'dist/languages/javascript.js'],
  ['tokenizeCode', 45000, 'dist/languages/python.js'],
  ['tokenizeCode', 45000, 'dist/languages/sql.js'],
  ['tokenizeCode', 65000, 'dist/languages/markdown.js'],
];

export default budgets.map(([name, limit, path = 'dist/index.js']) => ({
  name: path + ' · ' + name,
  path,
  import: '{ ' + name + ' }',
  limit: limit + ' B',
  gzip: true,
}));
