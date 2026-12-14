import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInThisContext } from 'node:vm';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [, file, dir, input, count = '7', key, lib] = process.argv;
const read = (name) => readFileSync(resolve(dir, name), 'utf8');
const configs = JSON.parse(read('config.json'));
const data = JSON.parse(readFileSync(input));
const median = (a) => a.slice().sort((a, b) => a - b)[a.length >> 1];
if (!lib) {
  assert.ok(Number.isSafeInteger(Number(count)) && Number(count) > 0 && Number(count) % 2 === 1);
  const manifest = JSON.parse(readFileSync(new URL('./dev12/manifest.json', import.meta.url)));
  assert.equal(Object.keys(data).length, 235);
  for (const [id, s] of Object.entries(data))
    assert.equal(createHash('sha256').update(s).digest('hex'), manifest[id][4]);
  const results = { node: process.version, configs, samples: {} };
  for (const k of Object.keys(configs)) {
    const samples = (results.samples[k] = { hayasa: [], prism: [] });
    for (let i = 0; i < Number(count); i++)
      for (const engine of i % 2 ? ['prism', 'hayasa'] : ['hayasa', 'prism']) {
        const child = spawnSync(process.execPath, ['--expose-gc', file, dir, input, count, k, engine], {
          encoding: 'utf8',
        });
        if (child.error) throw child.error;
        if (child.status !== 0) throw Error(child.signal || child.stderr.slice(-800));
        samples[engine].push(JSON.parse(child.stdout));
      }
    for (const [name, rows] of Object.entries(samples)) {
      console.log(
        k,
        name,
        Object.fromEntries(Object.keys(rows[0]).map((m) => [m, +median(rows.map((r) => r[m])).toFixed(3)])),
      );
    }
    writeFileSync(resolve(dir, 'results.json'), JSON.stringify(results, null, 2) + '\n');
  }
} else {
  const source = read(key + '-' + lib + '.js');
  const mapping = configs[key].mapping;
  const ids = ['javascript', ...Object.keys(mapping).filter((id) => id !== 'javascript')];
  const cases = ids.map((id) => [lib === 'prism' ? mapping[id] : id, data[id]]);
  const repeat = key === 'one' ? 80 : key === 'eight' ? 5 : 1;
  const mem = () => {
    global.gc();
    global.gc();
    return process.memoryUsage().heapUsed;
  };
  const now = () => performance.now();
  now();
  const base = mem();
  const initial = process.resourceUsage().maxRSS;
  const start = now();
  runInThisContext(source);
  const setup = now() - start;
  let sink = render(...cases[0]).length;
  const cold = now() - start;
  for (let i = 1; i < cases.length; i++) sink += render(...cases[i]).length;
  const firstPass = now() - start;
  function batch(items, n) {
    const t = now();
    for (let i = 0; i < n; i++) for (const [id, s] of items) sink += render(id, s).length;
    return (now() - t) / n;
  }
  for (let i = 0; i < 14; i++) batch(cases, repeat);
  const cpuStart = process.cpuUsage();
  const warm = median(Array.from({ length: 11 }, () => batch(cases, repeat)));
  const usage = process.cpuUsage(cpuStart);
  const cpu = (usage.user + usage.system) / (11000 * repeat);
  const heap = (mem() - base) / 1024;
  const peak = process.resourceUsage().maxRSS - initial;
  const result = { setup, cold, firstPass, warm, cpu, heap, peak };
  if (key === 'full' && lib === 'hayasa') {
    const all = Object.entries(data);
    batch(all, 1);
    result.all235 = median(Array.from({ length: 7 }, () => batch(all, 1)));
  }
  assert.ok(sink > 0);
  console.log(JSON.stringify(result));
}
