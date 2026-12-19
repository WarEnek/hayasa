# PowerQuery syntax highlighting

Use **powerquery** as the language ID for PowerQuery.

~~~powerquery
let
    Speeds = {21, 42, 63},
    Average = List.Average(Speeds)
in Average
~~~

[Edit this example](https://hayasa.warenek.com/#lang=powerquery) · [Compare with Shiki](https://hayasa.warenek.com/#lang=powerquery&view=compare)

## Render PowerQuery in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/powerquery'

const html = renderHtml({
  content: "let\n    Speeds = {21, 42, 63},\n    Average = List.Average(Speeds)\nin Average",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use powerquery as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
