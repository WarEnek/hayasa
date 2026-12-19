# Rel syntax highlighting

Use **rel** as the language ID for Rel.

~~~rel
def speed = 42
def distance(t, d) = d = speed * t
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rel) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rel&view=compare)

## Render Rel in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rel'

const html = renderHtml({
  content: "def speed = 42\ndef distance(t, d) = d = speed * t",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
