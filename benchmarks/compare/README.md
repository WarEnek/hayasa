# Highlighting eight real files in Node

## Current release comparison

[Reviewed table](../../README.md#javascript-syntax-highlighter-benchmarks) · [Raw samples](site.json) · [Published site](https://hayasa.warenek.com/comparisons)

Run `pnpm benchmark:release` at the repository root after changing the version. This resolves the latest npm tags for all comparison dependencies, pins them separately from Hayasa and runs both local eight-language renderers against 12 other configurations. The published npm version runs as a control in the same rotation. Each version is ranked against the same 12 opponents. The control is excluded from the public table. A local build may share the npm version while its bytes differ. The snapshot identifies the two candidate modules by SHA-256.

Warm 8 repeats identical sources after four warmups. Hayasa's /eight entry weakly holds the last source and merged paint ranges per language up to 32,768 UTF-16 units. Collection can evict them between jobs. HTML is rebuilt and escaped on every pass. End measures changed input after the heap measurement. Each of four warmups and nine timed passes adds one more trailing space to every file. This favors prefix reuse in CSS, HTML, JSON, Python, Rust and SQL. Start and Middle also exercise reuse of unchanged suffixes. Each metric uses the median of seven process medians.

Heap is the increase in V8 heapUsed after GC, not peak memory. It excludes external allocations, including the backing buffers for Hayasa's Uint32Array ranges. The retained buffer payload is four bytes per merged span or line break, never more than four bytes per UTF-16 code unit.

To repeat the midpoint measurement on its own, run `node middle.mjs` from this directory after installing the comparison dependencies and building Hayasa. It compares all 14 configurations and the published npm control on the same hash-checked sources. Each revision replaces a UTF-16 unit at the midpoint of each file. Run `node middle.mjs --start` for the same comparison at the first unit. Each position runs in separate processes with four edit warmups and nine timed passes. The release table includes the median times in ms. The position reports also show memory in bytes, including the sum of heapUsed and arrayBuffers. Pass an optional corpus JSON path for offline use.

Review the generated README, site.json and lockfile. A clean build plus `pnpm benchmark:check` validates those files offline. Release staging also checks npm tags, reruns in a separate read-only job against the packaged module, and archives independent results. A worse rank or at least 5% higher median cost raises a warning. A single crossover between close medians can be noise. Pages measures browser bundles separately for six engines plus the optional Hayasa Compact profile.

The browser chart counts gzip bytes of minified standalone ESM adapters for the same eight languages, including embedded dependencies and adapter code. External CSS is excluded. Speed Highlight uses `tokenizeWith` and named grammars. Sugar High uses `parse` and `render` with individual language modules. The build checks both against their standard HTML output on sample inputs. Language coverage and highlighting detail vary between engines. Compact trades context-aware highlighting for size. The Node and browser tables show both Hayasa profiles.

[Catalog counts](catalogs.mjs) use the installed versions from the benchmark lockfile. Each public language or format ID counts once. Hayasa and Sugar High expose canonical IDs, Shiki exposes bundled language metadata and Highlight.js lists registered languages. Speed Highlight exposes named grammars including JSDoc, Regex, TODO and plain text. Prism component IDs count only if loading all components registers a nonempty grammar under that ID. This excludes extensions that only modify other grammars. Aliases do not add entries. The two Hayasa profiles each load eight languages and share one package catalog.

For an offline update with installed comparison dependencies and a built package, run `node run.mjs site <corpus.json>` and then `node release.mjs write` here. The second command records browser sizes and catalog counts in site.json and refreshes the root README. Pages checks those values against independently rebuilt adapters.

[First-character edits](start.json) · [Midpoint edits](middle.json) · [Runner](middle.mjs). The npm control and local build can share the same version number. Compare the renderer fingerprints, not just the labels.

## Full-catalog startup

The ranking above loads the eight-language adapters. To measure the complete
catalog, pass the same eight-file corpus JSON and the built directories to
the separate runner. From the repository root, run

~~~sh
node benchmarks/compare/full.mjs artifacts/ranking/inputs.json path/to/baseline/dist dist
~~~

An optional second baseline directory can go immediately before the final
candidate. Keep the input file order identical across runs. The runner
checks the corpus hashes, starts a fresh Node process with the compile cache
disabled for each build, and balances all startup orders over 24 trials.
It checks the first render's HTML against each baseline. The JSON report
includes import time, total time through the first eight files, rendering
time alone, and throughput timings after short and extended warm-up.
Changes are medians of paired percentages. A negative value means less time.

## Historical 0.2.2 comparison

The following tables preserve the historical environment. Use the release commit and its dependency lockfile for historical reproduction.

[Raw measurements](results.json) · [Input hashes](../dev12/manifest.json) · [Adapters](engines.mjs) · [Reproduce](#reproduce)

Hayasa reached the first highlighted block in **7.24 ms**. Speed Highlight used the least JS heap. The warm ranking varied across runs.

## Results

All times are in **milliseconds**. Heap is in **MiB**. Lower is better in each column. Bold marks the smallest median.

<!-- table -->
| Renderer | Version | First JS | First 8 | Warm 8 | Heap |
| :-- | :-- | --: | --: | --: | --: |
| Hayasa | 0.2.2 | **7.24** | **20.21** | **2.63** | 1.08 |
| Speed Highlight | 2.2.3 | 9.37 | 22.60 | 2.81 | **0.83** |
| Prism | 1.30.0 | 16.31 | 38.48 | 4.12 | 1.63 |
| Sugar High | 2.8.0 | 23.44 | 34.93 | 3.19 | 1.85 |
| Highlight.js | 11.13.0 | 31.79 | 87.26 | 7.67 | 3.34 |
| Refractor | 5.0.0 | 55.57 | 84.36 | 9.58 | 2.70 |
| React HLJS | 16.1.2 | 63.63 | 122.88 | 16.14 | 4.76 |
| Lezer | 1.2.5 | 70.82 | 95.78 | 10.52 | 6.03 |
| React Prism | 16.1.2 | 81.13 | 128.67 | 17.32 | 4.37 |
| Lowlight | 3.3.0 | 146.34 | 208.09 | 14.25 | 7.04 |
| Shiki JS | 4.6.1 | 204.54 | 523.57 | 16.81 | 14.84 |
| Shiki WASM | 4.6.1 | 241.91 | 542.67 | 60.07 | 10.34 |
| Starry Night | 3.12.0 | 591.36 | 856.07 | 56.10 | 53.80 |
<!-- end -->

**First JS** includes loading the renderer, registering grammars and returning the first highlighted JavaScript file. **First 8** includes that same startup and all eight files. **Warm 8** measures a complete pass after four warmups. **Heap** is the increase in V8 heap usage after forced GC, with the renderer and first HTML outputs still live. It excludes external memory such as WebAssembly allocations and does not measure peak process memory.

## Repeat measurements

The same eight files, with 15 fresh Node processes or 11 isolated Chrome contexts per renderer. **Warm** uses the original nine passes after four warmups. **Sustained** adds seven batches of ten passes and reports the median time per pass. Heap below was measured after these extra passes with the first HTML outputs still live.

| Node 26.3.0 | Warm | Sustained | Heap |
| :-- | --: | --: | --: |
| Hayasa 0.2.1 | 3.762 ms | 3.105 ms | 1.098 MiB |
| Hayasa 0.2.2 | 2.846 ms | 2.504 ms | 0.976 MiB |
| Speed Highlight | **2.619 ms** | 2.711 ms | **0.823 MiB** |
| Sugar High | 2.931 ms | **2.470 ms** | 1.793 MiB |

| Chrome 158 | Warm | Sustained | Heap |
| :-- | --: | --: | --: |
| Hayasa 0.2.1 | 3.000 ms | 2.570 ms | 1.038 MiB |
| Hayasa 0.2.2 | 2.500 ms | 2.190 ms | **0.755 MiB** |
| Speed Highlight | 2.600 ms | 2.850 ms | 0.848 MiB |
| Sugar High | **2.400 ms** | **2.180 ms** | 1.014 MiB |

Chrome loaded split ES modules and measured retained JS heap through the DevTools protocol after GC. It consumed string lengths. Node measured UTF-8 byte lengths. Compare engines within each environment. A 0.01 ms difference is too small to call a reliable lead.

[Node samples](node-repeat.json) · [Chrome samples](chrome-repeat.json)

The performance runs used the local candidate before the version bump. Its eight-language module matches 0.2.2 byte for byte (SHA-256 `bab27a71f3a1fbf6e5c1f5ebfdc24441b283f778c84561c7d952fd97451bfe5e`). The main table identifies that build by release version. In the follow-up data, Candidate and candidate refer to 0.2.2. Hayasa and baseline refer to the npm release 0.2.1.

## What went into the test?

- Windows x64, Intel Core Ultra 7 258V, Node v26.3.0, December 15, 2026. Each of the 13 configurations ran in seven fresh processes, one at a time, with rotated and reversed order. The clock starts inside Node before dynamic imports. Process launch and downloading sources are excluded.
- The inputs are 36,539 UTF-8 bytes in total, in this order, starting with JavaScript, TypeScript, Python, SQL, HTML, CSS, Rust and JSON. The CSS file alone accounts for 15,630 bytes. A different file mix can change the ranking. The runner fetches fixed GitHub Linguist revisions and checks SHA-256 before timing.
- Each warm value is the median of seven process medians, each based on nine timed passes. Each pass renders the same inputs again and measures the UTF-8 length of the resulting HTML. No application result cache is used. Internal engine state and JIT compilation persist within a process. Hayasa uses the eight-language entry without the Node HTML cache.
- Outside the timed region, parse5 decodes each first-pass result. The check requires exact source text and at least two distinct style or class values on spans. Warnings on stderr fail the run. This detects many plain-text fallbacks but does not establish token or color parity.
- Times include the work required to return HTML. DOM layout, CSS loading, browser paint and streaming are separate workloads. The configurations share the same requested languages, while built-in grammars, embedded language support and HTML verbosity vary.

## Which libraries are included?

| Path to HTML | Configurations |
| :-- | :-- |
| Direct highlighters | Hayasa eight, Prism, Highlight.js core, Sugar High, Speed Highlight |
| Shiki with GitHub Dark | JavaScript regex engine and Oniguruma WASM |
| Syntax tree plus HTML serializer | Starry Night, Lowlight and Refractor with hast-util-to-html |
| Incremental parser used on whole files | Lezer with classHighlighter, CodeMirror StandardSQL and an escaping span writer |
| React server rendering | React Syntax Highlighter Light and PrismLight with their own grammars and React 19 renderToStaticMarkup |

React HLJS uses the Highlight.js adapter and React Prism uses Refractor. Those rows include component rendering. Lowlight and Refractor also build trees, so these are end-to-end paths with different outputs. The [lockfile](package-lock.json) records transitive versions. The table lists the main package for each row, including @lezer/highlight for Lezer.

## Reproduce

Use Node 26.3.0 and run these commands from the repository root. The comparison has its own package directory and does not add dependencies to Hayasa.

~~~sh
cd benchmarks/compare
npm ci --ignore-scripts
node run.mjs check
node run.mjs run
node report.mjs
~~~

The check command runs a single pass. The run command replaces results.json. The report command regenerates the main table. For an offline run after dependency installation, pass a JSON file mapping language IDs to the pinned source strings as the second argument after check or run. The same hash checks apply.

[Four bundle configurations against Prism](../dev15/README.md) · [Streaming in Chrome](../streaming/README.md) · [Earlier full-catalog tests](../dev14/results.md)
