# nushell syntax highlighting

Use **nushell** as the language ID for nushell. Supported aliases include nu.

~~~nushell
let speeds = [21 42 63]
$speeds | where $it > 30 | math avg
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nushell) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nushell&view=compare)

## Render nushell in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nushell'

const html = renderHtml({
  content: "let speeds = [21 42 63]\n$speeds | where $it > 30 | math avg",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nu as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
