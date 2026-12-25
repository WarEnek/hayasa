# GameMaker Language syntax highlighting

Use **gml** as the language ID for GameMaker Language.

~~~gml
var speed_x = 2;
repeat (3) { x += speed_x; }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=gml)

## Render GameMaker Language in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/gml'

const html = renderHtml({
  content: "var speed_x = 2;\nrepeat (3) { x += speed_x; }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
