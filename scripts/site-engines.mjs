import { build } from 'esbuild';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { catalogSizes, shikiLanguages } from '../benchmarks/compare/catalogs.mjs';
import { ids, packages } from '../benchmarks/compare/engines.mjs';

const cwd = fileURLToPath(new URL('../benchmarks/compare', import.meta.url));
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
const hayasa = `import {renderHtml} from '../../dist/eight.js';
    export const render = (language,content) => renderHtml({language,content,theme:'dark'})`;
const adapters = {
  Hayasa: hayasa,
  'Hayasa Compact': hayasa.replace('eight.js', 'eight-compact.js'),
  Prism: `import p from 'prismjs';
    ${['typescript', 'python', 'sql', 'rust', 'json'].map((id) => "import 'prismjs/components/prism-" + id + ".js';").join('\n')}
    export const render = (id,s) => p.highlight(s,p.languages[id],id)`,
  'Highlight.js': `import h from 'highlight.js/lib/core';
    ${ids.map((id) => 'import ' + id + " from 'highlight.js/lib/languages/" + hl(id) + "';h.registerLanguage('" + hl(id) + "'," + id + ');').join('\n')}
    export const render = (language,s) => h.highlight(s,{language}).value`,
  // The root loaders also bundle grammars outside the workload. Include
  // named sub-languages used inside JS, HTML, CSS, Python, Rust and SQL.
  'Speed Highlight': `import {tokenizeWith} from '@speed-highlight/core/tokenize';
    import {${ids.map(speed).join(',')},todo,regex,jsdoc} from '@speed-highlight/core/languages';
    const grammars = {${ids.map(id => id + ':' + speed(id)).join(',')}};
    const languages = {js,css,py,jsdoc,regex,todo};
    export function render(id,code) {
      let html = '';
      tokenizeWith(code,grammars[id],(text,type)=>{
        const safe = text.replaceAll('&','&#38;').replaceAll('<','&lt;').replaceAll('>','&gt;');
        html += type ? '<span class="shj-syn-'+type+'">'+safe+'</span>' : safe;
      },{languages});
      return html;
    }`,
  'Sugar High': `import {parse,render as renderCode} from 'sugar-high/core';
    ${ids.map(id => "import * as " + id + " from 'sugar-high/lang/" + id + "';").join('\n')}
    const grammars = {${ids.join(',')}};
    export const render = (lang,s) => renderCode(parse(s,grammars[lang]))`,
  'Shiki JS': `import {createHighlighterCore} from 'shiki/core';
    import {createJavaScriptRegexEngine} from 'shiki/engine/javascript';
    import theme from 'shiki/themes/github-dark.mjs';
    ${ids.map((id) => 'import ' + id + " from 'shiki/langs/" + id + ".mjs';").join('\n')}
    const highlighter = await createHighlighterCore({engine:createJavaScriptRegexEngine(),themes:[theme],langs:[${ids.join(',')}]});
    export const render = (lang,s) => highlighter.codeToHtml(s,{lang,theme:'github-dark',tokenizeTimeLimit:10000})`,
};

const engineFile = name => 'engines/' + name.toLowerCase().replace(/[^a-z]+/g, '-') + '.js';

export async function browserStats(data, emit) {
  const counts = catalogSizes(data.versions);
  const stats = {};
  for (const [name, source] of Object.entries(adapters)) {
    const result = await build({ ...options, stdin: entry(source), write: false });
    await emit?.(name, result);
    stats[name] = { gzip: gzipSync(result.outputFiles[0].contents).length };
    if (name !== 'Hayasa Compact') stats[name].languages = counts[name];
  }
  return stats;
}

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
    .filter(({ id }) => shikiLanguages.has(id))
    .map(({ id }) => JSON.stringify(id) + ":()=>import('shiki/langs/" + shikiLanguages.get(id) + ".mjs')")
    .join(',');
  const names = Object.fromEntries([...shikiLanguages].filter(([name, id]) => name !== id));
  const compare = await build({
    ...options,
    splitting: true,
    outdir: dir + '/compare',
    entryNames: 'worker',
    stdin: entry('const grammarNames = ' + JSON.stringify(names) + ', grammars = {' + imports + '};\n' + (await readFile('site/compare.js', 'utf8'))),
  });
  record(compare.metafile);
  await mkdir(dir + '/engines', { recursive: true });
  const browser = await browserStats(data, async (name, result) => {
    record(result.metafile);
    await writeFile(dir + '/' + engineFile(name), result.outputFiles[0].contents);
  });
  assert.deepEqual(browser, data.browser, 'Browser results changed. Refresh the benchmark snapshot.');
  const rows = Object.entries(browser).map(([name, stats]) => {
    const median = (key) => data.samples[name].map((s) => s[key]).sort((a, b) => a - b)[3];
    return {
      name,
      file: engineFile(name),
      ...stats,
      version: data.versions[packages[name]],
      cold: median('cold'),
      first: median('first'),
      warm: median('warm'),
      start: median('start'),
      middle: median('middle'),
      edited: median('edited'),
      memory: median('retained') / 1048576,
    };
  });
  // Use the exact same browser adapter for both versions. Each competes
  // against the same five peers, never against a second Hayasa entry.
  const published = await build({
    ...options, write: false,
    stdin: entry(adapters.Hayasa.replace('../../dist/eight.js', '@warenek/hayasa/eight')),
  });
  const gzip = browser['Hayasa Compact'].gzip;
  const baseline = gzipSync(published.outputFiles[0].contents).length;
  const candidate = browser.Hayasa.gzip;
  const rank = bytes => 1 + rows.filter(row => packages[row.name] !== packages.Hayasa && row.gzip < bytes).length;
  const message = 'Browser adapter gzip, bytes and rank out of ' + (rows.length - 1) +
    '. Published ' + baseline + ' (#' + rank(baseline) + ') → candidate ' + candidate + ' (#' + rank(candidate) + '). ' +
    'Compact ' + gzip + ' (#' + rank(gzip) + ').';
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
