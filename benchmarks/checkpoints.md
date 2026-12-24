# Incremental highlighting in Hayasa

Windows, Node.js 26.3.0. The baseline is 69c2e553e588fcf5d14a97cf25fa642432df4f9d. Both builds used the same dependencies and version number (0.3.12). Run `pnpm build` at the baseline and save its dist folder outside the build directory. Rebuild the candidate and run `node benchmarks/checkpoints.mjs artifacts/practices/before/dist dist` from the candidate tree.

Each value is a median of 15 samples following 10 warmups, with alternating order. The first eight rows measure 100 updates per session. Simple inputs append one line at a time after the indicated first line. Middle edits replace line 51 of 100. The repository file arrives in 100 equally spaced chunks. The last row measures one complete tokenization. This measures Node CPU work and allocation overhead in elapsed time. Browser rendering, Worker messaging and scheduling are outside this test.

| TypeScript input | Baseline ms | Candidate ms | Candidate reuse |
|---|---:|---:|---:|
| Simple assignment | 1.300 | 1.009 | 98.0% |
| Import | 14.784 | 0.778 | 98.0% |
| Line comment | 12.967 | 0.716 | 98.0% |
| Quoted string | 14.126 | 0.892 | 98.0% |
| Block comment | 14.436 | 0.782 | 98.0% |
| Template literal | 12.647 | 12.620 | 0% |
| Middle edits | 28.820 | 2.440 | 97.9% |
| src/stream.ts | 58.630 | 56.180 | 6.9% |
| Full tokenization | 2.765 | 2.732 | — |

Reuse is the fraction of UTF-16 units covered by cached runs across all updates. The baseline reused 98.0% on simple assignments and zero on the other incremental cases. The best gains depend on having many unambiguous rows. Complex syntax can stop checkpoint creation early. Small differences may be timing noise. Returning a complete transferable packet still requires copying runs. The cache retains private storage that can grow with the file.

| Deliverable | Baseline bytes | Candidate bytes | Change |
|---|---:|---:|---:|
| npm pack | 187,975 | 187,518 | −457 |
| Unpacked npm files | 693,214 | 660,101 | −33,113 |
| tokenizeCode | 79,380 | 78,225 | −1,155 |
| createIncrementalHighlighter | 79,789 | 79,297 | −492 |
| createStreamScheduler | 1,783 | 1,813 | +30 |
| TypeScript tokenizeCode | 8,684 | 8,689 | +5 |
| decodeRuns | 750 | 750 | 0 |

Archive sizes come from `npm pack --ignore-scripts --json`. Export sizes use the benchmark's esbuild ES2022 ESM wrapper, minification and gzip level 9. The project's size-limit wrappers differ slightly. Each export is measured independently.

The benchmark checks all 235 languages against the baseline, including isolated entries, keyword sets and three sample texts. Every timed revision is checked against fresh baseline tokenization before timing. The seeded edit tests shrink failures by dropping revisions. The scheduler tests enumerate all 780 nonempty traces up to four actions over five choices. They do not prove correctness for arbitrary interleavings.
