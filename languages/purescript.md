# PureScript syntax highlighting

Use **purescript** as the language ID for PureScript.

~~~purescript
module Flight where

distance :: Int -> Int -> Int
distance speed time = speed * time
~~~

[Edit this example](https://hayasa.warenek.com/#lang=purescript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=purescript&view=compare)

## Render PureScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/purescript'

const html = renderHtml({
  content: "module Flight where\n\ndistance :: Int -> Int -> Int\ndistance speed time = speed * time",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use purescript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
