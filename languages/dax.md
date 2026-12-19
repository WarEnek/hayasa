# DAX syntax highlighting

Use **dax** as the language ID for DAX.

~~~dax
Average Speed =
DIVIDE(SUM(Flights[Distance]), SUM(Flights[Time]))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dax) · [Compare with Shiki](https://hayasa.warenek.com/#lang=dax&view=compare)

## Render DAX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dax'

const html = renderHtml({
  content: "Average Speed =\nDIVIDE(SUM(Flights[Distance]), SUM(Flights[Time]))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dax as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
