# Four uncached HTML configurations

Hayasa 0.2.0-dev.15 and Prism 1.30.0. Windows, Node v26.3.0, December 14, 2026. [Raw samples and mapping](results.json) · [Pinned sources](../dev12/manifest.json)

Times are milliseconds per pass. Heap is retained KiB after forced GC. Peak is the increase in the process RSS high-water mark in MiB. The last three columns are bytes.

| Build | Engine | Setup | First JS | First pass | Warm | CPU | Heap | Peak | Minified | gzip | Brotli |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| JS | Hayasa | 0.94 | 3.25 | 3.25 | 0.125 | 0.124 | 269 | 11.6 | 13192 | 5726 | 5183 |
| JS | Prism | 1.23 | 7.16 | 7.16 | 0.239 | 0.248 | 320 | 15.6 | 12880 | 4989 | 4536 |
| Eight | Hayasa | 1.76 | 4.15 | 18.25 | 2.355 | 2.836 | 762 | 22.3 | 27037 | 11520 | 10274 |
| Eight | Prism | 2.81 | 9.29 | 27.77 | 2.946 | 2.855 | 857 | 32.7 | 26441 | 10246 | 9001 |
| Shared | Hayasa | 10.89 | 13.82 | 163.07 | 38.173 | 42.636 | 4703 | 46.3 | 218106 | 68566 | 59190 |
| Shared | Prism | 59.26 | 66.80 | 598.29 | 36.340 | 36.909 | 17038 | 57.2 | 292651 | 107032 | 86368 |
| Full | Hayasa | 12.02 | 15.46 | 174.34 | 42.121 | 53.909 | 4726 | 51.4 | 249840 | 74150 | 63914 |
| Full | Prism | 181.54 | 194.85 | 784.52 | 43.586 | 42.545 | 19263 | 59.7 | 573678 | 208146 | 164082 |

The full Hayasa build also rendered all 235 files in **85.73 ms** per warm pass. Prism had no equivalent mapping for 100 inputs. Both large comparisons use exactly the same 135 files. Do not divide one library's 235-file time by the other's 135-file time.

## Interpretation

Hayasa reached first HTML sooner and retained less heap in all four pairs. The shared build took 1.83 ms longer per warm pass. Full catalog elapsed times were close and Prism consumed less process CPU in both large comparisons. A universal speed lead is unsupported.

Moving neighboring token reads into the expression loop reduced the two affected functions' V8 deoptimizations from 270 to 9 in a local 100-pass trace. A further SQL, TeX and CSS experiment saved 10 gzip bytes on eight languages but its median peak RSS increase went from 22.3 to 34.7 MiB. The candidate excludes that experiment.

A clean rebuild reproduced all eight benchmark bundle hashes. The separate dev.14 comparison covered 15,173 cases for tokens and both HTML themes, including 362 additional files. Fixed entries passed 8,000 eight-language and 1,000 JavaScript HTML comparisons. See the [stress run](stress.jsonl) for separate tokenization trials on 1, 5 and 10 MiB inputs.

## Scope

- One real input per language, normalized and capped at 16,000 code points. The corpus includes examples, tests and configuration files. The eight are JavaScript, TypeScript, Python, SQL, HTML, CSS, Rust and JSON.
- Prism core plus dependency-ordered components, without default plugins or CSS. Component counts are 2, 9, 134 and 297. Mapping 135 inputs takes 131 distinct requested components. The full count includes helpers.
- Hayasa includes both palettes. The JavaScript-only artifact and eight-language entry specialize fixed options. The shared build restricts top-level IDs and paint rules while retaining presets for embedded syntax. The complete build accepts all 235 IDs.
- Both use esbuild with the browser target and a three-pass Terser finish. This comparison uses leaner Prism entry points than the historical eight-language demo. JavaScript and eight cost 737 and 1,274 more gzip bytes respectively for Hayasa.
- Seven fresh processes per engine and configuration, alternating order. Setup starts after reading source into memory and includes V8 compilation and initialization. First JS includes setup and rendering the same JavaScript input. First pass includes setup once. No network, browser layout, DOM insertion or process launch time.
- Each process runs 14 warmup batches and 11 timed batches. A batch repeats the whole set 80 times for JS, five for eight and once for each large build. Warm reports the median of process medians. CPU reports median mean process CPU time per pass, including background compilation and GC. OS scheduling and timer resolution affect short trials.
- Each call renders HTML from scratch and consumes its length. No output cache, worker or virtualization. V8 and compiled grammars stay warm. Heap excludes the preloaded corpus and source string. Peak is a process metric, sensitive to GC and the operating system. These numbers do not measure a browser tab.
- The independent check parses rendered HTML and recovers input text, normalizing nonbreaking spaces. Hayasa HTML must match the previous release in both themes. This checks regressions on the samples, without assuming either engine is a syntax oracle.

## Reproduce from the repository root

Use the locked packages and a local checkout of each manifest repository under REPOS/owner/repository with the pinned revisions available. BASE is the extracted dev.14 dist directory.

```sh
pnpm install --frozen-lockfile
pnpm run build
npm ci --prefix benchmarks --ignore-scripts
node benchmarks/catalog-inputs.mjs REPOS artifacts/data.json
node benchmarks/configurations.mjs artifacts/configs
node benchmarks/check-configs.mjs artifacts/configs artifacts/data.json BASE
node benchmarks/measure-configs.mjs artifacts/configs artifacts/data.json 7
```
