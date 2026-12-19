# Turtle syntax highlighting

Use **turtle** as the language ID for Turtle.

~~~turtle
@prefix ex: <https://example.org/> .
ex:glide a ex:Flight ;
  ex:speed 42 .
~~~

[Edit this example](https://hayasa.warenek.com/#lang=turtle) · [Compare with Shiki](https://hayasa.warenek.com/#lang=turtle&view=compare)

## Render Turtle in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/turtle'

const html = renderHtml({
  content: "@prefix ex: <https://example.org/> .\nex:glide a ex:Flight ;\n  ex:speed 42 .",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use turtle as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
