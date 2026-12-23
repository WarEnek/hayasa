import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base = 'https://hayasa.warenek.com/';
const repo = 'https://github.com/WarEnek/hayasa/';
const read = async (path) => (await readFile(path, 'utf8')).replaceAll('\r\n', '\n').trim();

export async function siteDocs({ version, measurements, rows, content }) {
  const [readme, runtime, catalog, agents, guide] = await Promise.all(
    ['README.md', 'docs/runtime.md', 'dist/languages.json', 'docs/agents.md', 'docs/docs.md'].map(read),
  );
  const languages = JSON.parse(catalog);
  const aliases = languages.flatMap((language) => language.aliases);
  const summary = `Hayasa is a JavaScript library for syntax highlighting in ${languages.length} languages with zero runtime dependencies.`;
  const usage = 'Use renderHtml to turn source code into escaped HTML with inline colors. For untrusted input, run the highlighter in a worker.';
  const method = `Hayasa ${measurements.versions['@warenek/hayasa']} and other highlighters on ${measurements.date}. Medians of seven fresh Node.js ${measurements.node} processes.`;
  const api = readme
    .replace(/## Performance[\s\S]*?(?=Tests cover)/, '## Performance\n\n' + method + ' [All 13 configurations and methodology](' + base + 'comparisons.md)\n\n')
    .replace('12,877 bytes gzip', 'about 12.9 kB gzip')
    .replace(/^[^]*?(?=^# Hayasa\b)/m, '')
    .replace(/\]\((NOTICE.md|LICENSE|SECURITY.md|CHANGELOG.md)\)/g, '](' + repo + 'blob/main/$1)');
  const example = api.match(/## Render a code block\n+```js\n([\s\S]*?)\n```/u)?.[1];
  assert.ok(example?.includes('renderHtml'), 'Missing README example');
  const links = [
    ['index.md', 'Quick start', 'Install Hayasa, render a code block and compare cold starts.'],
    ['docs.md', 'Documentation', 'Run your first example and give a coding assistant the right context.'],
    ['api.md', 'API guide', 'Choose an import, update previews, stream code and handle untrusted input.'],
    ['languages.md', 'Language catalog', 'Look up canonical module IDs and aliases.'],
    ['agents.md', 'Agent integration guide', 'Install the scoped package, integrate workers and streaming, and verify results.'],
    ['runtime.md', 'Runtime details', 'Check worker limits, caching and troubleshooting.'],
  ].map(([path, title, description]) => `- [${title}](${base}${path}) — ${description}`).join('\n');
  const intro = `# Hayasa

> ${summary}

Version ${version} · [npm](https://www.npmjs.com/package/@warenek/hayasa) · [GitHub](${repo}) · [Playground](${base})

## Documentation

${links}`;
  const home = `${intro}

## Install

~~~sh
npm install @warenek/hayasa
~~~

## Render a code block

${usage}

~~~js
${example}
~~~

## Playground example

The [playground](${base}) runs locally in the browser. Edit the TypeScript example or stream it in chunks.

~~~ts
${content}
~~~

## Time to first highlight

${method}

| Renderer | First block |
| --- | ---: |
${rows.map(([name, ms]) => `| ${name} | ${ms.toFixed(2)} ms |`).join('\n')}

[All 13 results and methodology](${base}comparisons.md)`;
  const ids = `# Hayasa languages

${languages.length} languages and ${aliases.length} aliases. Use canonical IDs for module paths. Resolve an alias with \`codeLanguage\` from \`@warenek/hayasa/catalog\`.

| Language | ID | Aliases |
| --- | --- | --- |
${languages.map(({ name, id, aliases }) => `| ${name} | ${id} | ${aliases.join(', ')} |`).join('\n')}`;
  const pages = {
    'index.md': home,
    'docs.md': guide,
    'api.md': api,
    'runtime.md': runtime.replace('../README.md#', base + 'api.md#'),
    'languages.md': ids,
    'agents.md': agents,
  };
  const docs = {
    ...pages,
    'llms.txt': `${intro}
- [Complete documentation](${base}llms-full.txt) — API, language catalog, runtime details and agent integration guide.`,
    'llms-full.txt': Object.values(pages).join('\n\n---\n\n'),
  };
  for (const [name, text] of Object.entries(docs)) {
    assert.match(text, /^# .+\n/, name);
    for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
      assert.match(href, /^https:\/\//, name);
      if (href.startsWith(base) && href !== base) {
        assert.ok(href === base + 'comparisons.md' || Object.hasOwn(docs, href.slice(base.length).split('#')[0]), href);
      }
    }
  }
  return { base, summary, usage, method, example, docs };
}
