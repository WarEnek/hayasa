# Agda syntax highlighting

Use **agda** as the language ID for Agda.

~~~agda
data Nat : Set where
  zero : Nat
  suc : Nat → Nat
~~~

[Edit this example](https://hayasa.warenek.com/#lang=agda) · [Compare with Shiki](https://hayasa.warenek.com/#lang=agda&view=compare)

## Render Agda in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/agda'

const html = renderHtml({
  content: "data Nat : Set where\n  zero : Nat\n  suc : Nat → Nat",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use agda as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
