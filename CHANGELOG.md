# Changes

## 0.3.16

- Add 85 language and format IDs for a total of 320, plus 117 aliases.
- Add a compact eight-language HTML renderer at `@warenek/hayasa/eight/compact` for applications that prefer a smaller bundle and simpler lexical coloring.
- Reduce full-catalog startup work by separating language lookup from display metadata and sharing packed grammar tables.
- Report both renderer profiles, browser bundle sizes and language counts in the release benchmarks.

## 0.3.15

- Reuse unchanged ranges on both sides of safe edits in CSS, HTML, JSON, Python, Rust and SQL.
- Reduce first-pass work and speed up repeated HTML rendering in the eight-language entry.
- Compare edits at the start, middle and end of eight real files in every release.

## 0.3.14

- Repaint unchanged files from compact ranges in the eight-language HTML renderer.
- Reuse safe prefixes after edits in CSS, JSON, Python, Rust and SQL.
- Add a separate benchmark for edits in the middle of files and report retained buffer memory.

## 0.3.13

- Resume JavaScript and TypeScript highlighting across edits in JSX, template literals and generics.
- Speed up repeated HTML rendering in the eight-language entry by reusing parsed rows across themes when available.
- Track cold starts, repeated renders, edits and retained heap against current npm releases.

## 0.3.12

- Update npm metadata, Markdown usage and benchmark notes. No runtime changes.

## 0.3.11

- Improve Bash highlighting for named array indices, positional parameters, heredoc defaults, arithmetic updates and brace ranges.
- Refine regex groups and repetition bounds, array options, boolean comparisons and dotted version numbers in both GitHub themes.

## 0.3.10

- Improve Bash colors for array brackets in command position, regex repetitions, quoted option suffixes and boolean argument values.
- Avoid allocating match arrays for simple shell variables and skip operator styling for expansions without an operator.

## 0.3.9

- Keep quotes inside Bash parameter expansions local to the operand. Nested array expansions, quoted path prefixes, defaults and substitutions now preserve highlighting on subsequent lines.

## 0.3.8

- Match GitHub Light and Dark Bash styling for assignments, parameter expansions, redirections, arithmetic and nested commands while preserving corrected Bash token roles.
- Validate source length while emitting Bash tokens and preserve Unicode boundaries without rescanning unchanged fragments.

## 0.3.7

- Correct Bash substitutions, arithmetic slices, redirections, nested commands and heredoc handling.
- Reduce Bash scanner allocations and redundant regular-expression checks.
- Reuse fixed display styles while keeping returned token styles independent.
- Streamline packet encoding while preserving style indices and long-token boundaries.

## 0.3.6

- Recognize shell commands, arguments, flags, pipelines and heredocs in Bash and its aliases.

## 0.3.5

- Preserve italic, bold and underlined tokens in Pierre diffs for both themes.

## 0.3.4

- Fix README text encoding and use canonical documentation links.
- Preserve the 0.3.3 runtime.

## 0.3.3

- Share one README across npm and GitHub and link to hayasa.warenek.com.
- Keep the 0.3.2 runtime unchanged.

## 0.3.2

- Publish static comparison pages and the Ardor chat case study with Markdown alternatives.
- Add the playground homepage and discovery keywords to npm metadata.
- Preserve the 0.3.1 highlighting runtime.


## 0.3.1

- Correct TypeScript nullish operators, property access and arrow-function bindings.
- Correct Python builtins, imported names, return arrows and f-string expressions, including multiline strings and format specifications.
- Match the color and token class of spaces in SQL GROUP BY and ORDER BY.
- Preserve existing paint overrides when splitting tokens around interpolated expressions.
- Expand size budgets to include the Python interpolation parser. The eight-language standalone budget is 13 kB gzip and the archive budget is 184 kB.

## 0.3.0

- Add a stream scheduler for deferred workers and partial code blocks.
- Add an optional FileDiff adapter for @pierre/diffs 1.4.2.

## 0.2.2

- Scan CSS and embedded styles in a single pass over lexemes in the eight-language renderer.
- Reuse color transitions and join HTML fragments before returning a block. This reduces retained memory in Chrome.
- Check compact CSS output against the full renderer for Unicode, unfinished blocks and multiline literals.

## 0.2.1

- Release Hayasa under MIT on npm. Include LICENSE and third-party notices in the package, demo and standalone distribution. The logo is excluded.
- No changes to highlighting behavior.

## 0.2.0

