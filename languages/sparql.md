# SPARQL syntax highlighting

Use **sparql** as the language ID for SPARQL.

~~~sparql
PREFIX ex: <https://example.org/>
SELECT ?flight WHERE {
  ?flight ex:speed ?speed .
  FILTER (?speed > 42)
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sparql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=sparql&view=compare)

## Render SPARQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sparql'

const html = renderHtml({
  content: "PREFIX ex: <https://example.org/>\nSELECT ?flight WHERE {\n  ?flight ex:speed ?speed .\n  FILTER (?speed > 42)\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use sparql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
