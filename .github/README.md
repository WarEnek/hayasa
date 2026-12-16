<p align="center">
  <img src="./banner.svg" width="100%" alt="Hayasa — syntax highlighting for 235 languages with zero runtime dependencies">
</p>

<p align="center">
  <a href="https://warenek.github.io/hayasa/"><strong>Live playground</strong></a> ·
  <a href="https://www.npmjs.com/package/@warenek/hayasa">npm</a> ·
  <a href="../README.md">API guide</a> ·
  <a href="https://warenek.github.io/hayasa/llms.txt">Documentation index</a> ·
  <a href="../benchmarks/compare/README.md">Benchmarks</a> ·
  <a href="../docs/runtime.md">Runtime</a> ·
  <a href="../CHANGELOG.md">Changes</a> ·
  <a href="../LICENSE">MIT</a>
</p>

Hayasa highlights **235 languages** in the browser and Node.js. Import one language or let a Markdown fence choose from the full catalog. No runtime dependencies.

- **Code blocks.** Get escaped HTML with light and dark GitHub colors.
- **Streaming.** Reuse completed lines while the next chunk arrives.
- **Editors and diffs.** Keep the source text and send compact color ranges from a worker.

## Quick start

```sh
npm install @warenek/hayasa
```

For Markdown, take the language from the fence.

```js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({ content: 'const price = 42', language: 'ts', theme: 'dark' })
```

The full API accepts 97 aliases. The HTML renderer escapes source text and handles unknown languages as plain text. For user input, use a [worker with limits](../README.md#highlight-user-input-in-a-worker).

## Performance

I timed Hayasa 0.2.2 and the other renderers on the same eight files in Node 26.3.0. **First** includes imports and the first pass. **Warm** is a repeat pass. Heap is retained JavaScript memory after garbage collection.

| Renderer | First | Warm | Heap |
| :-- | --: | --: | --: |
| **Hayasa** | **20.21 ms** | **2.63 ms** | 1.08 MiB |
| Speed Highlight | 22.60 ms | 2.81 ms | **0.83 MiB** |
| Sugar High | 34.93 ms | 3.19 ms | 1.85 MiB |
| Prism | 38.48 ms | 4.12 ms | 1.63 MiB |
| Highlight.js | 87.26 ms | 7.67 ms | 3.34 MiB |

Medians of seven processes per renderer. The warm ranking changed in a longer check. Speed Highlight kept the smallest Node heap.

[All 13 configurations](../benchmarks/compare/README.md) · [Chrome and Node follow-up](../benchmarks/compare/README.md#repeat-measurements) · [Reproduce](../benchmarks/compare/README.md#reproduce)

## Pick the import that fits

| What you need | Import |
| :-- | :-- |
| One language | `@warenek/hayasa/languages/sql` |
| HTML for JS, TS, Python, SQL, HTML, CSS, Rust and JSON | `@warenek/hayasa/eight` |
| All 235 languages and 97 aliases | `@warenek/hayasa/html` |
| A language picker | `@warenek/hayasa/catalog` |
| Reuse completed lines during edits | `@warenek/hayasa/incremental` |

The standalone eight-language renderer weighs **11,542 bytes gzip** with both GitHub palettes. [Earlier bundle sizes and the 135-file Prism comparison](../benchmarks/dev15/README.md).

If you know the language, import it directly.

```js
import { highlightSyntax } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
console.log(tokens[0].map(token => token.content))
// [ 'SELECT', ' ', '1' ]
```

## Streaming in a chat

In a separate Chrome test, the chat received a 690-line TypeScript file in 40 updates. Shiki 4.3.0 waited for the closing fence. The Hayasa integration kept completed rows on screen and updated the rest.

| Median of three runs | Shiki integration | Hayasa integration |
| --- | ---: | ---: |
| Updates with highlighting | 0 / 40 | **39 / 40** |
| Main thread busy time | 350.27 ms | **312.17 ms** |
| Time from closing fence to highlighted DOM | 802.2 ms | **8.4 ms** |
| Retained worker heap | 2.77 MiB | **1.05 MiB** |

The chat renderer does the DOM updates. The package supplies the tokens. On a shorter response the main thread times were effectively tied. [Streaming measurements and limitations](../benchmarks/streaming/README.md).

<details>
<summary><strong>Development, tests and offline playground</strong></summary>

Use Node 26 and the pnpm version in package.json.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run verify
pnpm run stress
```

Open `artifacts/hayasa-demo.html` in a browser. It works offline.

- 459 tests cover the lexer, rendering, workers and editing.
- A clean consumer installs the archive offline and checks 235 language modules, 97 aliases and 11,750 generated cases.
- Twelve stress cases cover 1, 5 and 10 MiB inputs. Size Limit checks individual imports.
- Syntax rules are heuristic. For a mismatch, send the smallest example that reproduces it, with the language and theme. Leave private source out of the report.

[Contributing](../CONTRIBUTING.md) · [Security](../SECURITY.md) · [Releases](../RELEASING.md)

</details>

## Credits

Hayasa started with [Sugar High 2.8.0](https://github.com/huozhi/sugar-high/tree/6c6f512dd9118c1b6f613d02e8a7373b57c7dd1e/packages/sugar-high) by huozhi and contributors. The scanner, line handling and output formats have changed. GitHub Light and Dark are derived from Primer through tm-themes.

Hayasa code is licensed under [MIT](../LICENSE). The upstream MIT notices are in [NOTICE.md](../NOTICE.md). The Hayasa artwork is reserved to its owner.
