# Clarity syntax highlighting

Use **clarity** as the language ID for Clarity.

~~~clarity
(define-constant speed u42)
(define-read-only (distance (time uint))
  (* speed time))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=clarity) · [Compare with Shiki](https://hayasa.warenek.com/#lang=clarity&view=compare)

## Render Clarity in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/clarity'

const html = renderHtml({
  content: "(define-constant speed u42)\n(define-read-only (distance (time uint))\n  (* speed time))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use clarity as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
