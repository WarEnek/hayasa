# HTML highlighting benchmark

Hayasa 0.2.0-dev.9 took **31.8% less time** than Prism on the warm 16-input workload. It won all 15 paired rounds. In the nine-process comparison the warm pass took 11.44 ms vs 10.18 ms for dev.8. The new release improved the first pass over 16 inputs from 131.08 to 123.91 ms. Prism still led that test at 92.36 ms.

## Node results

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **25.235** | 29.096 | 38.101 | 404.340 | 293.858 | 26.329 |
| All 8 short snippets | **0.285** | 0.453 | 0.803 | 1.660 | 4.170 | 0.436 |
| All 8 larger files | **10.819** | 16.493 | 24.685 | 53.849 | 196.872 | 15.762 |
| All 16 inputs | **11.620** | 17.040 | 25.498 | 55.469 | 200.849 | 18.874 |
| javascript (14060 B) | **1.694** | 2.556 | 4.711 | 14.170 | 32.630 | 2.241 |
| typescript (12378 B) | **1.696** | 3.947 | 4.584 | 8.117 | 23.288 | 2.606 |
| python (14636 B) | **0.738** | 1.904 | 2.298 | 7.363 | 47.290 | 1.087 |
| sql (14197 B) | **0.875** | 1.156 | 1.771 | 4.584 | 37.078 | 1.446 |
| html (13347 B) | **1.026** | 1.978 | 3.231 | 8.629 | 9.998 | 1.674 |
| css (10467 B) | **0.703** | 0.799 | 2.089 | 3.458 | 25.544 | 1.152 |
| rust (10220 B) | **0.892** | 1.793 | 1.448 | 3.234 | 15.901 | 1.408 |
| json (9776 B) | **0.757** | 1.205 | 3.514 | 2.495 | 3.581 | 1.179 |

The packet control decodes Hayasa style ranges and serializes them as HTML. The other Hayasa column uses the direct HTML renderer.

| Suite | Hayasa (ms) | Prism (ms) | Time saved | Rounds won |
| --- | ---: | ---: | ---: | ---: |
| [1](dev9/1.json) | 11.393 | 16.622 | 31.5% | 5/5 |
| [2](dev9/2.json) | 10.660 | 17.040 | 37.4% | 5/5 |
| [3](dev9/3.json) | 12.013 | 18.987 | 36.7% | 5/5 |

Measured on December 14, 2026 with Node 22.23.2 on Ubuntu 24.04 under WSL2, Intel Core Ultra 7 258V, logical CPU 2. Hayasa 0.2.0-dev.9, Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 with JavaScript RegExp or Oniguruma WASM. See the [dev.8 report](dev8.md) for historical results. Use the paired measurements below for release comparisons.

## Startup and short sessions

| Workload (ms) | Hayasa 0.2.0-dev.8 | Hayasa 0.2.0-dev.9 | Prism 1.30.0 |
| --- | ---: | ---: | ---: |
| Setup only | 21.741 | 22.127 | 18.681 |
| Setup + first source file | 32.445 | 32.076 | 35.301 |
| Setup + all nine files once | 64.092 | 62.660 | 75.974 |
| Setup + first short JS | 23.710 | 23.663 | 28.298 |
| Setup + all 16 inputs once | 131.082 | 123.911 | 92.357 |
| Warm 16-input pass | 10.175 | 11.438 | 16.245 |
| Warm large CSS | 0.687 | 0.700 | 0.784 |

The [short-session test](short.mjs) rotates the two local archives and Prism through nine fresh processes each on the same CPU. Each row is a median of per-process times. Setup includes dynamic import, grammar registration and renderer creation. First-pass rows add the render times from the start of the list without reference renders or warm-up. For the main set only, four additional passes precede seven timed repeats. Source recovery is checked after timing. The two Hayasa versions must return identical HTML. [Nine-file samples](dev9/short.json) and [16-input samples](dev9/main.json) include the raw per-file times.

```sh
bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/short.json
MAIN=1 bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/main.json
node benchmarks/compare.mjs /tmp/short.json /tmp/main.json
```

