# Hayasa vs Highlight.js

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine with Hayasa 0.3.14 on 2026-12-24.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Edited eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- | --- |
| Hayasa | 8.12 | 26.46 | 0.57 | 3.05 | 0.75 |
| Highlight.js | 42.89 | 129.20 | 11.22 | 11.83 | 3.31 |

Imports and initialization count toward the first block. Warm repeats identical files and can reuse paint ranges in Hayasa. Edited adds a space to each file on every pass, favoring prefix reuse. Retained heap excludes external buffers and is not peak RAM. Different libraries support different languages and produce different output.

Hayasa includes HTML, token ranges, workers and streaming APIs. Check your required languages and themes before migrating. Throughput, startup, memory and grammar fidelity are separate decisions.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
