# Hy syntax highlighting

Use **hy** as the language ID for Hy.

~~~hy
(defn glide [x y]
  (** (+ (* x x) (* y y)) 0.5))
(print (glide 3 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hy) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hy&view=compare)

## Render Hy in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hy'

const html = renderHtml({
  content: "(defn glide [x y]\n  (** (+ (* x x) (* y y)) 0.5))\n(print (glide 3 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
