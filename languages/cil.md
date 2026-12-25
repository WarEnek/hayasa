# Common Intermediate Language syntax highlighting

Use **cil** as the language ID for Common Intermediate Language.

~~~cil
.method public static void Main() cil managed {
  .entrypoint
  ret
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cil)

## Render Common Intermediate Language in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cil'

const html = renderHtml({
  content: ".method public static void Main() cil managed {\n  .entrypoint\n  ret\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cil as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
