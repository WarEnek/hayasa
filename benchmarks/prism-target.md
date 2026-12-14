# Beat Prism on warm HTML rendering

**Status** Warm corpus goal met in dev.6 · **Baseline** Hayasa 0.2.0-dev.5 and Prism 1.30.0 · **Scope** Standalone Hayasa

Reduce the median time to render the entire [16-input corpus](README.md) to at most 90% of Prism’s time on the same machine. At the recorded 16.310 ms for Prism, that means 14.679 ms for Hayasa, down 3.163 ms (17.7%) from 17.842 ms. Recalculate the target against the contemporaneous Prism run. Track first render separately.

## Outcome

The [three suites and separate validation set](README.md) show the scope of the result. Direct HTML saved 20.8–29.8% per suite against Prism and won all 15 paired rounds. The aggregate saving across 15 process medians was 29.9%. The packet control did not meet the same goal. Prism still led on cold start and CSS. On separate non-repeated inputs, Prism led after four warm-up passes and Hayasa after 40.

### Investigation and verification

- A baseline CPU profile over 150 passes recorded 366 self samples in the adapter callback, 125 in the script scanner, 115 in the core scanner and 88 in GC. Packet reading, validation and visiting also ranked among the busiest functions. A separate V8 trace on the validation set showed optimization and deoptimization activity during early passes, with one young-generation collection reducing the heap from 12.0 to 8.2 MB in 9.38 ms. These instrumented runs are excluded from the timing tables.
- In a 36-pass exploratory comparison, joining a string array took 11.28 ms at the median, ordinary concatenation 9.88 ms, row concatenation 9.63 ms and single-character escaping with ordinary concatenation 9.49 ms. The shipped implementation uses the last option. Only the isolated suites count toward the target.
- All 442 tests and 11,750 installed-archive cases passed. Local comparisons against dev.5 covered 1,944 inputs including all 235 languages, 7,256 HTML outputs across both themes and 25,000 generated lexer fragments. No differences were observed. These checks measure compatibility on the tested inputs.
- In Chrome 158, median packet encoding time for about 1 MiB of repeated JavaScript fell from 97 to 86 ms and SQL from 66 to 43 ms. Each timing used three warm-ups and nine alternating measurements. The full encoder's median sampled JS heap increase on the JavaScript file stayed near 2.46 MiB across two runs per version. The initial narrow-entry increase of about 67 kB reversed on repeat. Samples every 2,048 rows can miss short peaks. The packet buffers had identical lengths.
- The size checks passed with unchanged existing limits. The new HTML export measured 76.30 kB minified and gzipped. Twelve Node stress cases up to 10 MiB passed, with peak process RSS of 141 MiB. The final package differed from the benchmark archive only in README.md.

## Where to start

Hayasa won two of five rounds on the full corpus. These larger inputs were slower in all five rounds.

| Input | Hayasa | Prism | Gap |
| --- | ---: | ---: | ---: |
| CSS | 1.767 ms | 0.801 ms | +0.966 ms |
| SQL | 1.752 ms | 1.108 ms | +0.644 ms |
| JavaScript | 2.713 ms | 2.426 ms | +0.287 ms |

Individual medians do not add up to the corpus median. As a sensitivity check, replacing Hayasa’s CSS and SQL times with Prism’s in each corresponding round and pass gives 16.109 ms after recomputing the corpus median. That hypothetical margin is small relative to the observed variation.

## Work

- [x] Profile the packed build. Separate scanning, classification, packet encoding, validation and HTML generation. Record allocation and GC costs for slow passes. Compare with uninstrumented timings.
- [x] Check whether CSS can classify tokens and split dimensions in one pass through `styleLine`. Cover selectors, custom properties, units and shared stylesheet dialects.
- [x] Profile the SQL passes in `sqlIdentifiers` and repeated case conversion in `sqlValues`. Preserve quoted identifiers, aliases, types, monetary literals and time zones.
- [x] Measure JavaScript binding detection and shared per-range escaping and style formatting. Prefer changes that also benefit other languages. Ship improvements in the library. Keep the original harness as the control if adding a public renderer.
- [x] Confirm on a separate set of previously unseen, non-repeated inputs. Include mixed markup, long lines, Unicode and incomplete code. Record regressions and fixes.

## Acceptance

- [x] Run three consecutive complete suites on one pinned CPU with the same Node version, dependencies, corpus, order rotation and HTML adapters. Save all three reports. Require the 90% target in each suite and a faster corpus median in at least 12 of 15 paired process rounds overall. Use the [existing aggregation](table.mjs). Report cold start, short inputs and individual languages alongside the total.
- [x] Preserve source text, escaping, style attributes and token boundaries in both themes against dev.5. Investigate differences independently. Keep validation enabled. No fixture-specific rules, cached whole renders or incremental shortcuts in a full-render comparison.
- [x] Pass `pnpm run verify` and `pnpm run stress`, retain zero runtime dependencies and stay within existing size limits. Repeat the 1 MiB JS browser memory check against dev.5 under identical conditions and investigate any increase.
- [x] Publish the new measurements in the repository with raw samples and limitations. Keep the current table until the results are reproducible. Scope any speed claim to the measured workload.

## Collect evidence

After building and checking the candidate archive, run from the repository root on the [Linux benchmark host](README.md#how-to-reproduce).

```sh
set -e
out=$(mktemp -d)
echo "$out"
for trial in 1 2 3; do
  bash benchmarks/linux.sh > "$out/$trial.json"
  node benchmarks/table.mjs "$out/$trial.json"
done
```
