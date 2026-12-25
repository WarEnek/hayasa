# Janet syntax highlighting

Use **janet** as the language ID for Janet.

~~~janet
(defn square [x] (* x x))
(print (square 7))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=janet) · [Compare with Shiki](https://hayasa.warenek.com/#lang=janet&view=compare)

## Render Janet in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/janet'

const html = renderHtml({
  content: "(defn square [x] (* x x))\n(print (square 7))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use janet as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
