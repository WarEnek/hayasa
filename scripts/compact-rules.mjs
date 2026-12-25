import assert from 'node:assert/strict';
import { languages } from '../lib/lang.js';
import { extensions } from '../dist/rules.js';
import { preset } from '../dist/presets.js';
import { abstractBases, createResolver } from '../dist/resolver.js';

// Only the internal resolver consumes these lists as sets. Keep an entry
// when removing every word would change case sensitivity.
export const compact = structuredClone(extensions);
for (const rule of Object.values(compact)) {
  const [base, , words] = rule;
  if (abstractBases.has(base)) continue;
  const inherited = preset(base).keywords;
  const extra = words.split(' ').filter(word => !inherited?.has(word));
  if (extra.length) rule[2] = extra.join(' ');
}
// Rank dictionary candidates by the number of grammars that use them.
export const frequency = new Map();
for (const { config } of languages) {
  for (const words of [config?.keywords, config?.typeKeywords]) {
    if (words) for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }
}
for (const [, , words] of Object.values(compact)) {
  for (const word of new Set(words.split(' '))) frequency.set(word, (frequency.get(word) ?? 0) + 1);
}
for (const rule of Object.values(compact)) {
  rule[2] = [...new Set(rule[2].split(' '))].join(' ');
}
const resolveCompact = createResolver(compact, languages);
for (const id of Object.keys(compact)) {
  for (const field of ['keywords', 'typeKeywords', 'caseInsensitive']) {
    assert.deepEqual(resolveCompact(id)[field], preset(id)[field], id + ' ' + field);
  }
}
