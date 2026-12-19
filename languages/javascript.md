# JavaScript syntax highlighting

Use **javascript** as the language ID for JavaScript. Supported aliases include js, cjs, mjs.

~~~javascript
const glide = ([x, y], [a, b]) => {
  return Math.hypot(a - x, b - y)
}

const distance = glide([0, 0], [3, 4])
console.log(distance)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=javascript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=javascript&view=compare)

## Render JavaScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/javascript'

const html = renderHtml({
  content: "const glide = ([x, y], [a, b]) => {\n  return Math.hypot(a - x, b - y)\n}\n\nconst distance = glide([0, 0], [3, 4])\nconsole.log(distance)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use js as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
