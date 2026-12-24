# Hayasa syntax highlighting comparisons

Measured 2026-12-24 in Node.js v26.3.0 on Intel(R) Core(TM) Ultra 7 258V (win32, x64). Seven fresh processes per renderer, eight real files.

| Renderer | Version | First JS (ms) | First eight (ms) | Warm eight (ms) | Edited eight (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 0.3.13 | 7.80 | 25.59 | 0.71 | 4.84 | 1.40 |
| Speed Highlight | 2.2.3 | 16.61 | 32.47 | 3.92 | 3.80 | 0.80 |
| Prism | 1.30.0 | 26.24 | 55.83 | 5.78 | 5.60 | 1.60 |
| Sugar High | 2.8.1 | 37.49 | 54.79 | 4.72 | 4.05 | 1.82 |
| Highlight.js | 11.13.0 | 50.07 | 133.83 | 12.41 | 12.34 | 3.31 |
| Lezer | 1.2.5 | 87.19 | 128.18 | 11.64 | 14.04 | 6.00 |
| Refractor | 5.0.0 | 87.47 | 130.64 | 13.33 | 12.45 | 2.67 |
| React HLJS | 16.1.2 | 108.06 | 186.86 | 25.27 | 25.10 | 4.69 |
| React Prism | 16.1.2 | 139.29 | 199.64 | 26.07 | 24.94 | 4.32 |
| Lowlight | 3.3.0 | 223.60 | 319.07 | 18.43 | 18.58 | 6.99 |
| Shiki JS | 4.8.2 | 277.87 | 673.26 | 22.27 | 20.13 | 14.87 |
| Shiki WASM | 4.8.2 | 298.04 | 661.20 | 71.10 | 68.57 | 10.31 |
| Starry Night | 3.12.0 | 937.43 | 1285.01 | 68.20 | 65.72 | 53.71 |

First JS includes initialization. Warm repeats identical files and can reuse parsed rows in Hayasa. Edited adds a space to each file on every pass. Heap measures JavaScript memory retained after garbage collection. Results depend on workload and system load. See raw samples for variability.

- [Raw samples](https://hayasa.warenek.com/measurements.json)
- [Methodology and source files](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)

- [Hayasa vs Shiki](https://hayasa.warenek.com/hayasa-vs-shiki.md)
- [Hayasa vs Prism](https://hayasa.warenek.com/hayasa-vs-prism.md)
- [Hayasa vs Highlight.js](https://hayasa.warenek.com/hayasa-vs-highlight-js.md)
- [Hayasa vs Speed Highlight](https://hayasa.warenek.com/hayasa-vs-speed-highlight.md)
- [Replacing Shiki with Hayasa in the Ardor chat](https://hayasa.warenek.com/ardor-chat.md)
