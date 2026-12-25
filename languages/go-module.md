# Go module syntax highlighting

Use **go-module** as the language ID for Go module. Supported aliases include go-mod.

~~~go-module
module example.org/demo

go 1.23
require example.org/lib v1.2.0
~~~

[Edit this example](https://hayasa.warenek.com/#lang=go-module)

## Render Go module in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/go-module'

const html = renderHtml({
  content: "module example.org/demo\n\ngo 1.23\nrequire example.org/lib v1.2.0",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use go-mod as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