Set PREVIOUS and CANDIDATE to the paths of the two package archives.

## Separate validation set

The [nine validation inputs](holdout.mjs) include two Hayasa source files, single-line JSON, embedded CSS and scripts, Unicode and incomplete TypeScript. These fixtures have been used since dev.6. Five independent processes per engine ran each warm-up configuration.

### [Four warm-up passes](dev9/holdout.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **42.151** | 49.291 | 50.084 | 649.500 | 503.588 | 44.771 |
| All 9 inputs | 15.572 | **3.227** | 7.426 | 11.705 | 37.067 | 13.405 |
| javascript (8659 B) | 9.396 | **1.796** | 3.258 | 5.745 | 18.058 | 5.448 |
| typescript (3696 B) | 0.711 | 0.696 | 1.683 | 2.727 | 9.625 | **0.675** |
| python (456 B) | 0.099 | **0.080** | 0.163 | 0.389 | 0.980 | 0.108 |
| sql (358 B) | 0.075 | **0.048** | 0.096 | 0.216 | 1.124 | 0.088 |
| html (286 B) | 0.168 | **0.104** | 0.324 | 1.140 | 1.862 | 0.162 |
| css (265 B) | 0.087 | **0.038** | 0.110 | 0.342 | 1.203 | 0.094 |
| rust (342 B) | **0.076** | 0.091 | 0.119 | 0.208 | 0.682 | 0.085 |
| json (1820 B) | **0.143** | 0.217 | 0.933 | 0.297 | 0.401 | 0.222 |
| typescript (49 B) | 0.033 | **0.023** | 0.067 | 0.148 | 0.203 | 0.036 |

Prism won the nine-file pass after four warm-ups. Medians for individual files do not add up to the median for a full pass.

### [Forty warm-up passes](dev9/steady.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | 65.986 | 72.746 | 85.212 | 1068.243 | 806.886 | **65.164** |
| All 9 inputs | **3.105** | 4.617 | 12.892 | 20.480 | 51.815 | 4.501 |
| javascript (8659 B) | **1.529** | 2.355 | 5.126 | 11.352 | 28.056 | 2.420 |
| typescript (3696 B) | **0.690** | 1.045 | 3.343 | 4.931 | 14.777 | 0.914 |
| python (456 B) | **0.097** | 0.127 | 0.249 | 0.633 | 1.453 | 0.129 |
| sql (358 B) | 0.079 | **0.074** | 0.149 | 0.365 | 1.751 | 0.111 |
| html (286 B) | **0.141** | 0.165 | 0.490 | 0.895 | 1.160 | 0.168 |
| css (265 B) | 0.072 | **0.059** | 0.191 | 0.524 | 1.748 | 0.096 |
| rust (342 B) | **0.084** | 0.139 | 0.228 | 0.374 | 1.160 | 0.115 |
| json (1820 B) | **0.163** | 0.312 | 1.444 | 0.598 | 0.642 | 0.325 |
| typescript (49 B) | **0.030** | 0.038 | 0.098 | 0.264 | 0.303 | 0.046 |

## Chrome on Windows

The [browser runner](browser.mjs) rotates four minified builds across 12 fresh pages per engine and corpus. Setup measures inline script execution with local code already available. The first pass starts with JavaScript. Each page runs four more warm-up passes and seven timed repeats. The table reports the median across pages using each page's median for the warm row. Timings include UTF-8 encoding and exclude network transfer, DOM layout and painting. The test parses the output outside the timer, checks source recovery and requires identical HTML across Hayasa builds.

