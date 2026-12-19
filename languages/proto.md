# Protocol Buffer 3 syntax highlighting

Use **proto** as the language ID for Protocol Buffer 3. Supported aliases include protobuf.

~~~proto
syntax = "proto3";
message Flight {
  string name = 1;
  int32 speed = 2;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=proto) · [Compare with Shiki](https://hayasa.warenek.com/#lang=proto&view=compare)

## Render Protocol Buffer 3 in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/proto'

const html = renderHtml({
  content: "syntax = \"proto3\";\nmessage Flight {\n  string name = 1;\n  int32 speed = 2;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use protobuf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
