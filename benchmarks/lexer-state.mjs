// node benchmarks/lexer-state.mjs path/to/baseline/dist dist [additional files...]
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, basename, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';

const [before, after, ...extra] = process.argv.slice(2);
const dirs = [before, after];
const versions = await Promise.all(dirs.map(async dir => {
  const load = name => import(pathToFileURL(resolve(dir, name + '.js')));
  return { ...await load('index'), ...await load('incremental') };
}));
const sizes = {};
for (const [entry, name] of [['index', 'tokenizeCode'], ['incremental', 'createIncrementalHighlighter'],
  ['stream', 'createStreamScheduler'], ['languages/typescript', 'tokenizeCode']]) {
  sizes[entry] = await Promise.all(dirs.map(async dir => {
    const result = await build({
      stdin: { contents: 'export { ' + name + ' } from "./' + entry + '.js"', resolveDir: resolve(dir) },
      bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
    });
    return gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
  }));
}
const results = [], theme = 'dark';
let checksum = 0;
for (const path of ['src/stream.ts', 'src/session.ts', 'scripts/languages.mjs', ...extra]) {
  const name = basename(path);
  const language = extname(path).slice(1).replace('mjs', 'js');
  const code = (await readFile(path, 'utf8')).replaceAll('\r\n', '\n');
  const sha256 = createHash('sha256').update(code).digest('hex');
  const inputs = Array.from({ length: 100 }, (_, i) => code.slice(0, Math.floor(code.length * (i + 1) / 100)));
  const editor = versions[1].createIncrementalHighlighter(language, theme);
  const reuse = [0, 0];
  const base = versions[0].createIncrementalHighlighter(language, theme);
  for (const [i, content] of inputs.entries()) {
    const input = { language, theme, content };
    const ref = versions[0].tokenizeCode(input);
    assert.deepEqual(versions[1].tokenizeCode(input), ref, name + ' full ' + i);
    assert.deepEqual(editor.update(content), ref, name + ' resumed ' + i + ' reused ' + editor.reusedUnits);
    assert.deepEqual(base.update(content), ref, name + ' baseline ' + i);
    reuse[0] += base.reusedUnits;
    reuse[1] += editor.reusedUnits;
  }
  const total = inputs.reduce((sum, text) => sum + text.length, 0);
  const timings = [[], []], full = [[], []];
  if (!process.env.CHECK_ONLY) {
    for (let round = -4; round < 15; round++) {
      for (const i of round % 2 ? [1, 0] : [0, 1]) {
        const start = performance.now();
        const highlighter = versions[i].createIncrementalHighlighter(language, theme);
        for (const content of inputs) checksum += highlighter.update(content).runs.length;
        if (round >= 0) timings[i].push(performance.now() - start);
      }
    }
    // Separate full-file batches so neither measurement immediately follows
    // the much higher allocation volume of the baseline streaming session.
    for (let round = -4; round < 15; round++) {
      for (const i of round % 2 ? [1, 0] : [0, 1]) {
        const start = performance.now();
        for (let j = 0; j < 30; j++) checksum += versions[i].tokenizeCode({ language, theme, content: code }).runs.length;
        if (round >= 0) full[i].push((performance.now() - start) / 30);
      }
    }
  }
  const median = samples => samples.map(values => [...values].sort((a, b) => a - b)[7]);
  results.push({ name, language, sha256, units: code.length, reuse: reuse.map(n => n / total),
    medianMs: median(timings), fullMs: median(full), timings, full });
}
console.log(JSON.stringify({ node: process.version, platform: process.platform, sizes, results, checksum }, null, 2));
