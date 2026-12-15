<p align="center">
  <img src="./banner.svg" width="100%" alt="Hayasa — syntax highlighting for 235 languages with zero runtime dependencies">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@warenek/hayasa"><strong>npm</strong></a> ·
  <a href="../README.md">API guide</a> ·
  <a href="../benchmarks/compare/README.md">Benchmarks</a> ·
  <a href="../docs/runtime.md">Runtime</a> ·
  <a href="../CHANGELOG.md">Changes</a> ·
  <a href="../LICENSE">MIT</a>
</p>

I wanted code in a chat to light up while the answer was still coming in. If the first 200 lines are already on screen, why rebuild them every time the next line arrives?

Hayasa gives you escaped HTML for Markdown, tokens for diffs and compact color ranges for editors. It runs locally in Node or the browser.

```sh
npm install @warenek/hayasa
```

## How fast is it?

I ran 13 configurations on the same eight real files. Hayasa returned the first JavaScript block in **5.76 ms**, including imports. Speed Highlight was fastest once the engines warmed up.

![First JavaScript render and warm eight-file times for 13 configurations in milliseconds. Lower is better.](../benchmarks/compare/timings.svg)

Here’s how the five quickest starters handled the full set, sorted by first JavaScript render. Heap is measured after garbage collection.

| Renderer | First 8 files | JS heap |
| :-- | --: | --: |
| Hayasa | **19.63 ms** | 1.11 MiB |
| Speed Highlight | 20.97 ms | **0.83 MiB** |
| Prism | 33.61 ms | 1.63 MiB |
| Sugar High | 30.89 ms | 1.84 MiB |
| Highlight.js | 77.74 ms | 3.34 MiB |

**[Full table, memory and versions](../benchmarks/compare/README.md)** · [Raw timings](../benchmarks/compare/results.json) · [Run it yourself](../benchmarks/compare/README.md#reproduce)

These are Node measurements. Each column uses its own scale. The React rows include server rendering. The small warm gap between Hayasa and Prism varied across runs.

## Pick the import that fits

| What you need | Import |
| :-- | :-- |
| One language | `@warenek/hayasa/languages/sql` |
| HTML for JS, TS, Python, SQL, HTML, CSS, Rust and JSON | `@warenek/hayasa/eight` |
| All 235 languages and 97 aliases | `@warenek/hayasa/html` |
| A language picker | `@warenek/hayasa/catalog` |
| Reuse completed lines during edits | `@warenek/hayasa/incremental` |

The standalone eight-language renderer weighs **11,493 bytes gzip** with both GitHub palettes. [More bundle sizes and the 135-file Prism comparison](../benchmarks/dev15/README.md).

If you know the language, import it directly.

```js
import { highlightSyntax } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
console.log(tokens[0].map(token => token.content))
// [ 'SELECT', ' ', '1' ]
```

For Markdown, take the language from the fence.

```js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({ content: 'const price = 42', language: 'ts', theme: 'dark' })
```

The full API accepts 97 aliases. The HTML renderer escapes source text and handles unknown languages as plain text. For user input, use a [worker with limits](../README.md#highlight-user-input-in-a-worker).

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
