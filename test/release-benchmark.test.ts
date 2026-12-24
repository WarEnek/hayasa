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
  expect(result.changes[3].metric).toBe('Edited 8 (ms)');
  expect(result.table).not.toContain('Published');
  for (const row of data.samples.Hayasa) row.warm = 2;
  expect(ranking(data).changes[2].rank).toBe(1);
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
