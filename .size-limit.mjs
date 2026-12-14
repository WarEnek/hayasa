const budgets = [
  ['decodeRuns', 750],
  ['visitRuns', 750],
  ['tokenizeInWorker', 4200, 'dist/guard.js'],
  ['highlightInWorker', 5000, 'dist/guard.js'],
  ['codeLanguage', 2900],
  ['tokenizeCode', 76000],
  ['highlightSyntax', 76000],
  ['parse', 1600, 'lib/core.js'],
  ['createIncrementalHighlighter', 77000, 'dist/incremental.js'],
  ['renderHtml', 9800, 'dist/languages/javascript.js'],
  ['renderHtml', 6800, 'dist/languages/sql.js'],
  ['renderHtml', 76500, 'dist/render.js'],
  ['createWorkerSession', 4700, 'dist/session.js'],
  ['tokenizeCode', 9800, 'dist/languages/typescript.js'],
  ['themes', 850, 'dist/themes.js'],
  ['tokenizeCode', 9800, 'dist/languages/javascript.js'],
  ['tokenizeCode', 6200, 'dist/languages/python.js'],
  ['tokenizeCode', 8800, 'dist/languages/sql.js'],
  ['tokenizeCode', 65000, 'dist/languages/markdown.js'],
];

export default budgets.map(([name, limit, path = 'dist/index.js']) => ({
  name: path + ' · ' + name,
  path,
  import: '{ ' + name + ' }',
  limit: limit + ' B',
  gzip: true,
}));
