# Hayasa

Hayasa is a private fork of [Sugar High 2.8.0](https://github.com/huozhi/sugar-high/tree/sugar-high%402.8.0/packages/sugar-high) for code blocks, diffs and worker-based highlighting. It supports **235 language IDs and 97 aliases** with GitHub light and dark palettes. It runs in JavaScript without Shiki, TextMate grammars, WASM or a DOM.

## Install

For a local development build, run `pnpm install --frozen-lockfile` and `npm pack` in the checkout. In a separate project, use `npm install ./warenek-hayasa-0.2.0-dev.1.tgz` with the path to that archive. The package ships ESM and TypeScript declarations. Use a modern bundler or Node.js 22.12+ with JSON import attributes.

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

## API

- `codeLanguages`, `languageNames` and `codeLanguage(name)` expose the [catalog](src/languages.json). Names are case-sensitive. Unknown names resolve to undefined.
- `highlightSyntax(source, language, mode)` returns rows of tokens with UTF-16 offsets, light foreground and a dark CSS variable. The default mode preserves token boundaries. Display mode merges adjacent equivalent styles. Unknown languages retain plain text.
- `tokenizeCode({ content, language, theme })` returns a palette and a Uint32Array. A zero word ends a line. For other words, `word >>> 5` gives UTF-16 length and `word & 31` selects a style. Consume line endings from the original source. Unknown languages return empty arrays.
- `decodeRuns(packet, source)` reconstructs styled rows with UTF-16 offsets. An empty packet means unsupported language. Invalid lengths, color values, palette indices and line boundaries return undefined. Pair each packet with its exact source revision. A packet cannot detect all edits that preserve length.
- Import catalog helpers from `@warenek/hayasa/catalog` or `decodeRuns` from `@warenek/hayasa/decode` to keep the parser out of the main thread. The catalog and its alias arrays are read-only.
- `@warenek/hayasa/core` exposes the low-level parser, tokenizer and renderer. The `/lang`, `/lang/*` and `/sugar-high` entry points retain the upstream presets and HTML API. Use the root entry point for the full catalog.

## Architecture and development

The general lexer emits directly into a line builder, avoiding an intermediate array of token pairs during parsing. The public tokenizer still returns pairs. Custom tokenizers feed the same builder. The TypeScript layer adds language presets, embedded regions, contextual color rules and compact worker packets. There are no runtime dependencies. After a tm-themes upgrade, run `pnpm palettes` to refresh the checked-in foreground values. The build checks them for drift.

Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm run build` and `npm pack` from the repository root. For language changes, update the catalog and presets, then add focused tests for token meaning and source preservation. The package is configured for restricted npm access only.

## Browser bundle size

Use named ESM imports with a tree-shaking bundler. Importing only `decodeRuns` or `codeLanguage` from the root lets the bundler drop the highlighter. The explicit `/decode` and `/catalog` paths also work in unbundled environments. Keep the full highlighter in the worker when the main thread only needs to decode packets.

The build runs `pnpm run check:size` on individual browser imports with esbuild and gzip. The checks use ES2022 output and byte limits in [scripts/check-size.mjs](scripts/check-size.mjs). Keep module initialization local to each module. A module with observable startup effects must be declared in package.json before adding it.

## Local development checks

The development build preserved light and dark packets for 1,944 inputs compared with Hayasa 0.1.0. Two examples had updated raw token boundaries to keep UTF-16 surrogate pairs intact. Display tokens matched in both. A separate 11,750 generated inputs exercised reconstruction, offsets and Unicode across the catalog. These checks measure source fidelity and compatibility. They cannot establish syntax correctness for arbitrary input.

Three local Chrome 158 sessions compared worker packet creation with 0.1.0 using 18 alternating rounds per session. For the 303-file corpus the median time dropped by 3.3–4.8% across sessions. Results for the 235-example catalog varied in direction. The minified packet entry fell from 79,146 to 75,567 bytes gzip. Measurements exclude DOM rendering and worker transport.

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
