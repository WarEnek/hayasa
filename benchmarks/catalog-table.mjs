import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const directory = new URL('./dev14/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name + '.json', directory)));
const manifest = read('../dev12/manifest');
const engines = ['hayasa', 'base', 'prism', 'hljs', 'js', 'wasm'];
const labels = ['Hayasa dev.14', 'Hayasa dev.13', 'Prism', 'Highlight.js', 'Shiki JS', 'Shiki WASM'];
function median(values) {
  const ordered = [...values].sort((a, b) => a - b);
  const mid = ordered.length >> 1;
  return ordered.length % 2 ? ordered[mid] : (ordered[mid - 1] + ordered[mid]) / 2;
}
const samples = engines.map(key => [0, 79, 158].map(n => read(key + '-' + n)));
const rows = Object.keys(manifest).map(id => {
  const times = samples.map(rounds => {
    if (!rounds.some(round => round[id])) return null;
    for (const round of rounds) assert(round[id]?.length === 9 && round[id].every(x => x > 0));
    return median(rounds.map(round => median(round[id])));
  });
  assert(times[0] && times[1] && times[4] && times[5]);
  const fastest = Math.min(times[0], ...times.slice(2).filter(Boolean));
  const winner = times.findIndex((time, i) => i !== 1 && time === fastest);
  return { id, times, winner };
});
function summary(index, matched) {
  const sum = i => (matched.reduce((s, { times }) => s + times[i], 0) / 1000).toFixed(2);
  const wins = matched.filter(({ times }) => times[0] < times[index]).length;
  const clear = matched.filter(({ times }) => times[0] < times[index] * 0.95).length;
  const slower = matched.filter(({ times }) => times[0] > times[index] * 1.05).length;
  return [labels[index], matched.length, sum(0), sum(index), wins, clear, slower].join(' | ');
}
const common = rows.filter(row => row.times.every(Boolean));
function roundTotals(matched, index) {
  return samples[index].map(round =>
    (matched.reduce((sum, row) => sum + median(round[row.id]), 0) / 1000).toFixed(2)
  );
}
function pairedRounds(matched, index) {
  const current = roundTotals(matched, 0);
  const other = roundTotals(matched, index);
  const pairs = current.map((value, round) => value + ' / ' + other[round]);
  return '| ' + [labels[index], matched.length, ...pairs].join(' | ') + ' |';
}
function repeatedLosses(index) {
  const losses = rows.filter(({ id, times }) => times[index] && samples[index].every((other, i) =>
    median(samples[0][i][id]) > median(other[id]) * 1.05
  ));
  return '| ' + labels[index] + ' | ' + losses.length + ' | ' + losses.map(row => row.id).join(', ') + ' |';
}
const alternating = [0, 79, 158].map(offset => read('paired-' + offset));
const matched = rows.filter(row => row.times[2]);
const timings = alternating.map(round => matched.map(({ id }) => {
  assert(round[id]?.length === 2);
  for (const group of round[id]) assert(group.length === 18 && group.every(v => v > 0));
  return round[id].map(median);
}));
const combined = matched.map((_, i) => [0, 1].map(j => median(timings.map(run => run[i][j]))));
function pairedSummary(label, values) {
  const total = i => (values.reduce((sum, pair) => sum + pair[i], 0) / 1000).toFixed(2);
  const wins = values.filter(([a, b]) => a < b).length;
  return '| ' + [label, total(0), total(1), wins].join(' | ') + ' |';
}
function compareAdditional(title, names, batches, count) {
  const inputs = Object.keys(names[0]);
  assert.equal(inputs.length, count);
  const byRun = names.map(run => inputs.map(id => {
    assert.equal(run[id].length, 2);
    for (const group of run[id]) assert(group.length === batches && group.every(v => v > 0));
    return run[id].map(median);
  }));
  const totals = inputs.map((_, i) => [0, 1].map(j => median(byRun.map(run => run[i][j]))));
  return [
    '## ' + title, '',
    '| Run | Hayasa dev.14 (ms) | Prism (ms) | Hayasa wins |',
    '| --- | ---: | ---: | ---: |',
    ...byRun.map((run, i) => pairedSummary(i + 1, run)),
    pairedSummary('Combined', totals), '',
  ];
}
const isolatedMatched = [0, 79, 158].map(n => {
  const hayasa = read('matched-hayasa-' + n);
  const prism = read('matched-prism-' + n);
  return Object.fromEntries(matched.map(({ id }) => [id, [hayasa[id], prism[id]]]));
});
const extra = [0, 79, 158].map(n => read('extra-paired-' + n));
const lines = [
  '## Alternating Hayasa and Prism on the same ' + matched.length + ' inputs',
  '',
  'No render cache. Both engines process identical batches back to back in one process, switching order on every pass. The final row sums the per-file medians across processes. Times are in milliseconds.',
  '',
  '| Run | Hayasa dev.14 | Prism | Hayasa wins |',
  '| --- | ---: | ---: | ---: |',
  ...timings.map((run, i) => pairedSummary(i + 1, run)),
  pairedSummary('Combined', combined),
  '',
  ...compareAdditional('Isolated, both warmed on the same 135 inputs', isolatedMatched, 9, 135),
  ...compareAdditional('Alternating on 96 additional files', extra, 18, 96),
  '## Isolated processes by library',
  '',
  'Totals sum the per-language medians in milliseconds over each matched set. The last two columns exclude differences within 5% of the other renderer. This band is descriptive, not a confidence interval.',
  '',
  '| Comparison | Inputs | Hayasa dev.14 | Other | Hayasa wins | >5% faster | >5% slower |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...engines.slice(1).map((_, i) => '| ' + summary(i + 1, rows.filter(r => r.times[i + 1])) + ' |'),
  '',
  '## All engines on the same ' + common.length + ' inputs',
  '',
  '| Comparison | Inputs | Hayasa dev.14 | Other | Hayasa wins | >5% faster | >5% slower |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...engines.slice(1).map((_, i) => '| ' + summary(i + 1, common) + ' |'),
  '',
  'Hayasa had the lowest median on ' + rows.filter(r => r.winner === 0).length +
    ' of 235 inputs among available engines, including ' + common.filter(r => r.winner === 0).length +
    ' of ' + common.length + ' with every engine available. The previous version is a control.',
  '',
  '## Run-to-run variation',
  '',
  'Each cell gives Hayasa dev.14 / other in milliseconds. Each run sums the nine-batch median for each language in that run. The main tables take the median across runs for each language before summing.',
  '',
  '| Comparison | Inputs | Run 1 | Run 2 | Run 3 |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...engines.slice(1).map((_, i) => pairedRounds(rows.filter(r => r.times[i + 1]), i + 1)),
  pairedRounds(common, 2),
  '',
  '## Persistent slowdowns',
  '',
  'These inputs took over 5% longer with Hayasa dev.14 in each of the three runs. This is a stricter filter than comparing the overall medians.',
  '',
  '| Comparison | Count | Languages |',
  '| --- | ---: | --- |',
  ...engines.slice(1).map((_, i) => repeatedLosses(i + 1)),
  '',
  '## Largest differences in favor of Prism',
  '',
  '| Input | Hayasa dev.14 (µs) | Prism (µs) | Difference (µs) |',
  '| --- | ---: | ---: | ---: |',
  ...rows.filter(r => r.times[2] && r.times[0] > r.times[2])
    .sort((a, b) => (b.times[0] - b.times[2]) - (a.times[0] - a.times[2]))
    .slice(0, 10)
    .map(({ id, times }) => '| ' + [id, times[0], times[2], (times[0] - times[2]).toFixed(3)].join(' | ') + ' |'),
  '',
  '## Per-language HTML rendering in microseconds',
  '',
  '| Language | Bytes | ' + labels.join(' | ') + ' | Fastest |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
];
for (const { id, times, winner } of rows) {
  const [repo, sha, path, bytes] = manifest[id];
  const url = repo + (path === '@log' ? '/commit/' + sha : '/blob/' + sha + '/' + path.split('/').map(encodeURIComponent).join('/'));
  lines.push('| [' + id + '](' + url + ') | ' + bytes + ' | ' +
    times.map(n => n?.toFixed(3) ?? '—').join(' | ') + ' | ' + labels[winner] + ' |');
}
console.log(lines.slice(0, 33).join('\n'));
lines.push('', '## Alternating runs by language in microseconds', '',
  '| Input | Hayasa dev.14 | Prism | Hayasa wins out of 3 |',
  '| --- | ---: | ---: | ---: |');
for (const [i, row] of matched.entries()) {
  const wins = timings.filter(run => run[i][0] < run[i][1]).length;
  lines.push('| ' + [row.id, ...combined[i].map(t => t.toFixed(3)), wins].join(' | ') + ' |');
}
lines.push('', '## Additional files in microseconds', '',
  '| Input | Hayasa dev.14 | Prism |',
  '| --- | ---: | ---: |');
for (const [id, [repo, revision, path]] of Object.entries(read('extra'))) {
  const link = repo + '/blob/' + revision + '/' + path.split('/').map(encodeURIComponent).join('/');
  const times = [0, 1].map(i => median(extra.map(round => median(round[id][i]))).toFixed(3));
  lines.push('| [' + id + '](' + link + ') | ' + times.join(' | ') + ' |');
}
writeFileSync(new URL('results.md', directory), lines.join('\n') + '\n');
