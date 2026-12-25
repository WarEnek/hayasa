# Oz syntax highlighting

Use **oz** as the language ID for Oz.

~~~oz
declare
fun {Square X} X * X end
{Browse {Square 5}}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=oz)

## Render Oz in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/oz'

const html = renderHtml({
  content: "declare\nfun {Square X} X * X end\n{Browse {Square 5}}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use oz as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
