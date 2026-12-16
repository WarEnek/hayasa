import { metadata } from './metadata.mjs';
import { renderHtml } from '../dist/render.js';
import { Marked } from 'marked';
import { writeFile } from 'node:fs/promises';

const markdown = new Marked({
  renderer: {
    code({ text, lang }) {
      return renderHtml({ content: text + '\n', language: lang?.split(/\s+/)[0] || 'text', theme: 'dark' })
        .replace('<pre>', '<pre tabindex="0" aria-label="Code example">');
    },
  },
});

export async function docPages({ base, docs, dir }) {
  for (const slug of ['docs', 'api', 'languages', 'runtime', 'agents']) {
    const source = docs[slug + '.md'];
    // Only render repository-owned Markdown at build time.
    const body = markdown.parse(source)
      .replaceAll('<table>', '<div class="data"><table>')
      .replaceAll('</table>', '</table></div>')
      .replace(/<h2>([^<]+)<\/h2>/g, (_, label) =>
        '<h2 id="' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '">' + label + '</h2>')
      .replace(/href="https:\/\/hayasa\.warenek\.com\/([\w-]+)\.md/g, 'href="./$1.html');
    if (body.includes('mailto:')) throw new Error('Check for autolinked package versions in ' + slug);
    await writeFile(dir + '/' + slug + '.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${await metadata(base, dir, slug)}
<link rel="stylesheet" href="./style.css">
</head>
<body>
<header><a class="brand" href="./">Hayasa</a><nav><a href="./comparisons.html">Comparisons</a><a href="./docs.html">Docs</a></nav></header>
<main class="article manual">
<nav aria-label="Documentation"><a href="./docs.html">Start here</a><a href="./api.html">API</a><a href="./languages.html">Languages</a><a href="./runtime.html">Runtime</a><a href="./agents.html">Agents</a></nav>
<!--email_off-->${body}<!--/email_off-->
</main>
<footer><a href="./">Playground</a><a href="./llms.txt">llms.txt</a><a href="./${slug}.md">Markdown</a></footer>
</body>
</html>`);
  }
}
