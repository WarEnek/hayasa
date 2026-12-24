# Hayasa vs Speed Highlight

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine and workload with Hayasa 0.3.15 on 2026-12-24.

| Renderer | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 7.39 | 25.58 | 0.43 | 1.99 | 3.01 | 2.29 | 0.73 |
| Speed Highlight | 9.92 | 26.23 | 4.20 | 4.28 | 4.23 | 4.29 | 0.81 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers. Different libraries support different languages and produce different output.

Timing varies by device and workload. Run the browser test on the playground to compare the eight short examples locally.

- [Full benchmark methodology and all 13 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
