# Hayasa

Hayasa is a private fork of [Sugar High 2.8.0](https://github.com/huozhi/sugar-high/tree/sugar-high%402.8.0/packages/sugar-high) for code blocks, diffs and worker-based highlighting. It supports **235 language IDs and 97 aliases** with GitHub light and dark palettes. It runs in JavaScript without Shiki, TextMate grammars, WASM or a DOM.

## Install

For a local development build, run `pnpm install --frozen-lockfile` and `npm pack` in the checkout. In a separate project, use `npm install ./warenek-hayasa-0.2.0-dev.3.tgz` with the path to that archive. The package ships ESM and TypeScript declarations. Use a modern bundler or Node.js 22.12+ with JSON import attributes.

## Usage

```ts
import { codeLanguage, decodeRuns, highlightSyntax, tokenizeCode } from '@warenek/hayasa'

const content = 'const total: number = 42'
const language = codeLanguage('ts') ?? 'typescript'
const { tokens } = highlightSyntax(content, language, 'display')
const packet = tokenizeCode({ content, language, theme: 'dark' })
const rows = decodeRuns(packet, content)
```

Use text nodes to render token content. Keep the source locally when transferring the worker packet. The caller owns scheduling, caching and UI rendering.

## Loading one language

```ts
import { highlightSyntax, tokenizeCode } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
const packet = tokenizeCode({ content: 'SELECT 1', theme: 'light' })
```

Each canonical ID in the catalog has a static ESM entry. Use a literal import path for a narrow browser bundle. For example, `await import('@warenek/hayasa/languages/python')` loads the Python renderer on demand. Keep a fixed map of loaders if language names come from users. Use `@warenek/hayasa/full` or the root for arbitrary languages and aliases. Import `themes` from `@warenek/hayasa/themes` for the two read-only palettes.

The individual modules share the syntax engine and embedded presets. Document formats such as Markdown retain the lexical presets for arbitrary fenced code. Combining many static language imports can exceed the size of the full entry. The npm tarball ships both representations.

## Rendering untrusted input

```ts
// Vite browser entry
import HayasaWorker from '@warenek/hayasa/worker?worker'
import { highlightInWorker } from '@warenek/hayasa/guard'

const result = await highlightInWorker(() => new HayasaWorker(), {
  language: 'js', content: source, theme: 'dark'
}, signal)
if (result.status === 'plain') container.textContent = source
else renderTextNodes(result.tokens)
```

The factory must return a fresh dedicated worker. This call terminates it after success, abort, timeout or error. Reuse the source on plain fallback. The default limits are 262,144 UTF-16 code units, 20,000 lines, 16,384 code units per line and 1,500 ms including worker startup. The direct synchronous APIs retain full-file behavior. See [security boundaries](SECURITY.md) before processing large or untrusted inputs.

## Compact rendering

Use this path when the renderer can consume styled ranges directly. It keeps the source and a transferable packet instead of retaining one object per styled span.

```ts
import HayasaWorker from '@warenek/hayasa/worker?worker'
import { tokenizeInWorker } from '@warenek/hayasa/guard'
import { visitRuns } from '@warenek/hayasa/decode'

const result = await tokenizeInWorker(() => new HayasaWorker(), {
  content: source, language: 'typescript', theme: 'dark'
}, signal)
if (result.status === 'highlighted') {
  const lines = visitRuns(result.packet, source, (row, start, end, paint) => {
    renderSpan(row, source.slice(start, end), paint)
  })
  finishRows(lines)
} else {
  container.textContent = source
}
```

The example assumes application-owned text rendering and row layout. Indices are zero-based. The end offset is exclusive. Empty lines have no spans, so use the returned row count for trailing blanks. The visitor validates the whole packet before the first callback. It returns undefined for malformed data and zero for unsupported languages. Treat the packet and its palette as immutable during traversal. Avoid collecting slices or caching one copy per render. Release the source and packet when the view unmounts.

## API

- `codeLanguages`, `languageNames` and `codeLanguage(name)` expose the [catalog](src/languages.json). Names are case-sensitive. Unknown names resolve to undefined.
- `highlightSyntax(source, language, mode)` returns rows of tokens with UTF-16 offsets, light foreground and a dark CSS variable. The default mode preserves token boundaries. Display mode merges adjacent equivalent styles. Unknown languages retain plain text.
- `tokenizeCode({ content, language, theme })` returns a palette and a Uint32Array. A zero word ends a line. For other words, `word >>> 5` gives UTF-16 length and `word & 31` selects a style. Consume line endings from the original source. Unknown languages return empty arrays.
- `decodeRuns(packet, source)` reconstructs styled rows with UTF-16 offsets. An empty packet means unsupported language. Invalid lengths, color values, palette indices and line boundaries return undefined. Pair each packet with its exact source revision. A packet cannot detect all edits that preserve length.
- Import catalog helpers from `@warenek/hayasa/catalog` or `decodeRuns` from `@warenek/hayasa/decode` to keep the parser out of the main thread. The catalog and its alias arrays are read-only.
- `@warenek/hayasa/core` exposes the low-level parser, tokenizer and renderer. The `/lang`, `/lang/*` and `/sugar-high` entry points retain the upstream presets and HTML API. Use the root entry point for the full catalog.

## Development and size budgets

Use Node 26 and the pinned pnpm version. Run `pnpm install --frozen-lockfile --ignore-scripts`, `pnpm run verify`, `pnpm run stress` and `pnpm audit --audit-level moderate`. Verification checks tests, palette drift, compilation, strict consumption of declarations, browser budgets and offline installation of the packed artifact. The stress command runs isolated child processes with a 30-second timeout per case. For release steps see [RELEASING.md](RELEASING.md).

The package has no runtime dependencies. Regenerate checked-in colors with `pnpm palettes` after changing tm-themes. Modify source rules and presets in src/, then rebuild to generate the 235 language modules. Do not edit dist/ by hand. The JavaScript and TypeScript paths emit pairs directly into a line builder for ordinary parsing. Document formats without cross-line color rules emit prose rows as they are processed. Ten presets currently retain lexer state across lines while sending completed rows directly to the encoder. Other grammars can require a full document buffer. Context color rules are compiled on first use per grammar.

[Size Limit](https://github.com/ai/size-limit) measures individual imports after tree shaking, minification and gzip. See [.size-limit.mjs](.size-limit.mjs) for budgets. Keep module initialization local. Only the dedicated worker entry installs a global listener. The package verification step also caps the compressed npm archive at 180,000 bytes.

## Historical measurements for 0.1.0

Chrome 158 on Windows, warmed renderer, 18 timed rounds in rotating order after three warm-ups. Median milliseconds per corpus. Catalog rounds average three passes. The baseline is Sugar High 2.8.0 with the existing application rules. Parse timings use the language presets directly. Packet timings include contextual coloring and encoding for dark mode. They exclude transport and DOM rendering.

| Workload | Existing | Hayasa |
| --- | ---: | ---: |
| Parse, 235 catalog examples | 9.63 | 9.07 |
| Parse, 303 additional files | 45.85 | 40.75 |
| Worker packet, catalog | 32.87 | 32.78 |
| Worker packet, additional files | 144.65 | 140.95 |

The packet bundle measured 79,146 bytes gzip versus 79,129 previously. The catalog packet difference is too small to claim a reliable speedup. See [raw local timings](measurements.json) for all rounds. Columns A, B and C correspond to the existing implementation, the modified core inside the existing implementation, and Hayasa. Parse measurements compare A and B because C uses the same core.

The local comparison covered 1,944 inputs including aliases, incomplete snippets, CRLF, Unicode and empty files. For 1,943 inputs both palettes and token output matched the existing highlighter. Empty Haskell previously threw and now returns one empty row. This comparison measures compatibility with the current Sugar High integration. It does not establish universal Shiki equivalence. Language rules are heuristic and colors may differ on unseen sources.

## License

Private distribution only. See [third-party notices](NOTICE.md) for upstream MIT terms.