| Chrome (ms) | @warenek/hayasa@0.2.0-dev.8 | @warenek/hayasa@0.2.0-dev.9 | @warenek/hayasa@0.2.0-dev.9 (8 languages) | prismjs@1.30.0 |
| --- | ---: | ---: | ---: | ---: |
| 16 inputs · setup + first JS | 32.55 | 30.65 | 9.05 | 14.05 |
| 16 inputs · setup + first pass | 88.65 | 87.90 | 69.85 | 84.90 |
| 16 inputs · warm pass | 21.60 | 23.15 | 23.00 | 33.75 |
| 9 inputs · setup + first JS | 39.60 | 39.40 | 17.40 | 19.40 |
| 9 inputs · setup + first pass | 55.30 | 54.10 | 32.85 | 38.10 |
| 9 inputs · warm pass | 5.65 | 6.00 | 5.65 | 6.75 |

[Chrome measurements](dev9/browser.json) include gzip sizes in bytes. The eight-language build uses 14,226 bytes vs 47,594 in dev.8. The full catalog uses 76,030 bytes. Prism uses 11,736 bytes without theme CSS. The timings use eager bundles. The [on-demand example](../examples/on-demand.mjs) loads 10,359 bytes initially for JavaScript and TypeScript and 15,072 bytes in total. Run `node scripts/check-split.mjs` after building to verify both budgets.

The focused build won all six rows in this Chrome run. In an [earlier build before splitting the script module](dev9/before-split.json), Prism won the warm nine-file pass by 0.45 ms. These differences can reverse with machine load. Compared with the full dev.8 build in the final run, the focused build used more time for the warm 16-input pass (23.00 vs 21.60 ms).

The main Node, startup and four-warm-up measurements preceded the last split of the two single-language script modules. The full Node entry and all its dependencies are byte-identical. The forty-warm-up run and final Chrome measurements use the updated archive.

## Changes since dev.8

- Give HTML, CSS, Rust and JSON their own imports. HTML retains embedded CSS and JavaScript.
- Generate tag tables during packaging and omit unused packet functions from HTML imports.
- Classify ASCII names directly and stop TypeScript detection at the first strong signal.
- Separate the script entry so bundlers can defer the other six languages.

## Browser reproduction

Use Chrome and three independent local installation prefixes. Install each Hayasa archive in its own prefix. In the tools prefix install Prism 1.30.0 and playwright-core 1.66.0. The repository's development dependencies supply esbuild. The script uses local bundles and fresh browser contexts.

```sh
node benchmarks/browser.mjs "$PREVIOUS_DIR" "$CANDIDATE_DIR" "$TOOLS_DIR" > /tmp/browser.json
node benchmarks/browser-table.mjs /tmp/browser.json
```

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

Run `node benchmarks/table.mjs benchmarks/dev8/1.json benchmarks/dev8/2.json benchmarks/dev8/3.json` for the recorded aggregate. The [scorer](score.mjs) checks the original input hashes, Prism version, process counts and warm timing targets. Timing is an explicit local check, outside the normal CI suite.

## Measurement details

- The [Linux runner](linux.sh) installs pinned dependencies in a temporary directory with install scripts disabled and extracts the local package. Measured processes run sequentially with one logical CPU, read-only files and no external network. The OS file cache may remain warm.
- A fresh process imports the library, sets up the languages and renders the short JS input. This first row excludes Node process creation. Hayasa uses its full catalog. Prism loads defaults plus missing grammars. Highlight.js uses core with eight grammars and XML for HTML. Shiki uses core with eight languages and GitHub Dark. Both variants allow 10 seconds per line to avoid truncated highlighting.
- The [same inputs](corpus.mjs) run once for reference, four times for warm-up and seven times for measurement. The large inputs contain 64 variations of each short example. Each of five libraries or configurations runs in five fresh processes per suite, rotating the order across rounds. The packet control runs last in each round.
- Measure highlighting, HTML serialization and UTF-8 byte length. Hayasa and Shiki emit inline styles. Prism and Highlight.js emit classes. DOM layout, CSS application, worker messaging and incremental updates are excluded. The [worker](worker.mjs) checks deterministic output, exact decoded source and the presence of spans. This does not establish equal highlighting accuracy across libraries.
- Sum times within each pass before taking the median of seven passes per process. The main table reports the median across 15 process medians per engine. Individual language rows use the larger examples. Bold marks the lowest observed median. Small differences can reverse on other systems.
