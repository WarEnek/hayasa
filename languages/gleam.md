# Gleam syntax highlighting

Use **gleam** as the language ID for Gleam.

~~~gleam
import gleam/io
pub fn main() {
  io.println("Ready to glide")
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gleam) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gleam&view=compare)

## Render Gleam in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gleam'

const html = renderHtml({
  content: "import gleam/io\npub fn main() {\n  io.println(\"Ready to glide\")\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gleam as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
