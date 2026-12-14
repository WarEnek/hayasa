import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const [, , dir, input, baseline = 'dist'] = process.argv;
const require = createRequire(
  process.env.BENCH_ROOT ? resolve(process.env.BENCH_ROOT, 'package.json') : import.meta.url,
);
const { parseFragment } = require('parse5');
const read = (name) => readFileSync(resolve(dir, name), 'utf8');
const configs = JSON.parse(read('config.json'));
const data = JSON.parse(readFileSync(input));
const textOf = (n) => (n.nodeName === '#text' ? n.value : n.childNodes.map(textOf).join(''));
for (const [key, { mapping }] of Object.entries(configs)) {
  const entry = key === 'one' ? 'languages/javascript' : key === 'eight' ? 'eight' : 'render';
  const { renderHtml } = await import(pathToFileURL(resolve(baseline, entry + '.js')));
  for (const lib of ['hayasa', 'prism']) {
    const ctx = {};
    runInNewContext(read(key + '-' + lib + '.js'), ctx);
    let checks = 0;
    for (const [language, content] of Object.entries(data)) {
      if (!(language in mapping) && !(key === 'full' && lib === 'hayasa')) continue;
      for (const theme of lib === 'prism' ? ['dark'] : ['light', 'dark']) {
        const html = ctx.render(lib === 'prism' ? mapping[language] : language, content, theme);
        if (lib === 'hayasa')
          assert.ok(html === renderHtml({ language, content, theme }), key + ' ' + language + ' ' + theme);
        assert.ok(
          textOf(parseFragment(html)).replaceAll('\u00a0', ' ') === content.replaceAll('\u00a0', ' '),
          language,
        );
        checks++;
      }
    }
    console.log(key, lib, checks);
  }
}
