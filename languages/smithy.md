# Smithy syntax highlighting

Use **smithy** as the language ID for Smithy.

~~~smithy
$version: "2"
namespace demo.api
structure Message { text: String }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=smithy) · [Compare with Shiki](https://hayasa.warenek.com/#lang=smithy&view=compare)

## Render Smithy in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/smithy'

const html = renderHtml({
  content: "$version: \"2\"\nnamespace demo.api\nstructure Message { text: String }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use smithy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
