[![Hayasa - Syntax highlighting for 235 languages](https://raw.githubusercontent.com/WarEnek/hayasa/main/.github/banner.svg)](https://hayasa.warenek.com/)

[Playground](https://hayasa.warenek.com/) | [Docs](https://hayasa.warenek.com/docs) | [API](https://hayasa.warenek.com/api) | [Languages](https://hayasa.warenek.com/languages) | [Benchmarks](https://hayasa.warenek.com/comparisons) | [npm](https://www.npmjs.com/package/@warenek/hayasa)

# Hayasa — Fast JavaScript Syntax Highlighter

Hayasa is a fast syntax highlighter for browsers and Node.js. It supports **235 languages** with **zero runtime dependencies**.

## Why use Hayasa as a syntax highlighter?

Import one language or use the full catalog with 97 aliases.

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
| All languages | `@warenek/hayasa` | `highlightSyntax(code, language, 'display')` |
| Aliases only | `@warenek/hayasa/catalog` | `codeLanguage('ts')` returns `'typescript'` |
| A palette | `@warenek/hayasa/themes` | `themes.dark.keyword` |

Use canonical IDs for module paths. The eight-language renderer takes `javascript`, `typescript`, `python`, `sql`, `html`, `css`, `rust` and `json`. Markdown includes presets for embedded code.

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
Measured the local Hayasa build on 2026-12-24 in Node.js v26.3.0 on win32 x64. Medians of seven fresh processes per renderer. Lower is better.

| Renderer | Version | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Edited 8 (ms) | Heap (MiB) |
| :-- | :-- | --: | --: | --: | --: | --: |
| Hayasa | 0.3.14 | **8.12** | **26.46** | **0.57** | **3.05** | **0.75** |
| Speed Highlight | 2.2.3 | 16.02 | 35.42 | 4.29 | 4.37 | 0.80 |
| Prism | 1.30.0 | 24.54 | 54.75 | 5.57 | 5.78 | 1.60 |
| Sugar High | 2.8.1 | 34.19 | 52.88 | 4.25 | 4.33 | 1.86 |
| Highlight.js | 11.13.0 | 42.89 | 129.20 | 11.22 | 11.83 | 3.31 |
| Refractor | 5.0.0 | 76.47 | 118.66 | 12.92 | 12.99 | 2.67 |
| React HLJS | 16.1.2 | 87.29 | 166.75 | 23.44 | 22.31 | 4.69 |
| Lezer | 1.2.5 | 88.86 | 128.99 | 14.57 | 16.24 | 6.00 |
| React Prism | 16.1.2 | 114.78 | 174.48 | 23.20 | 21.63 | 4.32 |
| Lowlight | 3.3.0 | 195.87 | 293.26 | 17.82 | 18.18 | 6.99 |
| Shiki JS | 4.8.2 | 285.67 | 726.91 | 24.97 | 23.40 | 14.88 |
| Shiki WASM | 4.8.2 | 353.08 | 806.38 | 86.83 | 84.33 | 10.32 |
| Starry Night | 3.12.0 | 798.98 | 1190.20 | 82.45 | 82.58 | 53.72 |

First JS and First 8 include startup. Warm 8 repeats identical files. Hayasa can reuse paint ranges across themes via WeakRef. Edited 8 appends a space to each file per pass, favoring prefix reuse. Heap measures retained JS heap after GC, excluding external buffers.

[Release comparison and raw samples](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)
<!-- end-release-benchmark -->

Tests cover 235 languages, 97 aliases and 11,750 generated cases. Lexical rules can differ from TextMate grammars.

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
