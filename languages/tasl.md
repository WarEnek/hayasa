# Tasl syntax highlighting

Use **tasl** as the language ID for Tasl.

~~~tasl
namespace ex = <https://example.org/>
class ex:Flight { ex:name -> string }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=tasl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=tasl&view=compare)

## Render Tasl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/tasl'

const html = renderHtml({
  content: "namespace ex = <https://example.org/>\nclass ex:Flight { ex:name -> string }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tasl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
