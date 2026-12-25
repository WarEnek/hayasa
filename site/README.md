# Hayasa playground

The [live page](https://hayasa.warenek.com/) is static. From the repository root, run

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
npm ci --prefix benchmarks/compare --ignore-scripts --no-audit --no-fund
pnpm run build
node scripts/pages.mjs
node scripts/check-pages.mjs
node scripts/preview.mjs 8080
~~~

Open http://127.0.0.1:8080/. Module workers require HTTP. Check the console for the initial transfer budget. It includes the font and mascot and excludes the on-demand worker, catalog and credits. The first example is highlighted at build time. The worker warms up after load when the editor is visible, or on first focus or use. The timer shows a measurement after an interactive render. The site mascot is an optimized copy of .github/hayasa.svg generated with SVGO 4.1.0 in multipass mode.

The eight-language renderer runs in a worker. Selecting another language loads the sample collection and the full renderer on demand. The Tokens view uses Hayasa's syntax tokens. Compare loads a separate Shiki worker and the requested grammar. A stream replays the current editor buffer in chunks. The timer measures HTML rendering inside the worker, excluding imports, messaging and paint. Share encodes the source in the URL fragment. Anyone with the URL can read it.

## Measurements

Run `pnpm benchmark:release` from the repository root for each release. It refreshes renderer versions and records the same comparison in the root README and `benchmarks/compare/site.json`. The page build rejects a mismatched release version. Use `node scripts/pages.mjs --measure` to refresh the benchmark and rebuild pages from the current dist directory. Keep the original historical run in `results.json`. Review the samples and publish the generated site using the usual Pages procedure.

The build uses the separate benchmark lockfile for browser adapters and Shiki. These libraries are excluded from Hayasa's npm package. The chart shows both Hayasa profiles and five browser peers. Compact uses simpler lexical highlighting across all eight languages. Languages compares the six package catalogs once each and sorts by descending count. The build recomputes the counts and gzip sizes and checks them against site.json. Speed Highlight uses tokenizeWith and the required nested grammars. Sugar High uses parse and render with direct grammar imports. Both adapters are checked against the default HTML output. The comparisons page includes all 14 Node configurations. The Node results cover startup, the first eight files, repeated rendering, edits at the start, middle and end, and retained heap. Bundle sizes are gzip bytes of minified standalone ESM adapters for eight languages, including their glue code. The browser test runs each selected adapter in its own worker over the eight bundled playground examples. Two warmups precede seven batches of five passes. The displayed value is the median time per pass. Device load and browser scheduling affect the results.

Quality builds the page. Publish only the generated files from artifacts/pages to the root of the gh-pages branch after reviewing the build. Leave .nojekyll in place. Manrope Latin is vendored from @fontsource-variable/manrope 5.3.2 under the SIL Open Font License. The project artwork remains reserved to its owner.

## Static documentation

The Pages build writes [index.md](https://hayasa.warenek.com/index.md), the API and runtime guides, and a table from the built language catalog. [llms.txt](https://hayasa.warenek.com/llms.txt) links to the documents. [llms-full.txt](https://hayasa.warenek.com/llms-full.txt) combines them. The HTML and Markdown share the README example and the recorded benchmark samples. Keep the measured version separate from the package version.

GitHub Pages hosts the static files. Cloudflare proxies only hayasa.warenek.com for this Worker. Deploy changes to site/edge.mjs with `wrangler deploy --config site/wrangler.jsonc`. Check both the HTML Link header and `curl -i -H "Accept: text/markdown" https://hayasa.warenek.com/`. Local static previews use explicit .md links. The documentation renderer runs only during the build.

The page build copies the social previews from site/cards. To update the artwork or captions, run `node scripts/cards.mjs` with Google Chrome and playwright-core installed, then rebuild the site. An optional argument can point to an existing playwright-core/index.mjs. The original mascot and Manrope font come from the repository.

Public HTML routes omit the extension, such as /docs, /api and /languages/python. GitHub Pages retains the .html files behind the Cloudflare Worker. Legacy .html paths and trailing slashes redirect permanently to the canonical URL. Query parameters are preserved. Markdown files retain .md extensions and remain available through Accept negotiation. The local preview uses the same routing code.

Fenced code in the HTML documentation and the homepage quick start is highlighted by Hayasa during the Pages build. Markdown files keep their original source. Static documentation remains readable without JavaScript. Client scripts add search, editable language examples, copy buttons, package managers and theme preferences.
