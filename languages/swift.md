# Swift syntax highlighting

Use **swift** as the language ID for Swift.

~~~swift
let speed = 42
print("Speed: \(speed)")
~~~

[Edit this example](https://hayasa.warenek.com/#lang=swift) · [Compare with Shiki](https://hayasa.warenek.com/#lang=swift&view=compare)

## Render Swift in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/swift'

const html = renderHtml({
  content: "let speed = 42\nprint(\"Speed: \\(speed)\")",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use swift as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
