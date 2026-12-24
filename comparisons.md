# Hayasa syntax highlighting comparisons

Measured 2026-12-24 in Node.js v26.3.0 on Intel(R) Core(TM) Ultra 7 258V (win32, x64). Seven fresh processes per renderer, eight real files.

| Renderer | Version | First JS (ms) | First eight (ms) | Warm eight (ms) | Edited eight (ms) | Heap (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| Hayasa | 0.3.14 | 8.12 | 26.46 | 0.57 | 3.05 | 0.75 |
| Speed Highlight | 2.2.3 | 16.02 | 35.42 | 4.29 | 4.37 | 0.80 |
| Prism | 1.30.0 | 24.54 | 54.75 | 5.57 | 5.78 | 1.60 |
| Sugar High | 2.8.1 | 34.19 | 52.88 | 4.25 | 4.33 | 1.86 |
| Highlight.js | 11.13.0 | 42.89 | 129.20 | 11.22 | 11.83 | 3.31 |
| Refractor | 5.0.0 | 76.47 | 118.66 | 12.92 | 12.99 | 2.67 |
| React HLJS | 16.1.2 | 87.29 | 166.75 | 23.44 | 22.31 | 4.69 |
| Lezer | 1.2.5 | 88.86 | 128.99 | 14.57 | 16.24 | 6.00 |
| React Prism | 16.1.2 | 114.78 | 174.48 | 23.20 | 21.63 | 4.32 |
| Lowlight | 3.3.0 | 195.87 | 293.26 | 17.82 | 18.18 | 6.99 |
| Shiki JS | 4.8.2 | 285.67 | 726.91 | 24.97 | 23.40 | 14.88 |
| Shiki WASM | 4.8.2 | 353.08 | 806.38 | 86.83 | 84.33 | 10.32 |
| Starry Night | 3.12.0 | 798.98 | 1190.20 | 82.45 | 82.58 | 53.72 |

First JS includes initialization. Warm repeats identical files and can reuse paint ranges in Hayasa. Edited adds a space to each file on every pass, favoring prefix reuse. Heap measures retained JavaScript heap after garbage collection, excluding external buffers. Results depend on workload and system load. See raw samples for variability.

- [Raw samples](https://hayasa.warenek.com/measurements.json)
- [Methodology and source files](https://github.com/WarEnek/hayasa/tree/main/benchmarks/compare)

- [Hayasa vs Shiki](https://hayasa.warenek.com/hayasa-vs-shiki.md)
- [Hayasa vs Prism](https://hayasa.warenek.com/hayasa-vs-prism.md)
- [Hayasa vs Highlight.js](https://hayasa.warenek.com/hayasa-vs-highlight-js.md)
- [Hayasa vs Speed Highlight](https://hayasa.warenek.com/hayasa-vs-speed-highlight.md)
- [Replacing Shiki with Hayasa in the Ardor chat](https://hayasa.warenek.com/ardor-chat.md)
