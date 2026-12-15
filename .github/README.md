<p align="center">
  <img src="./hayasa.svg" width="245" alt="Hayasa flying squirrel">
</p>

<h1 align="center">Hayasa</h1>

<p align="center">
  Syntax highlighting for 235 languages. No runtime dependencies.
</p>

<p align="center">
  <a href="../README.md">Usage</a> Â·
  <a href="../docs/runtime.md">Runtime details</a> ·
  <a href="../benchmarks/dev15/README.md">Benchmarks</a> Â·
  <a href="../CHANGELOG.md">Changes</a> Â·
  <a href="../NOTICE.md">Licenses</a>
</p>

I wanted code in a chat to light up while the answer was still coming in. If the first 200 lines are already on the screen, why rebuild them every time the next line arrives?

That led to Hayasa, a private fork of Sugar High. The lexer runs locally. You can ask for HTML, get tokens for a diff, or send a compact array of color ranges back from a worker. Your UI keeps the original text.

## Try it

Once the private release is available, install `@warenek/hayasa`. For a local build, run the commands under [Development](#development).

```sh
npm install @warenek/hayasa
```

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

## How much code do I ship?

- **One language.** Import `@warenek/hayasa/languages/sql`. The SQL packet encoder is about 5.4 kB gzip.
- **Eight languages.** Import `@warenek/hayasa/eight`. The standalone HTML module is 11,493 bytes gzip. It includes JavaScript, TypeScript, Python, SQL, HTML, CSS, Rust, JSON and both GitHub palettes.
- **The full catalog.** Import `@warenek/hayasa/html` for HTML or `@warenek/hayasa` for tokens and ranges. Use `@warenek/hayasa/catalog` if you only need the language picker.

The [API guide](../README.md) includes incremental updates and worker sessions. The [offline playground](../examples/playground.html) source is bundled by `pnpm run demo`.

## What I tested

### How long until the first highlighted block?

I ran both renderers on the same files, without caching the result. Here is the full catalog comparison with Prism 1.30.0.

| Metric | Hayasa | Prism |
| --- | ---: | ---: |
| Setup and first JavaScript file | **15.46 ms** | 194.85 ms |
| First pass over 135 shared files | **174.34 ms** | 784.52 ms |
| Warm pass over those files | 42.12 ms | 43.59 ms |
| Retained JS heap after GC | **4.62 MiB** | 18.82 MiB |
| Minified bundle, gzip | **74,150 B** | 208,146 B |

The biggest difference was startup. Once both engines were warm, the gap was small. Prism was faster on the build limited to shared languages and smaller on the one- and eight-language builds.

Hayasa processed all 235 inputs in 85.73 ms on a warm pass. The paired test uses the 135 files we could map to both packages. [All four configurations, pinned sources and seven runs per engine](../benchmarks/dev15/README.md).

### What about streaming?

In a separate Chrome test, the chat received a 690-line TypeScript file in 40 updates. Shiki 4.3.0 waited for the closing fence. The Hayasa integration kept completed rows on screen and updated the rest.

| Median of three runs | Shiki integration | Hayasa integration |
| --- | ---: | ---: |
| Updates with highlighting | 0 / 40 | **39 / 40** |
| Main thread busy time | 350.27 ms | **312.17 ms** |
| Time from closing fence to highlighted DOM | 802.2 ms | **8.4 ms** |
| Retained worker heap | 2.77 MiB | **1.05 MiB** |

The chat renderer does the DOM updates. The package supplies the tokens. On a shorter response the main thread times were effectively tied. [Streaming measurements and limitations](../benchmarks/streaming/README.md).

## Development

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

[Contributing](../CONTRIBUTING.md) Â· [Security](../SECURITY.md) Â· [Private releases](../RELEASING.md)

## Credits

Hayasa started with [Sugar High 2.8.0](https://github.com/huozhi/sugar-high/tree/6c6f512dd9118c1b6f613d02e8a7373b57c7dd1e/packages/sugar-high) by huozhi and contributors. The scanner, line handling and output formats have changed. GitHub Light and Dark are derived from Primer through tm-themes.

The upstream MIT notices are in [NOTICE.md](../NOTICE.md). The remaining Hayasa code and artwork are private.
