import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

// Bundle consumer imports independently. Measuring dist/index.js as a whole
// would miss a parser accidentally included in the main-thread decoder.
const budgets = [
  ['decodeRuns', 700],
  ['codeLanguage', 2900],
  ['tokenizeCode', 76000],
  ['highlightSyntax', 76000],
  ['parse', 1600, '/core'],
];

for (const [name, limit, subpath = ''] of budgets) {
  const entry = '@warenek/hayasa' + subpath;
  const { outputFiles } = await build({
    stdin: {
      contents: `export { ${name} } from '${entry}'`,
      resolveDir: process.cwd(),
    },
    platform: 'browser',
    format: 'esm',
    target: 'es2022',
    bundle: true,
    minify: true,
    write: false,
  });
  const bytes = gzipSync(outputFiles[0].contents).length;
  console.log(`${entry} · ${name} · ${bytes} / ${limit} bytes gzip`);
  if (bytes > limit) process.exitCode = 1;
}
