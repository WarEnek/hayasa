import assert from 'node:assert/strict';
import { packages, ids } from './engines.mjs';

const metrics = ['cold', 'first', 'warm', 'start', 'middle', 'edited', 'retained'];
const headers = ['First JS (ms)', 'First 8 (ms)', 'Warm 8 (ms)', 'Start (ms)', 'Middle (ms)', 'End (ms)', 'Heap (MiB)'];

export function medians(samples) {
  assert.equal(samples.length, 7, 'Expected seven fresh processes');
  return metrics.map(key => {
    const values = samples.map(s => s[key]);
    assert(values.every(v => Number.isFinite(v) && v > 0), 'Invalid ' + key);
    return values.sort((a, b) => a - b)[3] / (key === 'retained' ? 1048576 : 1);
  });
}

export function ranking(data) {
  assert.deepEqual(data.ids, ids);
  assert.deepEqual(Object.keys(data.samples).sort(), Object.keys(packages).sort());
  const rows = Object.entries(packages).map(([name, pkg]) => {
    const version = data.versions[pkg];
    assert.match(version, /^\d+\.\d+\.\d+$/);
    return { name, version, values: medians(data.samples[name]) };
  }).sort((a, b) => a.values[0] - b.values[0]);
  const peers = rows.filter(r => packages[r.name] !== packages.Hayasa);
  const rank = (value, index) => 1 + peers.filter(r => r.values[index] < value).length;
  const candidate = rows.find(r => r.name === 'Hayasa').values;
  const published = medians(data.published.samples);
  const table = [
    '| Renderer | Version | ' + headers.join(' | ') + ' |',
    '| :-- | :-- |' + ' --: |'.repeat(metrics.length),
    ...rows.map(r => {
      const cells = r.values.map((v, i) => {
        const best = rows.every(other => other.values[i] >= v);
        return best ? '**' + v.toFixed(2) + '**' : v.toFixed(2);
      });
      return '| ' + [r.name, r.version, ...cells].join(' | ') + ' |';
    }),
  ].join('\n');
  const changes = candidate.map((v, i) => ({
    metric: headers[i], value: v, previous: published[i],
    rank: rank(v, i), previousRank: rank(published[i], i), delta: (v / published[i] - 1) * 100,
  }));
  const summary = [
    '## Hayasa benchmark against npm ' + data.published.version,
    '', 'Each Hayasa profile competes against the same 12 peers. Ranks exclude the other profile. Lower is better. Positive changes mean higher cost.',
    '', '| Metric | npm | Candidate | Change | npm rank | New rank |',
    '| :-- | --: | --: | --: | --: | --: |',
    ...changes.map(c => '| ' + [c.metric, c.previous.toFixed(3), c.value.toFixed(3),
      (c.delta > 0 ? '+' : '') + c.delta.toFixed(1) + '%', c.previousRank, c.rank].join(' | ') + ' |'),
    '', ...changes.filter(c => c.rank > c.previousRank).map(c => '**Lost position in ' + c.metric + '**\n'),
    table, '',
  ].join('\n');
  return { table, summary, changes };
}

export function browserTables(data) {
  const entries = Object.entries(data.browser);
  const compact = 'Hayasa Compact';
  assert.equal(entries.length, 7);
  assert.ok(data.browser[compact] && !('languages' in data.browser[compact]));
  const catalogs = entries.filter(([name]) => name !== compact);
  for (const [name, stats] of entries) {
    assert.ok(data.samples[name] && Number.isInteger(stats.gzip) && stats.gzip > 0, name);
    if (name !== compact) assert.ok(Number.isInteger(stats.languages) && stats.languages >= data.ids.length, name);
  }
  const version = name => data.versions[packages[name]];
  return [
    {
      title: 'Browser bundle size',
      note: 'Each bundle covers the same eight languages. Hayasa uses /eight for context-aware colors. Hayasa Compact uses /eight/compact for simpler lexical highlighting. Gzip sizes include the minified ESM adapter and dependencies. External CSS is excluded.',
      headers: ['Renderer', 'Version', 'Gzip (bytes)'],
      rows: entries.sort(([,a], [,b]) => a.gzip - b.gzip)
        .map(([name, stats]) => [name, version(name), stats.gzip]),
    },
    {
      title: 'Supported languages',
      note: 'Each package appears once. We count standalone language and format IDs across its full catalog, including dialects and plain text where listed. We exclude aliases and internal helpers. Highlighting detail varies.',
      headers: ['Package', 'Version', 'Languages'],
      rows: catalogs.sort(([,a], [,b]) => b.languages - a.languages)
        .map(([name, stats]) => [name === 'Shiki JS' ? 'Shiki' : name, version(name), stats.languages]),
    },
  ];
}

export function renderReadme(source, data) {
  const block = /<!-- release-benchmark -->[\s\S]*?<!-- end-release-benchmark -->/g;
  assert.equal(source.match(block)?.length, 1, 'Missing or duplicate release benchmark section');
  const { table } = ranking(data);
  const intro = 'Measured local Hayasa build ' + data.versions[packages.Hayasa] + ' on ' + data.date + ' in Node.js ' + data.node +
    ' on ' + data.platform + ' ' + data.arch + '. Medians of seven fresh processes per renderer and workload. Lower is better.';
  return source.replace(block, [
    '<!-- release-benchmark -->', intro, '', table, '',
    'First JS and First 8 include startup. Warm 8 repeats unchanged files. Start and Middle replace one character in each file. End appends a space. Hayasa can reuse paint ranges via WeakRef. Heap excludes external buffers and is measured after GC.',
    ...browserTables(data).flatMap(({ title, note, headers, rows }) => [
      '', '### ' + title, '', note, '', '| ' + headers.join(' | ') + ' |', '| :-- | :-- | --: |',
      ...rows.map(row => '| ' + row.join(' | ') + ' |'),
    ]),
    '', '[Release comparison and raw samples](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)',
    '<!-- end-release-benchmark -->',
  ].join('\n'));
}
