import { expect, it } from 'vitest';
import { ranking, renderReadme } from '../benchmarks/compare/ranking.mjs';
import snapshot from '../benchmarks/compare/site.json';

it('ranks the published control and the candidate against the same opponents', () => {
  const data = structuredClone(snapshot);
  for (const [name, rows] of Object.entries(data.samples)) {
    for (const row of rows) row.warm = name === 'Hayasa' ? 3 : name === 'Prism' ? 2 : 4;
  }
  for (const row of data.published.samples) row.warm = 1;
  const result = ranking(data);
  expect(result.changes[2]).toMatchObject({ rank: 2, previousRank: 1, delta: 200 });
  expect(result.summary).toContain('Lost position in Warm 8');
  expect(result.changes.slice(3, 6).map(row => row.metric)).toEqual(['Start (ms)', 'Middle (ms)', 'End (ms)']);
  expect(result.table).not.toContain('Published');
  for (const row of data.samples.Hayasa) row.warm = 2;
  expect(ranking(data).changes[2].rank).toBe(1);
});

it('compares each edit position independently and rejects missing timings', () => {
  const data = structuredClone(snapshot);
  for (const [name, rows] of Object.entries(data.samples)) {
    for (const row of rows) {
      row.start = name === 'Hayasa' ? 1 : 2;
      row.middle = name === 'Hayasa' ? 2 : 1;
    }
  }
  const { changes } = ranking(data);
  expect(changes[3].rank).toBe(1);
  expect(changes[4].rank).toBe(13);
  data.samples.Hayasa[0].start = 0;
  expect(() => ranking(data)).toThrow();
});

it('rejects incomplete samples and replaces only the generated README section', () => {
  const data = structuredClone(snapshot);
  data.samples.Hayasa.pop();
  expect(() => ranking(data)).toThrow();
  const template = 'before\n<!-- release-benchmark -->\nold\n<!-- end-release-benchmark -->\nafter';
  const rendered = renderReadme(template, snapshot);
  expect(renderReadme(rendered, snapshot)).toBe(rendered);
  expect(rendered.startsWith('before\n')).toBe(true);
  expect(rendered.endsWith('\nafter')).toBe(true);
  expect(() => renderReadme(template + template, snapshot)).toThrow();
});
