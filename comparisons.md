# Hayasa syntax highlighting comparisons

Measured 2026-12-25 in Node.js v26.3.0 on Intel(R) Core(TM) Ultra 7 258V (win32, x64). Seven fresh processes per renderer and workload, eight real files.

## Node.js performance

| Renderer | Version | First JS (ms) | First 8 (ms) | Warm 8 (ms) | Start (ms) | Middle (ms) | End (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hayasa Compact | 0.3.16 | 3.94 | 12.03 | 0.39 | 0.66 | 1.10 | 0.62 | 0.31 |
| Hayasa | 0.3.16 | 8.99 | 27.41 | 0.43 | 2.38 | 2.78 | 2.18 | 0.73 |
| Speed Highlight | 2.2.3 | 16.04 | 35.04 | 4.60 | 4.36 | 3.63 | 4.42 | 0.80 |
| Prism | 1.30.0 | 25.42 | 57.22 | 5.70 | 5.84 | 5.29 | 5.95 | 1.60 |
| Sugar High | 2.8.1 | 32.72 | 51.45 | 4.53 | 4.59 | 4.33 | 4.13 | 1.87 |
| Highlight.js | 11.13.0 | 44.34 | 127.34 | 10.93 | 12.53 | 11.28 | 11.72 | 3.31 |
| Refractor | 5.0.0 | 75.96 | 117.09 | 12.98 | 13.85 | 13.52 | 13.37 | 2.67 |
| React HLJS | 16.1.2 | 88.00 | 165.96 | 23.54 | 24.57 | 23.80 | 22.46 | 4.69 |
| Lezer | 1.2.5 | 97.62 | 143.28 | 15.42 | 15.33 | 13.54 | 16.17 | 6.00 |
| React Prism | 16.1.2 | 118.34 | 178.35 | 24.24 | 23.89 | 23.68 | 23.03 | 4.32 |
| Lowlight | 3.3.0 | 208.33 | 305.64 | 18.04 | 22.13 | 19.07 | 20.20 | 6.99 |
| Shiki JS | 4.8.2 | 284.08 | 717.44 | 24.89 | 23.09 | 23.03 | 24.23 | 14.88 |
| Shiki WASM | 4.8.2 | 338.45 | 752.52 | 81.81 | 78.57 | 73.97 | 76.85 | 10.29 |
| Starry Night | 3.12.0 | 798.69 | 1149.77 | 78.52 | 73.65 | 73.62 | 82.61 | 53.71 |

First JS and First 8 include startup. Warm 8 repeats unchanged files. Hayasa can reuse paint ranges. Start and Middle replace one character in each of the eight files. End appends one space per file on every pass. Heap measures retained JavaScript memory after garbage collection and excludes external buffers. Results depend on workload and system load. See raw samples for variability.

## Browser bundle size

Each bundle covers the same eight languages. Hayasa uses /eight for context-aware colors. Hayasa Compact uses /eight/compact for simpler lexical highlighting. Gzip sizes include the minified ESM adapter and dependencies. External CSS is excluded.

| Renderer | Version | Gzip (bytes) |
| --- | --- | --- |
| Hayasa Compact | 0.3.16 | 3379 |
| Speed Highlight | 2.2.3 | 4824 |
| Sugar High | 2.8.1 | 7247 |
| Prism | 1.30.0 | 11645 |
| Hayasa | 0.3.16 | 13539 |
| Highlight.js | 11.13.0 | 21958 |
| Shiki JS | 4.8.2 | 139374 |

## Supported languages

Each package appears once. We count standalone language and format IDs across its full catalog, including dialects and plain text where listed. We exclude aliases and internal helpers. Highlighting detail varies.

| Package | Version | Languages |
| --- | --- | --- |
| Hayasa | 0.3.16 | 320 |
| Prism | 1.30.0 | 290 |
| Shiki | 4.8.2 | 261 |
| Highlight.js | 11.13.0 | 194 |
| Speed Highlight | 2.2.3 | 34 |
| Sugar High | 2.8.1 | 33 |

- [Raw samples](https://hayasa.warenek.com/measurements.json)
- [Methodology and source files](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)

- [Hayasa vs Shiki](https://hayasa.warenek.com/hayasa-vs-shiki.md)
- [Hayasa vs Prism](https://hayasa.warenek.com/hayasa-vs-prism.md)
- [Hayasa vs Highlight.js](https://hayasa.warenek.com/hayasa-vs-highlight-js.md)
- [Hayasa vs Speed Highlight](https://hayasa.warenek.com/hayasa-vs-speed-highlight.md)
- [Replacing Shiki with Hayasa in the Ardor chat](https://hayasa.warenek.com/ardor-chat.md)
