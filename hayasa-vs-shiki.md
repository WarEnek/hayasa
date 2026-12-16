# Hayasa vs Shiki

Compare syntax highlighting on the same eight real source files. Results are medians of seven fresh Node.js processes, recorded with Hayasa 0.2.2. They are historical measurements, not new measurements of the current release.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- |
| Hayasa | 7.24 | 20.21 | 2.63 | 1.08 |
| Shiki WASM | 241.91 | 542.67 | 60.07 | 10.34 |

Imports and initialization count toward the first block. Warm calls run after initialization. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.

Shiki uses TextMate grammars and themes. Hayasa uses its own lexical scanner derived from Sugar High. Color differences can occur on unfamiliar syntax. This comparison includes the Shiki WASM configuration.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/results.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://warenek.github.io/hayasa/api.md)
