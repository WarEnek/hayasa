# Hayasa syntax highlighting comparisons

Measured 2026-12-19 in Node.js v26.3.0 on Intel(R) Core(TM) Ultra 7 258V (win32, x64). Seven fresh processes per renderer, eight real files.

| Renderer | Version | First JS (ms) | Warm eight (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- |
| Hayasa | 0.3.11 | 18.42 | 13.55 | 1.03 |
| Prism | 1.30.0 | 64.47 | 14.03 | 1.62 |
| Highlight.js | 11.13.0 | 146.45 | 29.69 | 3.34 |
| Sugar High | 2.8.0 | 93.17 | 8.55 | 1.84 |
| Speed Highlight | 2.2.3 | 39.26 | 8.13 | 0.83 |
| Shiki JS | 4.6.1 | 748.09 | 52.53 | 14.82 |
| Shiki WASM | 4.6.1 | 757.26 | 195.13 | 10.28 |
| Starry Night | 3.12.0 | 2055.57 | 161.74 | 53.74 |
| Lezer | 1.2.5 | 243.77 | 41.30 | 6.03 |
| Lowlight | 3.3.0 | 1305.45 | 50.01 | 7.02 |
| Refractor | 5.0.0 | 277.23 | 32.27 | 2.70 |
| React Prism | 16.1.2 | 464.72 | 97.73 | 4.35 |
| React HLJS | 16.1.2 | 442.90 | 67.55 | 4.72 |

First JS includes initialization. Warm eight measures a repeat pass after four warmups. Heap measures JavaScript memory retained after garbage collection. Results depend on workload and system load. See raw samples for variability.

- [Raw samples](https://hayasa.warenek.com/measurements.json)
- [Methodology and source files](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)

- [Hayasa vs Shiki](https://hayasa.warenek.com/hayasa-vs-shiki.md)
- [Hayasa vs Prism](https://hayasa.warenek.com/hayasa-vs-prism.md)
- [Hayasa vs Highlight.js](https://hayasa.warenek.com/hayasa-vs-highlight-js.md)
- [Hayasa vs Speed Highlight](https://hayasa.warenek.com/hayasa-vs-speed-highlight.md)
- [Replacing Shiki with Hayasa in the Ardor chat](https://hayasa.warenek.com/ardor-chat.md)
