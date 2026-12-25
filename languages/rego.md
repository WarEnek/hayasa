# Rego syntax highlighting

Use **rego** as the language ID for Rego.

~~~rego
package example
default allow := false
allow if { input.role == "editor" }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rego)

## Render Rego in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rego'

const html = renderHtml({
  content: "package example\ndefault allow := false\nallow if { input.role == \"editor\" }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rego as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
