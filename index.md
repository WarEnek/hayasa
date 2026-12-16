# Hayasa

> Hayasa is a JavaScript library for syntax highlighting in 235 languages with zero runtime dependencies.

Version 0.3.2 · [npm](https://www.npmjs.com/package/@warenek/hayasa) · [GitHub](https://github.com/WarEnek/hayasa/) · [Playground](https://warenek.github.io/hayasa/)

## Documentation

- [Quick start](https://warenek.github.io/hayasa/index.md) — Install Hayasa, render a code block and compare cold starts.
- [API guide](https://warenek.github.io/hayasa/api.md) — Choose an import, update previews, stream code and handle untrusted input.
- [Language catalog](https://warenek.github.io/hayasa/languages.md) — Look up canonical module IDs and aliases.
- [Runtime details](https://warenek.github.io/hayasa/runtime.md) — Check worker limits, caching and troubleshooting.

## Install

~~~sh
npm install @warenek/hayasa
~~~

## Render a code block

Use renderHtml to turn source code into escaped HTML with inline colors. For untrusted input, run the highlighter in a worker.

~~~js
import { renderHtml } from '@warenek/hayasa/html'

const html = renderHtml({
  content: 'const total = items.length',
  language: 'js',
  theme: 'dark'
})
~~~

## Playground example

The [playground](https://warenek.github.io/hayasa/) runs locally in the browser. Edit the TypeScript example or stream it in chunks.

~~~ts
type Point = { x: number; y: number }

function glide(from: Point, to: Point) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  return Math.hypot(dx, dy)
}

glide({ x: 0, y: 0 }, { x: 3, y: 4 })
~~~

## Time to first highlight

From import to the first JavaScript block as HTML. Median of seven fresh Node.js v26.3.0 processes. The test used Hayasa 0.2.2.

| Renderer | First block |
| --- | ---: |
| Hayasa | 7.24 ms |
| Speed Highlight | 9.37 ms |
| Prism | 16.31 ms |
| Sugar High | 23.44 ms |
| Highlight.js | 31.79 ms |

[All 13 results and methodology](https://github.com/WarEnek/hayasa/blob/main/benchmarks/compare/README.md)
