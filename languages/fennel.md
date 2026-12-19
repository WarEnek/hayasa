# Fennel syntax highlighting

Use **fennel** as the language ID for Fennel.

~~~fennel
(fn glide [x y]
  (math.sqrt (+ (* x x) (* y y))))
(print (glide 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fennel) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fennel&view=compare)

## Render Fennel in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fennel'

const html = renderHtml({
  content: "(fn glide [x y]\n  (math.sqrt (+ (* x x) (* y y))))\n(print (glide 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use fennel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
