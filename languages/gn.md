# GN syntax highlighting

Use **gn** as the language ID for GN.

~~~gn
executable("glide") {
  sources = [ "flight.cc" ]
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gn) · [Compare with Shiki](https://hayasa.warenek.com/#lang=gn&view=compare)

## Render GN in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gn'

const html = renderHtml({
  content: "executable(\"glide\") {\n  sources = [ \"flight.cc\" ]\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gn as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
