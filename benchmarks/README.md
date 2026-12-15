# HTML highlighting benchmark

**[Compare 13 HTML renderers and configurations](compare/README.md)** · [Chrome and Node](compare/README.md#repeat-measurements) · [Raw measurements](compare/results.json)

See the [four dev.15 configurations](dev15/README.md), the [dev.14 uncached benchmark](dev14/README.md) and [results for 235 languages](dev14/results.md). The [dev.13 report](dev13/README.md) covers the preceding release.

## Previous eight-language benchmark

Hayasa 0.2.0-dev.11 and Prism 1.30.0, December 14, 2026. The [dev.10 report](dev10.md) records the previous version. Compare the releases within the same run. Host load varied, and some local checks overlapped the Node trials. Small timing differences can reverse.

## Startup and short sessions

| Workload (ms) | Hayasa 0.2.0-dev.10 | Hayasa 0.2.0-dev.11 | Prism 1.30.0 |
| --- | ---: | ---: | ---: |
| Setup only | 16.719 | 16.944 | 23.704 |
| Setup + first source file | 27.694 | 28.673 | 43.586 |
| Setup + all nine files once | 62.853 | 62.505 | 79.876 |
| Setup + first short JS | 19.355 | 20.122 | 31.442 |
| Setup + all 16 inputs once | 129.870 | 48.363 | 119.015 |
| Warm 16-input pass | 2.023 | 1.902 | 16.770 |
| Warm large CSS | 0.110 | 0.118 | 0.855 |

The 16-input set includes eight generated files with 64 variations per example. The new Node renderer can reuse style offsets for independent repeated paragraphs when only equal-width decimal values differ. It validates boundaries, falls back on uncertain syntax and always escapes the current source. This makes generated code particularly favorable. The [nine-file set](holdout.mjs) includes actual source files and incomplete TypeScript. Both suites used Node 22.23.2 on Ubuntu 24.04 under WSL2 on a single logical CPU (Intel Core Ultra 7 258V, CPU 2).

The [short-session test](short.mjs) rotates the two local archives and Prism through nine fresh processes each on the same CPU. Each row is a median of per-process times. Setup includes dynamic import, grammar registration and renderer creation. First-pass rows add the render times from the start of the list without reference renders or warm-up. For the main set only, four additional passes precede seven timed repeats. Source recovery is checked after timing. The two Hayasa versions must return identical HTML. [Nine-file samples](dev11/short.json) and [16-input samples](dev11/main.json) include the raw per-file times.

```sh
bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/short.json
MAIN=1 bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/main.json
node benchmarks/compare.mjs /tmp/short.json /tmp/main.json
```

Set PREVIOUS and CANDIDATE to the paths of the two package archives.

## Rendering the same text again

The Node HTML entry retains numeric style ranges keyed by a SHA-256 digest of UTF-16LE input plus language and theme. Repeated passes reuse those ranges while escaping and serializing the supplied text again. Input strings and HTML are never cached. These results measure reuse, not fresh lexer throughput. Prism uses its standard renderer without any added cache. The packet control independently scans the source and is checked against the HTML renderer. Chrome uses the uncached browser path.

### [Four warm-up passes](dev11/holdout.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **30.323** | 44.444 | 44.918 | 517.147 | 483.415 | 36.366 |
| All 9 inputs | **0.279** | 2.796 | 6.215 | 11.345 | 30.205 | 10.623 |
| javascript (8659 B) | **0.112** | 1.450 | 2.794 | 5.375 | 15.793 | 1.999 |
| typescript (3696 B) | **0.058** | 0.607 | 1.462 | 2.285 | 8.277 | 0.724 |
| python (456 B) | **0.008** | 0.070 | 0.137 | 0.373 | 0.884 | 0.102 |
| sql (358 B) | **0.010** | 0.043 | 0.091 | 0.210 | 1.090 | 0.085 |
| html (286 B) | **0.011** | 0.092 | 0.272 | 0.936 | 1.366 | 0.154 |
| css (265 B) | **0.007** | 0.035 | 0.099 | 0.323 | 1.182 | 0.088 |
| rust (342 B) | **0.009** | 0.082 | 0.113 | 0.213 | 0.699 | 0.083 |
| json (1820 B) | **0.027** | 0.190 | 0.785 | 0.305 | 0.393 | 0.207 |
| typescript (49 B) | **0.004** | 0.021 | 0.057 | 0.158 | 0.198 | 0.032 |

### [Forty warm-up passes](dev11/steady.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **29.865** | 45.750 | 50.255 | 591.605 | 482.771 | 35.814 |
| All 9 inputs | **0.217** | 2.931 | 6.952 | 10.652 | 28.044 | 2.379 |
| javascript (8659 B) | **0.099** | 1.496 | 3.015 | 5.959 | 14.990 | 1.256 |
| typescript (3696 B) | **0.052** | 0.658 | 1.619 | 2.469 | 8.053 | 0.523 |
| python (456 B) | **0.007** | 0.077 | 0.140 | 0.397 | 0.862 | 0.073 |
| sql (358 B) | **0.008** | 0.047 | 0.099 | 0.241 | 1.031 | 0.063 |
| html (286 B) | **0.009** | 0.100 | 0.306 | 0.530 | 0.771 | 0.101 |
| css (265 B) | **0.006** | 0.038 | 0.109 | 0.331 | 1.122 | 0.055 |
| rust (342 B) | **0.008** | 0.088 | 0.138 | 0.235 | 0.682 | 0.066 |
| json (1820 B) | **0.025** | 0.207 | 0.901 | 0.337 | 0.373 | 0.188 |
| typescript (49 B) | **0.003** | 0.022 | 0.064 | 0.149 | 0.178 | 0.025 |

### 16 inputs after four warm-up passes

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **23.826** | 30.913 | 40.950 | 442.998 | 325.612 | 28.201 |
| All 8 short snippets | **0.066** | 0.440 | 0.824 | 1.771 | 4.328 | 0.458 |
| All 8 larger files | **2.188** | 16.581 | 25.729 | 55.764 | 201.736 | 16.472 |
| All 16 inputs | **2.245** | 17.017 | 26.640 | 57.473 | 206.689 | 17.819 |
| javascript (14060 B) | **0.353** | 2.687 | 5.386 | 15.412 | 33.605 | 2.510 |
| typescript (12378 B) | **0.261** | 4.262 | 4.896 | 8.893 | 23.714 | 2.846 |
| python (14636 B) | **0.123** | 1.927 | 2.463 | 7.579 | 49.722 | 1.114 |
| sql (14197 B) | **0.240** | 1.134 | 1.947 | 4.689 | 37.158 | 1.480 |
| html (13347 B) | **0.300** | 1.944 | 3.212 | 9.161 | 10.647 | 1.506 |
| css (10467 B) | **0.112** | 0.817 | 2.154 | 3.608 | 25.179 | 1.125 |
| rust (10220 B) | **0.146** | 1.831 | 1.475 | 3.233 | 15.876 | 1.510 |
| json (9776 B) | **0.250** | 1.179 | 3.822 | 2.599 | 3.657 | 1.170 |

| Suite | Hayasa (ms) | Prism (ms) | Time saved | Rounds won |
| --- | ---: | ---: | ---: | ---: |
| [1](dev11/1.json) | 2.164 | 17.204 | 87.4% | 5/5 |
| [2](dev11/2.json) | 2.245 | 16.048 | 86.0% | 5/5 |
| [3](dev11/3.json) | 2.301 | 17.017 | 86.5% | 5/5 |

## Chrome on Windows

The [browser runner](browser.mjs) rotates six builds through 12 fresh pages per build and corpus in Chrome 158.0.8127.108. Setup measures local script evaluation. Each page runs one first pass, four warm-ups and seven timed repeats. Warm rows give the median of the per-page medians. UTF-8 encoding is timed. Network transfer, DOM layout and paint are excluded. Outside the timer, the test checks source recovery and compares the rendered HTML across all four Hayasa builds.

| Chrome (ms) | @warenek/hayasa@0.2.0-dev.10 | @warenek/hayasa@0.2.0-dev.11 | @warenek/hayasa@0.2.0-dev.11 (8 languages) | prismjs@1.30.0 | Prism + Terser | @warenek/hayasa@0.2.0-dev.11 (standalone) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 inputs · setup + first JS | 29.95 | 27.30 | 8.60 | 14.50 | 13.55 | 8.90 |
| 16 inputs · setup + first pass | 80.70 | 83.55 | 67.25 | 81.60 | 80.45 | 65.25 |
| 16 inputs · warm pass | 19.35 | 19.40 | 18.95 | 28.95 | 28.90 | 17.80 |
| 9 inputs · setup + first JS | 35.95 | 37.80 | 18.20 | 21.75 | 21.95 | 18.30 |
| 9 inputs · setup + first pass | 53.25 | 53.65 | 35.65 | 43.45 | 43.05 | 35.65 |
| 9 inputs · warm pass | 6.00 | 6.40 | 5.95 | 6.50 | 6.55 | 6.20 |

## Eager browser bundle sizes

| Build | Gzip bytes |
| --- | ---: |
| Hayasa standalone ESM, eight languages | 11,494 |
| Hayasa standalone classic, eight languages | 11,513 |
| Prism with an additional Terser pass | 11,600 |
| Prism using esbuild | 11,736 |
| Hayasa eight individual imports using esbuild | 14,056 |
| Hayasa full catalog | 76,177 |

[Raw browser measurements](dev11/browser.json) include the actual timed classic scripts. The standalone build specializes the lexer, uses numeric token roles, packs both palettes and compresses private record fields. Prism uses its default core plus the required grammars and excludes theme CSS. Prism + Terser applies five additional compression passes to the esbuild output. All compared scripts include all eight languages. No deferred modules or precomputed inputs enter these measurements. The ESM size is measured by the build script. The separate on-demand example initially loads 10,181 bytes for JS and TS and totals 14,841 bytes after all eight load.

## Browser reproduction

Use the dev.10 and dev.11 archives in that order. Use Chrome and three independent local installation prefixes. Install each Hayasa archive in its own prefix. In the tools prefix install Prism 1.30.0 and playwright-core 1.66.0. The repository's development dependencies supply esbuild and Terser. Build the candidate first so the matching standalone script is in artifacts/. The script uses local bundles and fresh browser contexts.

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

Run `node benchmarks/table.mjs` for the aggregate of three main suites. The [scorer](score.mjs) checks the original input hashes, Prism version, process counts and warm timing targets. Timing is an explicit local check, outside the normal CI suite.

## Measurement details

- The [Linux runner](linux.sh) installs pinned dependencies in a temporary directory with install scripts disabled and extracts the local package. Measured processes run sequentially with one logical CPU, read-only files and no external network. The OS file cache may remain warm.
- A fresh process imports the library, sets up the languages and renders the short JS input. This first row excludes Node process creation. Hayasa exposes the full catalog and defers unused grammars. Prism loads defaults plus missing grammars. Highlight.js uses core with eight grammars and XML for HTML. Shiki uses core with eight languages and GitHub Dark. Both variants allow 10 seconds per line to avoid truncated highlighting.
- The [same inputs](corpus.mjs) run once for reference, four times for warm-up and seven times for measurement. The large inputs contain 64 variations of each short example. Each of five libraries or configurations runs in five fresh processes per suite, rotating the order across rounds. The packet control runs last in each round.
- Measure highlighting, HTML serialization and UTF-8 byte length. Hayasa and Shiki emit inline styles. Prism and Highlight.js emit classes. DOM layout, CSS application, worker messaging and incremental updates are excluded. The [worker](worker.mjs) checks deterministic output, exact decoded source and the presence of spans. This does not establish equal highlighting accuracy across libraries.
- Sum times within each pass before taking the median of seven passes per process. The main table reports the median across 15 process medians per engine for the main set and five for each validation set. Individual language rows use the larger examples. Bold marks the lowest observed median. Small differences can reverse on other systems.
