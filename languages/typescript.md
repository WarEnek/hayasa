# TypeScript syntax highlighting

Use **typescript** as the language ID for TypeScript. Supported aliases include ts, cts, mts.

~~~typescript
type Point = { x: number; y: number }

function glide(from: Point, to: Point) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  return Math.hypot(dx, dy)
}

glide({ x: 0, y: 0 }, { x: 3, y: 4 })
~~~

[Edit this example](https://hayasa.warenek.com/#lang=typescript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=typescript&view=compare)

## Render TypeScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/typescript'

const html = renderHtml({
  content: "type Point = { x: number; y: number }\n\nfunction glide(from: Point, to: Point) {\n  const dx = to.x - from.x\n  const dy = to.y - from.y\n  return Math.hypot(dx, dy)\n}\n\nglide({ x: 0, y: 0 }, { x: 3, y: 4 })",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ts as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
