# Wren syntax highlighting

Use **wren** as the language ID for Wren.

~~~wren
class Box {
  construct new(value) { _value = value }
  value { _value }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wren)

## Render Wren in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wren'

const html = renderHtml({
  content: "class Box {\n  construct new(value) { _value = value }\n  value { _value }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use wren as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
