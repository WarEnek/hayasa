# Cypher syntax highlighting

Use **cypher** as the language ID for Cypher. Supported aliases include cql.

~~~cypher
MATCH (a:Airport)-[f:FLIGHT]->(b:Airport)
WHERE f.distance > 42
RETURN a.name, b.name
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cypher) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cypher&view=compare)

## Render Cypher in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cypher'

const html = renderHtml({
  content: "MATCH (a:Airport)-[f:FLIGHT]->(b:Airport)\nWHERE f.distance > 42\nRETURN a.name, b.name",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
