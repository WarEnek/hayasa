import { build } from 'esbuild';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { ids, packages } from '../benchmarks/compare/engines.mjs';

const cwd = resolve('benchmarks/compare');
const options = {
  bundle: true,
  platform: 'browser',
  format: 'esm',
  minify: true,
  target: 'es2022',
  metafile: true,
};
const entry = (contents) => ({ contents, resolveDir: cwd });
const hl = (id) => (id === 'html' ? 'xml' : id);
const speed = (id) => ({ javascript: 'js', typescript: 'ts', python: 'py', rust: 'rs' })[id] || id;
const adapters = {
  Hayasa: `import {renderHtml} from '../../dist/eight.js';
    export const render = (language,content) => renderHtml({language,content,theme:'dark'})`,
  Prism: `import p from 'prismjs';
    ${['typescript', 'python', 'sql', 'rust', 'json'].map((id) => "import 'prismjs/components/prism-" + id + ".js';").join('\n')}
    export const render = (id,s) => p.highlight(s,p.languages[id],id)`,
  'Highlight.js': `import h from 'highlight.js/lib/core';
    ${ids.map((id) => 'import ' + id + " from 'highlight.js/lib/languages/" + hl(id) + "';h.registerLanguage('" + hl(id) + "'," + id + ');').join('\n')}
    export const render = (language,s) => h.highlight(s,{language}).value`,
  'Speed Highlight': `import {highlightHTML} from '@speed-highlight/core';
    ${ids.map((id) => 'import ' + id + " from '@speed-highlight/core/languages/" + speed(id) + ".js';").join('\n')}
    const grammars = {${ids.join(',')}};
    export const render = (id,s) => highlightHTML(s,grammars[id],{block:false})`,
  'Sugar High': `import {highlight} from 'sugar-high';
    export const render = (lang,s) => highlight(s,{lang})`,
  'Shiki JS': `import {createHighlighterCore} from 'shiki/core';
    import {createJavaScriptRegexEngine} from 'shiki/engine/javascript';
    import theme from 'shiki/themes/github-dark.mjs';
    ${ids.map((id) => 'import ' + id + " from 'shiki/langs/" + id + ".mjs';").join('\n')}
    const highlighter = await createHighlighterCore({engine:createJavaScriptRegexEngine(),themes:[theme],langs:[${ids.join(',')}]});
    export const render = (lang,s) => highlighter.codeToHtml(s,{lang,theme:'github-dark',tokenizeTimeLimit:10000})`,
};

export async function siteEngines(dir, languages, data) {
  const used = new Set();
  function record(meta) {
    for (const path of Object.keys(meta.inputs)) {
      const match = path.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\//);
      if (match) used.add(match[1]);
    }
  }
  // Compare loads one grammar and its embedded dependencies on demand.
  const imports = languages
    .map(({ id }) => JSON.stringify(id) + ":()=>import('shiki/langs/" + id + ".mjs')")
    .join(',');
  const compare = await build({
    ...options,
    splitting: true,
    outdir: dir + '/compare',
    entryNames: 'worker',
    stdin: entry('const grammars = {' + imports + '};\n' + (await readFile('site/compare.js', 'utf8'))),
  });
  record(compare.metafile);
  const rows = [];
  for (const [name, source] of Object.entries(adapters)) {
    const file = 'engines/' + name.toLowerCase().replace(/[^a-z]+/g, '-') + '.js';
    const result = await build({ ...options, stdin: entry(source), outfile: dir + '/' + file });
    record(result.metafile);
    const gzip = gzipSync(await readFile(dir + '/' + file)).length;
    const median = (key) => data.samples[name].map((s) => s[key]).sort((a, b) => a - b)[3];
    rows.push({
      name,
      file,
      gzip,
      version: data.versions[packages[name]],
      cold: median('cold'),
      first: median('first'),
      warm: median('warm'),
      start: median('start'),
      middle: median('middle'),
      edited: median('edited'),
      memory: median('retained') / 1048576,
    });
  }
  // Use the exact same browser adapter for both versions. Each competes
  // against the same five peers, never against a second Hayasa entry.
  const published = await build({
    ...options, write: false,
    stdin: entry(adapters.Hayasa.replace('../../dist/eight.js', '@warenek/hayasa/eight')),
  });
  const baseline = gzipSync(published.outputFiles[0].contents).length;
  const candidate = rows.find(row => row.name === 'Hayasa').gzip;
  const rank = bytes => 1 + rows.filter(row => row.name !== 'Hayasa' && row.gzip < bytes).length;
  const message = 'Browser adapter gzip, bytes and rank out of ' + rows.length +
    '. Published ' + baseline + ' (#' + rank(baseline) + ') → candidate ' + candidate + ' (#' + rank(candidate) + ').';
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, message + '\n');
    if (rank(candidate) > rank(baseline)) console.log('::warning::' + message);
  }
  const notices = await Promise.all(
    [...used].sort().map(async (name) => {
      const folder = cwd + '/node_modules/' + name;
      const pkg = JSON.parse(await readFile(folder + '/package.json', 'utf8'));
      const files = await import('node:fs/promises').then((fs) => fs.readdir(folder));
      const licenses = files.filter((f) => /^(license|licence|notice)(\.|$)/i.test(f));
      if (name === 'sugar-high') return (await readFile('NOTICE.md', 'utf8')).split('## tm-themes')[0];
      if (!licenses.length) throw Error('Missing license for ' + name);
      return [
        name + ' ' + pkg.version,
        ...(await Promise.all(licenses.map((f) => readFile(folder + '/' + f, 'utf8')))),
      ].join('\n');
    }),
  );
  await writeFile(dir + '/engine-notices.txt', notices.join('\n\n'));
  await writeFile(dir + '/charts.json', JSON.stringify(rows));
  return rows;
}
