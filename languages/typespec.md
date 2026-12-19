# TypeSpec syntax highlighting

Use **typespec** as the language ID for TypeSpec. Supported aliases include tsp.

~~~typespec
model Flight {
  name: string;
  speed: int32;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=typespec) · [Compare with Shiki](https://hayasa.warenek.com/#lang=typespec&view=compare)

## Render TypeSpec in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/typespec'

const html = renderHtml({
  content: "model Flight {\n  name: string;\n  speed: int32;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tsp as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
