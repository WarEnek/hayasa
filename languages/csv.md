# CSV syntax highlighting

Use **csv** as the language ID for CSV.

~~~csv
name,speed,unit
Hazel,42,km/h
Pip,35,km/h
~~~

[Edit this example](https://hayasa.warenek.com/#lang=csv) · [Compare with Shiki](https://hayasa.warenek.com/#lang=csv&view=compare)

## Render CSV in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/csv'

const html = renderHtml({
  content: "name,speed,unit\nHazel,42,km/h\nPip,35,km/h",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use csv as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
