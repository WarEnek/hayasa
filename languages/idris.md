# Idris syntax highlighting

Use **idris** as the language ID for Idris.

~~~idris
total
twice : Nat -> Nat
twice n = n + n
~~~

[Edit this example](https://hayasa.warenek.com/#lang=idris)

## Render Idris in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/idris'

const html = renderHtml({
  content: "total\ntwice : Nat -> Nat\ntwice n = n + n",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use idris as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
