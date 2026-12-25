import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bundledLanguagesInfo } from 'shiki';
import highlight from 'highlight.js';
import prism from 'prismjs';
import components from 'prismjs/components.json' with { type: 'json' };
import loadLanguages from 'prismjs/components/index.js';
import * as speed from '@speed-highlight/core/languages';
import { languages } from 'sugar-high/lang';
import { packages } from './engines.mjs';

export const shikiLanguages = new Map(bundledLanguagesInfo.map(({ id }) => [id, id]));
// Hayasa uses the full name for AutoHotkey. Shiki registers it as ahk.
if (shikiLanguages.has('ahk')) shikiLanguages.set('autohotkey', 'ahk');

// Count public IDs once per package. A grammar used for embedding still
// counts if the package also offers it as a standalone language.
export function catalogSizes(versions) {
  const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
  loadLanguages();
  const catalogs = {
    Hayasa: read('../../dist/languages.json').map(l => l.id),
    Prism: Object.keys(components.languages).filter(id =>
      id !== 'meta' && Object.keys(prism.languages[id] ?? {}).length > 0),
    'Highlight.js': highlight.listLanguages(),
    'Speed Highlight': Object.keys(speed),
    'Sugar High': languages.map(l => l.id),
    'Shiki JS': bundledLanguagesInfo.map(l => l.id),
  };
  return Object.fromEntries(Object.entries(catalogs).map(([name, ids]) => {
    const pkg = packages[name];
    const manifest = name === 'Hayasa' ? '../../package.json' : './node_modules/' + pkg + '/package.json';
    assert.equal(read(manifest).version, versions[pkg], name + ' catalog version');
    assert.ok(ids.every(id => typeof id === 'string' && id.length > 0), name);
    assert.equal(new Set(ids).size, ids.length, name + ' duplicate IDs');
    return [name, ids.length];
  }));
}
