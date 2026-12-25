// Paired cold starts for the complete catalog. The public ranking measures
// the separate /eight adapters, whose imports do not exercise this graph.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ids } from './engines.mjs';

const median = values => {
  const sorted = values.toSorted((a, b) => a - b);
  return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
};
const hash = text => createHash('sha256').update(text).digest('hex');

async function measure(url, inputs) {
  const start = performance.now();
  const { renderHtml } = await import(url);
  const loaded = performance.now();
  const rendered = inputs.map(input => renderHtml(input));
  const first = performance.now();
  const outputs = hash(JSON.stringify(rendered));
  const expected = rendered.reduce((bytes, html) => bytes + html.length, 0);
  function pass() {
    let size = 0;
    for (const input of inputs) size += renderHtml(input).length;
    return size;
  }
  function batch() {
    const start = performance.now();
    const size = pass() + pass() + pass();
    const elapsed = performance.now() - start;
    assert.equal(size, 3 * expected);
    return elapsed / 3;
  }
  for (let i = 0; i < 12; i++) pass();
  const warm = median(Array.from({ length: 11 }, batch));
  // Check sustained throughput separately, after the JIT has had time to
  // optimize the scanners. Keep the shorter warm-up comparable to earlier runs.
  for (let i = 0; i < 60; i++) pass();
  const steady = median(Array.from({ length: 11 }, batch));
  return { load: loaded - start, first: first - start, render: first - loaded, warm, steady, outputs };
}

const [, , corpus, ...paths] = process.argv;
if (corpus === '--sample') {
  console.log(JSON.stringify(await measure(paths[0], JSON.parse(readFileSync(0, 'utf8')))));
} else {
  assert.ok(paths.length === 2 || paths.length === 3, 'Supply inputs.json, one or two baseline dist directories and the candidate dist directory');
  const manifest = JSON.parse(readFileSync(new URL('../dev12/manifest.json', import.meta.url)));
  const files = JSON.parse(readFileSync(corpus, 'utf8'));
  const inputs = Object.entries(files).map(([language, content]) => {
    assert.equal(hash(content), manifest[language][4], language);
    return { language, content, theme: 'dark' };
  });
  assert.deepEqual(Object.keys(files).sort(), ids.toSorted());
  const orders = paths.length === 2 ? [[0, 1], [1, 0]] :
    [[0, 1, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1], [1, 0, 2]];
  const urls = paths.map(dir => pathToFileURL(resolve(dir, 'render.js')).href);
  const samples = [];
  for (let i = 0; i < 24; i++) {
    const row = [];
    for (const index of orders[i % orders.length]) {
      row[index] = JSON.parse(execFileSync(process.execPath,
        [fileURLToPath(import.meta.url), '--sample', urls[index]], {
          input: JSON.stringify(inputs), encoding: 'utf8', env: { ...process.env, NODE_DISABLE_COMPILE_CACHE: '1' },
        }));
    }
    assert.ok(row.every(r => r.outputs === row[0].outputs), 'HTML changed between builds');
    samples.push(row);
  }
  const metrics = {};
  for (const key of ['load', 'first', 'render', 'warm', 'steady']) {
    metrics[key] = {
      milliseconds: paths.map((_, i) => median(samples.map(row => row[i][key]))),
      pairedPercent: paths.slice(0, -1).map((_, i) => median(samples.map(row => (row.at(-1)[key] / row[i][key] - 1) * 100))),
    };
  }
  console.log(JSON.stringify({ node: process.version, paths, metrics, samples }, null, 2));
}
