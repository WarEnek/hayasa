[![Hayasa - Syntax highlighting for 320 languages](https://raw.githubusercontent.com/WarEnek/hayasa/main/.github/banner.svg)](https://hayasa.warenek.com/)

[Playground](https://hayasa.warenek.com/) | [Docs](https://hayasa.warenek.com/docs) | [API](https://hayasa.warenek.com/api) | [Languages](https://hayasa.warenek.com/languages) | [Benchmarks](https://hayasa.warenek.com/comparisons) | [npm](https://www.npmjs.com/package/@warenek/hayasa)

# Hayasa — Fast JavaScript Syntax Highlighter

Hayasa is a fast syntax highlighter for browsers and Node.js. It supports **320 languages** with **zero runtime dependencies**.

## Why use Hayasa as a syntax highlighter?

Import one language or use the full catalog with 117 aliases.

- Render escaped HTML with light and dark GitHub colors.
- Stream code in a chat and reuse completed lines during edits.
- Send compact color ranges from a worker for editors and diffs.

**LLM friendly.** Give your coding assistant the [agent guide](https://hayasa.warenek.com/agents.md) or attach [llms-full.txt](https://hayasa.warenek.com/llms-full.txt). Browse individual guides in [llms.txt](https://hayasa.warenek.com/llms.txt).

## Install

```sh
npm install @warenek/hayasa
```

Use a modern ESM bundler or Node.js 22.12+. Save the example as `example.mjs` and run `node example.mjs`.

```js
import { highlightSyntax } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
console.log(tokens[0].map(token => token.content))
// [ 'SELECT', ' ', '1' ]
```

## Render a code block

```js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({
  content: 'const total = items.length',
  language: 'js',
  theme: 'dark'
})
```

You get a complete `<pre><code>` block with escaped source and inline GitHub colors. Unknown languages fall back to plain text. Use `light` or `dark`. The synchronous API has no time or memory limit.

## Syntax highlighting for Markdown

Pass the fence body and language to the renderer above. For a `ts` fence, use `renderHtml({ content, language: 'ts', theme: 'light' })`. Sanitize raw Markdown HTML separately.

## Pick an import

| I need | Import from | Use |
| --- | --- | --- |
| One language | `@warenek/hayasa/languages/python` | `highlightSyntax`, `renderHtml`, `tokenizeCode` |
| Eight common languages | `@warenek/hayasa/eight` | `renderHtml` |
| Smaller browser bundle for the same eight languages | `@warenek/hayasa/eight/compact` | `renderHtml` |
| All languages | `@warenek/hayasa` | `highlightSyntax(code, language, 'display')` |
| Aliases only | `@warenek/hayasa/catalog` | `codeLanguage('ts')` returns `'typescript'` |
| A palette | `@warenek/hayasa/themes` | `themes.dark.keyword` |

Use canonical IDs for module paths. The eight-language renderer takes `javascript`, `typescript`, `python`, `sql`, `html`, `css`, `rust` and `json`. Markdown includes presets for embedded code.

Use `/eight/compact` for lightweight lexical highlighting. It handles strings, comments, keywords and embedded scripts and styles. Use `/eight` for JSX, generic types, template interpolation, Python f-string fields and context-aware colors. Both support light and dark themes and reuse unchanged ranges. The benchmarks measure both profiles separately.

## Update a preview

```js
import { createIncrementalHighlighter } from '@warenek/hayasa/incremental'
import { visitRuns } from '@warenek/hayasa/decode'

const preview = createIncrementalHighlighter('typescript', 'dark')
const first = 'const price = 42;\n'
preview.update(first)
const source = first + 'const total = price * 2;'
const packet = preview.update(source)

visitRuns(packet, source, (row, start, end, paint) => {
  console.log(row, source.slice(start, end), paint.color)
})
preview.reset()
```

Pass the full current text on each update. Hayasa reuses completed lines in JavaScript, TypeScript, JSX, TSX, Python and SQL. Script checkpoints preserve nested JSX and template expressions. When a new closing angle or arrow changes how a generic parses, Hayasa recomputes the affected text. Reset when switching files. Offsets are UTF-16 units and the end is exclusive. Always pair the packet with the exact source revision.

## Stream code blocks

For streaming syntax highlighting in Vite, use one key per code block.

```js
import { createStreamScheduler, streamingSource } from '@warenek/hayasa/stream'
import StreamWorker from '@warenek/hayasa/stream-worker?worker'

const scheduler = createStreamScheduler(() => new StreamWorker())
const key = Symbol()
function update(content, language, open, paint) {
  const source = open ? streamingSource(content, language) : content
  if (!source) return
  return scheduler.request(key, { content: source, language, theme: 'dark' }, paint)
}
```

Cancel on cleanup. Render the tail and empty results as text. TypeScript, Python and JSON stream up to 1,048,576 UTF-16 units, SQL up to 4096. Final requests have a 30 second timeout and no size cap. Use the guard below for untrusted input.

For FileDiff in `@pierre/diffs@1.4.2`, alias `shiki`, `shiki/wasm` and `@shikijs/transformers` to `@warenek/hayasa/pierre`. Provide both themes.

## Highlight user input in a worker

In Vite, create a session per view. Reusing a key cancels the previous request. Dispose the session when the view unmounts.

```js
import { createWorkerSession } from '@warenek/hayasa/session'
import HayasaWorker from '@warenek/hayasa/worker?worker'

const session = createWorkerSession(() => new HayasaWorker())
const input = { content: 'print(42)', language: 'python', theme: 'light' }
try {
  const result = await session.tokenize(input, { key: 'preview' })
  if (result.status === 'highlighted') console.log(result.packet.runs)
  else console.log(input.content)
} finally {
  session.dispose()
}
```

Use `@warenek/hayasa/guard` for one request. The worker falls back to plain text after 1,500 ms or above 262,144 UTF-16 units, 20,000 lines or 16,384 units per line. Render fallback text with `textContent`.

## Performance

### JavaScript syntax highlighter benchmarks

<!-- release-benchmark -->
Measured local Hayasa build 0.3.16 on 2026-12-25 in Node.js v26.3.0 on win32 x64. Medians of seven fresh processes per renderer and workload. Lower is better.

| Renderer | Version | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| :-- | :-- | --: | --: | --: | --: | --: | --: | --: |
| Hayasa Compact | 0.3.16 | **3.94** | **12.03** | **0.39** | **0.66** | **1.10** | **0.62** | **0.31** |
| Hayasa | 0.3.16 | 8.99 | 27.41 | 0.43 | 2.38 | 2.78 | 2.18 | 0.73 |
| Speed Highlight | 2.2.3 | 16.04 | 35.04 | 4.60 | 4.36 | 3.63 | 4.42 | 0.80 |
| Prism | 1.30.0 | 25.42 | 57.22 | 5.70 | 5.84 | 5.29 | 5.95 | 1.60 |
| Sugar High | 2.8.1 | 32.72 | 51.45 | 4.53 | 4.59 | 4.33 | 4.13 | 1.87 |
| Highlight.js | 11.13.0 | 44.34 | 127.34 | 10.93 | 12.53 | 11.28 | 11.72 | 3.31 |
| Refractor | 5.0.0 | 75.96 | 117.09 | 12.98 | 13.85 | 13.52 | 13.37 | 2.67 |
| React HLJS | 16.1.2 | 88.00 | 165.96 | 23.54 | 24.57 | 23.80 | 22.46 | 4.69 |
| Lezer | 1.2.5 | 97.62 | 143.28 | 15.42 | 15.33 | 13.54 | 16.17 | 6.00 |
| React Prism | 16.1.2 | 118.34 | 178.35 | 24.24 | 23.89 | 23.68 | 23.03 | 4.32 |
| Lowlight | 3.3.0 | 208.33 | 305.64 | 18.04 | 22.13 | 19.07 | 20.20 | 6.99 |
| Shiki JS | 4.8.2 | 284.08 | 717.44 | 24.89 | 23.09 | 23.03 | 24.23 | 14.88 |
| Shiki WASM | 4.8.2 | 338.45 | 752.52 | 81.81 | 78.57 | 73.97 | 76.85 | 10.29 |
| Starry Night | 3.12.0 | 798.69 | 1149.77 | 78.52 | 73.65 | 73.62 | 82.61 | 53.71 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Start and Middle replace one character in each file. End appends a space. Hayasa can reuse paint ranges via WeakRef. Heap excludes external buffers and is measured after GC.

### Browser bundle size

Each bundle covers the same eight languages. Hayasa uses /eight for context-aware colors. Hayasa Compact uses /eight/compact for simpler lexical highlighting. Gzip sizes include the minified ESM adapter and dependencies. External CSS is excluded.

| Renderer | Version | Gzip (bytes) |
| :-- | :-- | --: |
| Hayasa Compact | 0.3.16 | 3379 |
| Speed Highlight | 2.2.3 | 4824 |
| Sugar High | 2.8.1 | 7247 |
| Prism | 1.30.0 | 11645 |
| Hayasa | 0.3.16 | 13539 |
| Highlight.js | 11.13.0 | 21958 |
| Shiki JS | 4.8.2 | 139374 |

### Supported languages

Each package appears once. We count standalone language and format IDs across its full catalog, including dialects and plain text where listed. We exclude aliases and internal helpers. Highlighting detail varies.

| Package | Version | Languages |
| :-- | :-- | --: |
| Hayasa | 0.3.16 | 320 |
| Prism | 1.30.0 | 290 |
| Shiki | 4.8.2 | 261 |
| Highlight.js | 11.13.0 | 194 |
| Speed Highlight | 2.2.3 | 34 |
| Sugar High | 2.8.1 | 33 |

[Release comparison and raw samples](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)
<!-- end-release-benchmark -->

Tests cover 320 languages, 117 aliases and 16,000 generated cases. Lexical rules can differ from TextMate grammars.

### Hayasa vs Shiki, Prism and Highlight.js

Compare Prism and Highlight.js above for Node.js startup. See the Chrome test below for Shiki during streaming.

## Streaming in a chat

In a separate Chrome test, the chat received a 690-line TypeScript file in 40 updates. Shiki 4.3.0 waited for the closing fence. The Hayasa integration kept completed rows on screen and updated the rest.

| Median of three runs | Shiki integration | Hayasa integration |
| --- | ---: | ---: |
| Updates with highlighting | 0 / 40 | **39 / 40** |
| Main thread busy time | 350.27 ms | **312.17 ms** |
| Time from closing fence to highlighted DOM | 802.2 ms | **8.4 ms** |
| Retained worker heap | 2.77 MiB | **1.05 MiB** |

On a shorter response the main thread times were effectively tied. [Streaming measurements and limitations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/streaming/README.md).

## Credits

Fork of [Sugar High](https://github.com/huozhi/sugar-high). GitHub colors come from Primer via tm-themes. Keep [third-party notices](NOTICE.md) with redistributed code and palettes. Hayasa is available under the [MIT License](LICENSE). The logo is excluded. See [security](SECURITY.md) and [changes](CHANGELOG.md).
