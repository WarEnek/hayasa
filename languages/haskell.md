# Haskell syntax highlighting

Use **haskell** as the language ID for Haskell. Supported aliases include hs.

~~~haskell
distance :: Double -> Double -> Double
distance x y = sqrt (x*x + y*y)
main = print (distance 3 4)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=haskell) · [Compare with Shiki](https://hayasa.warenek.com/#lang=haskell&view=compare)

## Render Haskell in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/haskell'

const html = renderHtml({
  content: "distance :: Double -> Double -> Double\ndistance x y = sqrt (x*x + y*y)\nmain = print (distance 3 4)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hs as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
