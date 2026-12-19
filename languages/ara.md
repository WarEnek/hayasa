# Ara syntax highlighting

Use **ara** as the language ID for Ara.

~~~ara
#!syntax(regex)
flight = /[A-Z]{2}[0-9]+/
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ara) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ara&view=compare)

## Render Ara in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ara'

const html = renderHtml({
  content: "#!syntax(regex)\nflight = /[A-Z]{2}[0-9]+/",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ara as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
