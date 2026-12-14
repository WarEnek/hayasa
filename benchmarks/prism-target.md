# Beat Prism on warm HTML rendering

**Status** Open · **Baseline** Hayasa 0.2.0-dev.5 and Prism 1.30.0 · **Scope** Standalone Hayasa

Reduce the median time to render the entire [16-input corpus](README.md) to at most 90% of Prism’s time on the same machine. At the recorded 16.310 ms for Prism, that means 14.679 ms for Hayasa, down 3.163 ms (17.7%) from 17.842 ms. Recalculate the target against the contemporaneous Prism run. Track first render separately.

## Where to start

Hayasa won two of five rounds on the full corpus. These larger inputs were slower in all five rounds.

| Input | Hayasa | Prism | Gap |
| --- | ---: | ---: | ---: |
| CSS | 1.767 ms | 0.801 ms | +0.966 ms |
| SQL | 1.752 ms | 1.108 ms | +0.644 ms |
| JavaScript | 2.713 ms | 2.426 ms | +0.287 ms |

Individual medians do not add up to the corpus median. As a sensitivity check, replacing Hayasa’s CSS and SQL times with Prism’s in each corresponding round and pass gives 16.109 ms after recomputing the corpus median. That hypothetical margin is small relative to the observed variation.

## Work

- [ ] Profile the packed build. Separate scanning, classification, packet encoding, validation and HTML generation. Record allocation and GC costs for slow passes. Compare with uninstrumented timings.
- [ ] Check whether CSS can classify tokens and split dimensions in one pass through `styleLine`. Cover selectors, custom properties, units and shared stylesheet dialects.
- [ ] Profile the SQL passes in `sqlIdentifiers` and repeated case conversion in `sqlValues`. Preserve quoted identifiers, aliases, types, monetary literals and time zones.
- [ ] Measure JavaScript binding detection and shared per-range escaping and style formatting. Prefer changes that also benefit other languages. Ship improvements in the library. Keep the original harness as the control if adding a public renderer.
- [ ] Confirm on a separate set of previously unseen, non-repeated inputs. Include mixed markup, long lines, Unicode and incomplete code. Record regressions and fixes.

## Acceptance

- [ ] Run three consecutive complete suites on one pinned CPU with the same Node version, dependencies, corpus, order rotation and HTML adapters. Save all three reports. Require the 90% target in each suite and a faster corpus median in at least 12 of 15 paired process rounds overall. Use the [existing aggregation](table.mjs). Report cold start, short inputs and individual languages alongside the total.
- [ ] Preserve source text, escaping, style attributes and token boundaries in both themes against dev.5. Investigate differences independently. Keep validation enabled. No fixture-specific rules, cached whole renders or incremental shortcuts in a full-render comparison.
- [ ] Pass `pnpm run verify` and `pnpm run stress`, retain zero runtime dependencies and stay within existing size limits. Repeat the 1 MiB JS browser memory check against dev.5 under identical conditions and investigate any increase.
- [ ] Publish the new measurements in the repository with raw samples and limitations. Keep the current table until the results are reproducible. Scope any speed claim to the measured workload.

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
