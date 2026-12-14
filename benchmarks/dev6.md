# HTML highlighting benchmark

On the original warm corpus, the direct Hayasa renderer took **11.812 ms**, 29.9% less time than Prism. Hayasa had the lowest median for seven of eight larger inputs. Prism led on CSS and first render. The separate validation set below shows that this lead depends on the inputs and warm-up.

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | 34.125 | **30.589** | 38.404 | 408.254 | 306.478 | 33.973 |
| All 8 short snippets | **0.287** | 0.428 | 0.794 | 1.624 | 4.192 | 0.488 |
| All 8 larger files | **11.517** | 16.399 | 24.262 | 52.626 | 204.548 | 15.977 |
| All 16 inputs | **11.812** | 16.847 | 25.035 | 54.229 | 209.651 | 17.954 |
| javascript (14060 B) | **1.962** | 2.718 | 4.926 | 14.446 | 34.045 | 2.852 |
| typescript (12378 B) | **1.895** | 4.085 | 4.612 | 8.017 | 23.903 | 2.926 |
| python (14636 B) | **0.754** | 1.910 | 2.323 | 7.297 | 49.236 | 1.093 |
| sql (14197 B) | **0.906** | 1.145 | 1.898 | 3.993 | 36.734 | 1.478 |
| html (13347 B) | **0.962** | 2.083 | 3.255 | 8.572 | 10.215 | 1.450 |
| css (10467 B) | 0.839 | **0.813** | 2.033 | 3.328 | 26.904 | 1.281 |
| rust (10220 B) | **0.905** | 1.758 | 1.479 | 3.191 | 16.343 | 1.527 |
| json (9776 B) | **0.904** | 1.210 | 3.635 | 2.486 | 3.657 | 1.320 |

## Three consecutive suites

| Raw report | Hayasa (ms) | Prism (ms) | Time saved | Paired rounds won |
| --- | ---: | ---: | ---: | ---: |
| [1](dev6/1.json) | 12.221 | 16.847 | 27.5% | 5/5 |
| [2](dev6/2.json) | 13.532 | 17.086 | 20.8% | 5/5 |
| [3](dev6/3.json) | 11.768 | 16.767 | 29.8% | 5/5 |

The [original performance task](prism-target.md) required at least 10% less time in every suite and wins in at least 12 of 15 paired rounds. The new renderer met both thresholds. The previous packet-to-HTML path took 17.954 ms overall, slower than Prism. Consumers must use the new HTML entry to get the measured benefit.

Measured on December 14, 2026 with Node 22.23.2, Ubuntu 24.04 under WSL2, Intel Core Ultra 7 258V, logical CPU 2. Hayasa 0.2.0-dev.6, Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 using JavaScript RegExp or Oniguruma WASM. In suite 2, a concurrent edit to the shell launcher caused a trailing shell error after all 30 processes had completed and the report was written. The complete report passed the same checks and is included without replacing any samples.

## Separate validation set

The [additional inputs](holdout.mjs) include two Hayasa source files, a single-line JSON array inside an object, markup with embedded scripts and CSS, Unicode and incomplete TypeScript. These inputs were chosen after the optimization work. Five processes per engine ran each warm-up configuration. The first JS render now uses a source file instead of a short snippet.

### Four warm-up passes

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | 49.629 | **39.889** | 43.973 | 527.345 | 445.304 | 51.778 |
| All 9 inputs | 11.683 | **2.843** | 6.465 | 11.327 | 31.463 | 20.406 |
| javascript (8659 B) | 1.930 | **1.386** | 2.737 | 5.558 | 15.554 | 14.854 |
| typescript (3696 B) | 0.846 | **0.684** | 1.566 | 2.445 | 8.539 | 0.979 |
| python (456 B) | 0.077 | **0.075** | 0.137 | 0.368 | 0.864 | 0.106 |
| sql (358 B) | 0.066 | **0.045** | 0.086 | 0.216 | 1.072 | 0.086 |
| html (286 B) | 0.147 | **0.097** | 0.271 | 0.980 | 1.306 | 0.189 |
| css (265 B) | 0.086 | **0.035** | 0.102 | 0.312 | 1.123 | 0.108 |
| rust (342 B) | **0.076** | 0.082 | 0.110 | 0.202 | 0.659 | 0.096 |
| json (1820 B) | **0.128** | 0.197 | 0.805 | 0.305 | 0.370 | 0.234 |
| typescript (49 B) | 0.027 | **0.020** | 0.056 | 0.142 | 0.185 | 0.036 |

[Raw validation run](dev6/holdout.json). The large spread within individual processes prompted a separate longer warm-up for every engine. For example, the seven timed totals in the first Hayasa process ranged from 3.7 to 26.4 ms.

