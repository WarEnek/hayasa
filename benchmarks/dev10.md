# HTML highlighting benchmark

Hayasa 0.2.0-dev.10 vs Prism 1.30.0, December 14, 2026. See the [dev.9 report](dev9.md) for earlier measurements. The same-run comparison below is the best way to compare releases. The host load varied, and local checks overlapped some trials. Small gaps can reverse.

## Startup and short sessions

| Workload (ms) | Hayasa 0.2.0-dev.9 | Hayasa 0.2.0-dev.10 | Prism 1.30.0 |
| --- | ---: | ---: | ---: |
| Setup only | 74.050 | 51.950 | 70.461 |
| Setup + first source file | 104.103 | 80.116 | 116.260 |
| Setup + all nine files once | 192.473 | 156.904 | 229.246 |
| Setup + first short JS | 76.805 | 62.028 | 95.840 |
| Setup + all 16 inputs once | 422.401 | 389.051 | 326.066 |
| Warm 16-input pass | 30.411 | 4.534 | 45.463 |
| Warm large CSS | 1.529 | 0.239 | 1.666 |

The first pass over all 16 inputs improved by 7.9% from dev.9 but remained 19.3% slower than Prism. The first pass over nine files took 31.7% less time than Prism. Node 22.23.2 ran on Ubuntu 24.04 under WSL2 on a single logical CPU (Intel Core Ultra 7 258V, CPU 2).

The [short-session test](short.mjs) rotates the two local archives and Prism through nine fresh processes each on the same CPU. Each row is a median of per-process times. Setup includes dynamic import, grammar registration and renderer creation. First-pass rows add the render times from the start of the list without reference renders or warm-up. For the main set only, four additional passes precede seven timed repeats. Source recovery is checked after timing. The two Hayasa versions must return identical HTML. [Nine-file samples](dev10/short.json) and [16-input samples](dev10/main.json) include the raw per-file times.

```sh
bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/short.json
MAIN=1 bash benchmarks/short.sh "$PREVIOUS" "$CANDIDATE" > /tmp/main.json
node benchmarks/compare.mjs /tmp/short.json /tmp/main.json
```

Set PREVIOUS and CANDIDATE to the paths of the two package archives.

## Rendering the same text again

The Node HTML entry retains numeric style ranges keyed by a SHA-256 digest of UTF-16LE input plus language and theme. Repeated passes reuse those ranges while escaping and serializing the supplied text again. Input strings and HTML are never cached. These results measure reuse, not fresh lexer throughput. Prism uses its standard renderer without any added cache. The packet control independently scans the source and is checked against the HTML renderer. Chrome uses the uncached browser path.

### [Four warm-up passes](dev10/holdout.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **76.817** | 98.828 | 108.781 | 1344.260 | 1133.532 | 93.869 |
| All 9 inputs | **0.651** | 6.537 | 16.810 | 28.999 | 79.742 | 28.966 |
| javascript (8659 B) | **0.227** | 3.388 | 6.758 | 14.964 | 41.612 | 16.262 |
| typescript (3696 B) | **0.131** | 1.481 | 3.890 | 5.974 | 21.318 | 1.876 |
| python (456 B) | **0.019** | 0.170 | 0.346 | 0.748 | 1.957 | 0.240 |
| sql (358 B) | **0.019** | 0.098 | 0.199 | 0.447 | 2.540 | 0.184 |
| html (286 B) | **0.022** | 0.225 | 0.757 | 2.850 | 4.349 | 0.354 |
| css (265 B) | **0.014** | 0.078 | 0.249 | 0.638 | 2.763 | 0.228 |
| rust (342 B) | **0.018** | 0.174 | 0.252 | 0.430 | 1.638 | 0.183 |
| json (1820 B) | **0.059** | 0.438 | 1.812 | 0.645 | 1.113 | 0.459 |
| typescript (49 B) | 0.076 | **0.053** | 0.142 | 0.320 | 0.462 | 0.111 |

### [Forty warm-up passes](dev10/steady.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **86.662** | 103.691 | 124.970 | 1410.622 | 1207.904 | 94.700 |
| All 9 inputs | **0.777** | 6.574 | 16.198 | 27.053 | 79.109 | 5.878 |
| javascript (8659 B) | **0.303** | 3.349 | 8.046 | 14.401 | 41.662 | 3.081 |
| typescript (3696 B) | **0.133** | 1.462 | 3.713 | 6.396 | 22.617 | 1.255 |
| python (456 B) | **0.021** | 0.172 | 0.317 | 0.802 | 2.039 | 0.174 |
| sql (358 B) | **0.020** | 0.102 | 0.195 | 0.475 | 2.591 | 0.153 |
| html (286 B) | **0.023** | 0.238 | 0.653 | 1.036 | 1.787 | 0.227 |
| css (265 B) | **0.015** | 0.083 | 0.266 | 0.690 | 2.574 | 0.129 |
| rust (342 B) | **0.020** | 0.190 | 0.262 | 0.517 | 1.624 | 0.152 |
| json (1820 B) | **0.062** | 0.464 | 1.872 | 0.712 | 0.919 | 0.436 |
| typescript (49 B) | 0.079 | **0.057** | 0.135 | 0.324 | 0.411 | 0.067 |

