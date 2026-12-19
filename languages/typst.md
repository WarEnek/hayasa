# Typst syntax highlighting

Use **typst** as the language ID for Typst. Supported aliases include typ.

~~~typst
= Flight log
#let speed = 42
Distance $d = #speed times t$
~~~

[Edit this example](https://hayasa.warenek.com/#lang=typst) · [Compare with Shiki](https://hayasa.warenek.com/#lang=typst&view=compare)

## Render Typst in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/typst'

const html = renderHtml({
  content: "= Flight log\n#let speed = 42\nDistance $d = #speed times t$",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use typ as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
