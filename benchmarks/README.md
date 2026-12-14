# HTML highlighting benchmark

Hayasa rendered the 16-input corpus in **17.84 ms** after warm-up. That was **3.1× as fast as Shiki JS** and **11.2× as fast as Shiki WASM** on this workload. Prism had the lowest overall median. Hayasa led on the larger TypeScript, Python, HTML and Rust inputs. The HTML and Rust margins were under 4% against the nearest competitor.

| Workload (ms) | Hayasa | Prism | Highlight.js | Shiki JS | Shiki WASM |
| --- | ---: | ---: | ---: | ---: | ---: |
| First JS including setup | 34.310 | **29.808** | 37.466 | 396.445 | 299.683 |
| All 8 short snippets | 0.470 | **0.425** | 0.765 | 1.649 | 4.135 |
| All 8 larger files | 16.915 | **15.884** | 23.604 | 53.266 | 195.561 |
| All 16 inputs | 17.842 | **16.310** | 24.394 | 55.043 | 199.578 |
| javascript (14060 B) | 2.713 | **2.426** | 4.871 | 14.477 | 32.716 |
| typescript (12378 B) | **2.545** | 4.046 | 4.587 | 8.056 | 23.125 |
| python (14636 B) | **1.006** | 1.949 | 2.313 | 7.049 | 47.665 |
| sql (14197 B) | 1.752 | **1.108** | 1.755 | 4.861 | 36.141 |
| html (13347 B) | **1.812** | 1.874 | 2.934 | 8.677 | 10.037 |
| css (10467 B) | 1.767 | **0.801** | 2.010 | 3.454 | 24.333 |
| rust (10220 B) | **1.383** | 1.780 | 1.417 | 3.019 | 16.010 |
| json (9776 B) | 1.234 | **1.185** | 3.426 | 2.322 | 3.335 |

Measured on December 14, 2026 with Node 22.23.2 on Ubuntu 24.04 under WSL2, Intel Core Ultra 7 258V, logical CPU 2. Hayasa 0.2.0-dev.5 from commit `91c56bb`, Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 with JavaScript RegExp or Oniguruma WASM.

The five warm corpus medians ranged from 14.9 to 22.8 ms for Hayasa and 15.9 to 17.1 ms for Prism. The ranges overlap. These synthetic samples represent repeated code patterns across eight languages. Results can vary with input, processor and runtime.

See the [open performance task](prism-target.md) for the gap to Prism, profiling priorities and acceptance criteria.

## How to reproduce

Build the archive from the repository root using Node 26 and the pinned pnpm version.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run check:pack
```

For the comparison, switch to Node 22.23.2 on x86-64 Linux with npm, bubblewrap, taskset and user namespaces enabled. Choose an allowed logical CPU with `CPU` if CPU 2 is unavailable.

```sh
bash benchmarks/linux.sh > /tmp/hayasa-results.json
node benchmarks/table.mjs /tmp/hayasa-results.json
```

The script installs locked comparison dependencies with lifecycle scripts disabled in a temporary directory. It unpacks the local Hayasa archive separately. The measured processes run sequentially inside a read-only Bubblewrap sandbox without external networking. All use the same CPU affinity. The OS file cache can remain warm between processes.

## What the timer includes

- The first JS row includes the library import, language and theme setup and one small JavaScript render in a fresh process. Node startup and dependency installation are excluded. Hayasa uses its full entry. Prism loads its defaults and the missing grammars. Highlight.js uses core and eight grammars, including XML for HTML. Both Shiki engines use core with the eight languages and GitHub Dark.
- Each process renders the [same inputs](corpus.mjs) once for reference, warms up for four passes and records seven more. The large inputs use 64 variations of the short snippets. Each engine runs in five separate processes, rotating the order so each goes first once.
- Each timed render includes highlighting, HTML generation and measuring UTF-8 output bytes. Hayasa uses a [small adapter](worker.mjs) that escapes text and emits inline styles from packet ranges. Shiki emits its own inline styles. Prism and Highlight.js emit classes. CSS application, DOM layout, worker messaging and incremental updates are outside this benchmark.
- Rows report the median of the five process medians. For each multi-file row, sum the measured times within each pass before taking medians. Each language row uses the larger input. Bold marks the lowest median. Small gaps can change across runs.
- Every process checks that its HTML stays identical across passes. Outside the timer, parse5 verifies the presence of spans and exact source text after HTML decoding. This does not establish equivalent syntax accuracy. An initial trial detected inconsistent first-render markup with Shiki JS. Both Shiki variants use a 10-second per-line tokenization limit for the recorded run. No results from the incomplete trial are included.

[Raw samples, engine versions, output sizes and SHA-256 input hashes](results.json) · [Table generator](table.mjs)
