# Hayasa vs Speed Highlight

Compare syntax highlighting on eight real source files. Medians of seven fresh Node.js processes per engine and workload with Hayasa 0.3.16 on 2026-12-25.

## Node.js performance

| Renderer | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 8.99 | 27.41 | 0.43 | 2.38 | 2.78 | 2.18 | 0.73 |
| Hayasa Compact | 3.94 | 12.03 | 0.39 | 0.66 | 1.10 | 0.62 | 0.31 |
| Speed Highlight | 16.04 | 35.04 | 4.60 | 4.36 | 3.63 | 4.42 | 0.80 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers. Different libraries support different languages and produce different output.

Timing varies by device and workload. Run the browser test on the playground to compare the eight short examples locally.

## Browser bundle size

Each bundle covers the same eight languages. Hayasa uses /eight for context-aware colors. Hayasa Compact uses /eight/compact for simpler lexical highlighting. Gzip sizes include the minified ESM adapter and dependencies. External CSS is excluded.

| Renderer | Version | Gzip (bytes) |
| --- | --- | --- |
| Hayasa Compact | 0.3.16 | 3379 |
| Speed Highlight | 2.2.3 | 4824 |
| Hayasa | 0.3.16 | 13539 |

## Supported languages

Each package appears once. We count standalone language and format IDs across its full catalog, including dialects and plain text where listed. We exclude aliases and internal helpers. Highlighting detail varies.

| Package | Version | Languages |
| --- | --- | --- |
| Hayasa | 0.3.16 | 320 |
| Speed Highlight | 2.2.3 | 34 |

- [Full benchmark methodology and all 14 configurations](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
- [Raw samples, versions and hardware](https://hayasa.warenek.com/measurements.json)
- [Benchmark adapters](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/engines.mjs)
- [API guide](https://hayasa.warenek.com/api.md)
