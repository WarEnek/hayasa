# HXML syntax highlighting

Use **hxml** as the language ID for HXML.

~~~hxml
-cp src
-main Flight
-js flight.js
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hxml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hxml&view=compare)

## Render HXML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hxml'

const html = renderHtml({
  content: "-cp src\n-main Flight\n-js flight.js",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hxml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
