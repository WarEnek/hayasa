# Hayasa

> Hayasa is a JavaScript library for syntax highlighting in 235 languages with zero runtime dependencies.

Version 0.3.15 · [npm](https://www.npmjs.com/package/@warenek/hayasa) · [GitHub](https://github.com/WarEnek/hayasa/) · [Playground](https://hayasa.warenek.com/)

## Documentation

- [Quick start](https://hayasa.warenek.com/index.md) — Install Hayasa, render a code block and compare cold starts.
- [Documentation](https://hayasa.warenek.com/docs.md) — Run your first example and give a coding assistant the right context.
- [API guide](https://hayasa.warenek.com/api.md) — Choose an import, update previews, stream code and handle untrusted input.
- [Language catalog](https://hayasa.warenek.com/languages.md) — Look up canonical module IDs and aliases.
- [Agent integration guide](https://hayasa.warenek.com/agents.md) — Install the scoped package, integrate workers and streaming, and verify results.
- [Runtime details](https://hayasa.warenek.com/runtime.md) — Check worker limits, caching and troubleshooting.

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

The [playground](https://hayasa.warenek.com/) runs locally in the browser. Edit the TypeScript example or stream it in chunks.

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

Hayasa 0.3.15 and other highlighters on 2026-12-24. Medians of seven fresh Node.js v26.15.0 processes per workload.

| Renderer | First block |
| --- | ---: |
| Hayasa | 7.39 ms |
| Speed Highlight | 9.92 ms |
| Prism | 19.14 ms |
| Sugar High | 21.13 ms |
| Highlight.js | 34.58 ms |

[All 13 results and methodology](https://hayasa.warenek.com/comparisons.md)
