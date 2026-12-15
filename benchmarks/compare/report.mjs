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
const max = (key) => Math.max(...rows.map((r) => r[key]));
const ink = '#f7f6f1',
  muted = '#b4c7db',
  aqua = '#58e4dd',
  gold = '#ffda73';
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="718" viewBox="0 0 960 718" font-family="Arial, sans-serif">',
  '<title>Milliseconds to first JavaScript HTML and per warm eight-file pass</title>',
  '<rect width="960" height="718" rx="22" fill="#142539"/>',
];
function label(x, y, text, size = 20, color = ink, weight = 400, anchor = 'start') {
  svg.push(
    '<text x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      color +
      '" font-size="' +
      size +
      '" font-weight="' +
      weight +
      '" text-anchor="' +
      anchor +
      '">' +
      text +
      '</text>',
  );
}
label(32, 48, 'Time to highlighted HTML', 30, ink, 700);
label(928, 47, 'MILLISECONDS   /   LOWER IS BETTER', 16, muted, 700, 'end');
label(32, 98, 'Renderer', 19, muted, 600);
label(251, 98, 'First JS file', 21, aqua, 700);
label(610, 98, 'Warm · 8 files', 21, gold, 700);
for (const [i, row] of rows.entries()) {
  const y = 137 + 41 * i;
  if (row.name === 'Hayasa' || i % 2 === 1)
    svg.push(
      '<rect x="16" y="' +
        (y - 26) +
        '" width="928" height="39" rx="8" fill="' +
        (row.name === 'Hayasa' ? '#204454' : '#1b3047') +
        '"/>',
    );
  label(32, y, row.name, 20, ink, row.name === 'Hayasa' ? 700 : 400);
  for (const [key, x, color] of [
    ['cold', 251, aqua],
    ['warm', 610, gold],
  ]) {
    const w = (222 * row[key]) / max(key);
    svg.push(
      '<rect x="' + x + '" y="' + (y - 13) + '" width="222" height="12" rx="3" fill="#344b62"/>',
      '<rect x="' +
        x +
        '" y="' +
        (y - 13) +
        '" width="' +
        w.toFixed(2) +
        '" height="12" rx="3" fill="' +
        color +
        '"/>',
    );
    const best = row[key] === min(key);
    label(x + 317, y, row[key].toFixed(2), 20, best ? color : ink, best ? 700 : 400, 'end');
  }
}
label(
  32,
  689,
  'Node ' +
    data.node +
    '   /   Median of 7 processes   /   Each column starts at zero and has its own scale.',
  17,
  muted,
);
svg.push('</svg>');
writeFileSync('timings.svg', svg.join('\n') + '\n');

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
