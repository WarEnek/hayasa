# Hayasa vs Shiki

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine and workload with Hayasa 0.3.15 on 2026-12-24.

| Renderer | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 7.39 | 25.58 | 0.43 | 1.99 | 3.01 | 2.29 | 0.73 |
| Shiki WASM | 332.04 | 741.15 | 81.60 | 82.25 | 81.29 | 81.93 | 10.84 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers. Different libraries support different languages and produce different output.

Shiki uses TextMate grammars and themes. Hayasa uses its own lexical scanner derived from Sugar High. Color differences can occur on unfamiliar syntax. This comparison includes the Shiki WASM configuration.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
