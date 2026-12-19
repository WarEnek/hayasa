# Racket syntax highlighting

Use **racket** as the language ID for Racket.

~~~racket
#lang racket
(define (distance s t) (* s t))
(displayln (distance 6 7))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=racket) · [Compare with Shiki](https://hayasa.warenek.com/#lang=racket&view=compare)

## Render Racket in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/racket'

const html = renderHtml({
  content: "#lang racket\n(define (distance s t) (* s t))\n(displayln (distance 6 7))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use racket as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
