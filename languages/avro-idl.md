# Avro IDL syntax highlighting

Use **avro-idl** as the language ID for Avro IDL.

~~~avro-idl
protocol Inventory {
  record Item { long id; string name; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=avro-idl)

## Render Avro IDL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/avro-idl'

const html = renderHtml({
  content: "protocol Inventory {\n  record Item { long id; string name; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use avro-idl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
