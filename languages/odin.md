# Odin syntax highlighting

Use **odin** as the language ID for Odin.

~~~odin
package main
import "core:fmt"
main :: proc() { fmt.println("Ready", 42) }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=odin) · [Compare with Shiki](https://hayasa.warenek.com/#lang=odin&view=compare)

## Render Odin in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/odin'

const html = renderHtml({
  content: "package main\nimport \"core:fmt\"\nmain :: proc() { fmt.println(\"Ready\", 42) }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use odin as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
