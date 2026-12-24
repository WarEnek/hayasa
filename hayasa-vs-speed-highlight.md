# Hayasa vs Speed Highlight

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine with Hayasa 0.3.13 on 2026-12-24.

| Renderer | First JS (ms) | Eight files (ms) | Warm eight (ms) | Edited eight (ms) | Retained heap (MiB) |
| --- | --- | --- | --- | --- | --- |
| Hayasa | 7.80 | 25.59 | 0.71 | 4.84 | 1.40 |
| Speed Highlight | 16.61 | 32.47 | 3.92 | 3.80 | 0.80 |

Imports and initialization count toward the first block. Warm repeats identical files and can reuse parsed rows in Hayasa. Edited adds a space to each file on every pass. Retained heap is JavaScript memory after garbage collection, not peak RAM. Different libraries support different languages and produce different output.

Timing varies by device and workload. Run the browser test on the playground to compare the eight short examples locally.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
