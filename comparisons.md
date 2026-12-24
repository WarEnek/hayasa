# Hayasa syntax highlighting comparisons

Measured 2026-12-24 in Node.js v26.15.0 on AMD EPYC 7763 64-Core Processor (linux, x64). Seven fresh processes per renderer and workload, eight real files.

| Renderer | Version | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 0.3.15 | 7.39 | 25.58 | 0.43 | 1.99 | 3.01 | 2.29 | 0.73 |
| Speed Highlight | 2.2.3 | 9.92 | 26.23 | 4.20 | 4.28 | 4.23 | 4.29 | 0.81 |
| Prism | 1.30.0 | 19.14 | 43.76 | 5.11 | 5.46 | 5.40 | 5.29 | 1.60 |
| Sugar High | 2.8.1 | 21.13 | 47.04 | 6.85 | 6.00 | 4.90 | 4.83 | 1.85 |
| Highlight.js | 11.13.0 | 34.58 | 108.17 | 11.59 | 13.23 | 14.00 | 13.86 | 3.31 |
| Refractor | 5.0.0 | 51.30 | 92.60 | 15.19 | 14.85 | 14.69 | 14.58 | 2.68 |
| React HLJS | 16.1.2 | 62.16 | 141.04 | 24.19 | 23.71 | 24.19 | 22.80 | 4.69 |
| Lezer | 1.2.5 | 72.16 | 121.03 | 15.49 | 18.21 | 17.89 | 17.24 | 6.00 |
| React Prism | 16.1.2 | 78.75 | 139.85 | 22.86 | 22.83 | 22.45 | 22.51 | 4.30 |
| Lowlight | 3.3.0 | 123.10 | 212.37 | 20.13 | 19.38 | 19.29 | 19.95 | 7.02 |
| Shiki JS | 4.8.2 | 254.19 | 695.83 | 23.82 | 21.24 | 21.47 | 21.29 | 14.94 |
| Shiki WASM | 4.8.2 | 332.04 | 741.15 | 81.60 | 82.25 | 81.29 | 81.93 | 10.84 |
| Starry Night | 3.12.0 | 653.57 | 1019.02 | 79.60 | 80.51 | 79.60 | 79.03 | 54.19 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers. Results depend on workload and system load. See raw samples for variability.

- [Raw samples](https://hayasa.warenek.com/measurements.json)
- [Methodology and source files](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)

- [Hayasa vs Shiki](https://hayasa.warenek.com/hayasa-vs-shiki.md)
- [Hayasa vs Prism](https://hayasa.warenek.com/hayasa-vs-prism.md)
- [Hayasa vs Highlight.js](https://hayasa.warenek.com/hayasa-vs-highlight-js.md)
- [Hayasa vs Speed Highlight](https://hayasa.warenek.com/hayasa-vs-speed-highlight.md)
- [Replacing Shiki with Hayasa in the Ardor chat](https://hayasa.warenek.com/ardor-chat.md)