- Import a single language, the eight-language HTML renderer or all 235 languages and 97 aliases.
- Render escaped HTML or consume compact style ranges for editors and diffs.
- Reuse complete lines during edits. Bound browser work with a worker, cancellation and a plain-text fallback.
- Include upstream license notices with the package, standalone distribution and offline demo.

The engine is unchanged from dev.15. The notes below track the development builds.

## 0.2.0-dev.15 Ã‚Â· local candidate

- Read adjacent values in the script expression loop to avoid repeated V8 deoptimizations.
- Decorate parser-owned rows in place and specialize standalone JavaScript rendering.
- Compare four browser bundle configurations in isolated Node processes.

## 0.2.0-dev.14 Ã‚Â· local candidate

- Reuse context records within each document and read the original source rows directly.
- Scan fixed comment endings with string search and retain callbacks for nested syntax.
- Compare uncached HTML rendering with Prism in alternating order as well as isolated processes.

## 0.2.0-dev.13 Ã‚Â· local candidate

- Resolve line rules by language and apply whole-token color overrides without splitting the row.
- Reduce temporary allocations while scanning words and checking context.

## 0.2.0-dev.12 Ã‚Â· local candidate

- Stream parsed rows into decoration and skip unused context analysis.
- Reduce allocations while scanning comments and compact inherited keyword sets at build time.
- Compare uncached HTML rendering on one source per catalog language.

## 0.2.0-dev.11 Ã‚Â· local candidate

- Reuse style ranges for independent numbered blocks in generated files.
- Add a standalone eight-language HTML renderer for browsers and minify the packaged runtime.

## 0.2.0-dev.10 Ã‚Â· local candidate

- Reuse compact style ranges across repeated Node HTML calls and defer the full catalog until needed.
- Build a fixed-option script scanner for single-language imports while retaining JSX and TypeScript generics.
- Check the combined size of eight browser renderers as well as the split example.

## 0.2.0-dev.9 Ã‚Â· local candidate

- Resolve HTML tag styles at build time and keep packet code out of HTML imports.
- Split JavaScript and TypeScript from the other direct imports for deferred loading.
- Detect TypeScript declarations earlier and classify simple identifiers directly.
- Isolate CSS, HTML, JSON and Rust imports from the general language engine.

## 0.2.0-dev.8 Ã‚Â· local candidate

- Expose renderHtml on single-language imports for smaller browser bundles.
- Link embedded language definitions once during packaging.
- Scan ordinary JavaScript and TypeScript runs together, preserving markup and template boundaries.
- Remove an intermediate scanner callback and reuse equivalent HTML opening tags.

## 0.2.0-dev.7 Ã‚Â· local candidate

- Group private modules at build time to reduce native ESM startup work.
- Reuse unchanged stylesheet tokens and streamline JavaScript classification.
- Keep single-language entries separate from the full grammar registry.

## 0.2.0-dev.6 Ã‚Â· local candidate

- Render escaped HTML directly from lexer rows using the new /html entry.
- Reduce intermediate work in CSS, SQL and script classification.
- Compare the direct renderer with the packet adapter and require identical HTML on the benchmark inputs.

## 0.2.0-dev.5 Ã‚Â· local candidate

- Split the JavaScript, TypeScript, SQL and Python browser entries.
- Add opt-in incremental packets and a reusable worker session.
- Check package exports, declaration resolution and coverage before release.

## 0.2.0-dev.4 Ã‚Â· local candidate

- Add an offline playground and an executable quick start.
- Include security guidance and the changelog in the archive. Check release notes and documentation links before staging.
- The runtime API is unchanged. Existing dev.3 callers need no migration.

## 0.2.0-dev.3 Ã‚Â· local candidate

- Stream completed rows in JavaScript, TypeScript, SQL, JSON, Python, Rust, C#, C, C++ and Java. Preserve lexical state and keep the full path for cross-line post-processing.
- Defer context rule allocation and exclude the full document pipeline from individual streaming language bundles.
- Add tokenizeInWorker and visitRuns for clients that consume compact ranges. Existing token APIs remain available.

## 0.2.0-dev.2 Ã‚Â· local candidate

- Add individual highlighters for 235 language IDs, full and theme entries, and bounded browser worker rendering.
- Stream JavaScript and TypeScript tokens and independent document rows to reduce peak memory.
- Reject active custom HTML and AST attributes. Existing custom display hooks should use inert metadata.
- Add Size Limit, isolated stress checks, packed consumer testing, deterministic generated cases and private release gates.
- Update development dependencies and restrict installation scripts. No runtime dependency is required.
