// node benchmarks/checkpoints.mjs artifacts/practices/before/dist dist
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const dirs = process.argv.slice(2);
assert.equal(dirs.length, 2, 'Pass baseline and candidate dist directories');
const versions = await Promise.all(dirs.map(async dir => {
  const load = name => import(pathToFileURL(resolve(dir, name + '.js')));
  return { ...await load('index'), ...await load('incremental'), load };
}));

const sizes = {};
for (const [entry, name] of [['index', 'tokenizeCode'], ['incremental', 'createIncrementalHighlighter'],
  ['stream', 'createStreamScheduler'], ['languages/typescript', 'tokenizeCode'], ['decode', 'decodeRuns']]) {
  sizes[entry] = await Promise.all(dirs.map(async dir => {
    const result = await build({
      stdin: { contents: 'export { ' + name + ' } from "./' + entry + '.js"', resolveDir: resolve(dir) },
      bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
    });
    return gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
  }));
}
const theme = 'dark', language = 'typescript';
const body = Array.from({ length: 100 }, (_, i) => 'const y' + i + ' = 1;\n');
const heads = ['const x = 1;\n', 'import { x } from "./x";\n', '// header\n', 'const x = "hi";\n', '/* header */\n', 'const msg = `hello`;\n'];
const cases = heads.map(head => body.map((_, i) => head + body.slice(0, i).join('')));
cases.push(body.map((_, i) => body.with(50, 'const y50 = ' + i + ';\n').join('')));
const source = (await readFile(new URL('../src/stream.ts', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
cases.push(body.map((_, i) => source.slice(0, Math.floor(source.length * (i + 1) / 100))));
const sample = heads.join('') + body.join('') + 'export function test(a: string) { return a.trim(); }\n';
const corpus = [sample, 'SELECT x FROM t WHERE x = 3;\n# hello\n🐈\r\n', 'class X { public static void main() {} }\n'];
const presets = await Promise.all(versions.map(v => v.load('presets')));
for (const { id } of versions[0].codeLanguages) {
  for (const key of ['keywords', 'typeKeywords']) {
    assert.deepEqual(presets[1].preset(id)[key], presets[0].preset(id)[key], id + ' ' + key);
  }
  const modules = await Promise.all(versions.map(v => v.load('languages/' + id)));
  for (const content of corpus) {
    const input = { content, theme, language: id };
    const ref = versions[0].tokenizeCode(input);
    assert.deepEqual(versions[1].tokenizeCode(input), ref, id);
    for (const m of modules) assert.deepEqual(m.tokenizeCode(input), ref, id + ' isolated');
  }
}

let checksum = 0;
function run(api, inputs) {
  const editor = api.createIncrementalHighlighter(language, theme);
  let reused = 0;
  for (const content of inputs) {
    checksum += editor.update(content).runs.length;
    reused += editor.reusedUnits;
  }
  return reused;
}

function measure(name, fn, repeat) {
  const timings = [[], []];
  for (let round = -10; round < 15; round++) {
    for (const i of round % 2 ? [1, 0] : [0, 1]) {
      const start = performance.now();
      for (let j = 0; j < repeat; j++) fn(versions[i]);
      if (round >= 0) timings[i].push((performance.now() - start) / repeat);
    }
  }
  const medianMs = timings.map(times => [...times].sort((a, b) => a - b)[7]);
  return { name, medianMs, speedup: medianMs[0] / medianMs[1], timings };
}
const results = [];
for (const [i, inputs] of cases.entries()) {
  const total = inputs.reduce((sum, text) => sum + text.length, 0);
  const reuse = versions.map(api => {
    const editor = api.createIncrementalHighlighter(language, theme);
    for (const content of inputs) {
      assert.deepEqual(editor.update(content), versions[0].tokenizeCode({ content, language, theme }));
    }
    return run(api, inputs) / total;
  });
  results.push({ ...measure(heads[i]?.trim() ?? (i === heads.length ? 'middle' : 'src/stream.ts'), api => run(api, inputs), i === cases.length - 1 ? 1 : 4), reuse });
}
const input = { language, theme, content: sample.repeat(10) };
results.push(measure('full TS', api => { checksum += api.tokenizeCode(input).runs.length; }, 12));
console.log(JSON.stringify({ node: process.version, platform: process.platform, sizes, results, checksum }, null, 2));
