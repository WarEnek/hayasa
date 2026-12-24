// Each edit position runs in fresh processes independent of the startup test.
// The release runner passes the same hash-checked corpus through stdin.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ids, load, packages } from './engines.mjs';
import { fingerprint } from './release-data.mjs';

const median = values => [...values].sort((a, b) => a - b)[values.length >> 1];
const [, runner, ...args] = process.argv;
const position = args.includes('--start') ? 'start' : 'middle';
const [mode, name] = args.filter(arg => arg !== '--start');
if (mode === 'sample') {
  // Keep the stdin buffer live across both measurements: freeing it would
  // subtract the input payload from the renderer's ArrayBuffer count.
  const payload = readFileSync(0);
  const cases = JSON.parse(payload);
  const memory = () => {
    global.gc();
    global.gc();
    return process.memoryUsage();
  };
  const base = memory();
  const render = await load(name);
  const outputs = [];
  let bytes = 0;
  for (let i = 0; i < 14; i++) {
    for (const [id, text] of cases) {
      const html = await render(id, text);
      if (!i) outputs.push(html);
      bytes += Buffer.byteLength(html);
    }
  }
  const used = memory();
  const heap = used.heapUsed - base.heapUsed;
  const buffers = used.arrayBuffers - base.arrayBuffers;
  const times = [];
  for (let i = 0; i < 13; i++) {
    const revision = cases.map(([id, text]) => {
      const offset = position === 'start' ? 0 : text.length >> 1;
      return [id, text.slice(0, offset) + String.fromCharCode(97 + i) + text.slice(offset + 1)];
    });
    const start = performance.now();
    for (const [id, text] of revision) bytes += Buffer.byteLength(await render(id, text));
    if (i >= 4) times.push(performance.now() - start);
  }
  // Keep the initial outputs live through GC, just like the release test.
  assert.equal(outputs.length, ids.length);
  assert.ok(payload.length > 0);
  assert.ok(bytes > 0);
  console.log(JSON.stringify({ heap, buffers, combined: heap + buffers, [position]: median(times), times, bytes }));
} else {
  const manifest = JSON.parse(readFileSync('../dev12/manifest.json'));
  const data = mode ? JSON.parse(readFileSync(mode === '-' ? 0 : mode)) : {};
  const cases = [];
  for (const id of ids) {
    const [url, rev, path, , hash] = manifest[id];
    if (!mode) {
      const response = await fetch(url.replace('github.com', 'raw.githubusercontent.com') + '/' + rev + '/' + path);
      assert.ok(response.ok, id);
      const chars = Array.from((await response.text()).replaceAll('\r\n', '\n'));
      const text = chars.slice(0, 16000).join('');
      data[id] = chars.length > 16000 && text.includes('\n') ? text.slice(0, text.lastIndexOf('\n')) : text;
    }
    assert.equal(createHash('sha256').update(data[id]).digest('hex'), hash, id);
    cases.push([id, data[id]]);
  }
  const engines = [...Object.keys(packages), 'Published'];
  const samples = Object.fromEntries(engines.map(engine => [engine, []]));
  for (let i = 0; i < 7; i++) {
    const index = i % engines.length;
    const order = [...engines.slice(index), ...engines.slice(0, index)];
    for (const engine of i % 2 ? order.reverse() : order) {
      const sample = execFileSync(process.execPath, ['--expose-gc', runner, 'sample', engine, ...(position === 'start' ? ['--start'] : [])], {
        env: { ...process.env, HAYASA_SITE: '1', NODE_ENV: 'production', NODE_DISABLE_COMPILE_CACHE: '1' },
        input: JSON.stringify(cases), encoding: 'utf8', timeout: 180000,
      });
      samples[engine].push(JSON.parse(sample));
    }
  }
  const medians = {};
  for (const [engine, rows] of Object.entries(samples)) {
    medians[engine] = Object.fromEntries([position, 'heap', 'buffers', 'combined'].map(key =>
      [key, median(rows.map(row => row[key]))]));
  }
  console.log(JSON.stringify({ node: process.version, fingerprint: fingerprint(), medians, samples }, null, 2));
}
