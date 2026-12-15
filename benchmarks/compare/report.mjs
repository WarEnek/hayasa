import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { packages } from './engines.mjs';

const data = JSON.parse(readFileSync('results.json'));
const rows = Object.entries(packages)
  .map(([name, pkg]) => {
    const samples = data.samples[name];
    assert.equal(samples.length, 7);
    const median = (key) => samples.map((s) => s[key]).sort((a, b) => a - b)[3];
    return {
      name,
      version: data.versions[pkg],
      cold: median('cold'),
      first: median('first'),
      warm: median('warm'),
      heap: median('retained') / 1048576,
    };
  })
  .sort((a, b) => a.cold - b.cold);
const min = (key) => Math.min(...rows.map((r) => r[key]));
const table = [
  '| Renderer | Version | First JS | First 8 | Warm 8 | Heap |',
  '| :-- | :-- | --: | --: | --: | --: |',
];
for (const row of rows) {
  const values = ['cold', 'first', 'warm', 'heap'].map((key) => {
    const value = row[key].toFixed(2);
    return row[key] === min(key) ? '**' + value + '**' : value;
  });
  table.push('| ' + [row.name, row.version, ...values].join(' | ') + ' |');
}
const md = readFileSync('README.md', 'utf8');
writeFileSync(
  'README.md',
  md.replace(/<!-- table -->[\s\S]*?<!-- end -->/, '<!-- table -->\n' + table.join('\n') + '\n<!-- end -->'),
);
console.log(table.join('\n'));
