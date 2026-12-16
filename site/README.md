# Hayasa playground

The [live page](https://warenek.github.io/hayasa/) is static. From the repository root, run

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
node scripts/pages.mjs
python -m http.server 8080 --bind 127.0.0.1 --directory artifacts/pages
~~~

Open http://127.0.0.1:8080/. Module workers require HTTP. Check the console for the initial transfer budget. It includes the font and mascot and excludes the on-demand catalog and credits.

The eight-language renderer runs in a worker. Selecting another language loads the full renderer on the first nonempty input. A stream replays the current editor buffer in chunks. The timer measures rendering inside the worker, excluding imports, messaging and paint. The benchmark table uses the published Node samples.

Quality builds the page. Publish only the generated files from artifacts/pages to the root of the gh-pages branch after reviewing the build. Leave .nojekyll in place. Manrope Latin is vendored from @fontsource-variable/manrope 5.3.2 under the SIL Open Font License. The project artwork remains reserved to its owner.

## Static documentation

The Pages build writes [index.md](https://warenek.github.io/hayasa/index.md), the API and runtime guides, and a table from the built language catalog. [llms.txt](https://warenek.github.io/hayasa/llms.txt) links to the documents. [llms-full.txt](https://warenek.github.io/hayasa/llms-full.txt) combines them. The HTML and Markdown share the README example and the recorded benchmark samples. Keep the measured version separate from the package version.

Use the explicit Markdown URLs on GitHub Pages. The project lives under /hayasa/ and cannot set host-wide robots rules or negotiate responses by Accept. None of the documentation files load with the playground.
