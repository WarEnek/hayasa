import { articlePage, slugify } from './doc-pages.mjs';
import { browserTables } from '../benchmarks/compare/ranking.mjs';
import { packages } from '../benchmarks/compare/engines.mjs';

const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const median = (samples, key) => samples.map((sample) => sample[key]).sort((a, b) => a - b)[3];
export async function articles({ measurements, base, docs, dir }) {
  const pages = {};
  const version = measurements.versions['@warenek/hayasa'];
  const browser = browserTables(measurements);
  const p = (text) => ({ text });
  const table = (headers, rows) => ({ headers, rows });
  const browserBlocks = peer => browser.flatMap(({ title, note, headers, rows }) => {
    const selected = rows.filter(([name]) => !peer || name.startsWith('Hayasa') ||
      (peer === 'Shiki WASM' ? name === 'Shiki JS' || name === 'Shiki' : name === peer));
    return [{ heading: title }, p(note), table(headers, selected)];
  });
  const metrics = ['First JS (ms)', 'First 8 (ms)', 'Warm 8 (ms)', 'Start (ms)', 'Middle (ms)', 'End (ms)', 'Heap (MiB)'];
  const values = samples => [
    ...['cold', 'first', 'warm', 'start', 'middle', 'edited'].map(key => median(samples, key).toFixed(2)),
    (median(samples, 'retained') / 1048576).toFixed(2),
  ];
  const method = 'First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers.';
  for (const [slug, name] of [['shiki', 'Shiki WASM'], ['prism', 'Prism'], ['highlight-js', 'Highlight.js'], ['speed-highlight', 'Speed Highlight']]) {
    const engines = ['Hayasa', 'Hayasa Compact', name];
    const data = engines.map((engine) => measurements.samples[engine]);
    pages['hayasa-vs-' + slug] = {
      title: 'Hayasa vs ' + (slug === 'shiki' ? 'Shiki' : name),
      blocks: [
        p('Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine and workload with Hayasa ' + version + ' on ' + measurements.date + '.'),
        { heading: 'Node.js performance' },
        table(['Renderer', ...metrics], data.map((samples, i) => [engines[i], ...values(samples)])),
        p(method + ' Different libraries support different languages and produce different output.'),
        p(slug === 'speed-highlight'
          ? 'Timing varies by device and workload. Run the browser test on the playground to compare the eight short examples locally.'
          : slug === 'shiki'
            ? 'Shiki uses TextMate grammars and themes. Hayasa uses its own lexical scanner derived from Sugar High. Color differences can occur on unfamiliar syntax. Node.js timings use Shiki WASM. The browser bundle uses Shiki JS.'
            : 'Hayasa includes HTML, token ranges, workers and streaming APIs. Check your required languages and themes before migrating. Throughput, startup, memory and grammar fidelity are separate decisions.'),
        ...browserBlocks(name),
        { links: [
          ['Full benchmark methodology and all 14 configurations', 'https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md'],
          ['Raw samples, versions and hardware', base + 'measurements.json'],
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
      p('Color and token-class comparison found zero differences across the eight tested saved blocks, covering 1,558 non-newline characters. This establishes parity for these examples. It does not establish parity for every input in every supported language.'),
      { links: [
        ['Agent Chat integration and measurement notes', 'https://github.com/Ardor-Cerebrum/agent-chat-app/pull/56'],
        ['Public Hayasa regression tests', 'https://github.com/WarEnek/hayasa/blob/v0.3.1/test/syntax-parity.test.ts'],
        ['Hayasa 0.3.1 release', 'https://github.com/WarEnek/hayasa/releases/tag/v0.3.1'],
        ['Ardor', 'https://ardor.cloud/'],
      ] },
    ],
  };
  const index = { title: 'Hayasa syntax highlighting comparisons', blocks: [
    p('Measured ' + measurements.date + ' in Node.js ' + measurements.node + ' on ' + measurements.cpu + ' (' + measurements.platform + ', ' + measurements.arch + '). Seven fresh processes per renderer and workload, eight real files.'),
    { heading: 'Node.js performance' },
    table(['Renderer', 'Version', ...metrics],
      Object.entries(measurements.samples).sort(([,a],[,b]) => median(a,'cold') - median(b,'cold'))
        .map(([name, samples]) => [name, measurements.versions[packages[name]], ...values(samples)])),
    p(method + ' Results depend on workload and system load. See raw samples for variability.'),
    ...browserBlocks(),
    { links:[['Raw samples', base+'measurements.json'],['Methodology and source files','https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare']] },
    { links: Object.entries(pages).map(([slug, page]) => [page.title, base + slug + '.html']) },
  ] };
  pages.comparisons = index;
  for (const [slug, page] of Object.entries(pages)) {
    const markdown = '# ' + page.title + '\n\n' + page.blocks.map((block) => {
      if (block.heading) return '## ' + block.heading;
      if (block.text) return block.text;
      if (block.links) return block.links.map(([title, url]) => '- [' + title + '](' + (url.startsWith(base) ? url.replace(/\.html$/, '.md') : url) + ')').join('\n');
      return '| ' + block.headers.join(' | ') + ' |\n| ' + block.headers.map(() => '---').join(' | ') + ' |\n' + block.rows.map((row) => '| ' + row.join(' | ') + ' |').join('\n');
    }).join('\n\n');
    const html = page.blocks.map((block) => {
      if (block.heading) return '<h2 id="' + slugify(block.heading) + '">' + escape(block.heading) + '</h2>';
      if (block.text) return '<p>' + escape(block.text) + '</p>';
      if (block.links) return '<ul>' + block.links.map(([title, url]) => '<li><a href="' + escape(url) + '">' + escape(title) + '</a></li>').join('') + '</ul>';
      const className = block.headers.length === 3 && block.headers[1] === 'Version' ? 'data comparison' : 'data';
      return '<div class="' + className + '"><table><thead><tr>' + block.headers.map((cell) => '<th scope="col">' + escape(cell) + '</th>').join('') + '</tr></thead><tbody>' + block.rows.map((row) => '<tr>' + row.map((cell, i) => '<' + (i ? 'td' : 'th scope="row"') + '>' + escape(cell) + '</' + (i ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</tbody></table></div>';
    }).join('\n');
    docs[slug + '.md'] = markdown;
    await articlePage(base,dir,slug,'<h1>' + escape(page.title) + '</h1>' + html);
  }
  docs['llms.txt'] += '\n\n## Comparisons and case study\n\n' + Object.entries(pages).map(([slug, page]) => '- [' + page.title + '](' + base + slug + '.md)').join('\n');
  docs['llms-full.txt'] += '\n\n---\n\n' + Object.keys(pages).map((slug) => docs[slug + '.md']).join('\n\n---\n\n');
}
