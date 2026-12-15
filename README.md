<p align="center"><img src="https://raw.githubusercontent.com/WarEnek/hayasa/main/.github/hayasa.svg" width="200" alt="Hayasa"></p>

# Hayasa

Syntax highlighting for 235 languages and 97 aliases. No runtime dependencies.

If you only show SQL, import SQL. If you build a chat or a Markdown viewer, let the code fence pick the language. For an editor, keep the source string and ask Hayasa which ranges to color.

## Install

```sh
npm install @warenek/hayasa
```

You can also install the release archive locally.

```sh
npm install ./warenek-hayasa-0.2.1.tgz
```

Use a modern ESM bundler or Node.js 22.12+. Save the example as `example.mjs` and run `node example.mjs`.

```js
import { highlightSyntax } from '@warenek/hayasa/languages/sql'

const { tokens } = highlightSyntax('SELECT 1', 'display')
console.log(tokens[0].map(token => token.content))
// [ 'SELECT', ' ', '1' ]
```

## Render a code block

```js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({
  content: 'const total = items.length',
  language: 'js',
  theme: 'dark'
})
```

You get a complete `<pre><code>` block with escaped source and inline GitHub colors. Unknown languages fall back to plain text. Use `light` or `dark`. The synchronous API has no time or memory limit.

## Pick an import

| I need | Import from | Use |
| --- | --- | --- |
| One language | `@warenek/hayasa/languages/python` | `highlightSyntax`, `renderHtml`, `tokenizeCode` |
| Eight common languages | `@warenek/hayasa/eight` | `renderHtml` |
| All languages | `@warenek/hayasa` | `highlightSyntax(code, language, 'display')` |
| Aliases only | `@warenek/hayasa/catalog` | `codeLanguage('ts')` returns `'typescript'` |
| A palette | `@warenek/hayasa/themes` | `themes.dark.keyword` |

Use canonical IDs for module paths. The eight-language renderer takes `javascript`, `typescript`, `python`, `sql`, `html`, `css`, `rust` and `json`. It measures 11,493 bytes gzip when served directly. Markdown includes presets for embedded code.

## Update a preview

```js
import { createIncrementalHighlighter } from '@warenek/hayasa/incremental'
import { visitRuns } from '@warenek/hayasa/decode'

const preview = createIncrementalHighlighter('typescript', 'dark')
const first = 'const price = 42;\n'
preview.update(first)
const source = first + 'const total = price * 2;'
const packet = preview.update(source)

visitRuns(packet, source, (row, start, end, paint) => {
  console.log(row, source.slice(start, end), paint.color)
})
preview.reset()
```

Pass the full current text on each update. Hayasa reuses safe completed lines in JavaScript, TypeScript, Python and SQL. It rescans ambiguous input. Reset when switching files. Offsets are UTF-16 units and the end is exclusive. Always pair the packet with the exact source revision.

## Highlight user input in a worker

In Vite, create a session per view. Reusing a key cancels the previous request. Dispose the session when the view unmounts.

```js
import { createWorkerSession } from '@warenek/hayasa/session'
import HayasaWorker from '@warenek/hayasa/worker?worker'

const session = createWorkerSession(() => new HayasaWorker())
const input = { content: 'print(42)', language: 'python', theme: 'light' }
try {
  const result = await session.tokenize(input, { key: 'preview' })
  if (result.status === 'highlighted') console.log(result.packet.runs)
  else console.log(input.content)
} finally {
  session.dispose()
}
```

Use `@warenek/hayasa/guard` for one request. The worker falls back to plain text after 1,500 ms or above 262,144 UTF-16 units, 20,000 lines or 16,384 units per line. Render fallback text with `textContent`.

## What we measured

Uncached HTML rendering in Node 26.3.0, median of seven fresh processes per configuration. Each pair used identical source files.

| Build | First JS, Hayasa / Prism | Warm pass, Hayasa / Prism | gzip bytes, Hayasa / Prism |
| --- | --- | --- | --- |
| JavaScript | 3.25 / 7.16 ms | 0.125 / 0.239 ms | 5,726 / 4,989 |
| Eight | 4.15 / 9.29 ms | 2.36 / 2.95 ms | 11,520 / 10,246 |
| Shared | 13.82 / 66.80 ms | 38.17 / 36.34 ms | 68,566 / 107,032 |
| Full | 15.46 / 194.85 ms | 42.12 / 43.59 ms | 74,150 / 208,146 |

First JS includes setup. Both large builds ran the same 135 files. The full Hayasa build retained 4.6 MiB of JS heap after GC, compared with 18.8 MiB for Prism 1.30.0. Prism shipped smaller one- and eight-language bundles and won the shared warm pass. The Node HTML entry can cache style ranges in normal use.

The 0.2.1 engine matches the dev.15 build used in the [benchmark](https://github.com/WarEnek/hayasa/tree/main/benchmarks/dev15). Checks cover 459 unit tests, all 235 language imports, 97 aliases, 11,750 generated cases and 12 stress runs up to 10 MiB. Lexical rules can differ from TextMate grammars.

## Credits

Fork of [Sugar High](https://github.com/huozhi/sugar-high). GitHub colors come from Primer via tm-themes. Keep [third-party notices](NOTICE.md) with redistributed code and palettes. Hayasa is available under the [MIT License](LICENSE). The logo is excluded. See [security](SECURITY.md) and [changes](CHANGELOG.md).
