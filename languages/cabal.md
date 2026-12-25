# Cabal syntax highlighting

Use **cabal** as the language ID for Cabal.

~~~cabal
executable greet
  main-is: Main.hs
  build-depends: base >= 4.12
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cabal)

## Render Cabal in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cabal'

const html = renderHtml({
  content: "executable greet\n  main-is: Main.hs\n  build-depends: base >= 4.12",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cabal as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
