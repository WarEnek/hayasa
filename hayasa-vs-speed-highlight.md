# Hayasa vs Speed Highlight

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine with Hayasa 0.3.11 on 2026-12-19.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- |
| Hayasa | 18.42 | 67.04 | 13.55 | 1.03 |
| Speed Highlight | 39.26 | 85.00 | 8.13 | 0.83 |

Imports and initialization count toward the first block. Warm calls run after initialization. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.

Timing varies by device and workload. Run the browser test on the playground to compare the eight short examples locally.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
