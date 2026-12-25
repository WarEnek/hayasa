import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint } from './release-data.mjs';
import { ranking, renderReadme } from './ranking.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = path => JSON.parse(readFileSync(path));
const root = read('../../package.json');
const deps = read('package.json').dependencies;
const mode = process.argv[2];
assert(['refresh', 'write', 'check', 'latest', 'repeat'].includes(mode), 'Unknown benchmark command');

function npm(args) {
  const options = { stdio: 'inherit' };
  const flags = ['--registry=https://registry.npmjs.org/', '--ignore-scripts', '--no-fund', '--no-audit'];
  if (process.platform === 'win32') {
    const cli = join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
    execFileSync(process.execPath, [cli, ...args, ...flags], options);
  } else execFileSync('npm', [...args, ...flags], options);
}

if (mode === 'refresh' || mode === 'latest') {
  const updates = [];
  await Promise.all(Object.entries(deps).map(async ([name, version]) => {
    const url = 'https://registry.npmjs.org/' + name.replace('/', '%2f') + '/latest';
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    assert(response.ok, name + ' registry status ' + response.status);
    const latest = await response.json();
    assert.equal(latest.name, name);
    assert.match(latest.version, /^\d+\.\d+\.\d+$/);
    if (version !== latest.version) updates.push(name + '@' + latest.version);
  }));
  if (updates.length) {
    updates.sort();
    assert.equal(mode, 'refresh', 'Run pnpm benchmark:release to update ' + updates.join(', '));
    npm(['install', '--package-lock-only', '--save-exact', ...updates]);
  }
  if (mode === 'refresh') {
    npm(['ci']);
    execFileSync(process.execPath, ['run.mjs', 'site'], { stdio: 'inherit' });
  }
}

const data = read(mode === 'repeat' ? 'repeat.json' : 'site.json');
const versions = read('package.json').dependencies;
assert.deepEqual(data.fingerprint, fingerprint(), 'Renderer, lockfile, corpus or adapters changed. Run pnpm benchmark:release');
assert.equal(data.published.version, versions[root.name]);
assert.deepEqual(data.versions, { ...versions, [root.name]: root.version });
assert.match(data.date, /^\d{4}-\d{2}-\d{2}$/);
if (mode !== 'repeat') {
  for (const key of ['start', 'middle']) {
    const report = read(key + '.json');
    assert.deepEqual(report.fingerprint, data.fingerprint);
    assert.equal(report.node, data.node);
    for (const [engine, rows] of Object.entries({ ...data.samples, Published: data.published.samples })) {
      const samples = report.samples[engine];
      assert.equal(samples.length, rows.length);
      samples.forEach((sample, i) => {
        assert.equal(sample.times.length, 9);
        assert.deepEqual(sample.times, rows[i][key + 'Times']);
        assert.equal(sample.times.toSorted((a, b) => a - b)[4], rows[i][key]);
        assert.equal(sample[key], rows[i][key]);
      });
      assert.equal(report.medians[engine][key], samples.map(s => s[key]).sort((a, b) => a - b)[3]);
    }
  }
}
if (mode === 'refresh' || mode === 'write') {
  const { browserStats } = await import('../../scripts/site-engines.mjs');
  data.browser = await browserStats(data);
  writeFileSync('site.json', JSON.stringify(data, null, 2) + '\n');
}
const { summary, changes } = ranking(data);
const path = '../../README.md';
if (mode !== 'repeat') {
  const readme = readFileSync(path, 'utf8');
  const expected = renderReadme(readme, data);
  if (mode === 'refresh' || mode === 'write') writeFileSync(path, expected);
  else assert.equal(readme, expected, 'Stale README benchmark. Run pnpm benchmark:release');
}
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, (mode === 'repeat' ? '### Independent CI run' : '### Reviewed release snapshot') + '\n\n' + summary);
  for (const row of changes) {
    if (row.rank > row.previousRank || row.delta >= 5) {
      console.log('::warning::' + row.metric + ' rank ' + row.previousRank + ' to ' + row.rank + ', cost change ' + row.delta.toFixed(1) + '%');
    }
  }
}
