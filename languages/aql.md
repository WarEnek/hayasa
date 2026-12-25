# ArangoDB AQL syntax highlighting

Use **aql** as the language ID for ArangoDB AQL.

~~~aql
FOR city IN cities
  FILTER city.population > 50000
  RETURN city.name
~~~

[Edit this example](https://hayasa.warenek.com/#lang=aql)

## Render ArangoDB AQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/aql'

const html = renderHtml({
  content: "FOR city IN cities\n  FILTER city.population > 50000\n  RETURN city.name",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use aql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
