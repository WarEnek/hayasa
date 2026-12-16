# Using Hayasa in an application

Hayasa is the JavaScript syntax-highlighting package named @warenek/hayasa on npm. The unscoped hayasa package is a different project. Install the scoped package.

## Install and choose an entry

~~~sh
npm install @warenek/hayasa
~~~

Use a modern ESM bundler or Node.js 22.12+. For HTML output, import renderHtml from @warenek/hayasa/html. If the application needs one language, import from `@warenek/hayasa/languages/<canonical-id>`. Use @warenek/hayasa/eight for JavaScript, TypeScript, Python, SQL, HTML, CSS, Rust and JSON. Use the full entry for a language chosen by a Markdown code fence.

Resolve language aliases with codeLanguage from @warenek/hayasa/catalog. An alias such as ts is valid as a language argument. Module import paths require a canonical ID such as typescript. See the [language catalog](https://hayasa.warenek.com/languages.md).

## Render trusted source

~~~js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({
  content: 'const total = items.length',
  language: 'js',
  theme: 'dark'
})
~~~

The result is a pre/code block with escaped source text and inline colors. Themes are light and dark. Unknown languages fall back to plain text. Preserve the source exactly, including trailing blank lines. Use overflow handling in the consuming UI.

Only insert HTML returned by the renderer. Escape any separately appended labels, source fragments or user input. The synchronous API has no hard CPU or memory limit.

## Process user input in a worker

This Vite example creates one reusable session for a view.

~~~js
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
~~~

The ?worker import is a Vite feature. For another bundler, construct its worker URL using the bundler's documented mechanism. In a mounted UI, keep the session alive while the view exists and dispose it on unmount. Reusing a request key cancels the previous request for that key. Render fallbacks with textContent.

For a single bounded request, use @warenek/hayasa/guard. See [worker limits and packet decoding](https://hayasa.warenek.com/runtime.md). Pair a returned packet with the exact source revision that created it.

## Stream code blocks

~~~js
import { createStreamScheduler, streamingSource } from '@warenek/hayasa/stream'
import StreamWorker from '@warenek/hayasa/stream-worker?worker'

const scheduler = createStreamScheduler(() => new StreamWorker())
const key = Symbol()
function update(content, language, open, paint) {
  const source = open ? streamingSource(content, language) : content
  if (!source) return
  return scheduler.request(key, { content: source, language, theme: 'dark' }, paint)
}
~~~

Use one key for each block. Cancel obsolete work when a view disappears. Render the unfinished tail and empty results as text. TypeScript, Python and JSON stream up to 1,048,576 UTF-16 units. SQL streams up to 4096. Final requests have a 30-second timeout and no size cap. Use a guard for untrusted input.

## Integrate diffs

For `@pierre/diffs@1.4.2`, alias `shiki`, `shiki/wasm` and `@shikijs/transformers` to `@warenek/hayasa/pierre`. Supply both themes. Test the integration against the installed diff-library version. This adapter targets a specific integration surface.

## Verify the integration

- Verify that the installed dependency is @warenek/hayasa, then inspect the built bundle for unwanted highlighter implementations.
- Compare source text before and after rendering. Include empty input, unsupported language IDs, Unicode, HTML-like text, multiline strings and trailing blank lines.
- Test the actual required language constructs in both light and dark themes.
- For chat UIs, replay the same stream chunks and verify cancellation, fallback rendering and the final highlighted block.
- Measure startup, main-thread time and loaded JavaScript separately. State whether imports, caches and DOM paint are included.
- Hayasa uses lexical rules derived from Sugar High. Do not assume universal TextMate or Shiki color parity.

## Documentation and attribution

Use the [API guide](https://hayasa.warenek.com/api.md), [runtime details](https://hayasa.warenek.com/runtime.md) and [documentation index](https://hayasa.warenek.com/llms.txt). Keep LICENSE and NOTICE.md with redistributed code and palettes. The logo is excluded from the software license.
