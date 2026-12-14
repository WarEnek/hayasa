# HTML highlighting benchmark

Hayasa 0.2.0-dev.7 recorded the lowest median for the first JavaScript snippet including setup and each of the eight larger examples after warm-up. Its warm corpus time was **13.656 ms**, 22.6% below Prism. A separate one-off test below shows where Prism remains faster.

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **27.786** | 31.139 | 42.293 | 434.337 | 310.782 | 31.313 |
| All 8 short snippets | **0.309** | 0.460 | 0.860 | 1.673 | 4.419 | 0.491 |
| All 8 larger files | **12.344** | 17.164 | 26.076 | 59.031 | 210.595 | 17.836 |
| All 16 inputs | **13.656** | 17.653 | 26.916 | 61.093 | 214.751 | 20.137 |
| javascript (14060 B) | **2.319** | 2.798 | 5.206 | 15.454 | 35.336 | 2.716 |
| typescript (12378 B) | **2.191** | 4.140 | 5.095 | 8.648 | 24.096 | 3.393 |
| python (14636 B) | **0.796** | 1.949 | 2.476 | 7.588 | 51.814 | 1.176 |
| sql (14197 B) | **0.966** | 1.240 | 2.004 | 4.556 | 38.551 | 1.686 |
| html (13347 B) | **1.075** | 2.200 | 3.538 | 9.267 | 10.836 | 1.521 |
| css (10467 B) | **0.768** | 0.863 | 2.169 | 3.612 | 26.787 | 1.246 |
| rust (10220 B) | **0.986** | 1.792 | 1.574 | 3.366 | 16.828 | 1.611 |
| json (9776 B) | **0.932** | 1.231 | 3.718 | 2.604 | 3.774 | 1.438 |

## Three consecutive suites

| Raw report | Hayasa (ms) | Prism (ms) | Time saved | Paired rounds won |
| --- | ---: | ---: | ---: | ---: |
| [1](dev7/1.json) | 14.419 | 18.675 | 22.8% | 5/5 |
| [2](dev7/2.json) | 12.651 | 17.222 | 26.5% | 4/5 |
| [3](dev7/3.json) | 12.617 | 17.560 | 28.2% | 5/5 |

The [warm performance target](prism-target.md) was at least 10% less time in each suite and at least 12 wins in 15 paired rounds. The direct HTML entry passed. The packet control still took longer than Prism.

Measured on December 14, 2026 with Node 22.23.2 on Ubuntu 24.04 under WSL2, Intel Core Ultra 7 258V, logical CPU 2. Hayasa 0.2.0-dev.7, Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 with JavaScript RegExp or Oniguruma WASM. The [dev.6 report](dev6.md) used the same inputs. Absolute times vary across runs, so we also compared releases in rotating order.

## Startup and short sessions

| Workload (ms) | Hayasa 0.2.0-dev.6 | Hayasa 0.2.0-dev.7 | Prism 1.30.0 |
| --- | ---: | ---: | ---: |
| Setup only | 30.834 | 23.830 | 19.130 |
| Setup + first source file | 48.049 | 37.097 | 41.113 |
| Setup + all nine files once | 75.949 | 70.445 | 78.872 |
| Setup + first short JS | 33.309 | 25.116 | 30.681 |
| Setup + all 16 inputs once | 186.840 | 165.549 | 101.803 |
| Warm 16-input pass | 11.664 | 11.345 | 16.857 |
| Warm large CSS | 0.842 | 0.700 | 0.814 |

The [short-session test](short.mjs) rotates the two local archives and Prism through nine fresh processes each on the same CPU. Each row is a median of per-process times. Setup includes dynamic import, grammar registration and renderer creation. First-pass rows add the render times from the start of the list without reference renders or warm-up. For the main set only, four additional passes precede seven timed repeats. Source recovery is checked after timing. The two Hayasa versions must return identical HTML. [Nine-file samples](dev7/short.json) and [16-input samples](dev7/main.json) include the raw per-file times.

Prism loaded faster by itself and finished the first large batch sooner. Hayasa returned the first highlighted file sooner on both sets. Compared with dev.6, the paired run shows a 24.6% reduction in time to the first short JS render and a 16.9% reduction for the warm large CSS file. The warm corpus difference between the Hayasa releases is small.

To repeat this comparison, pass the previous and candidate archives as absolute paths.

```sh
bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/short.json
MAIN=1 bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/main.json
node benchmarks/compare.mjs /tmp/short.json /tmp/main.json
```

## Separate validation set

The [nine validation inputs](holdout.mjs) include two Hayasa source files, single-line JSON, embedded CSS and scripts, Unicode and incomplete TypeScript. These are the same fixtures introduced during dev.6. Five independent processes per engine ran each warm-up configuration.

