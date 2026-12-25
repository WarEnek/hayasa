# Apache Thrift syntax highlighting

Use **thrift** as the language ID for Apache Thrift.

~~~thrift
struct Item {
  1: required i64 id,
  2: optional string label
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=thrift)

## Render Apache Thrift in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/thrift'

const html = renderHtml({
  content: "struct Item {\n  1: required i64 id,\n  2: optional string label\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use thrift as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
