# Scheme syntax highlighting

Use **scheme** as the language ID for Scheme.

~~~scheme
(define (distance x y)
  (sqrt (+ (* x x) (* y y))))
(display (distance 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=scheme) · [Compare with Shiki](https://hayasa.warenek.com/#lang=scheme&view=compare)

## Render Scheme in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/scheme'

const html = renderHtml({
  content: "(define (distance x y)\n  (sqrt (+ (* x x) (* y y))))\n(display (distance 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use scheme as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
