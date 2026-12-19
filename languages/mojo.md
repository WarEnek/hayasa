# Mojo syntax highlighting

Use **mojo** as the language ID for Mojo.

~~~mojo
fn main():
    var speed = 42
    print("Speed", speed)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mojo) · [Compare with Shiki](https://hayasa.warenek.com/#lang=mojo&view=compare)

## Render Mojo in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mojo'

const html = renderHtml({
  content: "fn main():\n    var speed = 42\n    print(\"Speed\", speed)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mojo as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