### Forty warm-up passes

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | 51.271 | **43.628** | 43.757 | 535.901 | 455.768 | 50.352 |
| All 9 inputs | **2.033** | 2.979 | 5.810 | 9.220 | 30.583 | 2.689 |
| javascript (8659 B) | **1.105** | 1.499 | 2.844 | 5.027 | 16.483 | 1.294 |
| typescript (3696 B) | **0.415** | 0.666 | 1.468 | 2.131 | 8.662 | 0.619 |
| python (456 B) | **0.051** | 0.077 | 0.137 | 0.329 | 0.881 | 0.078 |
| sql (358 B) | **0.044** | 0.046 | 0.088 | 0.200 | 1.097 | 0.068 |
| html (286 B) | **0.074** | 0.100 | 0.277 | 0.454 | 0.787 | 0.108 |
| css (265 B) | 0.045 | **0.039** | 0.113 | 0.291 | 1.165 | 0.060 |
| rust (342 B) | **0.052** | 0.090 | 0.116 | 0.196 | 0.700 | 0.073 |
| json (1820 B) | **0.098** | 0.207 | 0.821 | 0.291 | 0.384 | 0.212 |
| typescript (49 B) | **0.016** | 0.022 | 0.057 | 0.136 | 0.179 | 0.028 |

[Extended validation run](dev6/steady.json). After 40 warm-up passes, Hayasa led on the combined set. Prism remained faster on cold start and CSS. In a separate diagnostic trace, V8 optimized functions during the early passes. This is consistent with warm-up effects, although it does not isolate the cause of every slow sample. Use the first validation run when estimating short-lived work.

## What changed

The original [dev.5 measurements](results.json) used `tokenizeCode` followed by `visitRuns` and a JavaScript HTML adapter. In the baseline Node CPU profile, that adapter callback was the largest named source location by self samples. Encoding, validating and walking packet ranges also showed up separately.

The new `@warenek/hayasa/html` export emits escaped HTML from checked lexer rows. It reuses opening tags for the built-in styles and handles single-character escapes directly. It retains no source text. Packet validation remains in place for workers. The last column times the original adapter on the same dev.6 build. Each direct-render process also compares its HTML byte for byte with that adapter outside the timer.

The approach draws on [esbuild’s pass reduction](https://esbuild.github.io/faq/#why-is-esbuild-fast), [V8’s specialized serialization paths](https://v8.dev/blog/json-stringify) and [fast-json-stringify’s schema-based serialization](https://github.com/fastify/fast-json-stringify). Hayasa uses fixed markup and a bounded set of styles. It does not compile code at runtime. CSS now splits dimensions during classification. SQL classifies names and calls together and skips time-zone handling when the required word is absent. The script scanner consumes ordinary words before testing more complex syntax.

## Reproduce

Build the archive from the repository root with Node 26 and the pinned pnpm version.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run check:pack
```

Switch to Node 22.23.2 on x86-64 Linux with npm, Bubblewrap, taskset and user namespaces available. Override `CPU` if logical CPU 2 is unavailable.

```sh
set -e
out=$(mktemp -d)
for i in 1 2 3; do
  bash benchmarks/linux.sh > "$out/$i.json"
done
node benchmarks/score.mjs "$out/1.json" "$out/2.json" "$out/3.json"
node benchmarks/table.mjs "$out/1.json" "$out/2.json" "$out/3.json"
HOLDOUT=1 bash benchmarks/linux.sh > "$out/holdout.json"
node benchmarks/table.mjs "$out/holdout.json"
HOLDOUT=1 WARMUPS=40 bash benchmarks/linux.sh > "$out/steady.json"
node benchmarks/table.mjs "$out/steady.json"
```

Run `node benchmarks/table.mjs benchmarks/dev6/1.json benchmarks/dev6/2.json benchmarks/dev6/3.json` for the recorded aggregate. The [scorer](score.mjs) checks the original input hashes, Prism version, process counts and warm timing targets. Timing is an explicit local check, outside the normal CI suite.

## Measurement details

- The [Linux runner](linux.sh) installs pinned dependencies in a temporary directory with install scripts disabled and extracts the local package. Measured processes run sequentially with one logical CPU, read-only files and no external network. The OS file cache may remain warm.
- A fresh process imports the library, sets up the languages and renders the short JS input. This first row excludes Node process creation. Hayasa uses its full catalog. Prism loads defaults plus missing grammars. Highlight.js uses core with eight grammars and XML for HTML. Shiki uses core with eight languages and GitHub Dark. Both variants allow 10 seconds per line to avoid truncated highlighting.
- The [same inputs](corpus.mjs) run once for reference, four times for warm-up and seven times for measurement. The large inputs contain 64 variations of each short example. Each of five libraries or configurations runs in five fresh processes per suite, rotating the order across rounds. The packet control runs last in each round.
- Measure highlighting, HTML serialization and UTF-8 byte length. Hayasa and Shiki emit inline styles. Prism and Highlight.js emit classes. DOM layout, CSS application, worker messaging and incremental updates are excluded. The [worker](worker.mjs) checks deterministic output, exact decoded source and the presence of spans. This does not establish equal highlighting accuracy across libraries.
- Sum times within each pass before taking the median of seven passes per process. The main table reports the median across 15 process medians per engine. Individual language rows use the larger examples. Bold marks the lowest observed median. Small differences can reverse on other systems.
