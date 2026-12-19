# Elm syntax highlighting

Use **elm** as the language ID for Elm.

~~~elm
module Flight exposing (distance)

distance : Float -> Float -> Float
distance x y = sqrt (x*x + y*y)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=elm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=elm&view=compare)

## Render Elm in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/elm'

const html = renderHtml({
  content: "module Flight exposing (distance)\n\ndistance : Float -> Float -> Float\ndistance x y = sqrt (x*x + y*y)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use elm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
