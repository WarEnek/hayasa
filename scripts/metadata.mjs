import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

export const pages = {
  index: ['Hayasa — JavaScript syntax highlighting for 320 languages', 'Try Hayasa in the browser. Highlight code in 320 languages with zero runtime dependencies, stream code blocks and compare JavaScript highlighters.', 'Syntax highlighting', '320 languages · Zero runtime dependencies'],
  docs: ['Hayasa documentation — Getting started', 'Install @warenek/hayasa, render your first TypeScript snippet and choose a workflow for a website, editor or streaming chat.', 'Getting started', 'Installation · First highlight · Workflows'],
  api: ['Hayasa API — HTML, tokens and streaming', 'Choose a Hayasa import, render HTML, stream code blocks and update previews with JavaScript examples for Node.js and the browser.', 'API guide', 'HTML · Token ranges · Streaming'],
  languages: ['Hayasa — 320 languages and 117 aliases', 'Find language identifiers and Markdown aliases for Hayasa. Look up the canonical import for TypeScript, Python, SQL and 317 other languages.', 'Language catalog', '320 languages · 117 aliases'],
  runtime: ['Hayasa runtime — Workers, caching and limits', 'Learn how Hayasa handles repeated calls, worker sessions and cancellation. Troubleshoot browser rendering and memory use.', 'Runtime guide', 'Workers · Caching · Limits'],
  agents: ['Hayasa integration guide for AI coding agents', 'Give a coding assistant instructions for integrating @warenek/hayasa, handling untrusted input, streaming code and testing the results.', 'Guide for AI agents', 'Integration · Streaming · Verification'],
  comparisons: ['Hayasa syntax highlighting benchmarks', 'Compare Hayasa and Hayasa Compact with Shiki, Prism, Highlight.js, Speed Highlight and Sugar High on speed, memory, browser bundle size and language support.', 'Benchmarks', 'Startup · Rendering · Memory'],
  'ardor-chat': ['Replacing Shiki with Hayasa in Ardor chat', 'See how Hayasa 0.3.1 changed time to highlighted code, main-thread work and bundle size in a controlled replay of the Ardor chat.', 'Inside Ardor chat', 'Replacing Shiki in a streaming chat'],
};
for (const [id, name] of Object.entries({ shiki: 'Shiki', prism: 'Prism', 'highlight-js': 'Highlight.js', 'speed-highlight': 'Speed Highlight' })) {
  pages['hayasa-vs-' + id] = [
    'Hayasa vs ' + name + ' — Syntax highlighting benchmarks',
    'Compare Hayasa and ' + name + ' across eight real source files. See both Hayasa builds, Node.js timings, browser bundle sizes and language counts.',
    'vs ' + name, 'Syntax highlighting benchmarks',
  ];
}

export async function metadata(base, dir, slug, custom) {
  const card = custom ? (slug.startsWith('languages/') ? 'languages' : 'docs') : slug;
  const [defaultTitle, defaultDescription, heading, caption] = pages[card];
  const [title,description] = custom ?? [defaultTitle,defaultDescription];
  const url = base + (slug === 'index' ? '' : slug);
  const file = 'share-' + card + '.png';
  const png = await readFile('site/cards/' + file);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 500000);
  if (!custom) await writeFile(dir + '/' + file, png);
  const image = base + file + '?v=' + createHash('sha256').update(png).digest('hex').slice(0, 10);
  const alt = 'Hayasa ' + heading + ' — ' + caption;
  const home = slug === 'index';
  const website = { '@type': 'WebSite', '@id': base + '#website', name: 'Hayasa', url: base };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      ...(home ? [website, {
        '@type': 'SoftwareSourceCode', '@id': base + '#library', name: 'Hayasa',
        description, url, image, programmingLanguage: 'JavaScript',
        codeRepository: 'https://github.com/WarEnek/hayasa',
        license: 'https://github.com/WarEnek/hayasa/blob/main/LICENSE',
        sameAs: 'https://www.npmjs.com/package/@warenek/hayasa',
      }] : []),
      {
        '@type': home || slug === 'comparisons' ? 'WebPage' : 'TechArticle',
        name: title, headline: title, description, url, image, inLanguage: 'en',
        isPartOf: { '@id': website['@id'] }, about: { '@id': base + '#library' },
      },
    ],
  };
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const tags = {
    description, robots: 'index, follow, max-image-preview:large', 'theme-color': '#faf9f6',
    'og:type': home || slug === 'comparisons' ? 'website' : 'article',
    'og:site_name': 'Hayasa', 'og:locale': 'en_US', 'og:url': url,
    'og:title': title, 'og:description': description, 'og:image': image,
    'og:image:secure_url': image, 'og:image:type': 'image/png',
    'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt,
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  };
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + url + '">',
    '<link rel="alternate" type="text/markdown" href="' + base + slug + '.md">',
    '<link rel="icon" href="/mark.svg">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    ...Object.entries(tags).map(([key, value]) =>
      '<meta ' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '" content="' + escape(value) + '">'),
    '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n');
}
