# Uncached HTML rendering across the language catalog

[All timings and input links](results.md) · [Source revisions and SHA-256 digests](../dev12/manifest.json)

## Findings

Hayasa took 36.90 ms versus 38.48 ms for Prism on 135 alternating inputs. It won all three aggregate runs and 74 individual inputs. In separate processes warmed on the same files, Prism took 30.30 ms versus 32.86 ms for Hayasa. On 96 additional files, the alternating comparison also favored Prism, 29.25 ms versus 31.13 ms. These results rule out a general fastest-library claim.

In the full catalog run, Hayasa dev.14 took 65.38 ms versus 80.87 ms for dev.13, a 19.2% reduction. Both versions returned identical HTML in both themes across the catalog. The standalone classic eight-language build grew from 11,533 to 11,591 bytes gzip, within the existing 11,600-byte guard.

## Where the time goes

Prism 1.30.0 uses regular expression matches to replace parts of plain strings with tokens. It can leave long stretches as text. Hayasa classifies tokens, runs language-specific passes, inspects neighboring lexemes for contextual colors and verifies reconstructed rows. The amount of work depends on the grammar. For instance, the shell transcript produces 325 spans in Hayasa and 21 in Prism. Wikitext goes the other way, with 63 versus 249. Output size alone cannot explain the timing difference.

Across the 135 files, Hayasa emitted 48,999 spans versus 44,911 for Prism. A separate diagnostic on Windows Node 26.3.0 took about 33.8 ms for dev.14 and 25.6 ms when the context pass was bypassed in a temporary copy. This diagnostic changes the output. It only estimates the cost of that stage and is excluded from the benchmark results. The packaged implementation retains context, token validation and escaping.

## What the test covers

One input per language, 699,940 bytes across 30 repositories. GitHub Linguist supplies 199 files. Other sources include upstream projects, Pygments fixtures, compiler tests, example applications, configuration files and logs. This is a mixed corpus of source and format examples. A single sample cannot represent all programs in a language. Some projects and files have previously been used for correctness work.

The manifest gives the repository, revision, path, byte count and SHA-256 for each normalized input. Git commit and rebase use the commit message and a Git-formatted pick line from an actual revision. Rel, Splunk and Vue HTML use embedded source. CRLF becomes LF and long files are capped at 16,000 Unicode code points, ending at a line boundary where possible. The benchmark does not concatenate copies or generate numbered variants.

Hayasa uses dist/render.js directly from each archive. This skips both the Node digest cache and numbered-block reuse. All renderers keep their grammars compiled and the VM warm. Every measured call runs highlighting again. Times include HTML creation and reading its length. Imports, grammar setup, correctness checks, network transfer, layout and painting are outside the timer.

The [additional manifest](extra.json) pins 96 other files from the same Linguist revision. Files are 60 to 24,000 bytes before normalization. The selection excludes duplicate content, the original files, binary data and decoding errors. These are additional timing samples, some previously used in correctness checks. They are not a representative distribution of editor traffic.

## How to read the results

The reference run used Node 22.23.2 on Ubuntu 24.04 under WSL2 with CPUs 2 and 3. Each renderer runs in three fresh Bubblewrap processes, with the order of renderers and the first language rotated. Five full warm-up passes follow an untimed validation pass. For each input the last warm-up time sets the batch count, targeting 500 microseconds with a cap of 200 calls. Each process records nine batch means in microseconds per render. The table takes the median in each process and then the median of those three values. Host load can vary, especially for small files. Local checks overlapped portions of this run.

Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 use their standard HTML APIs. Both Shiki engines use github-dark, with forgiving mode on the JavaScript regex engine. Prism loads the matched language components. Libraries differ in markup, token granularity and syntax coverage. An em dash means no matched grammar. A library alias can share one grammar across dialects. The mapping excludes Fluent versus FreeMarker, Emacs Lisp versus generic Lisp and V versus Verilog. The catalog runner checks source recovery with parse5, treating nonbreaking spaces as spaces. It requires identical HTML to Hayasa dev.13 in both themes. These checks do not prove semantic equivalence to other highlighters.

## Why the measurements differ

The original isolated suite warms each library with its own supported catalog. A second isolated comparison restricts both warm-up and measurement to 135 shared languages using the same per-process procedure. The alternating suite warms both libraries on the same 135 inputs, in the same process. The latter reduces differences in host load and JIT warm-up between measurements. It does not measure a 235-language workload. When the rankings disagree, both measurements matter.

Each alternating process performs six untimed passes. The last warm-up estimates a shared batch size targeting one millisecond for the pair, capped at 200 copies. Each engine then renders 18 batches per input with equal counts. The starting engine swaps by file, pass and process offset. For each file, take the median over 18 batches per engine, then the median across three processes. Each paired JSON entry has Hayasa timings followed by Prism timings in microseconds per render.

## Reading individual runs

The run-to-run table uses the same raw measurements as the main table. Its totals can vary with process scheduling, thermal limits and JIT compilation. Small differences may change sign. The catalog tables report the matched inputs for each renderer and the intersection of all renderers separately. No timing from a missing language contributes to either sum.

## Reproduction

Use Node 22.23.2 and a Linux host with Git, npm, taskset and Bubblewrap. Make the immutable Git revisions in benchmarks/dev12/manifest.json available locally under ROOT/owner/repository. The corpus script reads Git objects without checking out or running project code. Use the dev.13 and dev.14 npm archives built with the respective lockfiles. Run from the package root with absolute paths to inputs.

```sh
node benchmarks/catalog-inputs.mjs "$ROOT" /tmp/hayasa-inputs.json
bash benchmarks/catalog.sh /tmp/hayasa-inputs.json "$PREVIOUS" "$CANDIDATE"
bash benchmarks/catalog.sh /tmp/hayasa-inputs.json "$PREVIOUS" "$CANDIDATE" --matched
node benchmarks/catalog-inputs.mjs "$ROOT" /tmp/hayasa-extra.json --extra
bash benchmarks/catalog.sh /tmp/hayasa-extra.json "$PREVIOUS" "$CANDIDATE" --extra
node benchmarks/catalog-table.mjs
```

The runner installs pinned benchmark dependencies with lifecycle scripts disabled before entering the sandbox. Single-renderer JSON files contain nine measurements per input per process. The matched files cover the restricted warm-up and extra-paired files cover the second corpus. The table generator uses these files directly.
