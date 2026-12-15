# Highlighting eight real files in Node

**[Chart](timings.svg)** · [Raw measurements](results.json) · [Input hashes](../dev12/manifest.json) · [Adapters](engines.mjs) · [Reproduce](#reproduce)

The quickest first JavaScript render came from **Hayasa**. **Speed Highlight** led the warm pass and retained the least JavaScript heap. Hayasa and Prism traded places on individual warm runs.

![Cold and warm timings, sorted by first JavaScript render](timings.svg)

## Results

All times are in **milliseconds**. Heap is in **MiB**. Lower is better in each column. Bold marks the smallest median.

<!-- table -->
| Renderer | Version | First JS | First 8 | Warm 8 | Heap |
| :-- | :-- | --: | --: | --: | --: |
| Hayasa | 0.2.1 | **5.76** | **19.63** | 3.53 | 1.11 |
| Speed Highlight | 2.2.3 | 9.27 | 20.97 | **2.57** | **0.83** |
| Prism | 1.30.0 | 15.20 | 33.61 | 3.66 | 1.63 |
| Sugar High | 2.8.0 | 20.41 | 30.89 | 2.79 | 1.84 |
| Highlight.js | 11.13.0 | 26.34 | 77.74 | 7.31 | 3.34 |
| Refractor | 5.0.0 | 50.34 | 79.06 | 8.96 | 2.70 |
| React HLJS | 16.1.2 | 53.67 | 105.00 | 14.52 | 4.75 |
| Lezer | 1.2.5 | 56.21 | 81.13 | 9.51 | 6.03 |
| React Prism | 16.1.2 | 77.21 | 113.83 | 15.01 | 4.37 |
| Lowlight | 3.3.0 | 130.00 | 189.46 | 12.53 | 7.03 |
| Shiki JS | 4.6.1 | 180.17 | 464.63 | 15.44 | 14.85 |
| Shiki WASM | 4.6.1 | 228.11 | 498.75 | 53.14 | 10.30 |
| Starry Night | 3.12.0 | 515.69 | 744.83 | 50.26 | 53.80 |
<!-- end -->

**First JS** includes loading the renderer, registering grammars and returning the first highlighted JavaScript file. **First 8** includes that same startup and all eight files. **Warm 8** measures a complete pass after four warmups. **Heap** is the increase in V8 heap usage after forced GC, with the renderer and first HTML outputs still live. It excludes external memory such as WebAssembly allocations and does not measure peak process memory.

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

The check command runs a single pass. The run command replaces results.json. The report command regenerates the table and SVG. For an offline run after dependency installation, pass a JSON file mapping language IDs to the pinned source strings as the second argument after check or run. The same hash checks apply.

[Four bundle configurations against Prism](../dev15/README.md) · [Streaming in Chrome](../streaming/README.md) · [Earlier full-catalog tests](../dev14/results.md)
