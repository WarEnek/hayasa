# Imba syntax highlighting

Use **imba** as the language ID for Imba.

~~~imba
tag Flight
    prop speed = 42
    def render
        <self> "Speed {speed}"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=imba) · [Compare with Shiki](https://hayasa.warenek.com/#lang=imba&view=compare)

## Render Imba in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/imba'

const html = renderHtml({
  content: "tag Flight\n    prop speed = 42\n    def render\n        <self> \"Speed {speed}\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use imba as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
