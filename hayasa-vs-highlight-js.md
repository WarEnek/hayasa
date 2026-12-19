# Hayasa vs Highlight.js

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine with Hayasa 0.3.11 on 2026-12-19.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- |
| Hayasa | 18.42 | 67.04 | 13.55 | 1.03 |
| Highlight.js | 146.45 | 371.53 | 29.69 | 3.34 |

Imports and initialization count toward the first block. Warm calls run after initialization. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.

Hayasa includes HTML, token ranges, workers and streaming APIs. Check your required languages and themes before migrating. Throughput, startup, memory and grammar fidelity are separate decisions.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
