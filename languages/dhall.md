# Dhall syntax highlighting

Use **dhall** as the language ID for Dhall.

~~~dhall
let port : Natural = 8080
in { port = port, secure = True }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dhall)

## Render Dhall in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dhall'

const html = renderHtml({
  content: "let port : Natural = 8080\nin { port = port, secure = True }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dhall as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
