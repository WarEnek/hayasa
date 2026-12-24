# Resuming script lexers on real files

The baseline is the local checkpoint implementation immediately before adding lexer snapshots. Both archives are local builds labelled 0.3.12. Use the SHA-256 hashes to distinguish them.

| Build | SHA-256 |
|---|---|
| Previous | 2a4a91bce1119f3229a6671a89fb863adf4036e24b69ec36140b29b951bdaea4 |
| Resumable | 3262fd9c9144a4d5297a7591e8648c2ef3f89a850ddcc2ec980e6ca1aaa697bd |

## Workload

Windows, Node.js 26.3.0. Each file is normalized to LF, then delivered in 100 equal increments of UTF-16 source length rounded down. Each update receives the entire current prefix. A fresh highlighter is created for each session. Measurements use four warmup rounds and 15 measured rounds in alternating order. The full-file test runs separately in batches of 30. Values are medians in milliseconds. These are local Node measurements of the packet API. Worker scheduling, network latency and DOM painting are outside the measurement.

Before timing, every revision from both incremental builds and the new full tokenizer is compared with full baseline tokenization, including palette order and all packed runs. The seven inputs cover 700 revisions. Cached percentages count source units across revisions.

| File | Units | 100 updates before | After | Speedup | Reuse before → after | Full before | Full after |
|---|---:|---:|---:|---:|---:|---:|---:|
| stream.ts | 7680 | 27.497 | 1.591 | 17.28× | 6.9% → 97.3% | 0.5728 | 0.5925 |
| session.ts | 3271 | 9.788 | 1.234 | 7.93× | 36.6% → 96.2% | 0.3051 | 0.3052 |
| languages.mjs | 4916 | 17.406 | 2.149 | 8.10× | 17.7% → 95.5% | 0.3822 | 0.4015 |
| App.jsx | 1885 | 12.958 | 1.797 | 7.21× | 0.0% → 95.0% | 0.2562 | 0.2638 |
| panel.tsx | 6368 | 52.806 | 3.737 | 14.13× | 0.0% → 96.3% | 1.1351 | 1.2018 |
| QuizPractice.tsx | 9309 | 77.375 | 4.007 | 19.31× | 0.0% → 97.0% | 1.5826 | 1.5973 |
| Results.tsx | 5120 | 38.449 | 2.365 | 16.26× | 0.0% → 96.8% | 0.7499 | 0.7602 |

The sums of the seven session medians were 236.28 ms and 16.88 ms (14.0×). The sums for full parsing were 4.984 and 5.122 ms (+2.8%). This corpus is small. Timing varies with JIT compilation, CPU speed and garbage collection. An earlier run interleaving full-file timings directly with incremental sessions gave 12.9× for updates and +6.1% for full parsing.

## Distribution

| Bytes | Before | After | Delta |
|---|---:|---:|---:|
| npm pack | 187,518 | 186,362 | −1,156 |
| Unpacked | 660,101 | 650,019 | −10,082 |
| Incremental gzip | 79,297 | 79,650 | +353 |
| Full tokenizer gzip | 78,225 | 78,349 | +124 |
| TypeScript tokenizer gzip | 8,689 | 8,724 | +35 |
| Stream scheduler gzip | 1,813 | 1,813 | 0 |

Archive sizes use npm pack with scripts disabled after building. Individual exports use independent minified ES2022 ESM bundles and gzip level 9. The npm archive omits 29 unreachable declaration files. The build checks that compact paint rules round-trip to their source definitions.

## Reproduction and limits

Run `node benchmarks/lexer-state.mjs artifacts/lexer/before/dist dist [extra paths...]`. The three Hayasa sources are included by default. This run also used 2d-jump's src/App.jsx and the ITPEC web quiz files src/ui/panel.tsx, src/pages/QuizPractice.tsx and src/pages/Results.tsx in that order. [Raw results](lexer-state.json) include file hashes and sample timings. No application source is copied into the report.

JSX tag and expression stacks, tag coloring, nested template interpolation, unfinished string ranges, previous tokens and generic lookahead are kept per editor. Open generic lists keep a cursor, delimiter stack and quote state. A late closing angle or arrow can change the interpretation of earlier text, so ambiguous rows are repainted from a safe point. Deep nesting beyond the snapshot limit of 128 falls back to earlier checkpoints. Changes in inferred JavaScript mode invalidate the cache. Each result still owns its transferable buffer.
