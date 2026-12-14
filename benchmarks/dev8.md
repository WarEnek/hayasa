# HTML highlighting benchmark

Hayasa 0.2.0-dev.8 used **40.7% less time** than Prism for a warm pass over the 16 inputs. It won all 15 paired rounds. In the separate startup test Prism finished the first 16-input pass sooner. The first JS snippet and first nine-file pass favored Hayasa.

## Node results

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **25.818** | 30.390 | 39.542 | 419.887 | 311.756 | 26.936 |
| All 8 short snippets | **0.285** | 0.448 | 0.819 | 1.669 | 4.291 | 0.456 |
| All 8 larger files | **9.996** | 16.932 | 25.532 | 58.504 | 202.597 | 16.758 |
| All 16 inputs | **10.287** | 17.349 | 26.680 | 60.321 | 206.949 | 17.637 |
| javascript (14060 B) | **1.591** | 2.799 | 5.038 | 14.894 | 34.132 | 2.339 |
| typescript (12378 B) | **1.675** | 4.063 | 4.730 | 8.283 | 23.778 | 3.041 |
| python (14636 B) | **0.739** | 1.928 | 2.417 | 7.748 | 49.704 | 1.059 |
| sql (14197 B) | **0.860** | 1.185 | 1.851 | 4.878 | 37.837 | 1.510 |
| html (13347 B) | **0.969** | 2.088 | 3.223 | 8.834 | 10.425 | 1.806 |
| css (10467 B) | **0.701** | 0.823 | 2.084 | 3.493 | 26.047 | 1.167 |
| rust (10220 B) | **0.851** | 1.786 | 1.537 | 3.252 | 16.278 | 1.550 |
| json (9776 B) | **0.836** | 1.253 | 3.555 | 2.522 | 3.644 | 1.360 |

The packet control decodes Hayasa style ranges and serializes them as HTML. The other Hayasa column uses the direct HTML renderer.

| Suite | Hayasa (ms) | Prism (ms) | Time saved | Rounds won |
| --- | ---: | ---: | ---: | ---: |
| [1](dev8/1.json) | 10.287 | 16.857 | 39.0% | 5/5 |
| [2](dev8/2.json) | 10.196 | 17.311 | 41.1% | 5/5 |
| [3](dev8/3.json) | 13.530 | 17.438 | 22.4% | 5/5 |

Measured on December 14, 2026 with Node 22.23.2 on Ubuntu 24.04 under WSL2, Intel Core Ultra 7 258V, logical CPU 2. Hayasa 0.2.0-dev.8, Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 with JavaScript RegExp or Oniguruma WASM. See the [dev.7 report](dev7.md) for historical results. Use the paired measurements below for release comparisons.

## Startup and short sessions

| Workload (ms) | Hayasa 0.2.0-dev.7 | Hayasa 0.2.0-dev.8 | Prism 1.30.0 |
| --- | ---: | ---: | ---: |
| Setup only | 26.034 | 22.538 | 20.608 |
| Setup + first source file | 38.053 | 33.110 | 38.633 |
| Setup + all nine files once | 66.836 | 65.872 | 75.372 |
| Setup + first short JS | 28.150 | 24.541 | 29.057 |
| Setup + all 16 inputs once | 158.316 | 141.222 | 109.961 |
| Warm 16-input pass | 10.840 | 10.094 | 16.549 |
| Warm large CSS | 0.715 | 0.678 | 0.796 |

The [short-session test](short.mjs) rotates the two local archives and Prism through nine fresh processes each on the same CPU. Each row is a median of per-process times. Setup includes dynamic import, grammar registration and renderer creation. First-pass rows add the render times from the start of the list without reference renders or warm-up. For the main set only, four additional passes precede seven timed repeats. Source recovery is checked after timing. The two Hayasa versions must return identical HTML. [Nine-file samples](dev8/short.json) and [16-input samples](dev8/main.json) include the raw per-file times.

```sh
bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/short.json
MAIN=1 bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/main.json
node benchmarks/compare.mjs /tmp/short.json /tmp/main.json
```

Set PREVIOUS and CANDIDATE to the paths of the two package archives.

## Separate validation set

The [nine validation inputs](holdout.mjs) include two Hayasa source files, single-line JSON, embedded CSS and scripts, Unicode and incomplete TypeScript. These fixtures have been used since dev.6. Five independent processes per engine ran each warm-up configuration.

