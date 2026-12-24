import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fingerprint } from './release-data.mjs';
import { ids, load, packages } from './engines.mjs';

const read = (file) => JSON.parse(readFileSync(file));
const manifest = read('../dev12/manifest.json');
const [, , mode, input] = process.argv;
if (mode === 'sample') await sample(input, JSON.parse(readFileSync(0)));
else {
  const data = input ? read(input) : {};
  const cases = [];
  for (const id of ids) {
    const [url, rev, path, , hash] = manifest[id];
    if (!input) {
      const res = await fetch(
        url.replace('github.com', 'raw.githubusercontent.com') + '/' + rev + '/' + path,
      );
      assert.ok(res.ok, id);
      const chars = Array.from((await res.text()).replaceAll('\r\n', '\n'));
      let s = chars.slice(0, 16000).join('');
      if (chars.length > 16000 && s.includes('\n')) s = s.slice(0, s.lastIndexOf('\n'));
      data[id] = s;
    }
    assert.equal(createHash('sha256').update(data[id]).digest('hex'), hash, id);
    cases.push([id, data[id]]);
  }
  const names = Object.keys(packages);
  const results = {
    node: process.version,
    cpu: cpus()[0].model,
    platform: process.platform,
    arch: process.arch,
    bytes: cases.reduce((n, [, s]) => n + Buffer.byteLength(s), 0),
    ids,
    versions: read('package.json').dependencies,
    samples: {},
  };
  const check = mode === 'check';
  const release = mode === 'site' || mode === 'repeat';
  if (release) {
    for (const [pkg, version] of Object.entries(results.versions)) {
      assert.equal(read('node_modules/' + pkg + '/package.json').version, version, pkg);
    }
    results.fingerprint = fingerprint();
    results.published = { version: results.versions['@warenek/hayasa'], samples: [] };
    names.splice(1, 0, 'Published');
    if (process.env.HAYASA_PREVIOUS) {
      results.previous = { samples: [] };
      names.push('Previous');
    }
    process.env.HAYASA_SITE = '1';
    results.versions['@warenek/hayasa'] = read('../../package.json').version;
    results.date = new Date().toISOString().slice(0, 10);
  }
  for (let i = 0; i < (check ? 1 : 7); i++) {
    const offset = (i * 2) % names.length;
    const order = names.slice(offset).concat(names.slice(0, offset));
    for (const name of i % 2 ? order.reverse() : order) {
      const r = spawnSync(process.execPath, ['--expose-gc', process.argv[1], 'sample', name], {
        encoding: 'utf8',
        input: JSON.stringify(cases),
        timeout: 180000,
        env: {
          ...process.env,
          NODE_ENV: 'production',
          NODE_DISABLE_COMPILE_CACHE: '1',
          CHECK: check ? '1' : '0',
        },
      });
      if (r.status !== 0 || r.stderr.trim()) {
        if (!check) throw Error(name + ': ' + (r.error || r.stderr.slice(-900)));
        console.error(name, r.stderr.slice(-600));
        process.exitCode = 1;
        continue;
      }
      const row = JSON.parse(r.stdout);
      console.log(i, name, row.cold.toFixed(1), row.warm.toFixed(2));
      if (name === 'Published') results.published.samples.push(row);
      else if (name === 'Previous') results.previous.samples.push(row);
      else (results.samples[name] ??= []).push(row);
    }
  }
  if (release) {
    // Keep edit workloads independent so neither changes the startup, heap
    // or append measurements. Preserve the individual timings for review.
    for (const position of ['start', 'middle']) {
      console.log('Measuring edits at the ' + position + ' of each file');
      const report = JSON.parse(execFileSync(process.execPath,
        ['middle.mjs', '-', ...(position === 'start' ? ['--start'] : [])],
        { input: JSON.stringify(data), encoding: 'utf8' }));
      assert.deepEqual(report.fingerprint, results.fingerprint);
      for (const [name, samples] of Object.entries(report.samples)) {
        const rows = name === 'Published' ? results.published.samples : results.samples[name];
        assert.equal(samples.length, rows.length);
        samples.forEach((sample, i) => {
          rows[i][position] = sample[position];
          rows[i][position + 'Times'] = sample.times;
        });
      }
      if (mode === 'site') writeFileSync(position + '.json', JSON.stringify(report, null, 2) + '\n');
    }
  }
  if (results.previous) {
    writeFileSync('../../artifacts/ranking/previous.json', JSON.stringify(results.previous, null, 2));
    delete results.previous;
  }
  if (!check) writeFileSync(mode === 'site' ? 'site.json' : mode === 'repeat' ? 'repeat.json' : 'results.json', JSON.stringify(results, null, 2) + '\n');
}

async function sample(name, cases) {
  const heap = () => {
    global.gc();
    global.gc();
    return process.memoryUsage().heapUsed;
  };
  const now = () => performance.now();
  now();
  const base = heap();
  const start = now();
  const render = await load(name);
  const setup = now() - start;
  let cold,
    bytes = 0;
  const outputs = [];
  for (const [id, s] of cases) {
    const html = await render(id, s);
    bytes += Buffer.byteLength(html);
    if (!outputs.length) cold = now() - start;
    outputs.push(html);
  }
  const first = now() - start;
  async function pass() {
    let n = 0;
    for (const [id, s] of cases) n += Buffer.byteLength(await render(id, s));
    assert.equal(n, bytes);
  }
  const times = [];
  if (process.env.CHECK !== '1') {
    for (let i = 0; i < 4; i++) await pass();
    for (let i = 0; i < 9; i++) {
      const t = now();
      await pass();
      times.push(now() - t);
    }
  }
  const retained = heap() - base;
  // Keep this after the original measurements so edited inputs don't change
  // the warm JIT or heap baseline. Every pass sees a new revision per file.
  const edits = [];
  if (process.env.HAYASA_SITE === '1' && process.env.CHECK !== '1') {
    for (let i = 1; i <= 13; i++) {
      const revision = cases.map(([id, text]) => [id, text + ' '.repeat(i)]);
      const t = now();
      let size = 0;
      for (const [id, text] of revision) size += Buffer.byteLength(await render(id, text));
      const elapsed = now() - t;
      assert.ok(size >= bytes, name + ' lost output after edit');
      if (i > 4) edits.push(elapsed);
    }
  }
  const { parseFragment } = await import('parse5');
  for (const [i, [id, s]] of cases.entries()) {
    const html = outputs[i];
    const labels = new Set();
    function walk(node) {
      if (node.tagName === 'span')
        for (const attr of node.attrs) if (['style', 'class'].includes(attr.name)) labels.add(attr.value);
      if (node.tagName) assert.ok(['span', 'pre', 'code', 'div', 'br'].includes(node.tagName), node.tagName);
      return node.value ?? node.childNodes.map(walk).join('');
    }
    const text = walk(parseFragment(html));
    assert.ok(labels.size >= 2, id + ' unstyled');
    if (text !== s) {
      const j = [...s].findIndex((_, k) => text[k] !== s[k]);
      throw Error(id + ' text differs at ' + j + ' lengths ' + s.length + ' vs ' + text.length);
    }
  }
  console.log(
    JSON.stringify({
      setup,
      cold,
      first,
      warm: times.slice().sort((a, b) => a - b)[4] ?? 0,
      edited: edits.slice().sort((a, b) => a - b)[4],
      edits: edits.length ? edits : undefined,
      retained,
      bytes,
      times,
    }),
  );
}
