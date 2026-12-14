# Uncached HTML rendering across the language catalog

[All timings and input links](results.md) · [Source revisions and SHA-256 digests](../dev12/manifest.json)

The final archive reduced the 235-input total from 89.59 to 84.42 ms. Prism took less time on both matched sets in all three runs. The previous experimental build had a small lead on the 100-input intersection which did not persist. The largest remaining gaps include Odin, Wikitext and ABAP. The results do not support a general fastest-highlighter claim.

## What the test covers

One input per language, 699,940 bytes across 30 repositories. GitHub Linguist supplies 199 files. Other sources include upstream projects, Pygments fixtures, compiler tests, example applications, configuration files and logs. This is a mixed corpus of source and format examples. A single sample cannot represent all programs in a language. Some projects and files have previously been used for correctness work.

The manifest gives the repository, revision, path, byte count and SHA-256 for each normalized input. Git commit and rebase use the commit message and a Git-formatted pick line from an actual revision. Rel, Splunk and Vue HTML use embedded source. CRLF becomes LF and long files are capped at 16,000 Unicode code points, ending at a line boundary where possible. The benchmark does not concatenate copies or generate numbered variants.

Hayasa uses dist/render.js directly from each archive. This skips both the Node digest cache and numbered-block reuse. All renderers keep their grammars compiled and the VM warm. Every measured call runs highlighting again. Times include HTML creation and reading its length. Imports, grammar setup, correctness checks, network transfer, layout and painting are outside the timer.

## How to read the results

The reference run used Node 22.23.2 on Ubuntu 24.04 under WSL2 with CPUs 2 and 3. Each renderer runs in three fresh Bubblewrap processes, with the order of renderers and the first language rotated. Five full warm-up passes follow an untimed validation pass. For each input the last warm-up time sets the batch count, targeting 500 microseconds with a cap of 200 calls. Each process records nine batch means in microseconds per render. The table takes the median in each process and then the median of those three values. Host load can vary, especially for small files. Local checks overlapped portions of this run.

Prism 1.30.0, Highlight.js 11.12.0 and Shiki 4.6.1 use their standard HTML APIs. Both Shiki engines use github-dark, with forgiving mode on the JavaScript regex engine. Prism loads the matched language components. Libraries differ in markup, token granularity and syntax coverage. An em dash means no matched grammar. A library alias can share one grammar across dialects. The mapping excludes Fluent versus FreeMarker, Emacs Lisp versus generic Lisp and V versus Verilog. The catalog runner checks source recovery with parse5, treating nonbreaking spaces as spaces. It requires identical HTML to Hayasa dev.12 in both themes. These checks do not prove semantic equivalence to other highlighters.

## Reading individual runs

The run-to-run table uses the same raw measurements as the main table. Its totals can vary with process scheduling, thermal limits and JIT compilation. Small differences may change sign. The language count in the first table refers to matched inputs for that renderer. The second table uses only the intersection of all renderers. No timing from a missing language contributes to either sum.

## Reproduction

Use the benchmark scripts at commit `f666d8f` to reproduce the dev.13 report.

Use Node 22.23.2 and a Linux host with Git, npm, taskset and Bubblewrap. Make the immutable Git revisions in benchmarks/dev12/manifest.json available locally under ROOT/owner/repository. The corpus script reads Git objects without checking out or running project code. Use the dev.12 and dev.13 npm archives built with the respective lockfiles. Run from the package root with absolute paths to inputs.

```sh
node benchmarks/catalog-inputs.mjs "$ROOT" /tmp/hayasa-inputs.json
bash benchmarks/catalog.sh /tmp/hayasa-inputs.json "$PREVIOUS" "$CANDIDATE"
node benchmarks/catalog-table.mjs
```

The runner installs pinned benchmark dependencies with lifecycle scripts disabled before entering the sandbox. Each JSON file named after a renderer contains the nine measurements per input for one process. The table generator uses these files directly.
