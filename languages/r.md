# R syntax highlighting

Use **r** as the language ID for R.

~~~r
distance <- function(x, y) {
  sqrt(x^2 + y^2)
}

distance(3, 4)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=r) · [Compare with Shiki](https://hayasa.warenek.com/#lang=r&view=compare)

## Render R in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/r'

const html = renderHtml({
  content: "distance <- function(x, y) {\n  sqrt(x^2 + y^2)\n}\n\ndistance(3, 4)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use r as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
