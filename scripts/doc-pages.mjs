import { metadata } from './metadata.mjs';
import { renderHtml } from '../dist/render.js';
import { Marked } from 'marked';
import { writeFile } from 'node:fs/promises';
import { guides } from './guides.mjs';

const markdown = new Marked({
  renderer: {
    code({ text, lang }) {
      return renderHtml({
        content: text + '\n',
        language: lang?.split(/\s+/)[0] || 'text',
        theme: 'dark',
      }).replace('<pre>', '<pre tabindex="0" aria-label="Code example">');
    },
  },
});

export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const sections = {
  docs: 'Start here',
  api: 'API',
  languages: 'Languages',
  runtime: 'Runtime',
  agents: 'Agents',
  ...Object.fromEntries(Object.entries(guides).map(([id, [name]]) => [id, name])),
  comparisons: 'Comparisons',
  'ardor-chat': 'Ardor chat',
};

export async function articlePage(base, dir, slug, body, meta) {
  const links = Object.entries(sections)
    .map(
      ([id, name]) =>
        '<a href="/' + id + '"' + (id === slug ? ' aria-current="page"' : '') + '>' + name + '</a>',
    )
    .join('');
  const headings = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)];
  const toc = headings.length
    ? '<strong>On this page</strong>' +
      headings.map(([, id, title]) => '<a href="#' + id + '">' + title + '</a>').join('')
    : '';
  const template = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${await metadata(base, dir, slug, meta)}
<script src="/theme.js?v=3"></script>
<link rel="stylesheet" href="/style.css?v=3">
<link rel="stylesheet" href="/docs-style.css">
<script type="module" src="/docs.js"></script>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header><a class="brand" href="/"><img src="/mark.svg" width="29" height="29" alt="">Hayasa</a>
<nav><button id="search">Search <kbd>Ctrl K</kbd></button><a href="/">Playground</a><button data-theme aria-label="Color theme"></button></nav></header>
<main class="layout">
<aside><details open><summary>Documentation</summary><nav aria-label="Documentation">${links}</nav></details></aside>
<article id="content" class="article manual">${body}</article>
<nav class="outline" aria-label="On this page">${toc}</nav>
</main>
<dialog id="finder"><div class="top"><h2>Search documentation</h2><button aria-label="Close">✕</button></div>
<input type="search" aria-label="Search pages" autofocus placeholder="Search APIs, guides and languages"><div id="matches"></div></dialog>
<footer><a href="/">Playground</a><a href="/llms.txt">llms.txt</a><a href="/${slug}.md">Markdown</a></footer>
</body>
</html>`;
  await writeFile(dir + '/' + slug + '.html', template);
}

export async function docPages({ base, docs, dir, languages }) {
  const search = [];
  const catalog = new Map(languages.map((lang) => ['languages/' + lang.id, lang]));
  for (const [file, source] of Object.entries(docs)) {
    if (!file.endsWith('.md') || file === 'index.md') continue;
    const slug = file.slice(0, -3);
    const lang = catalog.get(slug);
    const title = slug === 'api' ? 'Hayasa API' : source.split('\n')[0].slice(2);
    const details = lang ? [lang.id, ...lang.aliases].join(' ') : source.split('\n## ')[0].slice(0, 700);
    search.push([title, '/' + slug, details]);
    if (!lang && !guides[slug] && !['docs', 'api', 'languages', 'agents', 'runtime'].includes(slug))
      continue;
    for (const block of source.split('\n## ').slice(1)) {
      const heading = block.split('\n')[0];
      if (!lang && !heading.includes('<'))
        search.push([
          heading + ' · ' + title,
          '/' + slug + '#' + slugify(heading),
          block.slice(0, 1800),
        ]);
    }
    let body = markdown
      .parse(source)
      .replaceAll('<table>', '<div class="data"><table>')
      .replaceAll('</table>', '</table></div>')
      .replace(/<h2>([^<]+)<\/h2>/g, (_, label) => '<h2 id="' + slugify(label) + '">' + label + '</h2>')
      .replace(/href="https:\/\/hayasa\.warenek\.com\/([\w/-]+)\.md/g, 'href="/$1')
      .replaceAll('href="https://hayasa.warenek.com/', 'href="/');
    if (body.includes('mailto:')) throw new Error('Check for autolinked package versions in ' + slug);
    if (slug === 'languages') {
      let i = 0;
      body = body
        .replace(
          '<div class="data">',
          '<input hidden type="search" id="filter" aria-label="Filter languages" placeholder="Find a language, ID or alias"><output id="count"></output><div class="data catalog">',
        )
        .replace(
          /<tr>\s*<td>([^<]+)<\/td>/g,
          (_, name) => '<tr><td><a href="/languages/' + languages[i++].id + '">' + name + '</a></td>',
        );
      if (i !== languages.length) throw Error('Incomplete catalog');
    }
    if (slug === 'api') body = body.replace('<h1>Hayasa</h1>', '<h1>Hayasa API</h1>');
    const meta = lang
      ? [
          title + ' · Hayasa',
          'Try ' +
            lang.name +
            ' syntax highlighting in your browser. Copy an example using @warenek/hayasa/languages/' +
            lang.id +
            ' and check Markdown aliases.',
        ]
      : guides[slug]
        ? [title + ' · Hayasa', guides[slug][1]]
        : undefined;
    await articlePage(base, dir, slug, body, meta);
  }
  await writeFile(dir + '/search.json', JSON.stringify(search));
}