### Four warm-up passes

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **39.632** | 43.832 | 43.986 | 520.761 | 442.364 | 44.370 |
| All 9 inputs | 10.742 | **2.943** | 6.518 | 11.156 | 29.864 | 8.825 |
| javascript (8659 B) | 2.197 | 1.459 | 2.835 | 5.418 | 15.684 | **1.399** |
| typescript (3696 B) | 0.722 | 0.677 | 1.577 | 2.232 | 8.208 | **0.667** |
| python (456 B) | 0.078 | **0.070** | 0.140 | 0.340 | 0.899 | 0.100 |
| sql (358 B) | 0.062 | **0.045** | 0.087 | 0.209 | 1.062 | 0.086 |
| html (286 B) | 0.127 | **0.098** | 0.272 | 0.939 | 1.592 | 0.139 |
| css (265 B) | 0.072 | **0.036** | 0.101 | 0.310 | 1.114 | 0.090 |
| rust (342 B) | **0.070** | 0.086 | 0.111 | 0.205 | 0.660 | 0.099 |
| json (1820 B) | **0.125** | 0.202 | 0.807 | 0.309 | 0.372 | 0.211 |
| typescript (49 B) | **0.022** | 0.022 | 0.055 | 0.146 | 0.176 | 0.033 |

[Raw measurements](dev7/holdout.json). Prism led at this stage. This is the median cost of another pass after a reference render and four warm-up passes. The short-session table above covers a single pass from import.

### Forty warm-up passes

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **38.345** | 42.626 | 44.497 | 549.236 | 444.591 | 41.869 |
| All 9 inputs | **1.750** | 2.862 | 5.797 | 10.063 | 29.112 | 2.395 |
| javascript (8659 B) | **0.948** | 1.439 | 2.659 | 5.471 | 15.829 | 1.157 |
| typescript (3696 B) | **0.413** | 0.605 | 1.665 | 2.246 | 8.416 | 0.565 |
| python (456 B) | **0.052** | 0.073 | 0.131 | 0.339 | 0.877 | 0.074 |
| sql (358 B) | 0.044 | **0.043** | 0.087 | 0.205 | 1.083 | 0.064 |
| html (286 B) | **0.073** | 0.101 | 0.274 | 0.493 | 0.777 | 0.105 |
| css (265 B) | 0.041 | **0.036** | 0.103 | 0.307 | 1.176 | 0.057 |
| rust (342 B) | **0.051** | 0.083 | 0.110 | 0.201 | 0.663 | 0.074 |
| json (1820 B) | **0.093** | 0.199 | 0.853 | 0.296 | 0.389 | 0.186 |
| typescript (49 B) | **0.015** | 0.022 | 0.055 | 0.149 | 0.191 | 0.024 |

[Extended run](dev7/steady.json). The order reverses with longer warm-up. Hayasa led on the combined set. Prism still led on the smaller CSS file. Do not assume the same latency for different session lengths.

## Changes since dev.6

- The build combines private engine modules and packages native grammar definitions together. Shared lexer code and individual language imports stay separate. Grouping everything together was rejected because it increased the JavaScript-only bundle.
- The JavaScript scanner separates JSX, type arguments and regex handling from its main loop. It preserves custom comment and keyword hooks.
- CSS reuses unchanged tokens and skips classification of plain punctuation where the declaration context permits it. Other stylesheet dialects keep their own whitespace and selector rules.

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

Run `node benchmarks/table.mjs benchmarks/dev7/1.json benchmarks/dev7/2.json benchmarks/dev7/3.json` for the recorded aggregate. The [scorer](score.mjs) checks the original input hashes, Prism version, process counts and warm timing targets. Timing is an explicit local check, outside the normal CI suite.

## Measurement details

- The [Linux runner](linux.sh) installs pinned dependencies in a temporary directory with install scripts disabled and extracts the local package. Measured processes run sequentially with one logical CPU, read-only files and no external network. The OS file cache may remain warm.
- A fresh process imports the library, sets up the languages and renders the short JS input. This first row excludes Node process creation. Hayasa uses its full catalog. Prism loads defaults plus missing grammars. Highlight.js uses core with eight grammars and XML for HTML. Shiki uses core with eight languages and GitHub Dark. Both variants allow 10 seconds per line to avoid truncated highlighting.
- The [same inputs](corpus.mjs) run once for reference, four times for warm-up and seven times for measurement. The large inputs contain 64 variations of each short example. Each of five libraries or configurations runs in five fresh processes per suite, rotating the order across rounds. The packet control runs last in each round.
- Measure highlighting, HTML serialization and UTF-8 byte length. Hayasa and Shiki emit inline styles. Prism and Highlight.js emit classes. DOM layout, CSS application, worker messaging and incremental updates are excluded. The [worker](worker.mjs) checks deterministic output, exact decoded source and the presence of spans. This does not establish equal highlighting accuracy across libraries.
- Sum times within each pass before taking the median of seven passes per process. The main table reports the median across 15 process medians per engine. Individual language rows use the larger examples. Bold marks the lowest observed median. Small differences can reverse on other systems.
