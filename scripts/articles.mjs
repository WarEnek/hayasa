import { writeFile } from 'node:fs/promises';

const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const median = (samples, key) => samples.map((sample) => sample[key]).sort((a, b) => a - b)[3];
export async function articles({ measurements, base, docs, dir }) {
  const pages = {};
  const p = (text) => ({ text });
  const table = (headers, rows) => ({ headers, rows });
  for (const [slug, name] of [['shiki', 'Shiki WASM'], ['prism', 'Prism'], ['highlight-js', 'Highlight.js'], ['speed-highlight', 'Speed Highlight']]) {
    const engines = ['Hayasa', name];
    const data = engines.map((engine) => measurements.samples[engine]);
    pages['hayasa-vs-' + slug] = {
      title: 'Hayasa vs ' + (slug === 'shiki' ? 'Shiki' : name),
      blocks: [
        p('Compare syntax highlighting on the same eight real source files. Results are medians of seven fresh Node.js processes, recorded with Hayasa 0.2.2. They are historical measurements, not new measurements of the current release.'),
        table(['Renderer', 'First JS (ms)', 'Eight files (ms)', 'Warm eight (ms)', 'Retained heap (MiB)'],
          data.map((samples, i) => [engines[i], median(samples, 'cold').toFixed(2), median(samples, 'first').toFixed(2), median(samples, 'warm').toFixed(2), (median(samples, 'retained') / 1048576).toFixed(2)])),
        p('Imports and initialization count toward the first block. Warm calls run after initialization. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.'),
        p(slug === 'speed-highlight'
          ? 'Speed Highlight retained less memory in this run. Hayasa reached the first block sooner. The warm ranking changed during a longer follow-up run. Choose against your own workload.'
          : slug === 'shiki'
            ? 'Shiki uses TextMate grammars and themes. Hayasa uses its own lexical scanner derived from Sugar High. Color differences can occur on unfamiliar syntax. This comparison includes the Shiki WASM configuration.'
            : 'Hayasa includes HTML, token ranges, workers and streaming APIs. Check your required languages and themes before migrating. Throughput, startup, memory and grammar fidelity are separate decisions.'),
        { links: [
          ['Full benchmark methodology and all 13 configurations', 'https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md'],
          ['Raw samples, versions and hardware', 'https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/results.json'],
          ['Benchmark adapters', 'https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs'],
          ['API guide', base + 'api.html'],
        ] },
      ],
    };
  }
  pages['ardor-chat'] = {
    title: 'Replacing Shiki with Hayasa in the Ardor chat',
    blocks: [
      p('The chat inside ardor.cloud renders streamed source code. We replaced Shiki with Hayasa in Agent Chat and replayed the same TypeScript, Python, JSON and SQL examples on the ARD-4102 feature stage. The integration uses Hayasa 0.3.1.'),
      table(['Language', 'Shiki median (ms)', 'Hayasa 0.3.1 median (ms)'], [
        ['TypeScript', '329.41', '14.29'], ['Python', '233.72', '18.41'], ['JSON', '33.58', '16.93'], ['SQL', '216.76', 'Highlighted before closing, 20/20'],
      ]),
      p('Each latency starts when the final stream batch arrives and ends at the first Chrome Paint of the ready highlighted block. There were 20 repeats per language per engine. SQL had already painted before the final batch with Hayasa. The same 16 source partitions and nominal 30 ms gaps were replayed in each configuration.'),
      table(['Metric', 'Shiki', 'Hayasa 0.3.1'], [
        ['Main-thread TaskDuration across 80 replays', '17.41 s', '9.37 s'],
        ['Worker and static JS dependencies, individually gzip compressed', '1,730,975 bytes', '80,376 bytes'],
      ]),
      p('Main-thread time includes UI work and instrumentation. Phases were sequential, so browser scheduling and background activity can affect the comparison. Bundle sizes describe built files, not transferred bytes on a clean cold network load. Cache behavior changes actual transfers.'),
      p('An earlier build also reduced the median time from page navigation to all eight saved code blocks being highlighted from 7.98 s to 6.57 s over five runs per engine. The intervals overlapped. This is a feature-stage observation, not a guarantee that every chat loads 1.21 times faster.'),
      p('Color and token-class comparison found zero differences across the eight tested saved blocks, covering 1,558 non-newline characters. This establishes parity for these examples. It does not establish parity for every input in all 235 languages.'),
      { links: [
        ['Agent Chat integration and measurement notes', 'https://github.com/Ardor-Cerebrum/agent-chat-app/pull/56'],
        ['Public Hayasa regression tests', 'https://github.com/WarEnek/hayasa/blob/v0.3.1/test/syntax-parity.test.ts'],
        ['Hayasa 0.3.1 release', 'https://github.com/WarEnek/hayasa/releases/tag/v0.3.1'],
        ['Ardor', 'https://ardor.cloud/'],
      ] },
    ],
  };
  const index = { title: 'Hayasa syntax highlighting comparisons', blocks: [
    p('Compare startup, repeat rendering, memory and real chat behavior. Each page states the tested version and workload.'),
    { links: Object.entries(pages).map(([slug, page]) => [page.title, base + slug + '.html']) },
  ] };
  pages.comparisons = index;
  for (const [slug, page] of Object.entries(pages)) {
    const markdown = '# ' + page.title + '\n\n' + page.blocks.map((block) => {
      if (block.text) return block.text;
      if (block.links) return block.links.map(([title, url]) => '- [' + title + '](' + (url.startsWith(base) ? url.replace(/\.html$/, '.md') : url) + ')').join('\n');
      return '| ' + block.headers.join(' | ') + ' |\n| ' + block.headers.map(() => '---').join(' | ') + ' |\n' + block.rows.map((row) => '| ' + row.join(' | ') + ' |').join('\n');
    }).join('\n\n');
    const html = page.blocks.map((block) => {
      if (block.text) return '<p>' + escape(block.text) + '</p>';
      if (block.links) return '<ul>' + block.links.map(([title, url]) => '<li><a href="' + escape(url) + '">' + escape(title) + '</a></li>').join('') + '</ul>';
      return '<div class="data"><table><thead><tr>' + block.headers.map((cell) => '<th scope="col">' + escape(cell) + '</th>').join('') + '</tr></thead><tbody>' + block.rows.map((row) => '<tr>' + row.map((cell, i) => '<' + (i ? 'td' : 'th scope="row"') + '>' + escape(cell) + '</' + (i ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</tbody></table></div>';
    }).join('\n');
    docs[slug + '.md'] = markdown;
    await writeFile(dir + '/' + slug + '.html', '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="' + escape(page.blocks[0].text) + '"><title>' + escape(page.title) + '</title><link rel="canonical" href="' + base + slug + '.html"><link rel="alternate" type="text/markdown" href="' + base + slug + '.md"><link rel="stylesheet" href="./style.css"><body><header><a class="brand" href="./">Hayasa</a><nav><a href="./comparisons.html">Comparisons</a><a href="./docs.html">Docs</a></nav></header><main class="article"><h1>' + escape(page.title) + '</h1>' + html + '</main><footer><a href="./">Playground</a><a href="./llms.txt">Documentation index</a><a href="./' + slug + '.md">Markdown</a></footer></body></html>');
  }
  docs['llms.txt'] += '\n\n## Comparisons and case study\n\n' + Object.entries(pages).map(([slug, page]) => '- [' + page.title + '](' + base + slug + '.md)').join('\n');
  docs['llms-full.txt'] += '\n\n---\n\n' + Object.keys(pages).map((slug) => docs[slug + '.md']).join('\n\n---\n\n');
}
