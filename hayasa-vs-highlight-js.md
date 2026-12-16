# Hayasa vs Highlight.js

Compare syntax highlighting on the same eight real source files. Results are medians of seven fresh Node.js processes, recorded with Hayasa 0.2.2. They are historical measurements, not new measurements of the current release.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- |
| Hayasa | 7.24 | 20.21 | 2.63 | 1.08 |
| Highlight.js | 31.79 | 87.26 | 7.67 | 3.34 |

Imports and initialization count toward the first block. Warm calls run after initialization. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.

Hayasa includes HTML, token ranges, workers and streaming APIs. Check your required languages and themes before migrating. Throughput, startup, memory and grammar fidelity are separate decisions.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/results.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://warenek.github.io/hayasa/api.md)
