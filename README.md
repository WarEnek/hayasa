# Hayasa

Highlight code blocks and diffs in **235 languages**. Import one language for a focused view, or use the full catalog when users choose the language. Hayasa runs locally with **zero runtime dependencies**.

```js
import { highlightSyntax } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
console.log(tokens[0].map(token => token.content))
// [ 'SELECT', ' ', '1' ]
```

- **Smaller browser bundles.** The SQL packet encoder measured about 6.4 kB gzip, compared with about 75.6 kB for the full encoder. Size Limit measures each import after bundling and minification.
- **Lower memory use.** A worker can send style ranges in a typed array. Read them directly without allocating a token object per span.
- **Two themes.** Light and dark GitHub colors share the same source offsets. Render code as text nodes.

## HTML highlighting performance

Hayasa used **40.7% less time than Prism** on the warm 16-input workload in Node 22.23.2. The table shows median milliseconds over 15 processes per engine on a single logical CPU. The first row includes setup. Remaining rows measure repeated rendering.

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **25.818** | 30.390 | 39.542 | 419.887 | 311.756 | 26.936 |
| All 8 short snippets | **0.285** | 0.448 | 0.819 | 1.669 | 4.291 | 0.456 |
| All 8 larger files | **9.996** | 16.932 | 25.532 | 58.504 | 202.597 | 16.758 |
| All 16 inputs | **10.287** | 17.349 | 26.680 | 60.321 | 206.949 | 17.637 |

In Chrome 158, the eight-language build rendered the same 16 inputs in 43.15 ms including setup and 12.15 ms after warm-up. Prism took 47.85 ms and 19.95 ms. Prism loaded and rendered the first short JavaScript snippet sooner (7.25 vs 12.25 ms) and had a smaller gzip bundle (11.7 vs 47.6 kB).

Prism also won the first 16-input batch in Node and the first nine-file batch in Chrome. These measurements exclude layout and painting. Grammar coverage and styling differ. The packet control uses Hayasa's packet API. See benchmarks/README.md in the repository for raw results and reproduction steps.

## Render HTML

For trusted-size source, use the HTML entry to render directly from the lexer. It returns a complete preformatted code block with escaped text and inline GitHub colors. Unknown languages produce escaped plain text. Keep using the guarded worker for unbounded input.

~~~js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({ content: 'let n = 42', language: 'js', theme: 'dark' })
~~~

When the language is known at build time, each of the 235 language entries exports its own renderer. This lets bundlers omit unrelated grammars.

~~~js
import { renderHtml } from '@warenek/hayasa/languages/javascript'

const html = renderHtml({ content: 'let n = 42', theme: 'dark' })
~~~

## Try it

This is a private development package. With the archive in your project directory, run the command below. Save the example above as `example.mjs` and run `node example.mjs`.

```sh
npm install ./warenek-hayasa-0.2.0-dev.8.tgz
```

Use a modern ESM bundler or Node.js 22.12+ with JSON import attributes. The archive is ready to use. In a source checkout, run `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm run demo` with Node 26. Open `artifacts/hayasa-demo.html` locally. It runs offline and stays outside the npm package.

## Choose an import

| Use case | Import from | Call |
| --- | --- | --- |
| Known language | `@warenek/hayasa/languages/sql` | `highlightSyntax(code, 'display')` |
| User-selected language | `@warenek/hayasa` or `@warenek/hayasa/full` | `highlightSyntax(code, language, 'display')` |
| Resolve an alias without loading the parser | `@warenek/hayasa/catalog` | `codeLanguage('ts')` returns `'typescript'` |
| Untrusted browser input | `@warenek/hayasa/guard` | `tokenizeInWorker` for ranges or `highlightInWorker` for rows |
| Read a packet | `@warenek/hayasa/decode` | `visitRuns` for ranges or `decodeRuns` for token rows |
| Read palette values | `@warenek/hayasa/themes` | `themes.dark.keyword` |

Use canonical IDs in literal module paths. The full API accepts 97 aliases. Importing many separate languages can cost more than the full encoder. Markdown includes lexical presets for embedded code fences. The low-level `/lang/*` modules expose the original Sugar High presets. The `/languages/*` modules include Hayasa’s contextual coloring.

## Browser rendering

For text supplied by users, use a dedicated worker. The source distribution includes a complete example in `examples/playground.mjs`. In Vite, import `HayasaWorker` from `@warenek/hayasa/worker?worker` and pass `() => new HayasaWorker()` to the guard.

The guard falls back to plain text after 1,500 ms or above 262,144 UTF-16 units, 20,000 lines or 16,384 units per line. It terminates the worker after each request. Cancel obsolete requests and bound concurrency. The synchronous APIs have no hard CPU or memory limits.

`visitRuns(packet, source, callback)` validates the packet before calling `callback(row, start, end, paint)`. Offsets use UTF-16 with an exclusive end. Empty lines have no spans. Use the returned line count to preserve trailing blanks. A damaged packet returns undefined. Keep the exact original source and treat the packet as immutable.

## Troubleshooting

- **Plain text or an empty packet.** Check the case-sensitive ID with `codeLanguage`. Unknown languages keep the source in the display API and return an empty packet in the worker API. Check the guard’s reason before retrying.
- **Wrong offsets after an edit.** Pair each packet with the source revision that produced it. Length checks cannot detect every same-length edit.
- **Unexpected colors.** Hayasa uses lexical rules. Report the smallest synthetic input that shows a mismatch, including the theme and language ID.

## Project

Hayasa is a private fork of [Sugar High 2.8.0](https://github.com/huozhi/sugar-high/tree/sugar-high%402.8.0/packages/sugar-high). Read the [changelog](CHANGELOG.md), [security guidance](SECURITY.md) and [third-party notices](NOTICE.md). The remaining project code is proprietary. See CONTRIBUTING.md and RELEASING.md in the source checkout.

## Editing and background work

For trusted text, import `createIncrementalHighlighter` from `@warenek/hayasa/incremental`. Call `createIncrementalHighlighter('js', 'dark')` once per editor and `update(content)` after each edit. Read `reusedUnits` for the reused UTF-16 prefix and call `reset()` when switching files. The highlighter retains one source prefix and a private copy of its encoded ranges. A change inside that prefix triggers a full scan. Only simple completed JavaScript, TypeScript, Python and SQL lines qualify. Complex prefixes and other languages use ordinary tokenization. This entry includes the full catalog.

For user input, create a session per view and dispose it on unmount.

```js
import { createWorkerSession } from '@warenek/hayasa/session'
import HayasaWorker from '@warenek/hayasa/worker?worker'

const session = createWorkerSession(() => new HayasaWorker())
const result = await session.tokenize(input, { key: 'editor', priority: 1 })
// Render the source as text if result.status === 'plain'.
session.dispose()
```

The Vite example assumes a HighlightInput named input. A session runs one job at a time with the same limits as the guard. Higher priority runs first among waiting jobs. Equal priorities are FIFO. A new request with the same key cancels its predecessor. Active cancellation terminates the worker and discards its cache. Pass an AbortSignal via the signal option for explicit cancellation. Defaults are 32 waiting jobs and 15 seconds idle time. Set maxQueue and idleMs to suit the view. The worker keeps a single incremental highlighter for the last language and theme.
