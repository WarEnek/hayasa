# Wolfram syntax highlighting

Use **wolfram** as the language ID for Wolfram. Supported aliases include wl.

~~~wolfram
distance[x_, y_] := Sqrt[x^2 + y^2]
distance[3, 4]
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wolfram) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wolfram&view=compare)

## Render Wolfram in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wolfram'

const html = renderHtml({
  content: "distance[x_, y_] := Sqrt[x^2 + y^2]\ndistance[3, 4]",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use wl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
