# Q# syntax highlighting

Use **qsharp** as the language ID for Q#. Supported aliases include qs.

~~~qsharp
namespace Demo {
  operation Run() : Unit { use q = Qubit(); Reset(q); }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=qsharp)

## Render Q# in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/qsharp'

const html = renderHtml({
  content: "namespace Demo {\n  operation Run() : Unit { use q = Qubit(); Reset(q); }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use qs as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