### [16 inputs after four warm-up passes](dev10/1.json)

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM | Packet control |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | **45.044** | 66.110 | 111.560 | 937.437 | 699.461 | 61.775 |
| All 8 short snippets | **0.098** | 0.857 | 1.826 | 4.021 | 9.289 | 0.975 |
| All 8 larger files | **3.757** | 36.104 | 56.018 | 133.121 | 506.916 | 35.460 |
| All 16 inputs | **3.881** | 36.904 | 58.807 | 137.729 | 516.079 | 39.622 |
| javascript (14060 B) | **0.693** | 6.435 | 11.948 | 36.255 | 83.398 | 5.415 |
| typescript (12378 B) | **0.491** | 8.382 | 10.916 | 17.746 | 57.683 | 5.318 |
| python (14636 B) | **0.218** | 3.921 | 5.403 | 18.363 | 132.313 | 2.027 |
| sql (14197 B) | **0.349** | 2.425 | 4.550 | 9.900 | 92.874 | 2.815 |
| html (13347 B) | **0.596** | 4.394 | 7.678 | 23.496 | 24.324 | 2.886 |
| css (10467 B) | **0.230** | 1.596 | 4.616 | 9.105 | 63.641 | 2.248 |
| rust (10220 B) | **0.259** | 3.946 | 3.782 | 7.324 | 39.464 | 3.030 |
| json (9776 B) | **0.424** | 2.414 | 8.089 | 5.673 | 8.130 | 2.368 |

## Chrome on Windows

The [browser runner](browser.mjs) rotates four minified builds across 12 fresh pages per engine and corpus. Setup measures inline script execution with local code already available. The first pass starts with JavaScript. Each page runs four more warm-up passes and seven timed repeats. The table reports the median across pages using each page's median for the warm row. Timings include UTF-8 encoding and exclude network transfer, DOM layout and painting. The test parses the output outside the timer, checks source recovery and requires identical HTML across Hayasa builds.

| Chrome (ms) | @warenek/hayasa@0.2.0-dev.9 | @warenek/hayasa@0.2.0-dev.10 | @warenek/hayasa@0.2.0-dev.10 (8 languages) | prismjs@1.30.0 |
| --- | ---: | ---: | ---: | ---: |
| 16 inputs · setup + first JS | 41.30 | 41.40 | 12.40 | 18.80 |
| 16 inputs · setup + first pass | 130.55 | 128.15 | 103.40 | 118.40 |
| 16 inputs · warm pass | 28.20 | 27.50 | 27.35 | 46.75 |
| 9 inputs · setup + first JS | 51.90 | 52.35 | 25.15 | 29.95 |
| 9 inputs · setup + first pass | 75.70 | 76.55 | 49.00 | 56.65 |
| 9 inputs · warm pass | 8.95 | 9.25 | 9.40 | 9.70 |

[Chrome measurements](dev10/browser.json) include 14,060 gzip bytes for the eager eight-language bundle, down from 14,226 for dev.9. Prism used 11,736 bytes without theme CSS. The full Hayasa catalog used 76,173 bytes. The [split example](../examples/on-demand.mjs) uses 10,179 bytes initially for JavaScript and TypeScript and 14,840 bytes for all eight languages. Timings use eager imports. Run `node scripts/check-split.mjs` to check all three budgets.

## Browser reproduction

Use the dev.9 and dev.10 archives in that order. Use Chrome and three independent local installation prefixes. Install each Hayasa archive in its own prefix. In the tools prefix install Prism 1.30.0 and playwright-core 1.66.0. The repository's development dependencies supply esbuild. The script uses local bundles and fresh browser contexts.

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

Run `node benchmarks/table.mjs benchmarks/dev10/1.json` for the single recorded main suite. The [scorer](score.mjs) checks the original input hashes, Prism version, process counts and warm timing targets. Timing is an explicit local check, outside the normal CI suite.

## Measurement details

- The [Linux runner](linux.sh) installs pinned dependencies in a temporary directory with install scripts disabled and extracts the local package. Measured processes run sequentially with one logical CPU, read-only files and no external network. The OS file cache may remain warm.
- A fresh process imports the library, sets up the languages and renders the short JS input. This first row excludes Node process creation. Hayasa exposes the full catalog and defers unused grammars. Prism loads defaults plus missing grammars. Highlight.js uses core with eight grammars and XML for HTML. Shiki uses core with eight languages and GitHub Dark. Both variants allow 10 seconds per line to avoid truncated highlighting.
- The [same inputs](corpus.mjs) run once for reference, four times for warm-up and seven times for measurement. The large inputs contain 64 variations of each short example. Each of five libraries or configurations runs in five fresh processes per suite, rotating the order across rounds. The packet control runs last in each round.
- Measure highlighting, HTML serialization and UTF-8 byte length. Hayasa and Shiki emit inline styles. Prism and Highlight.js emit classes. DOM layout, CSS application, worker messaging and incremental updates are excluded. The [worker](worker.mjs) checks deterministic output, exact decoded source and the presence of spans. This does not establish equal highlighting accuracy across libraries.
- Sum times within each pass before taking the median of seven passes per process. The main table reports the median across five process medians per engine. Individual language rows use the larger examples. Bold marks the lowest observed median. Small differences can reverse on other systems.
