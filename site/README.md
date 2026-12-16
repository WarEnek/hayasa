# Hayasa playground

The [live page](https://hayasa.warenek.com/) is static. From the repository root, run

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
node scripts/pages.mjs
python -m http.server 8080 --bind 127.0.0.1 --directory artifacts/pages
~~~

Open http://127.0.0.1:8080/. Module workers require HTTP. Check the console for the initial transfer budget. It includes the font and mascot and excludes the on-demand worker, catalog and credits. The first example is highlighted at build time. The worker warms up after load when the editor is visible, or on first focus or use. The timer shows a measurement after an interactive render. The site mascot is an optimized copy of .github/hayasa.svg generated with SVGO 4.1.0 in multipass mode.

The eight-language renderer runs in a worker. Selecting another language loads the full renderer on the first nonempty input. A stream replays the current editor buffer in chunks. The timer measures rendering inside the worker, excluding imports, messaging and paint. The benchmark table uses the published Node samples.

Quality builds the page. Publish only the generated files from artifacts/pages to the root of the gh-pages branch after reviewing the build. Leave .nojekyll in place. Manrope Latin is vendored from @fontsource-variable/manrope 5.3.2 under the SIL Open Font License. The project artwork remains reserved to its owner.

## Static documentation

The Pages build writes [index.md](https://hayasa.warenek.com/index.md), the API and runtime guides, and a table from the built language catalog. [llms.txt](https://hayasa.warenek.com/llms.txt) links to the documents. [llms-full.txt](https://hayasa.warenek.com/llms-full.txt) combines them. The HTML and Markdown share the README example and the recorded benchmark samples. Keep the measured version separate from the package version.

GitHub Pages hosts the static files. Cloudflare proxies only hayasa.warenek.com for this Worker. Deploy changes to site/edge.mjs with `wrangler deploy --config site/wrangler.jsonc`. Check both the HTML Link header and `curl -i -H "Accept: text/markdown" https://hayasa.warenek.com/`. Local static previews use explicit .md links. The documentation renderer runs only during the build.

The page build copies the social previews from site/cards. To update the artwork or captions, run `node scripts/cards.mjs` with Google Chrome and playwright-core installed, then rebuild the site. An optional argument can point to an existing playwright-core/index.mjs. The original mascot and Manrope font come from the repository.

Public HTML routes omit the extension, such as /docs and /api. GitHub Pages retains the .html files behind the Cloudflare Worker. Legacy .html paths and trailing slashes redirect permanently to the canonical URL. Query parameters are preserved. Markdown files retain .md extensions and remain available through Accept negotiation.

Fenced code in the HTML documentation and the homepage quick start is highlighted by Hayasa during the Pages build. Markdown files keep their original source. Documentation requires no client-side highlighter or JavaScript.
