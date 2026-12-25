# Processing syntax highlighting

Use **processing** as the language ID for Processing.

~~~processing
void setup() { size(400, 300); }
void draw() { ellipse(mouseX, mouseY, 20, 20); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=processing)

## Render Processing in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/processing'

const html = renderHtml({
  content: "void setup() { size(400, 300); }\nvoid draw() { ellipse(mouseX, mouseY, 20, 20); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use processing as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
