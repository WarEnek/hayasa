# Qt Style Sheets syntax highlighting

Use **qss** as the language ID for Qt Style Sheets.

~~~qss
QPushButton#launch {
  background-color: #5577fb;
  color: white;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=qss) · [Compare with Shiki](https://hayasa.warenek.com/#lang=qss&view=compare)

## Render Qt Style Sheets in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/qss'

const html = renderHtml({
  content: "QPushButton#launch {\n  background-color: #5577fb;\n  color: white;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use qss as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