### [Four warm-up passes](dev8/holdout.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **35.277** | 44.768 | 49.555 | 558.455 | 474.425 | 39.218 |
| All 9 inputs | 9.800 | **2.909** | 7.140 | 11.537 | 30.557 | 11.382 |
| javascript (8659 B) | 1.612 | 1.540 | 3.140 | 5.328 | 15.843 | **1.469** |
| typescript (3696 B) | **0.481** | 0.621 | 1.583 | 2.513 | 8.236 | 0.665 |
| python (456 B) | 0.088 | **0.071** | 0.144 | 0.374 | 0.917 | 0.095 |
| sql (358 B) | 0.064 | **0.043** | 0.094 | 0.220 | 1.081 | 0.083 |
| html (286 B) | 0.137 | **0.092** | 0.291 | 1.494 | 1.502 | 0.156 |
| css (265 B) | 0.073 | **0.035** | 0.104 | 0.343 | 1.135 | 0.095 |
| rust (342 B) | **0.071** | 0.083 | 0.113 | 0.213 | 0.664 | 0.093 |
| json (1820 B) | **0.108** | 0.217 | 0.864 | 0.311 | 0.393 | 0.223 |
| typescript (49 B) | 0.023 | **0.022** | 0.062 | 0.148 | 0.198 | 0.036 |

Prism led here. Hayasa's individual passes ranged from about 2 to 30 ms with spikes on different files. Medians for individual files do not add up to the median for a full pass.

### [Forty warm-up passes](dev8/steady.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **35.155** | 43.773 | 46.802 | 536.315 | 453.383 | 38.726 |
| All 9 inputs | **1.748** | 2.782 | 6.802 | 10.131 | 29.794 | 2.479 |
| javascript (8659 B) | **0.896** | 1.505 | 2.762 | 5.299 | 15.127 | 1.145 |
| typescript (3696 B) | **0.364** | 0.657 | 1.672 | 2.404 | 8.315 | 0.524 |
| python (456 B) | **0.052** | 0.076 | 0.144 | 0.356 | 0.862 | 0.077 |
| sql (358 B) | **0.043** | 0.044 | 0.087 | 0.215 | 1.065 | 0.064 |
| html (286 B) | **0.075** | 0.100 | 0.281 | 0.479 | 0.785 | 0.098 |
| css (265 B) | 0.041 | **0.038** | 0.100 | 0.301 | 1.159 | 0.055 |
| rust (342 B) | **0.051** | 0.087 | 0.119 | 0.210 | 0.673 | 0.072 |
| json (1820 B) | **0.094** | 0.207 | 0.801 | 0.298 | 0.370 | 0.197 |
| typescript (49 B) | **0.016** | 0.022 | 0.061 | 0.139 | 0.172 | 0.025 |

Hayasa led on the combined set after longer warm-up. Prism retained a small lead on CSS. This sustained result does not predict a short session.

## Chrome on Windows

The [browser runner](browser.mjs) rotates four minified builds across 12 fresh pages per engine and corpus. Setup measures inline script execution with local code already available. The first pass starts with JavaScript. Each page runs four more warm-up passes and seven timed repeats. The table reports the median across pages using each page's median for the warm row. Timings include UTF-8 encoding and exclude network transfer, DOM layout and painting. The test parses the output outside the timer, checks source recovery and requires identical HTML across Hayasa builds.

| Chrome (ms) | @warenek/hayasa@0.2.0-dev.7 | @warenek/hayasa@0.2.0-dev.8 | @warenek/hayasa@0.2.0-dev.8 (8 languages) | prismjs@1.30.0 |
| --- | ---: | ---: | ---: | ---: |
| 16 inputs · setup + first JS | 15.60 | 15.55 | 12.25 | 7.25 |
| 16 inputs · setup + first pass | 49.70 | 45.80 | 43.15 | 47.85 |
| 16 inputs · warm pass | 12.90 | 12.45 | 12.15 | 19.95 |
| 9 inputs · setup + first JS | 23.90 | 21.80 | 19.25 | 12.90 |
| 9 inputs · setup + first pass | 32.45 | 32.35 | 28.65 | 23.65 |
| 9 inputs · warm pass | 3.90 | 3.50 | 3.45 | 4.45 |

[Chrome 158.0.8127.108 measurements](dev8/browser.json) include gzip sizes of each test bundle. The eight-language Hayasa bundle used 47,594 bytes, down from 76,188 for the full catalog. Prism used 11,736 bytes without theme CSS. Prism won both first snippets and the initial nine-file batch. Hayasa won both warm workloads and the initial 16-input batch.

## Changes since dev.7

- Expose a dedicated HTML renderer for each language entry.
- Scan consecutive words, punctuation, spaces and line endings with a sticky expression. The regular scanner handles comments, templates, JSX and custom grammar hooks. The last token stays pending for context-sensitive lookahead.
- Forward plain lexer tokens directly to the consumer. Preserve the last significant token across whitespace for member access.
- Share equivalent opening tags within the fixed theme palette. The renderer retains no source or complete rendered output.
- Package the embedded grammars once and use static property reads to reduce ESM initialization. Size Limit still checks the existing budgets.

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
